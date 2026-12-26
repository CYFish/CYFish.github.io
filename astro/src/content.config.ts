import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const count = z.number().int().positive().nullish();

const posts = defineCollection({
  loader: glob({
    base: "../docs/blog/posts",
    pattern: "**/*.md",
    // Keep the file path as the id; the bookshelf arrangement is seeded by it.
    generateId: ({ entry }) => entry,
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    date: z.union([
      z.object({ created: z.coerce.date(), updated: z.coerce.date().nullish() }),
      z.coerce.date().transform((created) => ({ created, updated: undefined })),
    ]),
    subtitle: z.string().nullish(),
    description: z.string().nullish(),
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).nullish().transform((tags) => tags ?? []),
    draft: z.boolean().default(false),
    book_author: z.string().nullish(),
    book_translator: z.string().nullish(),
    book_publisher: z.string().nullish(),
    book_cover: z.string().nullish(),
    finished: z.coerce.date().nullish(),
    shelf: z.string().nullish(),
    word_count: count,
    page_count: count,
    volumes: z.array(z.object({
      title: z.string(),
      spine: z.string().nullish(),
      cover: z.string().nullish(),
      word_count: count,
      page_count: count,
    })).nullish(),
  }),
});

export const collections = { posts };
