"""Fast, offline checks for the public demo paths and their HTML."""
from html.parser import HTMLParser
from pathlib import Path
import unittest
from urllib.parse import urljoin, urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
DEMOS = sorted(ROOT.glob("demos/*/index.html"))


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def all(self, name):
        return [attrs for tag, attrs in self.tags if tag == name]

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


class DemoChecks(unittest.TestCase):
    def test_findable(self):
        home = Page(ROOT / "en/index.html")
        hrefs = {urlsplit(urljoin("/en/", a.get("href", ""))).path.lstrip("/") for a in home.all("a")}
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertTrue(DEMOS)
        for path in DEMOS:
            with self.subTest(demo=path.parent.name):
                url = path.parent.relative_to(ROOT).as_posix() + "/"
                self.assertIn(url, hrefs)
                self.assertIn("https://prinny2.github.io/" + url, readme)

    def test_structure(self):
        for path in [ROOT / "index.html", ROOT / "en/index.html", *DEMOS]:
            with self.subTest(page=path.relative_to(ROOT)):
                p = Page(path)
                self.assertTrue(p.all("html")[0].get("lang"))
                for tag in ("title", "main", "h1"):
                    self.assertEqual(len(p.all(tag)), 1, tag)
                self.assertTrue(any(m.get("name") == "viewport" for m in p.all("meta")))
                for img in p.all("img"):
                    self.assertIn("alt", img, img.get("src"))
                ids = [a["id"] for _, a in p.tags if "id" in a]
                self.assertEqual(len(ids), len(set(ids)), "Duplicate HTML id")
                for _, attrs in p.tags:
                    for key in ("aria-labelledby", "aria-describedby"):
                        for target in attrs.get(key, "").split():
                            self.assertIn(target, ids, key)

    def test_local_files(self):
        for path in [ROOT / "index.html", ROOT / "en/index.html", *DEMOS]:
            p = Page(path)
            for tag, attrs in p.tags:
                key = "href" if tag in ("link", "a") else "src"
                url = urlsplit(attrs.get(key, ""))
                if url.scheme or url.netloc or not url.path:
                    continue
                with self.subTest(page=path.relative_to(ROOT), url=url.path):
                    base = ROOT if url.path.startswith("/") else path.parent
                    target = (base / unquote(url.path.lstrip("/"))).resolve()
                    self.assertIn(ROOT, target.parents if target != ROOT else [ROOT])
                    if target.is_dir():
                        target /= "index.html"
                    self.assertTrue(target.is_file(), str(target))


if __name__ == "__main__":
    unittest.main()
