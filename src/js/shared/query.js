// =================================================
// shared/query.js
// Helpers for Elasticsearch query strings and field IDs
// =================================================

/**
 * Escapes a value for safe use inside a quoted query string.
 *
 * @param {string|number} value
 * @returns {string}
 */
export function escapeQueryValue(value) {
  const stringValue = String(value ?? "");

  return stringValue
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');
}

/**
 * Converts escaped quoted-query text back into its literal value.
 *
 * @param {string|number} value
 * @returns {string}
 */
export function unescapeQueryValue(value) {
  const stringValue = String(value ?? "");

  return stringValue
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

/**
 * Normalises ES field IDs to the human-friendly keys used for labels.
 * - strips "supplements." prefix
 * - removes any org suffix after "__"
 * - removes trailing "_pct"
 * @param {string} id
 * @returns {string}
 */
export function normaliseFieldId(id) {
  if (!id) return '';
  return String(id)
    .replace(/^supplements\./, '')
    .replace(/__.*/, '')
    .replace(/_pct$/, '');
}
