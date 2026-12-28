// @vitest-environment jsdom
// decodeMailtoValue uses document.createElement, so these tests need a DOM

import { describe, it, expect } from 'vitest';
import { decodeMailtoValue, encodeMailtoValue } from './mailto.js';

describe('decodeMailtoValue', () => {
  it('should decode HTML entities', () => {
    expect(decodeMailtoValue('Cats &amp; Dogs', '')).toBe('Cats & Dogs');
  });

  it('should strip HTML tags but keep their text', () => {
    expect(decodeMailtoValue('<i>E. coli</i> growth', '')).toBe('E. coli growth');
  });

  it('should strip tags that were HTML-encoded', () => {
    expect(decodeMailtoValue('&lt;i&gt;E. coli&lt;/i&gt; growth', '')).toBe('E. coli growth');
  });

  it('should strip tags revealed by removing other tags', () => {
    expect(decodeMailtoValue('<<b>i>Title', '')).toBe('Title');
  });

  it('should keep angle brackets that are not tags', () => {
    expect(decodeMailtoValue('p < 0.05 and q > 1', '')).toBe('p < 0.05 and q > 1');
  });

  it('should collapse whitespace and trim', () => {
    expect(decodeMailtoValue('  A\n\ttitle   here ', '')).toBe('A title here');
  });

  it('should replace straight apostrophes with curly ones', () => {
    expect(decodeMailtoValue("O'Brien", '')).toBe('O’Brien');
  });

  // Apostrophes are swapped before entities are decoded,
  // so an encoded apostrophe stays straight
  it('should keep an HTML-encoded apostrophe straight', () => {
    expect(decodeMailtoValue('O&#39;Brien', '')).toBe("O'Brien");
  });

  // The tag pattern doesn't allow ":" in tag names, so
  // namespaced tags (e.g. JATS or MathML in Crossref titles) are not stripped
  it('should not strip namespaced tags', () => {
    expect(decodeMailtoValue('<jats:italic>E. coli</jats:italic> growth', ''))
      .toBe('<jats:italic>E. coli</jats:italic> growth');
  });

  it.each([
    { scenario: 'an empty string', value: '' },
    { scenario: 'null', value: null },
    { scenario: 'undefined', value: undefined },
    { scenario: 'a number', value: 42 },
  ])('should return the fallback for $scenario', ({ value }) => {
    expect(decodeMailtoValue(value, '[No title found]')).toBe('[No title found]');
  });

  // displayStrategy sets missing values to "N/A" before
  // they reach this function, and "N/A" is a non-empty string, so the fallback
  // text is never used for missing values in practice
  it('should return "N/A" rather than the fallback', () => {
    expect(decodeMailtoValue('N/A', '[No title found]')).toBe('N/A');
  });
});

describe('encodeMailtoValue', () => {
  // Regression tests for #3180 and #3252: unencoded characters cut the
  // mailto body short
  it.each([
    { scenario: 'an ampersand', value: 'Cats & Dogs', result: 'Cats%20%26%20Dogs' },
    { scenario: 'a hash', value: 'Issue #1', result: 'Issue%20%231' },
    { scenario: 'a question mark', value: 'Why?', result: 'Why%3F' },
    { scenario: 'a percent sign', value: '100%', result: '100%25' },
    { scenario: 'an equals sign', value: 'a=b', result: 'a%3Db' },
    { scenario: 'non-ASCII characters', value: 'Zoë', result: 'Zo%C3%AB' },
  ])('should encode $scenario', ({ value, result }) => {
    expect(encodeMailtoValue(value, '')).toBe(result);
  });

  it('should decode HTML entities before encoding', () => {
    expect(encodeMailtoValue('Cats &amp; Dogs', '')).toBe('Cats%20%26%20Dogs');
  });

  it('should encode the curly apostrophe that replaces a straight one', () => {
    expect(encodeMailtoValue("O'Brien", '')).toBe('O%E2%80%99Brien');
  });

  it('should encode the fallback when the value is missing', () => {
    expect(encodeMailtoValue(null, '[No title found]')).toBe('%5BNo%20title%20found%5D');
  });

  // Values are assumed to be plain text, so an
  // already-encoded value is encoded again
  it('should encode an already-encoded value again', () => {
    expect(encodeMailtoValue('Cats%20%26%20Dogs', '')).toBe('Cats%2520%2526%2520Dogs');
  });
});
