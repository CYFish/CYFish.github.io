"""Render blog text and preserve the established URLs for categories."""

from functools import cache
from hashlib import sha256
from html.parser import HTMLParser
import re

from jinja2 import pass_context
from markupsafe import Markup
from material.plugins.blog.structure import Category
from mkdocs.plugins import event_priority


CATEGORY_URL_NAMES = {"閱讀心得": "Reading Reflections", "閱讀方法": "Reading Methods"}


class BodyParagraphs(HTMLParser):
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
    parser = BodyParagraphs()
    parser.feed(html)
    return parser.paragraphs[0] if parser.paragraphs else ""


def excerpt_summary(excerpt):
    # Image-only opening paragraphs should not become giant list thumbnails.
    return first_text_paragraph(excerpt.content + (excerpt.more or ""))


def article_body(content, divider=""):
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
        return slugify(CATEGORY_URL_NAMES.get(name, name), separator)

    blog_config.categories_slugify = category_slug
    blog_config.categories_sort_by = lambda view: CATEGORY_URL_NAMES.get(view.name, view.name)


def on_env(env, files, **kwargs):
    @cache
    def asset_version(path):
        return sha256(files.get_file_from_path(path).content_bytes).hexdigest()[:12]

    @pass_context
    def asset_url(context, path):
        url = env.filters["url"](context, path)
        return f"{url}?v={asset_version(path)}"

    env.filters["asset_url"] = asset_url
    env.filters["excerpt_summary"] = excerpt_summary
    env.filters["first_text_paragraph"] = first_text_paragraph
    env.filters["article_body"] = article_body
    return env


@event_priority(-60)
def on_page_markdown(markdown, page, **kwargs):
    # Material has already generated paginated headings. Preserve their old
    # fragments as well as the fragment on the first page.
    if not isinstance(page, Category):
        return
    category = page.pages[0] if page.pages else page
    if identifier := CATEGORY_URL_NAMES.get(category.name):
        anchor = identifier.lower().replace(" ", "-")
        heading = f"# {category.name}"
        return re.sub(rf"^{re.escape(heading)}[ \t]*(?=\n|$)", f"{heading} {{ #{anchor} }}", markdown, count=1)
