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
  });
};

const BLOCK = "(?:p|h[1-6]|ul|ol|li|pre|blockquote|hr)";
const AFTER_BLOCK_TAG = new RegExp(`(</?${BLOCK}\\b[^>]*>)\\s*\\n\\s*`, "gi");
const BEFORE_BLOCK_TAG = new RegExp(`\\s*\\n\\s*(?=</?${BLOCK}\\b)`, "gi");

const CODE_BLOCK = /<pre\b[\s\S]*?<\/pre>/gi;

/**
 * Safe HTML for a post. Posts are plain text, HTML or both, so line breaks count,
 * except those next to block tags, which already start a new line. Code blocks
 * keep their line breaks as they are.
 */
export const postHtml = (content) => {
  const code = [];
  const html = (content || "")
    .replace(CODE_BLOCK, (block) => `<pre>${code.push(block) - 1}</pre>`)
    .replace(AFTER_BLOCK_TAG, "$1")
    .replace(BEFORE_BLOCK_TAG, "")
    .replace(/\n/g, "<br/>")
    .replace(/<pre>(\d+)<\/pre>/g, (_, i) => code[i]);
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
