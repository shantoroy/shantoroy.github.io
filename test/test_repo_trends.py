import datetime as dt
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import ai_sec_hub as hub

TODAY = dt.date(2026, 12, 22)


def repo(stars, created="2020-01-01"):
    return {"id": "u", "stars": stars, "created": created}


class RepoTrendTests(unittest.TestCase):
    def grow(self, r, days):
        history = hub.add_growth([r], {"u": days} if days else {}, TODAY)
        return r, history

    def test_uses_the_count_from_a_week_ago(self):
        r, _ = self.grow(repo(170), {"2026-12-13": 50, "2026-12-15": 100, "2026-12-20": 160})
        self.assertEqual((r["gain"], r["gain_days"], r["rate"]), (70, 7, 10.0))

    def test_uses_the_oldest_count_when_history_is_short(self):
        r, _ = self.grow(repo(130), {"2026-12-19": 100, "2026-12-21": 120})
        self.assertEqual((r["gain"], r["gain_days"]), (30, 3))

    def test_first_sighting_uses_lifetime_average_and_claims_no_gain(self):
        r, _ = self.grow(repo(1000, "2026-09-13"), None)
        self.assertNotIn("gain", r)
        self.assertEqual(r["rate"], 10.0)

    def test_second_run_on_the_same_day_is_not_a_baseline(self):
        r, _ = self.grow(repo(1000, "2026-09-13"), {"2026-12-22": 990})
        self.assertNotIn("gain", r)

    def test_brand_new_repo_counts_all_its_stars(self):
        r, _ = self.grow(repo(400, "2026-12-18"), {"2026-12-21": 300})
        self.assertEqual((r["gain"], r["gain_days"], r["rate"]), (400, 4, 100.0))

    def test_history_drops_old_days_and_unseen_repos(self):
        history = hub.add_growth([repo(5)], {"u": {"2026-12-01": 1}, "gone": {"2026-12-01": 1}}, TODAY)
        self.assertEqual(history, {"u": {"2026-12-22": 5}})

    def test_drops_copycats_bought_stars_and_their_owners(self):
        new, old = hub.date_ago(5), "2020-01-01"
        rows = [("real/tool", 20000, 3000, old), ("fake/Tool", 300, 60, new), ("fake/other", 170, 20, new),
                ("farm/thing", 500, 11, new), ("good/new", 3000, 270, new), ("old/quiet", 5000, 50, old)]
        kept = hub.drop_suspicious([{"title": t, "stars": s, "forks": f, "created": c} for t, s, f, c in rows])
        self.assertEqual([r["title"] for r in kept], ["real/tool", "good/new", "old/quiet"])

    def test_drops_recent_repos_nobody_watches_but_keeps_them_if_the_lookup_fails(self):
        def http(url, *a, **k):
            if "broken" in url:
                raise OSError("down")
            return '{"subscribers_count": %d}' % (0 if "farm" in url else 5)
        rows = [{"title": t, "stars": 100, "created": hub.date_ago(d)} for t, d in
                (("farm/new", 5), ("good/new", 5), ("broken/new", 5), ("farm/old", 400))]
        with patch.object(hub, "http", http):
            self.assertEqual([r["title"] for r in hub.drop_unwatched(rows)], ["good/new", "broken/new", "farm/old"])


if __name__ == "__main__":
    unittest.main()
