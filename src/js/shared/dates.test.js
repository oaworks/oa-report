import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { makeDateReadable, formatDateToISO } from './dates.js';

// USER_LOCALE comes from the browser's languages, so fix it to make the output predictable
vi.mock('../constants/formatting.js', async (importOriginal) => ({
  ...(await importOriginal()),
  USER_LOCALE: 'en-US',
}));

// Dates in the app are UTC midnight (API dates like "2026-01-01" and createDate()).
// Running in a time zone behind UTC means a local-time bug would show the previous day.
const originalTimeZone = process.env.TZ;

beforeAll(() => {
  process.env.TZ = 'America/Los_Angeles';
  if (new Date('2026-01-01').getDate() !== 31) {
    throw new Error('Time zone was not applied, so these tests would not catch local-time bugs');
  }
});

afterAll(() => {
  process.env.TZ = originalTimeZone;
});

// Values are real dates from OA.Report: published dates and an invoice date from
// the works API, a date range from a report URL, and ALL_TIME_START_DATE

describe('makeDateReadable', () => {
  it('should format a published date', () => {
    expect(makeDateReadable(new Date('2026-05-06'))).toBe('May 6, 2026');
  });

  it('should format an invoice date', () => {
    expect(makeDateReadable(new Date('2022-05-10'))).toBe('May 10, 2022');
  });

  it.each([
    { scenario: 'the first day of a year', date: '2026-01-01', result: 'Jan 1, 2026' },
    { scenario: 'the last day of a year', date: '2025-12-31', result: 'Dec 31, 2025' },
  ])('should show the UTC date, not the local one, for $scenario', ({ date, result }) => {
    expect(makeDateReadable(new Date(date))).toBe(result);
  });

  it('should format a date made with Date.UTC, as createDate does', () => {
    expect(makeDateReadable(new Date(Date.UTC(1980, 0, 1)))).toBe('Jan 1, 1980');
  });

  // displayStrategy passes new Date("N/A") when an action has no date
  it('should return "Invalid Date" for a missing date', () => {
    expect(makeDateReadable(new Date('N/A'))).toBe('Invalid Date');
  });
});

describe('formatDateToISO', () => {
  it.each([
    { scenario: 'the start of a date range', date: Date.UTC(2018, 0, 1), result: '2018-01-01' },
    { scenario: 'the end of a date range', date: Date.UTC(2018, 11, 31), result: '2018-12-31' },
    { scenario: 'the all-time start date', date: Date.UTC(1980, 0, 1), result: '1980-01-01' },
  ])('should format $scenario', ({ date, result }) => {
    expect(formatDateToISO(new Date(date))).toBe(result);
  });

  it('should keep the UTC date when the local time zone is behind UTC', () => {
    expect(formatDateToISO(new Date('2026-01-01'))).toBe('2026-01-01');
  });

  it('should throw for an invalid date', () => {
    expect(() => formatDateToISO(new Date('N/A'))).toThrow(RangeError);
  });
});
