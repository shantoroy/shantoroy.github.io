import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import mock_open, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import ai_sec_hub as hub
import daily_digests


class HubDateTests(unittest.TestCase):
    def test_dates_are_central_and_never_in_the_future(self):
        with patch.object(hub, "TODAY", hub.dt.date(2026, 12, 26)):
            for stamp, expected in [
                ("2026-12-27T02:30:00Z", "2026-12-26"),        # 8:30 pm in Texas
                ("2026-12-26T00:00:00Z", "2026-12-26"),        # date only
                ("2026-12-27T00:00:00Z", "2026-12-26"),        # dated ahead
                ("2026-12-25T23:00:00-05:00", "2026-12-25"),
                ("", "2026-12-26"),
            ]:
                with self.subTest(stamp=stamp):
                    self.assertEqual(hub.day(hub.parse_date(stamp)), expected)


class HubClassificationTests(unittest.TestCase):
    def test_new_items_keep_general_ai_separate(self):
        examples = [
            ("New agent skills for model developers", "ai", ["ai"]),
            ("An MCP server for coding agents", "ai", ["ai"]),
            ("LLM prompt injection attack", "ai", ["aisec", "cyber"]),
            ("New defensive techniques", "aisec", ["aisec", "cyber"]),
            ("Critical ransomware vulnerability", "cyber", ["cyber"]),
            ("New model vulnerability", "ai", ["aisec", "cyber"]),
        ]
        for title, hint, expected in examples:
            with self.subTest(title=title):
                self.assertEqual(hub.classify(title, "", hint), expected)

    def test_repositories_merge_hints_without_ai_security_overlap(self):
        repo = {"html_url": "https://github.com/example/project", "full_name": "example/project",
                "description": "Tools for developers", "stargazers_count": 100,
                "pushed_at": hub.NOW.isoformat(), "language": "Python"}
        response = json.dumps({"items": [repo]}).encode()
        with patch.object(hub, "REPO_QUERIES", [("ai", "ai", ""), ("aisec", "security", "")]), \
             patch.object(hub, "http", return_value=response), patch.object(hub.time, "sleep"):
            result = hub.collect_repos()
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["tabs"], ["aisec", "cyber"])

    def test_repeated_arxiv_results_preserve_both_query_hints(self):
        response = b'''<feed xmlns="http://www.w3.org/2005/Atom">
          <entry><id>https://arxiv.org/abs/1234.56789</id>
          <title>New workflow techniques</title><summary>Research results.</summary>
          <published>2026-12-01T10:00:00Z</published></entry></feed>'''
        with patch.object(hub, "ARXIV_QUERIES", [("cyber", "first", 1), ("ai", "second", 1)]), \
             patch.object(hub, "http", return_value=response), patch.object(hub.time, "sleep"):
            results = hub.collect_arxiv()
        self.assertEqual(len(results), 2)
        self.assertEqual(hub.merge_tabs(*(item["tabs"] for item in results)), ["aisec", "cyber"])

    def test_refresh_preserves_old_tags_and_merges_new_duplicate_results(self):
        now = hub.NOW
        old_item = hub.mk("Older model", "https://example.com/old", "Old", "news", now, "", "ai")
        old_item["tabs"] = ["ai", "aisec", "cyber"]
        old_repo = {**old_item, "id": "https://github.com/example/old",
                    "url": "https://github.com/example/old", "kind": "repo"}
        old_refresh = hub.mk("Older model refreshed", old_item["url"], "New", "news", now, "", "cyber")
        new_ai = hub.mk("New development", "https://example.com/new", "AI", "news", now, "", "ai")
        new_cyber = hub.mk("New development", new_ai["url"], "Security", "news", now, "", "cyber")
        general_ai = hub.mk("New AI model", "https://example.com/model", "AI", "news", now, "", "ai")
        refreshed_repo = {**old_repo, "tabs": ["cyber"]}
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, "items.json").write_text(json.dumps([old_item, old_repo]))
            with patch.object(hub, "DATA", directory), \
                 patch.object(hub, "collect_feeds", return_value=[old_refresh, new_ai, general_ai]), \
                 patch.object(hub, "collect_hn", return_value=[new_cyber]), \
                 patch.object(hub, "collect_arxiv", return_value=[]), \
                 patch.object(hub, "collect_repos", return_value=[refreshed_repo]), \
                 patch.object(hub, "summarize"), patch.object(hub, "briefing", return_value={}):
                self.assertEqual(hub.main(), 0)
            items = {item["id"]: item for item in json.loads(Path(directory, "items.json").read_text())}
        self.assertEqual(items[old_item["id"]]["tabs"], ["ai", "aisec", "cyber"])
        self.assertEqual(items[old_repo["id"]]["tabs"], ["ai", "aisec", "cyber"])
        self.assertEqual(items[new_ai["id"]]["tabs"], ["aisec", "cyber"])
        self.assertEqual(items[general_ai["id"]]["tabs"], ["ai"])
        with patch("builtins.open", mock_open(read_data=json.dumps(list(items.values())))), \
             patch.object(daily_digests, "TODAY", now.date()):
            ai_urls = {item["url"] for item in daily_digests.hub_items("ai")}
            cyber_urls = {item["url"] for item in daily_digests.hub_items("cyber")}
        self.assertIn(general_ai["url"], ai_urls)
        self.assertNotIn(general_ai["url"], cyber_urls)
        self.assertIn(new_ai["url"], cyber_urls)
        self.assertNotIn(new_ai["url"], ai_urls)


if __name__ == "__main__":
    unittest.main()
