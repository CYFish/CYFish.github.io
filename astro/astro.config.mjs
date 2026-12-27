import { writeFile } from "node:fs/promises";
import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import remarkCjkFriendly from "remark-cjk-friendly";

const site = "https://cyfish.github.io";

/** Lists every built page except the 404 page in sitemap.xml. */
const sitemap = {
  name: "sitemap",
  hooks: {
    "astro:build:done": async ({ dir, pages }) => {
      const urls = pages.map(({ pathname }) => pathname).filter((path) => !path.startsWith("404")).sort()
        .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>\n`);
      await writeFile(new URL("sitemap.xml", dir),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`);
    },
  },
};

export default defineConfig({
  site,
  // "always" makes the dev server replace our 404 page with its own when the final slash is missing.
  trailingSlash: "ignore",
  integrations: [sitemap],
  markdown: {
    processor: unified({
      // Keep straight quotes and "..." exactly as written in the articles.
      smartypants: false,
      // Standard Markdown leaves **粗體。**文字 unformatted next to Chinese punctuation.
      remarkPlugins: [remarkCjkFriendly],
    }),
  },
  // Articles and shared assets live in ../docs.
  vite: { server: { fs: { allow: [".."] } } },
});
