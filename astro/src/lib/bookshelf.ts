import { resolve, sep } from "node:path";
import sharp from "sharp";
import { formatDate, postUrl, type Post } from "./posts";
import { DOCS_DIR, REVIEW_CATEGORY } from "./site";

type Color = [number, number, number];

const DEFAULT_SHELF_SECTION = "待分類";
const DEFAULT_CARD_SUBTITLE = "翻閱手札";
const COVER_SAMPLE_SIZE = 48;
const COVER_PALETTE_SIZE = 8;
const SPINE_INK_COLORS: Color[] = [[252, 231, 187], [28, 19, 12]];
// Leave a contrast margin for the book's edge shading.
const MIN_SPINE_CONTRAST = 5.5;

function relativeLuminance(color: Color) {
  const [r, g, b] = color.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
function contrastRatio(first: Color, second: Color) {
  const [a, b] = [relativeLuminance(first), relativeLuminance(second)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * Median cut with the same rules as Pillow, which chose the existing spine colors:
 * split the most populated box along its widest channel, weighted by perceived brightness,
 * then count each pixel toward its nearest palette color.
 */
function palette(pixels: Color[]) {
  const channelRanges = (box: Color[]) => [77, 150, 29].map((weight, channel) => {
    const values = box.map((pixel) => pixel[channel]);
    return weight * (Math.max(...values) - Math.min(...values));
  });
  const boxes = [pixels];
  while (boxes.length < COVER_PALETTE_SIZE) {
    const box = boxes.filter((item) => Math.max(...channelRanges(item)) > 0).sort((a, b) => b.length - a.length)[0];
    if (!box) break;
    const ranges = channelRanges(box);
    const channel = ranges.indexOf(Math.max(...ranges));
    const sorted = [...box].sort((a, b) => b[channel] - a[channel]);
    // Pixels sharing the middle value stay together, unless that would leave a box empty.
    const middleValue = sorted[(sorted.length - 1) >> 1][channel];
    let middle = sorted.findIndex((pixel) => pixel[channel] < middleValue);
    if (middle < 0) middle = sorted.findIndex((pixel) => pixel[channel] === middleValue);
    boxes.splice(boxes.indexOf(box), 1, sorted.slice(0, middle), sorted.slice(middle));
  }
  const entries = boxes.map((box) => ({
    count: 0,
    color: [0, 1, 2].map((channel) =>
      Math.round(box.reduce((sum, pixel) => sum + pixel[channel], 0) / box.length)) as Color,
  }));
  const distance = (a: Color, b: Color) => a.reduce((sum, value, channel) => sum + (value - b[channel]) ** 2, 0);
  for (const pixel of pixels) {
    entries.reduce((best, entry) =>
      distance(entry.color, pixel) < distance(best.color, pixel) ? entry : best).count++;
  }
  return entries;
}

async function spineColorsFromCover(cover?: string | null) {
  if (!cover) return {};
  const path = resolve(DOCS_DIR, cover);
  if (!path.startsWith(DOCS_DIR + sep)) return {};
  let data: Buffer;
  try {
    data = await sharp(path)
      .resize(COVER_SAMPLE_SIZE, COVER_SAMPLE_SIZE, { fit: "inside", withoutEnlargement: true, kernel: "cubic", fastShrinkOnLoad: false })
      .flatten({ background: "white" }).toColourspace("srgb").raw().toBuffer();
  } catch {
    console.warn(`[bookshelf] Cannot read cover: ${cover}`);
    return {};
  }
  const pixels: Color[] = [];
  for (let i = 0; i < data.length; i += 3) pixels.push([data[i], data[i + 1], data[i + 2]]);

  // Prefer colors that are both common and saturated.
  const weight = ({ count, color }: { count: number; color: Color }) =>
    count * (255 + Math.max(...color) - Math.min(...color));
  const cloth = palette(pixels).reduce((best, entry) => (weight(entry) > weight(best) ? entry : best)).color;
  const [light, dark] = SPINE_INK_COLORS;
  const ink = contrastRatio(cloth, light) >= contrastRatio(cloth, dark) ? light : dark;
  const target = ink === light ? 0 : 255;
  const hex = (color: Color) => "#" + color.map((value) => value.toString(16).padStart(2, "0")).join("");
  for (let mix = 0; mix <= 100; mix += 5) {
    const adjusted = cloth.map((channel) => Math.floor((channel * (100 - mix) + target * mix) / 100)) as Color;
    if (contrastRatio(adjusted, ink) >= MIN_SPINE_CONTRAST) return { cloth: hex(adjusted), ink: hex(ink) };
  }
  return {};
}

export async function getShelfBooks(posts: Post[]) {
  const books = await Promise.all(posts
    .filter((post) => post.data.categories.includes(REVIEW_CATEGORY))
    .flatMap((post) => {
      const { data } = post;
      const published = formatDate(data.date.created);
      const volumes: Partial<NonNullable<typeof data.volumes>[number]>[] =
        data.volumes?.length ? data.volumes : [{ title: data.title }];
      const isSeries = volumes.length > 1;
      return volumes.map(async (volume, index) => {
        const cover = volume.cover || data.book_cover;
        const { cloth, ink } = await spineColorsFromCover(cover);
        return {
          key: `blog/posts/${post.id}#${index}`,
          section: data.shelf || DEFAULT_SHELF_SECTION,
          title: volume.title ?? data.title,
          spine: volume.spine ?? "",
          wordCount: volume.word_count ?? (isSeries ? undefined : data.word_count),
          pageCount: volume.page_count ?? (isSeries ? undefined : data.page_count),
          subtitle: data.subtitle || DEFAULT_CARD_SUBTITLE,
          author: data.book_author ?? "",
          cover: cover ? `/${cover}` : undefined,
          cloth,
          ink,
          published,
          series: isSeries ? `${data.title}　卷 ${index + 1}` : "",
          genre: data.tags.join("、") || data.shelf || "",
          url: postUrl(post),
          // Books without a finish date follow those finished that same day.
          order: `${data.finished ? formatDate(data.finished) : `${published}~`}|${postUrl(post)}|${String(index).padStart(3, "0")}`,
        };
      });
    }));
  return books.sort((a, b) => (a.order < b.order ? -1 : 1));
}
