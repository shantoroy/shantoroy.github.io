import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import redirects as r  # noqa: E402

POST = '---\ntitle: "A"\ncategories:\n  - Raspberry Pi\n---\nBody\n'


class RedirectTests(unittest.TestCase):
    def test_addresses(self):
        for path, text, url in [
            ("_posts/2023-01-02-Some-Post.md", POST, "/raspberry-pi/Some-Post/"),
            ("_posts/2023-01-02-x.md", '---\npermalink: "/ai/2023/"\n---\n', "/ai/2023/"),
            ("labs/index.html", "---\nlayout: null\n---\n", "/labs/"),
            ("index.html", "", "/"),
            ("a/b.html", "", "/a/b.html"),
            ("resume/docs/cv.pdf", "", "/resume/docs/cv.pdf"),
            ("_posts/2023-01-02-x.md", "---\npublished: false\n---\n", None),
        ]:
            self.assertEqual(r.address(path, text), url, path)

    def test_moves_are_redirected(self):
        page = "---\nlayout: null\n---\n"
        before = {"lab/index.html": page, "genai/index.html": page, "_posts/2023-01-02-x.md": POST, "old/index.html": page}
        after = {"labs/index.html": page, "resources/genai/index.html": page,
                 "_posts/2023-01-02-x.md": POST.replace("Raspberry Pi", "IoT")}
        add, lost = r.plan(before, after, {"lab/index.html": "labs/index.html"})
        self.assertEqual(add, {"labs/index.html": ["/lab/"], "resources/genai/index.html": ["/genai/"],
                               "_posts/2023-01-02-x.md": ["/raspberry-pi/x/"]})
        self.assertEqual(lost, ["/old/"])

    def test_a_second_move_keeps_the_first_address(self):
        before = {"b/index.html": "---\nredirect_from: /a/\n---\n"}
        after = {"c/index.html": "---\nlayout: null\n---\n"}
        add, lost = r.plan(before, after, {"b/index.html": "c/index.html"})
        self.assertEqual((sorted(add["c/index.html"]), lost), (["/a/", "/b/"], []))

    def test_nothing_to_do_when_the_redirect_is_there(self):
        before = {"a/index.html": "---\nlayout: null\n---\n"}
        after = {"b/index.html": "---\nredirect_from:\n  - /a/\n---\n"}
        self.assertEqual(r.plan(before, after, {}), ({}, []))

    def test_front_matter_is_kept(self):
        for text in (POST, "---\nredirect_from: /one/\ntitle: x\n---\nBody\n", "---\nredirect_from:\n  - /one/\ntitle: x\n---\nBody\n"):
            out = r.with_redirects(text, ["/two/"])
            self.assertIn("/two/", r.items(r.front(out), "redirect_from"))
            self.assertEqual("/one/" in text, "/one/" in r.items(r.front(out), "redirect_from"))
            self.assertIn("title:", r.front(out))
            self.assertTrue(out.endswith("---\nBody\n"))
            self.assertEqual(len(re.findall("^redirect_from:", out, re.M)), 1)


if __name__ == "__main__":
    unittest.main()
