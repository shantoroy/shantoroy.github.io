#!/usr/bin/env python3
"""Keep old addresses working when pages move.

Compares every address of the site at an earlier commit with the current files. An address that
disappeared is added to redirect_from on the page that replaced it: the same file with a new permalink,
the file it was renamed to, or the only page with the same last part (/a/zero-trust/ -> /b/zero-trust/).
Anything left has no new home: it is reported and the script exits with 1.

  python scripts/redirects.py <earlier commit>    e.g. origin/master, before pushing
Every redirect is listed in docs/redirects.md.
"""
import json
import re
import subprocess
import sys

PAGE = re.compile(r"\.(html|md|markdown)$")
SKIP = re.compile(r"^(docs|test|vendor|node_modules|minimal-mistakes|_(?!posts/|pages/))|^[A-Z]+\.md$|/README\.md$|(^|/)\.")
LIST = "docs/redirects.md"
PAGED = "blog/index.html"  # jekyll-paginate copies its front matter to /blog/page2/ and on, so it cannot hold redirects


def git(*args, data=None):
    return subprocess.run(["git", *args], input=data, capture_output=True, check=True).stdout


def front(text):
    m = re.match(r"---[ \t]*\r?\n(.*?\n)---", text, re.S)
    return m.group(1) if m else None


def field(fm, key):
    m = re.search(rf"^{key}:[ \t]*(.*?)[ \t]*$", fm, re.M)
    return m.group(1).split(" #")[0].strip().strip("\"'") if m else ""


def items(fm, key):
    """A front matter value as a list: one value, [a, b] or "- a" lines."""
    one = field(fm, key)
    if one:
        return [x.strip().strip("\"'") for x in one.strip("[]").split(",") if x.strip()]
    m = re.search(rf"^{key}:[ \t]*\r?\n((?:[ \t]*-[ \t].*\n?)+)", fm, re.M)
    return [x.strip().strip("\"'") for x in re.findall(r"^[ \t]*-[ \t]+(.*?)[ \t]*$", m.group(1), re.M)] if m else []


def address(path, text):
    """Where Jekyll serves this file, or None if it doesn't. Follows permalink: /:categories/:title/ in _config.yml."""
    if path.endswith(".pdf"):
        return "/" + path
    fm = front(text)
    if fm is None and path.startswith("_"):
        return None
    fm = fm or ""
    if field(fm, "published") == "false" or path.endswith("404.md"):
        return None
    if field(fm, "permalink"):
        return "/" + field(fm, "permalink").lstrip("/")
    post = re.match(r"_posts/(?:.*/)?\d+-\d+-\d+-(.+)\.\w+$", path)
    if post:
        cats = [re.sub(r"\s+", "-", c.lower()) for c in items(fm, "categories") or field(fm, "category").split()]
        return "/" + "/".join([*cats, post.group(1)]) + "/"
    if path.startswith("_"):
        return None
    return "/" + re.sub(r"(^|/)index\.\w+$", r"\1", path) if "index." in path else "/" + PAGE.sub(".html", path)


def site(files):
    """{address: file} for pages, and {old address: file} for their redirects."""
    pages, old = {}, {}
    for path, text in files.items():
        url = address(path, text)
        if url:
            pages[url] = path
            for r in items(front(text) or "", "redirect_from"):
                old["/" + r.lstrip("/")] = path
    return pages, old


def wanted(path):
    return (PAGE.search(path) and not SKIP.search(path)) or path.endswith(".pdf") and not path.startswith(("_", "docs/", "test/"))


def at_commit(rev):
    names = [n for n in git("ls-tree", "-r", "-z", "--name-only", rev).decode().split("\0") if n and wanted(n)]
    raw, out, i = git("cat-file", "--batch", data="".join(f"{rev}:{n}\n" for n in names).encode()), {}, 0
    for n in names:
        j = raw.index(b"\n", i)
        size = int(raw[i:j].split()[-1])
        out[n], i = raw[j + 1:j + 1 + size].decode("utf-8", "replace"), j + size + 2
    return out


def current():
    names = [n for n in git("ls-files", "-z", "--cached", "--others", "--exclude-standard").decode().split("\0") if n and wanted(n)]
    out = {}
    for n in dict.fromkeys(names):
        try:
            with open(n, encoding="utf-8", errors="replace", newline="") as f:
                out[n] = f.read()
        except FileNotFoundError:
            pass
    return out


def key(url):
    return re.sub(r"\.\w+$", "", url.rstrip("/").rsplit("/", 1)[-1]).lower()


def plan(before, after, renames):
    """({file: [old addresses to add]}, [addresses with no new home])"""
    (was, was_old), (now, now_old) = site(before), site(after)
    add, lost = {}, []
    for url, path in {**was_old, **was}.items():
        if url in now or url in now_old:
            continue
        target = path if path in now.values() else renames.get(path)
        if target not in now.values():
            same = [p for u, p in now.items() if key(u) and key(u) == key(url)]
            target = same[0] if len(same) == 1 else None
        if target and target != PAGED and front(after[target]) is not None:
            add.setdefault(target, []).append(url)
        else:
            lost.append(url)
    return add, lost


def with_redirects(text, urls):
    fm = front(text)
    have = items(fm, "redirect_from")
    new = [*have, *(u for u in urls if u not in have)]
    block = "redirect_from:\n" + "".join(f"  - {json.dumps(u, ensure_ascii=False)}\n" for u in new)
    cut = re.sub(r"^redirect_from:.*\n(?:[ \t]*-[ \t].*\n)*", "", fm, flags=re.M)
    return text.replace(fm, cut + block, 1)


def table(files):
    pages, old = site(files)
    home = {p: u for u, p in pages.items()}
    rows = "".join(f"| `{o}` | `{home[p]}` |\n" for o, p in sorted(old.items()))
    return ("# Moved pages\n\nWritten by `scripts/redirects.py`; edit `redirect_from` in the page instead.\n\n"
            "| Old address | Goes to |\n| --- | --- |\n" + rows)


def main(rev):
    before, after = at_commit(rev), current()
    moved = git("diff", "-M40%", "--diff-filter=R", "--name-status", "-z", rev).decode().split("\0")
    renames = dict(zip(moved[1::3], moved[2::3]))
    add, lost = plan(before, after, renames)
    for path, urls in add.items():
        after[path] = with_redirects(after[path], urls)
        with open(path, "w", encoding="utf-8", newline="") as f:
            f.write(after[path])
        for u in urls:
            print(f"redirect {u} -> {address(path, after[path])}")
    with open(LIST, "w", encoding="utf-8") as f:
        f.write(table(after))
    for u in lost:
        print(f"::error::{u} is gone and has no new home. Add it to redirect_from on the page visitors should see instead.")
    return 1 if lost else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
