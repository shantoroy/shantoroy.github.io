import datetime as dt
import json
import os
import random
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import daily_challenge as dc

TODAY = dt.date(2026, 12, 24)
POOL = [{"id": 0, "title": "T", "source": "S", "url": "https://example.com/a", "text": "x"}]


def raw(**changes):
    return {"id": 0, "story": "A thing happened.", "question": "What helps most?", "correct": "Right",
            "wrong": [{"text": f"Wrong {n}", "note": f"Note {n}"} for n in range(3)], "why": "Because.",
            "sheet": "zero-trust", "lab": "ai-security", **changes}


class DailyChallengeTests(unittest.TestCase):
    def test_answer_and_notes_follow_the_shuffle(self):
        for seed in range(20):
            c = dc.build(raw(), POOL, TODAY, random.Random(seed))
            self.assertEqual(c["options"][c["answer"]], "Right")
            for text, note in zip(c["options"], c["notes"]):
                self.assertEqual(note, text.replace("Wrong", "Note") if text != "Right" else "")

    def test_bad_drafts_are_rejected(self):
        two = [{"text": "a", "note": "n"}] * 2
        for bad in ({"id": 9}, {"sheet": "nope"}, {"lab": "nope"}, {"question": ""}, {"why": "x" * 601}, {"wrong": two},
                    {"wrong": None}, {"correct": None}, {"correct": "wrong 1"}, {"correct": "Right " * 5}, {"wrong": [{"text": "a"}] * 3}):
            self.assertIsNone(dc.build(raw(**bad), POOL, TODAY), bad)
        self.assertIsNone(dc.build({}, POOL, TODAY))

    def test_lab_is_optional(self):
        self.assertIsNone(dc.build(raw(lab=None), POOL, TODAY)["lab"])

    def test_reviewer_must_agree_and_find_it_clear(self):
        c = dc.build(raw(), POOL, TODAY)
        for reply, ok in ((f'{{"answer": {c["answer"]}, "clear": true}}', True), (f'{{"answer": "{c["answer"]}", "clear": true}}', True),
                          (f'{{"answer": {c["answer"]}, "clear": false}}', False),
                          (f'{{"answer": {(c["answer"] + 1) % 4}, "clear": true}}', False), ("sorry", False), (None, False)):
            with patch.object(dc, "ask_ai", return_value=reply):
                self.assertEqual(dc.agrees(c), ok, reply)

    def test_stories_skip_used_old_and_unrelated_items(self):
        def item(url, **changes):
            return {"title": "t", "source": "s", "url": url, "kind": "news", "date": "2026-12-24", "tabs": ["cyber"], "sum": "s", **changes}
        items = [item("https://a/1"), item("https://a/2"), item("https://a/3", date="2026-12-20"), item("https://a/4", tabs=["ai"]),
                 item("https://a/5", kind="repo"), item("http://a/6"), item("https://a/7", sum="")]
        self.assertEqual([s["url"] for s in dc.stories(items, TODAY, {"https://a/2"})], ["https://a/1"])

    def test_run_adds_one_question_a_day_and_keeps_old_ones(self):
        today = str(dc.current_day())
        item = {"title": "t", "source": "s", "url": "https://a/1", "kind": "news", "date": today, "tabs": ["cyber"], "sum": "s"}
        previous = os.getcwd()
        with tempfile.TemporaryDirectory() as directory:
            os.chdir(directory)
            try:
                for path, value in ((dc.HUB, [item]), (dc.DATA, [{**dc.build(raw(), POOL, TODAY), "date": "2026-01-01"}])):
                    Path(path).parent.mkdir(parents=True)
                    Path(path).write_text(json.dumps(value))
                with patch.object(dc, "ask_ai", return_value=json.dumps(raw())), patch.object(dc, "agrees", return_value=False):
                    dc.main()
                self.assertEqual(len(dc.load(dc.DATA)), 1)
                with patch.object(dc, "ask_ai", return_value=json.dumps(raw())) as ai, patch.object(dc, "agrees", return_value=True):
                    dc.main()
                    dc.main()
                self.assertEqual(ai.call_count, 1)
                self.assertEqual([c["date"] for c in dc.load(dc.DATA)], [today, "2026-01-01"])
            finally:
                os.chdir(previous)

    def test_study_links_exist(self):
        for sheet in dc.SHEETS:
            self.assertTrue((ROOT / "resources/cheatsheets" / sheet / "index.html").exists(), sheet)
        for lab in dc.LABS:
            self.assertTrue((ROOT / "labs" / lab).is_dir(), lab)


if __name__ == "__main__":
    unittest.main()
