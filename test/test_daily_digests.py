import datetime as dt
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import daily_digests


class DailyDigestTests(unittest.TestCase):
    def test_default_run_generates_all_digests(self):
        with patch.object(sys, "argv", ["daily_digests.py"]), \
             patch.object(daily_digests, "hub_digest") as hub, \
             patch.object(daily_digests, "threat_digest") as threat:
            daily_digests.main()
        self.assertEqual(hub.call_count, 2)
        threat.assert_called_once_with()

    def test_threat_only_does_not_generate_hub_digests(self):
        with patch.object(sys, "argv", ["daily_digests.py", "--threat-only"]), \
             patch.object(daily_digests, "hub_digest") as hub, \
             patch.object(daily_digests, "threat_digest") as threat:
            daily_digests.main()
        hub.assert_not_called()
        threat.assert_called_once_with()

    def test_threat_digest_can_retry_after_report_arrives(self):
        with tempfile.TemporaryDirectory() as directory:
            previous = os.getcwd()
            try:
                os.chdir(directory)
                Path("_posts").mkdir()
                report_dir = Path("threat-intel/reports/daily")
                report_dir.mkdir(parents=True)
                with patch.object(daily_digests, "TODAY", dt.date(2026, 11, 30)), \
                     patch.object(daily_digests, "log") as log:
                    daily_digests.threat_digest()
                    log.assert_called_with("threat: report missing: threat-intel/reports/daily/2026-11-30.md")
                    report_dir.joinpath("2026-11-30.md").write_text(
                        '---\nexcerpt: "Test report"\n---\nReport body\n'
                    )
                    daily_digests.threat_digest()
                    post = Path("_posts/2026-11-30-threat-intel-digest.md")
                    self.assertIn("Report body", post.read_text())
                    report_dir.joinpath("2026-11-30.md").write_text("Updated report")
                    daily_digests.threat_digest()
                    self.assertIn("Report body", post.read_text())
                    log.assert_called_with("threat: post already exists")
            finally:
                os.chdir(previous)


if __name__ == "__main__":
    unittest.main()
