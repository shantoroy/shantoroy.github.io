import datetime as dt
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import incident_insights as insights


def candidate(url="https://example.com/incident", text="A service outage"):
    return {"id": url, "url": url, "date": "2026-11-25", "date_label": "Reported",
            "title": "Service outage", "source": "Example", "text": text, "vendor_hint": ""}


def response(item, **changes):
    result = {"id": item["id"], "incident": True, "type": "Outage", "vendor": "Example",
              "attacker": "Unknown", "impact": "Service disruption", "solution": "Unknown",
              "summary": "Example reported a service disruption.", "score": 4}
    result.update(changes)
    return json.dumps([result])


class IncidentInsightsTests(unittest.TestCase):
    def test_analysis_rejects_incomplete_or_invalid_model_output(self):
        item = candidate()
        for reply in ("[]", response(item, score=11), response(item, incident="true")):
            with self.subTest(reply=reply), patch.object(insights, "ask_ai", return_value=reply):
                with self.assertRaises(RuntimeError):
                    insights.analyze([item])

    def test_status_vendor_is_not_replaced_by_ai_and_changes_are_fingerprinted(self):
        item = candidate()
        item["vendor_hint"] = "GitHub"
        with patch.object(insights, "ask_ai", return_value=response(item, vendor="Other")):
            result = insights.analyze([item])[item["id"]]
        self.assertEqual(result["vendor"], "GitHub")
        self.assertNotEqual(insights.fingerprint(item), insights.fingerprint({**item, "text": "Resolved"}))

    def test_weekly_post_uses_completed_week_and_does_not_overwrite(self):
        with tempfile.TemporaryDirectory() as directory:
            item = candidate()
            with patch.object(insights, "ask_ai", return_value=response(item)):
                incident = insights.analyze([item])[item["id"]]
            with patch.object(insights, "POSTS", Path(directory)):
                insights.weekly_post([incident, {**incident, "date": "2026-11-30"}],
                                     dt.date(2026, 12, 1), ["Example feed"], "2026-11-25")
                post = Path(directory) / "2026-11-30-incident-insights-weekly.md"
                content = post.read_text()
                self.assertIn("2026-11-23 to 2026-11-29", content)
                self.assertIn("1 reports", content)
                self.assertIn("Sources unavailable", content)
                self.assertIn("partial coverage", content)
                self.assertIn("https://example.com/incident", content)
                insights.weekly_post([], dt.date(2026, 11, 30))
                self.assertEqual(post.read_text(), content)

    def test_failed_analysis_does_not_replace_dataset(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "incidents.json"
            original = {"coverage_start": "2026-01-01", "incidents": [], "seen": {}}
            path.write_text(json.dumps(original))
            with patch.object(insights, "DATA", path), \
                 patch.object(insights, "source_candidates", return_value=([candidate()], [])), \
                 patch.object(insights, "ask_ai", return_value="invalid"):
                with self.assertRaises(RuntimeError):
                    insights.main()
            self.assertEqual(json.loads(path.read_text()), original)

    def test_existing_reports_are_retained_when_sources_do_not_return_them(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "incidents.json"
            item = candidate()
            with patch.object(insights, "ask_ai", return_value=response(item)):
                incident = insights.analyze([item])[item["id"]]
            path.write_text(json.dumps({"coverage_start": "2026-01-01", "incidents": [incident], "seen": {}}))
            with patch.object(insights, "DATA", path), \
                 patch.object(insights, "source_candidates", return_value=([], ["Example"])), \
                 patch.object(insights, "weekly_post"):
                insights.main()
            result = json.loads(path.read_text())
            self.assertEqual(result["incidents"], [incident])
            self.assertEqual(result["source_failures"], ["Example"])

    def test_collection_reuses_unchanged_results_and_refreshes_updates(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "incidents.json"
            item = candidate()
            updated = {**item, "text": "The service has been restored."}
            with patch.object(insights, "DATA", path), patch.object(insights, "weekly_post"), \
                 patch.object(insights, "source_candidates") as sources, \
                 patch.object(insights, "ask_ai") as ai:
                sources.return_value = ([item], [])
                ai.return_value = response(item)
                insights.main()
                insights.main()
                self.assertEqual(ai.call_count, 1)
                sources.return_value = ([updated], [])
                ai.return_value = response(updated, solution="Service restored")
                insights.main()
                self.assertEqual(ai.call_count, 2)
            result = json.loads(path.read_text())
            self.assertEqual(len(result["incidents"]), 1)
            self.assertEqual(result["incidents"][0]["solution"], "Service restored")


if __name__ == "__main__":
    unittest.main()
