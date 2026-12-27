import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export const SITE = {
  title: "看完再說",
  description: "閱讀心得與生活記錄",
  author: "🐟",
  subtitle: "看完也不一定會說😌",
  cover: "/images/blog-cover.png",
};
export const TITLE_SEPARATOR = "  |  ";
export const DOCS_DIR = resolve("../docs");
export const REVIEW_CATEGORY = "閱讀心得";
export const POSTS_PER_PAGE = 10;

export const CATEGORY_SLUGS: Record<string, string> = {
  閱讀心得: "reading-reflections",
  閱讀方法: "reading-methods",
};
export const CATEGORY_DIVIDERS: Record<string, string> = {
  閱讀心得: "orn-c4",
  閱讀方法: "orn-c4",
};

const versions = new Map<string, string>();

/** URL of a file under docs/, versioned by its content. */
export function assetUrl(path: string) {
  let version = import.meta.env.PROD ? versions.get(path) : undefined;
  if (!version) {
    version = createHash("sha256").update(readFileSync(resolve(DOCS_DIR, path))).digest("hex").slice(0, 12);
    versions.set(path, version);
  }
  return `/${path}?v=${version}`;
}
