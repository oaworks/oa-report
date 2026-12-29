import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { makeDateReadable, formatDateToISO, changeDays } from './dates.js';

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

describe('changeDays', () => {
  it.each([
    { scenario: 'move the start of a date range back a day', days: -1, date: Date.UTC(2018, 0, 1), result: '2017-12-31T00:00:00.000Z' },
    { scenario: 'move the end of a date range forward a day', days: 1, date: Date.UTC(2018, 11, 31), result: '2019-01-01T00:00:00.000Z' },
    { scenario: 'move the all-time start date back a day', days: -1, date: Date.UTC(1980, 0, 1), result: '1979-12-31T00:00:00.000Z' },
  ])('should $scenario', ({ days, date, result }) => {
    expect(changeDays(days, new Date(date)).toISOString()).toBe(result);
  });

  it('should not change the date it is given', () => {
    const date = new Date(Date.UTC(2018, 11, 31));
    changeDays(1, date);

    expect(date.toISOString()).toBe('2018-12-31T00:00:00.000Z');
  });

  // Regression tests for #4042: daylight saving changes must not affect the result
  it('should move to the next date when clocks go forward', () => {
    expect(changeDays(1, new Date(Date.UTC(2026, 2, 8))).toISOString()).toBe('2026-03-09T00:00:00.000Z');
  });

  it('should add exactly one day when clocks go back', () => {
    expect(changeDays(1, new Date(Date.UTC(2026, 10, 1))).toISOString()).toBe('2026-11-02T00:00:00.000Z');
  });

  it('should go back exactly one day across clocks going forward', () => {
    expect(changeDays(-1, new Date(Date.UTC(2026, 2, 9))).toISOString()).toBe('2026-03-08T00:00:00.000Z');
  });
});
