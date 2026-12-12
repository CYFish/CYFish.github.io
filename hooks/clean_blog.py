"""Small presentation filters for the Clean Blog layout."""

from html.parser import HTMLParser
import re

from markupsafe import Markup


class Paragraphs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paragraphs = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag == "p":
            self.current = []

    def handle_data(self, data):
        if self.current is not None:
            self.current.append(data)

    def handle_endtag(self, tag):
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
