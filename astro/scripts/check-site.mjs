/** Check the generated site without contacting external websites. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { parse } from "parse5";
import { parse as parseYaml } from "yaml";

const ROOT = resolve(import.meta.dirname, "../..");
const SITE = join(ROOT, "astro/dist");
const POSTS = join(ROOT, "docs/blog/posts");
const errors = new Set();

const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
const isDirectory = (path) => statSync(path, { throwIfNoEntry: false })?.isDirectory() ?? false;
const read = (path) => readFileSync(path, "utf8");
const filesIn = (folder, extension) => existsSync(folder)
  ? readdirSync(folder, { recursive: true }).filter((name) => extname(name) === extension).sort().map((name) => join(folder, name))
  : [];

function readMetadata(path) {
  const yaml = read(path).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  if (yaml === undefined) throw new Error(`Missing YAML metadata: ${relative(ROOT, path)}`);
  return parseYaml(yaml, { customTags: ["timestamp"] }) ?? {};
}

const taipeiDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
});

/** Post URLs and bookshelf links the articles should produce. */
function expectedPosts(paths) {
  const urls = new Set();
  const spines = new Map();
  for (const path of paths) {
    const meta = readMetadata(path);
    const source = relative(ROOT, path);
    const published = meta.date?.created ?? meta.date;
    if (!(published instanceof Date) || Number.isNaN(published.getTime())) {
      errors.add(`Missing or invalid date: ${source}`);
      continue;
    }
    if (typeof meta.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) {
      errors.add(`Use a lowercase, hyphen-separated slug: ${source}`);
      continue;
    }
    const url = `/blog/${taipeiDate.format(published).replaceAll("-", "/")}/${meta.slug}/`;
    if (urls.has(url)) errors.add(`Duplicate post URL: ${url}`);
    urls.add(url);
    if (!meta.draft && meta.categories?.includes("閱讀心得")) spines.set(url, meta.volumes?.length || 1);
    if (!isFile(join(SITE, url, "index.html"))) errors.add(`Missing published post: ${url}`);
  }
  return spines;
}

/** Links, anchor ids, and bookshelf spines on one page. */
function inspectPage(path) {
  const page = { references: [], ids: new Set(), spines: new Map() };
  const visit = (node) => {
    const attributes = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
    const { href, id, src } = attributes;
    if (id) page.ids.add(id);
    if (node.tagName === "a" && "data-spine" in attributes) page.spines.set(href, (page.spines.get(href) ?? 0) + 1);
    if (["a", "link"].includes(node.tagName)) page.references.push(href);
    page.references.push(src, attributes["data-cover"]);
    for (const child of [...(node.childNodes ?? []), ...(node.content?.childNodes ?? [])]) visit(child);
  };
  visit(parse(read(path)));
  page.references = page.references.filter(Boolean);
  return page;
}

function checkReference(path, value, pages) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) return;
  const [, rawPath, rawFragment] = value.match(/^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/s);
  if (!rawPath && !rawFragment) return;
  const pathname = decodeURIComponent(rawPath);
  let target = path;
  if (pathname) target = pathname.startsWith("/") ? join(SITE, pathname) : resolve(dirname(path), pathname);
  const reference = `${relative(SITE, path)} → ${value}`;
  if (target !== SITE && !target.startsWith(SITE + sep)) {
    errors.add(`Reference outside site: ${reference}`);
    return;
  }
  if (isDirectory(target)) target = join(target, "index.html");
  if (!isFile(target)) errors.add(`Broken local reference: ${reference}`);
  else if (rawFragment && pages.has(target) && !pages.get(target).ids.has(decodeURIComponent(rawFragment))) {
    errors.add(`Missing anchor: ${reference}`);
  }
}

const posts = filesIn(POSTS, ".md");
if (!isFile(join(SITE, "index.html")) || !posts.length) {
  console.error("Build the site first: npm run build --prefix astro");
  process.exit(1);
}

const expectedSpines = expectedPosts(posts);
const pages = new Map(filesIn(SITE, ".html").map((path) => [path, inspectPage(path)]));

const spines = pages.get(join(SITE, "blog/index.html"))?.spines ?? new Map();
for (const url of new Set([...expectedSpines.keys(), ...spines.keys()])) {
  const [expected, found] = [expectedSpines.get(url) ?? 0, spines.get(url) ?? 0];
  if (expected !== found) errors.add(`Bookshelf links to ${url}: expected ${expected}, found ${found}`);
}

for (const [path, { references }] of pages) {
  for (const value of references) checkReference(path, value, pages);
}

const published = [...pages.keys(), join(SITE, "sitemap.xml"), join(SITE, "search-index.json")]
  .filter(isFile).map(read).join("\n");
for (const path of filesIn(join(ROOT, "drafts"), ".md")) {
  const meta = readMetadata(path);
  for (const field of ["title", "slug"]) {
    if (meta[field] && published.includes(meta[field])) {
      errors.add(`Draft ${field} found in published output: ${relative(ROOT, path)}`);
    }
  }
}
if (existsSync(join(SITE, "drafts")) || existsSync(join(SITE, "feeds"))) {
  errors.add("Unexpected drafts or legacy feeds in site output");
}

if (errors.size) {
  console.error([...errors].sort().join("\n"));
  process.exit(1);
}
console.log(`Checked ${posts.length} posts, ${pages.size} HTML pages, local links/images, and draft exclusion.`);
