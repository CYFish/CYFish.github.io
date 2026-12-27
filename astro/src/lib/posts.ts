import { getCollection, type CollectionEntry } from "astro:content";
import { CATEGORY_SLUGS, POSTS_PER_PAGE } from "./site";

export type Post = CollectionEntry<"posts">;

const taipeiDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
});

/** YYYY-MM-DD in Taipei, for date-only and full timestamps alike. */
export const formatDate = (date: Date) => taipeiDate.format(date);

export const postPath = (post: Post) =>
  `${formatDate(post.data.date.created).replaceAll("-", "/")}/${post.data.slug}`;
export const postUrl = (post: Post) => `/blog/${postPath(post)}/`;

export function categoryUrl(name: string) {
  const slug = CATEGORY_SLUGS[name];
  if (!slug) throw new Error(`Add a URL name for the category "${name}" in src/lib/site.ts`);
  return `/blog/category/${slug}/`;
}

/** Published posts, newest first; same-day posts keep their file order. */
export async function getPosts() {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  return posts.sort((a, b) =>
    b.data.date.created.getTime() - a.data.date.created.getTime() || (a.id < b.id ? -1 : 1));
}

export interface PostPage { posts: Post[]; base: string; current: number; last: number }

export const pageUrl = (base: string, page: number) => (page === 1 ? base : `${base}page/${page}/`);

/** Splits a list into pages; the first one lives at the base URL itself. */
export function paginatePosts(posts: Post[], base: string): PostPage[] {
  const last = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  return Array.from({ length: last }, (_, index) => ({
    posts: posts.slice(index * POSTS_PER_PAGE, (index + 1) * POSTS_PER_PAGE),
    base,
    current: index + 1,
    last,
  }));
}

/** Route parameter for the part of a list URL after its base. */
export const pageParam = ({ current }: PostPage) => (current === 1 ? undefined : `page/${current}`);

export function groupPosts(posts: Post[], keysOf: (post: Post) => string[]) {
  const groups = new Map<string, Post[]>();
  for (const post of posts)
    for (const key of new Set(keysOf(post))) groups.set(key, [...(groups.get(key) ?? []), post]);
  return groups;
}

export const postYear = (post: Post) => formatDate(post.data.date.created).slice(0, 4);

/** Anchor on the topic index, e.g. 推理／犯罪小說 → tag:推理犯罪小說. */
export const tagAnchor = (tag: string) =>
  "tag:" + tag.normalize("NFC").replace(/[^\p{L}\p{N}\p{M}_\s-]/gu, "").trim().toLowerCase().replace(/\s/g, "-");

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decodeEntities(text: string) {
  return text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (match, hex, dec, name) =>
    hex ? String.fromCodePoint(parseInt(hex, 16))
      : dec ? String.fromCodePoint(Number(dec))
      : ENTITIES[name] ?? match);
}

/** First non-empty paragraph as plain text, ignoring collapsed blocks and images. */
export function firstTextParagraph(html = "") {
  const visible = html.replace(/<details\b[\s\S]*?<\/details>/g, "");
  for (const [, paragraph] of visible.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
    const text = decodeEntities(paragraph.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
    if (text) return text;
  }
  return "";
}

/** Whole article as searchable text: image captions included, spoilers and the title left out. */
export function plainText(html = "") {
  return decodeEntities(html
    .replace(/<h1\b[\s\S]*?<\/h1>/, "")
    .replace(/<button\b[^>]*\bspoiler\b[\s\S]*?<\/button>/g, "⋯⋯")
    // Astro keeps local images as a JSON attribute until the page is rendered.
    .replace(/<img __ASTRO_IMAGE_="([^"]*)"[^>]*>/g, (_match, json) => ` ${JSON.parse(decodeEntities(json)).alt ?? ""} `)
    .replace(/<img\b[^>]*\balt="([^"]*)"[^>]*>/g, " $1 ")
    .replace(/<\/?(?:p|li|ul|ol|h\d|blockquote|t[dhr]|table|br|hr|div)\b[^>]*>/g, " ")
    .replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

export function truncate(text: string, length: number) {
  const characters = Array.from(text);
  return characters.length > length ? characters.slice(0, length - 1).join("") + "…" : text;
}
