"""Prepare bookshelf volumes and their spine colors for the blog landing page."""

from pathlib import Path

from PIL import Image


REVIEW_CATEGORY = "閱讀心得"
DEFAULT_SHELF_SECTION = "待分類"
DEFAULT_CARD_SUBTITLE = "翻閱手札"
COVER_SAMPLE_SIZE = (48, 48)
COVER_PALETTE_SIZE = 8
SPINE_INK_COLORS = ((252, 231, 187), (28, 19, 12))
# Leave a contrast margin for the book's edge shading.
MIN_SPINE_CONTRAST = 5.5


def relative_luminance(color):
    channels = [value / 255 for value in color]
    linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4 for value in channels]
    return sum(value * weight for value, weight in zip(linear, (0.2126, 0.7152, 0.0722)))


def contrast_ratio(first, second):
    dark, light = sorted((relative_luminance(first), relative_luminance(second)))
    return (light + 0.05) / (dark + 0.05)


def spine_colors_from_cover(docs_dir, cover):
    if not cover:
        return None, None
    path = (docs_dir / cover).resolve()
    if not path.is_relative_to(docs_dir):
        return None, None
    try:
        with Image.open(path) as source:
            source.thumbnail(COVER_SAMPLE_SIZE)
            rgba = source.convert("RGBA")
            paper = Image.new("RGBA", rgba.size, "white")
            sample = Image.alpha_composite(paper, rgba).convert("RGB")
            colors = sample.quantize(colors=COVER_PALETTE_SIZE).convert("RGB").getcolors(COVER_PALETTE_SIZE)
    except (OSError, Image.DecompressionBombError):
        return None, None

    _, cloth = max(colors, key=lambda entry: entry[0] * (255 + max(entry[1]) - min(entry[1])))
    ink = max(SPINE_INK_COLORS, key=lambda candidate: contrast_ratio(cloth, candidate))
    target = 0 if ink == SPINE_INK_COLORS[0] else 255
    for mix_percent in range(0, 101, 5):
        adjusted = tuple(
            (channel * (100 - mix_percent) + target * mix_percent) // 100 for channel in cloth
        )
        if contrast_ratio(adjusted, ink) >= MIN_SPINE_CONTRAST:
            return tuple("#%02x%02x%02x" % color for color in (adjusted, ink))


# Material's page.posts contains the full view, before pagination.
def on_page_context(context, page, config, **kwargs):
    if page.url != "blog/":
        return
    docs_dir = Path(config.docs_dir).resolve()
    shelf_volumes = []
    for post in page.posts:
        if REVIEW_CATEGORY not in post.config.categories or post.config.draft:
            continue
        metadata = post.meta
        article_title = metadata["title"]
        published = post.config.date.created
        finished = metadata.get("finished") or published
        volumes = metadata.get("volumes") or [{"title": article_title}]
        has_multiple_volumes = len(volumes) > 1
        book_defaults = {} if has_multiple_volumes else metadata
        for index, volume in enumerate(volumes):
            cover = volume.get("cover") or metadata.get("book_cover")
            cloth, ink = spine_colors_from_cover(docs_dir, cover)
            shelf_volumes.append({
                "key": f"{post.file.src_uri}#{index}",
                "section": metadata.get("shelf") or DEFAULT_SHELF_SECTION,
                "title": volume["title"],
                "spine": volume.get("spine", ""),
                "word_count": volume.get("word_count") or book_defaults.get("word_count"),
                "page_count": volume.get("page_count") or book_defaults.get("page_count"),
                "subtitle": metadata.get("subtitle") or DEFAULT_CARD_SUBTITLE,
                "author": metadata.get("book_author", ""),
                "cover": cover,
                "cover_cloth": cloth,
                "cover_ink": ink,
                "published": published.strftime("%Y-%m-%d"),
                "series": f"{article_title}　卷 {index + 1}" if has_multiple_volumes else "",
                "genre": "、".join(metadata.get("tags") or []) or metadata.get("shelf", ""),
                "url": post.url,
                "order": (str(finished), post.url, index),
            })
    context["shelf_books"] = sorted(shelf_volumes, key=lambda volume: volume["order"])
