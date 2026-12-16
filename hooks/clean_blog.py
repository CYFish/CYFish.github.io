"""Small presentation filters for the Clean Blog layout."""

from functools import cache
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import re

from jinja2 import pass_context
from markupsafe import Markup
from material.plugins.blog.structure import Category
from mkdocs.plugins import event_priority
from PIL import Image


CATEGORY_IDENTIFIERS = {"閱讀心得": "Reading Reflections", "閱讀方法": "Reading Methods"}


class Paragraphs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paragraphs = []
        self.current = None
        self.details_depth = 0

    def handle_starttag(self, tag, attrs):
        if tag == "details":
            self.details_depth += 1
        if tag == "p" and not self.details_depth:
            self.current = []

    def handle_data(self, data):
        if self.current is not None and not self.details_depth:
            self.current.append(data)

    def handle_endtag(self, tag):
        if tag == "details" and self.details_depth:
            self.details_depth -= 1
        if tag == "p" and self.current is not None:
            text = " ".join("".join(self.current).split())
            if text:
                self.paragraphs.append(text)
            self.current = None


def first_text_paragraph(html):
    parser = Paragraphs()
    parser.feed(html)
    return parser.paragraphs[0] if parser.paragraphs else ""


def clean_summary(excerpt):
    # Image-only opening paragraphs should not become giant list thumbnails.
    return first_text_paragraph(excerpt.content + (excerpt.more or ""))


def clean_body(content, divider=""):
    # The original article heading is rendered once, over the cover photo.
    body = re.sub(r"<h1\b[^>]*>.*?</h1>\s*", "", content, count=1, flags=re.S)
    if divider:
        # Markdown renders a thematic break on its own line.
        body = re.sub(r"^<hr\s*/?>[ \t]*$", lambda _match: divider, body, flags=re.M)
    return Markup(body)


def on_config(config):
    blog_config = config.plugins["material/blog"].config
    slugify = blog_config.categories_slugify

    # Use the existing identifiers for URLs and ordering even though the
    # category names in the article metadata are now Chinese.
    def category_slug(name, separator):
        return slugify(CATEGORY_IDENTIFIERS.get(name, name), separator)

    blog_config.categories_slugify = category_slug
    blog_config.categories_sort_by = lambda view: CATEGORY_IDENTIFIERS.get(view.name, view.name)


def on_env(env, files, **kwargs):
    @cache
    def asset_version(path):
        return sha256(files.get_file_from_path(path).content_bytes).hexdigest()[:12]

    @pass_context
    def asset_url(context, path):
        url = env.filters["url"](context, path)
        return f"{url}?v={asset_version(path)}"

    env.filters["asset_url"] = asset_url
    env.filters["clean_summary"] = clean_summary
    env.filters["first_text_paragraph"] = first_text_paragraph
    env.filters["clean_body"] = clean_body
    return env


@event_priority(-60)
def on_page_markdown(markdown, page, **kwargs):
    # Material has already generated paginated headings. Preserve their old
    # fragments as well as the fragment on the first page.
    if not isinstance(page, Category):
        return
    category = page.pages[0] if page.pages else page
    if identifier := CATEGORY_IDENTIFIERS.get(category.name):
        anchor = identifier.lower().replace(" ", "-")
        heading = f"# {category.name}"
        return re.sub(rf"^{re.escape(heading)}[ \t]*(?=\n|$)", f"{heading} {{ #{anchor} }}", markdown, count=1)


def luminance(color):
    channels = [value / 255 for value in color]
    linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4 for value in channels]
    return sum(value * weight for value, weight in zip(linear, (0.2126, 0.7152, 0.0722)))


def contrast(first, second):
    dark, light = sorted((luminance(first), luminance(second)))
    return (light + 0.05) / (dark + 0.05)


def cover_spine_colors(docs_dir, cover):
    if not cover:
        return None, None
    path = (docs_dir / cover).resolve()
    if not path.is_relative_to(docs_dir):
        return None, None
    try:
        with Image.open(path) as source:
            source.thumbnail((48, 48))
            rgba = source.convert("RGBA")
            paper = Image.new("RGBA", rgba.size, "white")
            sample = Image.alpha_composite(paper, rgba).convert("RGB")
            colors = sample.quantize(colors=8).convert("RGB").getcolors(8)
    except (OSError, Image.DecompressionBombError):
        return None, None

    _, cloth = max(colors, key=lambda entry: entry[0] * (255 + max(entry[1]) - min(entry[1])))
    light_ink, dark_ink = (252, 231, 187), (28, 19, 12)
    ink = max((light_ink, dark_ink), key=lambda candidate: contrast(cloth, candidate))
    target = 0 if ink == light_ink else 255
    # Leave a contrast margin for the book's edge shading.
    for amount in range(0, 101, 5):
        adjusted = tuple((channel * (100 - amount) + target * amount) // 100 for channel in cloth)
        if contrast(adjusted, ink) >= 5.5:
            return tuple("#%02x%02x%02x" % color for color in (adjusted, ink))


# Material's page.posts contains the full view, before pagination.
def on_page_context(context, page, config, **kwargs):
    if page.url != "blog/":
        return
    docs_dir = Path(config.docs_dir).resolve()
    books = []
    for post in page.posts:
        if "閱讀心得" not in post.config.categories or post.config.draft:
            continue
        meta = post.meta
        title = meta["title"]
        finished = meta.get("finished") or post.config.date.created
        volumes = meta.get("volumes") or [{"title": title}]
        single_book = meta if len(volumes) == 1 else {}
        for number, volume in enumerate(volumes):
            cover = volume.get("cover") or meta.get("book_cover")
            cloth, ink = cover_spine_colors(docs_dir, cover)
            books.append({
                "key": f"{post.file.src_uri}#{number}",
                "section": meta.get("shelf") or "待分類",
                "title": volume["title"],
                "spine": volume.get("spine", ""),
                "word_count": volume.get("word_count") or single_book.get("word_count"),
                "page_count": volume.get("page_count") or single_book.get("page_count"),
                "subtitle": meta.get("subtitle") or "翻閱手札",
                "author": meta.get("book_author", ""),
                "cover": cover,
                "cover_cloth": cloth,
                "cover_ink": ink,
                "published": post.config.date.created.strftime("%Y-%m-%d"),
                "series": f"{title}　卷 {number + 1}" if len(volumes) > 1 else "",
                "genre": "、".join(meta.get("tags") or []) or meta.get("shelf", ""),
                "url": post.url,
                "order": (str(finished), post.url, number),
            })
    context["shelf_books"] = sorted(books, key=lambda book: book["order"])
