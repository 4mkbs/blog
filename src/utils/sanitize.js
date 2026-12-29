import DOMPurify from "dompurify";

/**
 * Sanitize HTML content to prevent XSS attacks
 * @param {string} content - HTML content to sanitize
 * @returns {string} - Sanitized HTML
 */
export const sanitizeHtml = (content) => {
  if (!content) return "";
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: [
      "b",
      "i",
      "em",
      "strong",
      "p",
      "br",
      "a",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "ul",
      "ol",
      "li",
      "img",
      "code",
      "pre",
      "blockquote",
      "u",
      "s",
      "hr",
    ],
    // No style or class: with those, a post could cover the whole page with a false one
    ALLOWED_ATTR: ["href", "src", "alt", "title", "start"],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
};

// These patterns never look at the same text twice, so no post can make them slow
const BLOCK = "(?:p|h[1-6]|ul|ol|li|pre|blockquote|hr)";
const AFTER_BLOCK_TAG = new RegExp(`(</?${BLOCK}\\b[^<>]*>)(\\s+)`, "gi");
const BEFORE_BLOCK_TAG = new RegExp(`(\\s+)(</?${BLOCK}\\b)?`, "gi");

const PRE_END = "</pre>";

/** Splits into [text, code, text, code, ...]. A code block that never ends counts as text. */
const splitCode = (content) => {
  const parts = [];
  const lower = content.toLowerCase();
  const start = /<pre\b/g;
  let from = 0;
  for (let match = start.exec(lower); match; match = start.exec(lower)) {
    const end = lower.indexOf(PRE_END, match.index);
    if (end < 0) break;
    parts.push(content.slice(from, match.index), content.slice(match.index, end + PRE_END.length));
    from = end + PRE_END.length;
    start.lastIndex = from;
  }
  return [...parts, content.slice(from)];
};

/**
 * Safe HTML for a post. Posts are plain text, HTML or both, so line breaks count,
 * except those next to block tags, which already start a new line. Code blocks
 * keep their line breaks as they are.
 */
export const postHtml = (content) => {
  const parts = splitCode(content || "");
  const html = parts
    .map((part, i) => (i % 2 ? `<pre>${i}</pre>` : part))
    .join("")
    .replace(AFTER_BLOCK_TAG, (all, tag, space) => (space.includes("\n") ? tag : all))
    .replace(BEFORE_BLOCK_TAG, (all, space, tag) => (tag && space.includes("\n") ? tag : all))
    .replace(/\n/g, "<br/>")
    .replace(/<pre>(\d+)<\/pre>/g, (_, i) => parts[i]);
  return sanitizeHtml(html);
};

const HAS_BLOCK_TAG = new RegExp(`<${BLOCK}\\b`, "i");

/** The same for the text editor, where an empty line starts a new paragraph. */
export const editorHtml = (content) => {
  if (!content || HAS_BLOCK_TAG.test(content)) return postHtml(content);
  return content
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${postHtml(paragraph.trim())}</p>`)
    .join("");
};
