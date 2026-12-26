import type { APIRoute } from "astro";
import { getPosts, plainText, postUrl } from "../lib/posts";

/** Everything the search dialog needs; it is downloaded when a reader opens it. */
export const GET: APIRoute = async () => {
  const posts = await getPosts();
  return Response.json(posts.map((post) => {
    const { data } = post;
    return {
      url: postUrl(post),
      title: data.title,
      keywords: [data.subtitle, data.book_author, data.book_translator, data.book_publisher,
        ...data.tags, ...data.categories, ...(data.volumes ?? []).map((volume) => volume.title)]
        .filter(Boolean).join(" · "),
      text: plainText(post.rendered?.html),
    };
  }));
};
