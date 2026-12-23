import datetime as dt
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import incident_insights as insights


def article(url="https://example.com/a", date="2026-12-08"):
    return {"id": url, "date": date, "title": "Shop hit by cyberattack", "source": "Example", "text": "Snippet"}


def incident(**changes):
    return {"org": "Shop", "country": "AU", "sector": "Retail & supermarkets", "type": "Breach", "people": None, "people_note": "",
            "days": None, "loss_usd": None, "loss_note": "", "ransom_usd": None, "attacker": "", "via": "",
            "summary": "Shop was breached.", **changes}


def reply(item, *incidents):
    return json.dumps([{"id": item["id"], "incidents": list(incidents)}])


class IncidentInsightsTests(unittest.TestCase):
    def test_news_screen_accepts_any_sector_and_requires_https(self):
        item = {"url": "https://example.com/a", "date": "2026-12-08", "source": "Example",
                "title": "Bank hit by cyberattacks", "desc": ""}
        self.assertIsNotNone(insights.news_candidate(item))
        self.assertIsNone(insights.news_candidate({**item, "title": "Patch Tuesday preview"}))
        self.assertIsNone(insights.news_candidate({**item, "url": "http://example.com/a"}))

    def test_analysis_rejects_incomplete_or_invalid_output(self):
        item = article()
        bad = ("[]", reply(item, incident(sector="Shops")), reply(item, incident(people="many")),
               reply(item, incident(country="Australia")), reply(item, incident(people=-1)), reply(item, incident(days=True)), reply(item, incident(org=" ")))
        with patch.object(insights, "article_text", return_value="text"):
            for text in bad:
                with self.subTest(text=text), patch.object(insights, "ask_ai", return_value=text):
                    with self.assertRaises(RuntimeError):
                        insights.analyze([item])
            with patch.object(insights, "ask_ai", return_value=reply(item, incident(), incident(org="Bank"))):
                self.assertEqual(len(insights.analyze([item])[item["id"]]), 2)

    def test_prompt_lists_the_allowed_values(self):
        with patch.object(insights, "article_text", return_value="text"), \
             patch.object(insights, "ask_ai", return_value=reply(article(), incident())) as ai:
            insights.analyze([article()], ["Known Shop"])
        prompt = ai.call_args[0][0]
        for text in ("Banking & finance", "Ransomware", "Known Shop"):
            self.assertIn(text, prompt)
        self.assertNotIn("sorted(", prompt)

    def test_one_bad_article_does_not_lose_the_others(self):
        good, bad = article(), article("https://example.com/bad")
        text = json.dumps([{"id": good["id"], "incidents": [incident()]}, {"id": bad["id"], "incidents": [incident(sector="Shops")]},
                           {"id": "https://example.com/unknown", "incidents": []}])
        with patch.object(insights, "article_text", return_value="text"), patch.object(insights, "ask_ai", return_value=text):
            self.assertEqual(list(insights.analyze([good, bad])), [good["id"]])

    def test_screen_accepts_other_languages(self):
        item = {"url": "https://example.com/a", "date": "2026-12-08", "source": "Example", "desc": ""}
        for title in ("Afterbuy nach Cyberangriff", "Cyberattaque : les données dérobées", "Vazamento de dados em banco",
                      "Filtración de datos en hospital", "会員情報流出の可能性", "客戶個資疑外洩"):
            with self.subTest(title=title):
                self.assertIsNotNone(insights.news_candidate({**item, "title": title}))
        self.assertIsNone(insights.news_candidate({**item, "title": "Melhor monitor para comprar"}))

    def test_stats_are_correct_and_name_no_organization(self):
        rows = [incident(org="Acme", date="2026-12-19", people=9_000_000, via="Vendor Ltd"),
                incident(org="Acme2", date="2026-12-21", people=1_000_000, sector="Technology", days=4),
                incident(org="Acme3", date="2026-12-21", people=50, people_note="accounts", days=1),
                incident(org="Acme4", date="2026-12-21", type="Outage", country=None)]
        result = insights.stats(rows, [incident(sector="Technology")])
        self.assertEqual((result["incidents"], result["countries_hit"], result["reported_on_a_weekend"]), (4, 1, "25%"))
        self.assertEqual(result["busiest_day"], {"date": "Monday, December 21", "incidents": 3})
        self.assertEqual(result["people_affected"]["total"], "10 million")
        self.assertEqual(result["people_affected"]["share_from_the_single_largest_incident"], "90%")
        self.assertEqual(result["disruptions_with_known_length"], {"incidents": 2, "median_days": 2.5, "longest_days": 4})
        self.assertIn({"name": "Technology", "incidents": 1, "share": "25%", "share_in_previous_period": "100%"}, result["sectors"])
        self.assertNotRegex(json.dumps(result), "Acme|Vendor")

    def test_briefs_drop_invented_numbers_and_keep_the_old_one_on_failure(self):
        today, rows = dt.date(2026, 12, 22), []
        for org, day in (("Recent", "2026-12-16"), ("Earlier", "2026-12-15"), ("Old", "2026-11-22")):
            insights.merge(rows, article(f"https://example.com/{org}", day), incident(org=org))
        good = json.dumps({"7": ["1 incident.", "All 100% were breaches.", "Up 73%."], "30": ["2 incidents.", "In 30 days."]})
        with patch.object(insights, "ask_ai", return_value=f"```{good}```") as ai:
            result = insights.briefs(rows, today, {}, "2026-12-01")
        self.assertEqual(result["7"], {"from": "2026-12-16", "to": "2026-12-22", "incidents": 1,
                                       "points": ["1 incident.", "All 100% were breaches."]})
        self.assertEqual((result["30"]["incidents"], result["30"]["from"]), (2, "2026-11-23"))
        for org in ("Recent", "Earlier"):
            self.assertNotIn(org, ai.call_args[0][0])
        for since, compared in (("2026-12-01", True), ("2026-12-16", False)):
            with patch.object(insights, "WIDER_SINCE", since), patch.object(insights, "ask_ai", return_value=good) as ai:
                insights.briefs(rows, today, {}, "2026-12-01")
                self.assertEqual("share_in_previous_period" in ai.call_args[0][0], compared)
        for text in (None, "nonsense", '{"7": [], "30": ["2.", "2."]}', '{"7": ["99%", "98%"], "30": ["2.", "2."]}'):
            with self.subTest(text=text), patch.object(insights, "ask_ai", return_value=text):
                self.assertEqual(insights.briefs(rows, today, {"kept": 1}), {"kept": 1})

    def test_article_text_falls_back_to_snippet(self):
        with patch.object(insights, "http", side_effect=OSError("429")):
            self.assertEqual(insights.article_text(article()), "Snippet")
        page = b"<aside><p>" + b"x" * 60 + b"</p></aside><p>" + b"y" * 60 + b"</p>"
        with patch.object(insights, "http", return_value=page):
            self.assertEqual(insights.article_text(article()), "y" * 60)

    def test_merge_groups_follow_ups_and_keeps_known_facts(self):
        rows = []
        insights.merge(rows, article(), incident(people=150000, days=3))
        insights.merge(rows, article("https://example.com/b", "2026-12-10"),
                       incident(org="shop", people=100000, days=2, loss_usd=5, loss_note="Loss", summary="Update."))
        insights.merge(rows, article("https://example.com/c", "2026-12-11"), incident(summary="Nothing new."))
        self.assertEqual(len(rows), 1)
        row = rows[0]
        self.assertEqual((row["people"], row["days"], row["loss_usd"], row["summary"]), (100000, 3, 5, "Update."))
        self.assertEqual((row["date"], row["updated"], len(row["sources"])), ("2026-12-08", "2026-12-11", 3))
        insights.merge(rows, article("https://example.com/d", "2027-03-01"), incident())
        self.assertEqual(len(rows), 2)

    def test_weekly_post_uses_completed_week_and_does_not_overwrite(self):
        rows = []
        insights.merge(rows, article(), incident(people=1200, loss_usd=5000, loss_note="Fine"))
        insights.merge(rows, article("https://example.com/b", "2026-12-14"), incident(org="Later"))
        with tempfile.TemporaryDirectory() as directory, patch.object(insights, "POSTS", Path(directory)):
            insights.weekly_post(rows, dt.date(2026, 12, 15), ["Example feed"], "2026-12-09")
            post = Path(directory) / "2026-12-14-incident-insights-weekly.md"
            content = post.read_text()
            for text in ("2026-12-07 to 2026-12-13", "1 incidents", "1,200", "5,000", "partial coverage",
                         "Sources unavailable", "https://example.com/a"):
                self.assertIn(text, content)
            self.assertNotIn("Later", content)
            insights.weekly_post([], dt.date(2026, 12, 15))
            self.assertEqual(post.read_text(), content)

    def test_main_skips_seen_articles_and_keeps_data_when_analysis_fails(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "news.json"
            path.write_text(json.dumps({"coverage_start": "2026-11-18", "incidents": [], "seen": []}))
            original = path.read_text()
            with patch.object(insights, "DATA", path), patch.object(insights, "weekly_post"), \
                 patch.object(insights, "briefs", return_value={}), \
                 patch.object(insights, "article_text", return_value="text"), \
                 patch.object(insights, "source_candidates", return_value=([article()], [])), \
                 patch.object(insights, "ask_ai", return_value="invalid") as ai:
                with self.assertRaises(RuntimeError):
                    insights.main()
                self.assertEqual(path.read_text(), original)
                ai.reset_mock()
                ai.return_value = reply(article(), incident())
                insights.main()
                insights.main()
                self.assertEqual(ai.call_count, 1)
            self.assertEqual(len(json.loads(path.read_text())["incidents"]), 1)

    def test_published_dataset_matches_the_schema(self):
        data = json.loads((Path(__file__).resolve().parents[1] / insights.DATA).read_text())
        for row in data["incidents"]:
            self.assertTrue(insights.valid_incident(row), row["org"])
            self.assertTrue(row["sources"] and all(insights.safe_url(s["url"]) for s in row["sources"]))


if __name__ == "__main__":
    unittest.main()
