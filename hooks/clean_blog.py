"""Small presentation filters for the Clean Blog layout."""

from html.parser import HTMLParser
import re

from markupsafe import Markup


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


def clean_summary(excerpt):
    # Image-only opening paragraphs should not become giant list thumbnails.
    parser = Paragraphs()
    parser.feed(excerpt.content + (excerpt.more or ""))
    return parser.paragraphs[0] if parser.paragraphs else ""


def clean_body(content):
    # The original article heading is rendered once, over the cover photo.
    return Markup(re.sub(r"<h1\b[^>]*>.*?</h1>\s*", "", content, count=1, flags=re.S))


def on_env(env, **kwargs):
    env.filters["clean_summary"] = clean_summary
    env.filters["clean_body"] = clean_body
    return env


# Material's page.posts contains the full view, before pagination.
def on_page_context(context, page, **kwargs):
    if page.url != "blog/":
        return
    books = []
    for post in page.posts:
        if "Reading Reflections" not in post.config.categories or post.config.draft:
            continue
        meta = post.meta
        title = meta["title"]
        finished = meta.get("finished") or post.config.date.created
        volumes = meta.get("volumes") or [{"title": title}]
        single_book = meta if len(volumes) == 1 else {}
        for number, volume in enumerate(volumes):
            books.append({
                "key": f"{post.file.src_uri}#{number}",
                "section": meta.get("shelf") or "待分類",
                "title": volume["title"],
                "spine": volume.get("spine", ""),
                "word_count": volume.get("word_count") or single_book.get("word_count"),
                "page_count": volume.get("page_count") or single_book.get("page_count"),
                "subtitle": meta.get("subtitle") or "翻閱手札",
                "author": meta.get("book_author", ""),
                "cover": volume.get("cover") or meta.get("book_cover"),
                "published": post.config.date.created.strftime("%Y-%m-%d"),
                "series": f"{title}　卷 {number + 1}" if len(volumes) > 1 else "",
                "genre": "、".join(meta.get("tags") or []) or meta.get("shelf", ""),
                "url": post.url,
                "order": (str(finished), post.url, number),
            })
    context["shelf_books"] = sorted(books, key=lambda book: book["order"])
