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
    ],
  });
};

const BLOCK = "(?:p|h[1-6]|ul|ol|li|pre|blockquote)";
const AFTER_BLOCK_TAG = new RegExp(`(</?${BLOCK}\\b[^>]*>)\\s*\\n\\s*`, "gi");
const BEFORE_BLOCK_TAG = new RegExp(`\\s*\\n\\s*(?=</?${BLOCK}\\b)`, "gi");

/**
 * Safe HTML for a post. Posts are plain text, HTML or both, so line breaks count,
 * except those next to block tags, which already start a new line.
 */
export const postHtml = (content) =>
  sanitizeHtml(
    (content || "")
      .replace(AFTER_BLOCK_TAG, "$1")
      .replace(BEFORE_BLOCK_TAG, "")
      .replace(/\n/g, "<br/>")
  );
