// =================================================
// shared/dates.js
// Date formatting helpers
// =================================================

import { READABLE_DATE_OPTIONS, USER_LOCALE } from '../constants/formatting.js';

/**
 * Format a date object into a human-readable string using the user’s locale,
 * explicitly formatted as UTC to ensure consistency across different time zones.
 * By formatting dates like this, we avoid pitfalls of local timezone adjustments,
 * ensuring that the date displayed is the same date as intended,
 * regardless of the user’s local time zone settings.
 *
 * @param {Date} date - The date object to format.
 * @returns {string} The localised and UTC-formatted date string.
 */
export function makeDateReadable(date) {
  const optionsWithUTC = { ...READABLE_DATE_OPTIONS, timeZone: 'UTC' };
  return date.toLocaleDateString(USER_LOCALE, optionsWithUTC);
}

/**
 * Formats a Date object into an ISO 8601-formatted string representing the date portion only
 * The time portion is removed by splitting the ISO string at 'T' and taking the first part,
 * which corresponds to the date. This format is often used in querying ElasticSearch.
 *
 * @param {Date} date - The date to format into an ISO 8601 date string.
 * @returns {string} The ISO 8601 formatted date string.
 */
export function formatDateToISO(date) {
  return date.toISOString().split('T')[0];
}
