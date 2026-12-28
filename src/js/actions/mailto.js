// =================================================
// actions/mailto.js
// Helpers for building mailto drafts for Actions
// Kept free of imports so they can be unit tested
// =================================================

/**
 * Converts a value into plain text for a mailto draft: decodes HTML entities,
 * strips HTML tags, collapses whitespace and swaps straight apostrophes for
 * curly ones.
 *
 * @param {*} value - The value to convert. Used only if it's a non-empty string.
 * @param {string} fallback - Text to use when value is empty or not a string.
 * @returns {string} The plain-text value.
 */
export function decodeMailtoValue(value, fallback) {
  const resolvedValue = typeof value === "string" && value.length > 0 ? value : fallback;
  const textarea = document.createElement("textarea");
  textarea.innerHTML = resolvedValue.replaceAll("\'", "’");
  let plainText = textarea.value;
  let previousText;
  do {
    previousText = plainText;
    plainText = plainText.replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(\s[^>]*)?\/?>/g, "");
  } while (plainText !== previousText);
  return plainText
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Converts a value to plain text (see decodeMailtoValue) and URL-encodes it.
 * Templates are already URL-encoded, so values must be too
 * (e.g. & or # in a title would cut the body short).
 *
 * @param {*} value - The value to convert.
 * @param {string} fallback - Text to use when value is empty or not a string.
 * @returns {string} The URL-encoded plain-text value.
 */
export function encodeMailtoValue(value, fallback) {
  return encodeURIComponent(decodeMailtoValue(value, fallback));
}
