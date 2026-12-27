import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from threat_intel import clean, fm, intro, md_safe  # noqa: E402
from seo_static import liquid_safe, u  # noqa: E402


class MdSafeTest(unittest.TestCase):
    def test_raw_html_is_escaped(self):
        out = md_safe('via <script>alert(1)</script> or <img src=x onerror=alert(1)>')
        self.assertNotIn("<script", out)
        self.assertNotIn("<img", out)

    def test_autolinks_are_kept(self):
        self.assertEqual(md_safe("- <https://nvd.nist.gov/x?a=1>"), "- <https://nvd.nist.gov/x?a=1>")

    def test_liquid_is_neutralized(self):
        for text in ("{{ site }}", "{% include x %}", "{{{a}}}"):
            out = md_safe(text)
            self.assertNotIn("{{", out)
            self.assertNotIn("{%", out)

    def test_only_web_links_survive(self):
        out = md_safe("[a](javascript:alert(1)) [b](data:text/html,x) [c]( JaVaScRiPt:x) "
                      "[ok](https://a.b/c) [site](/threat-intel/) [anchor](#top)")
        self.assertNotIn("javascript", out.lower())
        self.assertNotIn("data:", out)
        self.assertIn("[ok](https://a.b/c)", out)
        self.assertIn("[site](/threat-intel/)", out)
        self.assertIn("[anchor](#top)", out)
        self.assertEqual(md_safe("[x]: javascript:alert(1)"), "[x]: #")

    def test_idempotent(self):
        text = "a < b {{param}} <x> [l](javascript:1)"
        self.assertEqual(md_safe(md_safe(text)), md_safe(text))

    def test_clean_decodes_before_stripping_tags(self):
        self.assertEqual(clean("&lt;script&gt;alert(1)&lt;/script&gt; Fish &amp; chips"), "alert(1) Fish & chips")

    def test_seo_static_helpers(self):
        self.assertNotIn("{{", liquid_safe("{{{x}}}"))
        self.assertEqual(u("javascript:alert(1)"), "#")
        self.assertEqual(u("//evil.example"), "#")
        self.assertEqual(u("https://a.b/?q=1&r"), "https://a.b/?q=1&amp;r")


class IntroTest(unittest.TestCase):
    POST = ("*Auto-generated digest from the [Hub](/ai-sec-hub/). Check the sources.*\n\n## Overview\n\n"
            "Attackers used **AI agents** in [two campaigns](https://a.b/c) against CVE_2026_1 systems, and defenders responded "
            "with new guardrails, wider logging and faster patching.\n\n## Story\n\nNot this one.")

    def test_skips_disclaimer_and_headings(self):
        out = intro(self.POST)
        self.assertTrue(out.startswith("Attackers used AI agents in two campaigns against CVE_2026_1"))
        self.assertNotIn("Not this one", out)
        self.assertNotRegex(out, r"[*\[\]]")

    def test_long_text_is_cut_at_a_sentence(self):
        out = intro("This sentence is repeated to be long. " * 40)
        self.assertLessEqual(len(out), 401)
        self.assertTrue(out.endswith("long."))

    def test_falls_back_when_there_is_no_paragraph(self):
        self.assertEqual(intro("## Only\n\n- a list", "Fallback"), "Fallback")

    def test_front_matter_stays_on_one_line(self):
        self.assertEqual(len(fm(excerpt=intro('He said "hi" to everyone\nin the room, twice: it was a long and "quoted" day.')).strip().splitlines()), 3)

if __name__ == "__main__":
    unittest.main()
