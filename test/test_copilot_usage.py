import json
import subprocess
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import daily_ai_security_digest
import threat_intel


class CopilotUsageTests(unittest.TestCase):
    def test_shared_runner_uses_lightweight_model_and_reports_credits(self):
        usage_file = None

        def run(command, **kwargs):
            nonlocal usage_file
            self.assertEqual(command[command.index("--model") + 1], "gpt-6-luna")
            self.assertIn("--available-tools=", command)
            usage_file = Path(command[command.index("--usage-output-file") + 1])
            usage_file.write_text(json.dumps({"totalNanoAiu": 125000000, "aiCreditsStatus": "complete"}))
            return subprocess.CompletedProcess(command, 0, stdout="  summary  ", stderr="")

        with patch.object(threat_intel.subprocess, "run", side_effect=run), \
             patch.object(threat_intel, "log") as log:
            self.assertEqual(threat_intel.run_copilot("example"), "summary")
        log.assert_called_once_with("ai usage: model=gpt-6-luna credits=0.125000 status=complete")
        self.assertFalse(usage_file.exists())

    def test_missing_usage_is_reported_without_hiding_model_failure(self):
        failure = subprocess.CalledProcessError(1, ["copilot"])
        with patch.object(threat_intel.subprocess, "run", side_effect=failure), \
             patch.object(threat_intel, "log") as log:
            with self.assertRaises(subprocess.CalledProcessError):
                threat_intel.run_copilot("example")
        self.assertIn("AI credit usage unavailable", log.call_args.args[0])

    def test_failed_call_still_reports_partial_usage(self):
        def run(command, **kwargs):
            usage_file = Path(command[command.index("--usage-output-file") + 1])
            usage_file.write_text(json.dumps({"totalNanoAiu": 30000000, "aiCreditsStatus": "partial"}))
            raise subprocess.CalledProcessError(1, command)

        with patch.object(threat_intel.subprocess, "run", side_effect=run), \
             patch.object(threat_intel, "log") as log:
            with self.assertRaises(subprocess.CalledProcessError):
                threat_intel.run_copilot("example")
        log.assert_called_once_with("ai usage: model=gpt-6-luna credits=0.030000 status=partial")

    def test_daily_ai_security_digest_uses_shared_runner(self):
        with patch.object(daily_ai_security_digest, "run_copilot", return_value="x" * 200) as run:
            self.assertEqual(daily_ai_security_digest.summarize([]), "x" * 200)
        run.assert_called_once()


if __name__ == "__main__":
    unittest.main()
