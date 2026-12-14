"""Check the generated site without contacting external websites."""

from collections import Counter
from datetime import date, datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re

import yaml


ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


def read_metadata(path):
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        raise ValueError(f"Missing YAML metadata: {path.relative_to(ROOT)}")
    return yaml.safe_load(text.split("---", 2)[1])


class LocalReferences(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []
        self.ids = set()
        self.spines = Counter()

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "a" and "data-spine" in data:
            self.spines[data.get("href")] += 1
        for key, value in attrs:
            if key == "id" and value:
                self.ids.add(value)
            if value and ((tag == "a" and key == "href") or key in ("src", "data-cover")
                          or (tag == "link" and key == "href")):
                self.references.append(value)


def check_site():
    errors = []
    posts = sorted((ROOT / "docs/blog/posts").rglob("*.md"))
    if not SITE.joinpath("index.html").is_file() or not posts:
        raise SystemExit("Build the site first: uv run mkdocs build --strict")

    expected_urls = set()
    expected_spines = Counter()
    for path in posts:
        meta = read_metadata(path)
        published = meta.get("date")
        if isinstance(published, dict):
            published = published.get("created")
        slug = meta.get("slug", "")
        if not isinstance(published, (date, datetime)):
            errors.append(f"Missing or invalid date: {path.relative_to(ROOT)}")
            continue
        if not isinstance(slug, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            errors.append(f"Use a lowercase, hyphen-separated slug: {path.relative_to(ROOT)}")
            continue
        url = f"blog/{published:%Y/%m/%d}/{slug}/"
        if url in expected_urls:
            errors.append(f"Duplicate post URL: {url}")
        expected_urls.add(url)
        if "Reading Reflections" in meta.get("categories", []) and not meta.get("draft"):
            expected_spines[url.removeprefix("blog/")] = len(meta.get("volumes") or [None])
        if not SITE.joinpath(url, "index.html").is_file():
            errors.append(f"Missing published post: {url}")

    html_files = list(SITE.rglob("*.html"))
    html_info = {}
    for page in html_files:
        parser = LocalReferences()
        parser.feed(page.read_text(encoding="utf-8"))
        html_info[page.resolve()] = parser

    shelf = html_info[(SITE / "blog/index.html").resolve()].spines
    if shelf != expected_spines:
        errors.append(f"Bookshelf links missing {expected_spines - shelf}, unexpected {shelf - expected_spines}")

    for page in html_files:
        parser = html_info[page.resolve()]
        for value in parser.references:
            parsed = urlsplit(value)
            if parsed.scheme or parsed.netloc or not (parsed.path or parsed.fragment):
                continue
            if not parsed.path:
                target = page
            else:
                target = ((SITE / unquote(parsed.path).lstrip("/")) if parsed.path.startswith("/")
                          else page.parent / unquote(parsed.path))
            target = target.resolve()
            if not target.is_relative_to(SITE.resolve()):
                errors.append(f"Reference outside site: {page.relative_to(SITE)} → {value}")
                continue
            if target.is_dir():
                target /= "index.html"
            if not target.is_file():
                errors.append(f"Broken local reference: {page.relative_to(SITE)} → {value}")
            elif parsed.fragment and target in html_info:
                if unquote(parsed.fragment) not in html_info[target].ids:
                    errors.append(f"Missing anchor: {page.relative_to(SITE)} → {value}")

    searchable_files = html_files + [SITE / "sitemap.xml", SITE / "search/search_index.json"]
    published_text = "\n".join(p.read_text(encoding="utf-8") for p in searchable_files if p.exists())
    for draft in (ROOT / "drafts").rglob("*.md"):
        meta = read_metadata(draft)
        for field in ("title", "slug"):
            value = meta.get(field)
            if value and value in published_text:
                errors.append(f"Draft {field} found in published output: {draft.relative_to(ROOT)}")

    if SITE.joinpath("drafts").exists() or SITE.joinpath("feeds").exists():
        errors.append("Unexpected drafts or legacy feeds in site output")
    if errors:
        raise SystemExit("\n".join(sorted(set(errors))))
    print(f"Checked {len(posts)} posts, {len(html_files)} HTML pages, local links/images, and draft exclusion.")


if __name__ == "__main__":
    check_site()
