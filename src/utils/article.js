import { postHtml } from "./sanitize";

const WORDS_PER_MINUTE = 200;
const MIN_HEADINGS = 3;

export const readingMinutes = (content = "") => {
  const words = content.replace(/<[^<>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};

/** The safe HTML of a post, and its headings for a table of contents (none for short posts). */
export const articleOf = (content) => {
  const { body } = new DOMParser().parseFromString(postHtml(content), "text/html");
  body.querySelectorAll("img").forEach((img) => img.setAttribute("loading", "lazy"));
  // Tells search engines not to reward links that people add only for that
  body.querySelectorAll("a").forEach((link) => link.setAttribute("rel", "ugc nofollow noopener"));
  const headings = [...body.querySelectorAll("h2, h3")].filter((h) => h.textContent.trim());
  if (headings.length < MIN_HEADINGS) return { html: body.innerHTML, headings: [] };
  return {
    headings: headings.map((heading, i) => {
      heading.id = `section-${i + 1}`;
      return { id: heading.id, text: heading.textContent, sub: heading.tagName === "H3" };
    }),
    html: body.innerHTML,
  };
};
