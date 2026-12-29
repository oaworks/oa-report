// =================================================
// actions/mailto.js
// Helpers for building mailto drafts for Actions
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

/**
 * Fills an org's mailto template with an action's values. Each {key}
 * placeholder is replaced with the URL-encoded value of action[key].
 * {email} is left in place, to be filled with the decrypted address when the
 * draft is opened (see decryptEmail).
 *
 * @param {string} template - The URL-encoded mailto template, e.g.
 *   "{email}?subject=...&body=Dear%20{author_email_name}...".
 * @param {Object} action - The action's values, keyed by placeholder name.
 * @returns {string} The filled-in template.
 */
export function fillMailtoTemplate(template, action) {
  let filled = template.replaceAll("\'", "’");
  filled = filled.replaceAll("{doi}", encodeMailtoValue(action.DOI, "[No DOI found]"));
  filled = filled.replaceAll("{author_email_name}", encodeMailtoValue(action.author_email_name, "[No author’s name found]"));
  filled = filled.replaceAll("{title}", encodeMailtoValue(action.title, "[No title found]"));
  for (const key in action) {
    if (key !== "email" && typeof action[key] === "string") filled = filled.replaceAll("{" + key + "}", encodeMailtoValue(action[key], ""));
  }
  return filled;
}
