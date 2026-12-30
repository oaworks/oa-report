import { describe, it, expect } from 'vitest';
import { escapeQueryValue, unescapeQueryValue, normaliseFieldId } from './query.js';

// String.raw keeps backslashes literal, so String.raw`a\b` is the three characters a, \, b

describe('escapeQueryValue', () => {
  it.each([
    { scenario: 'a straight apostrophe', value: "Katherine L O'Brien" },
    { scenario: 'a curly apostrophe', value: 'Michelle L. O’Brien' },
    { scenario: 'accents and a hyphen', value: 'Eva Pérez-Martín' },
    { scenario: 'a curly apostrophe and a diaeresis', value: 'Maïna L’Azou' },
    { scenario: 'a non-ASCII hyphen', value: 'Xavier Sáez‐Llorens' },
  ])('should leave a name with $scenario unchanged', ({ value }) => {
    expect(escapeQueryValue(value)).toBe(value);
  });

  it('should escape double quotes', () => {
    expect(escapeQueryValue('"Andama Adinani"')).toBe(String.raw`\"Andama Adinani\"`);
  });

  it('should escape backslashes', () => {
    expect(escapeQueryValue('Irreversibility across a nonreciprocal ${\\cal PT}$-symmetry-breaking phase transition'))
      .toBe('Irreversibility across a nonreciprocal ${\\\\cal PT}$-symmetry-breaking phase transition');
  });

  it('should escape a backslash before a quote without merging them', () => {
    expect(escapeQueryValue(String.raw`A note on G\"odel`)).toBe(String.raw`A note on G\\\"odel`);
  });

  it('should convert numbers to strings', () => {
    expect(escapeQueryValue(2026)).toBe('2026');
  });

  it.each([
    { scenario: 'null', value: null },
    { scenario: 'undefined', value: undefined },
  ])('should return an empty string for $scenario', ({ value }) => {
    expect(escapeQueryValue(value)).toBe('');
  });
});

describe('unescapeQueryValue', () => {
  it('should unescape double quotes', () => {
    expect(unescapeQueryValue(String.raw`\"Andama Adinani\"`)).toBe('"Andama Adinani"');
  });

  it('should unescape backslashes', () => {
    expect(unescapeQueryValue('Irreversibility across a nonreciprocal ${\\\\cal PT}$-symmetry-breaking phase transition'))
      .toBe('Irreversibility across a nonreciprocal ${\\cal PT}$-symmetry-breaking phase transition');
  });

  it.each([
    { scenario: 'null', value: null },
    { scenario: 'undefined', value: undefined },
  ])('should return an empty string for $scenario', ({ value }) => {
    expect(unescapeQueryValue(value)).toBe('');
  });

  // Filters are escaped into the URL's ?q= and unescaped when the page reloads,
  // so a value must come back exactly as it went in
  it.each([
    { scenario: 'a straight apostrophe', value: "Katherine L O'Brien" },
    { scenario: 'a curly apostrophe', value: 'Michelle L. O’Brien' },
    { scenario: 'accents and a hyphen', value: 'Eva Pérez-Martín' },
    { scenario: 'a curly apostrophe and a diaeresis', value: 'Maïna L’Azou' },
    { scenario: 'a non-ASCII hyphen', value: 'Xavier Sáez‐Llorens' },
    { scenario: 'double quotes', value: '"Andama Adinani"' },
    { scenario: 'a backslash', value: 'Irreversibility across a nonreciprocal ${\\cal PT}$-symmetry-breaking phase transition' },
    { scenario: 'a backslash before a quote', value: String.raw`A note on G\"odel` },
    { scenario: 'a quote before a backslash', value: String.raw`The "\alpha" parameter` },
    { scenario: 'two backslashes before a quote', value: String.raw`Phase diagram\\"revisited"` },
  ])('should reverse escapeQueryValue for a value with $scenario', ({ value }) => {
    expect(unescapeQueryValue(escapeQueryValue(value))).toBe(value);
  });
});

describe('normaliseFieldId', () => {
  it.each([
    { scenario: 'a plain field', id: 'title', result: 'title' },
    { scenario: 'a supplements prefix', id: 'supplements.apc_cost', result: 'apc_cost' },
    { scenario: 'a supplements prefix and an org suffix', id: 'supplements.grantid__bmgf', result: 'grantid' },
    { scenario: 'a _pct suffix', id: 'open_access_pct', result: 'open_access' },
    { scenario: 'all three together', id: 'supplements.is_compliant__bmgf_pct', result: 'is_compliant' },
  ])('should normalise $scenario', ({ id, result }) => {
    expect(normaliseFieldId(id)).toBe(result);
  });

  it.each([
    { scenario: '"supplements." not at the start', id: 'source.supplements', result: 'source.supplements' },
    { scenario: '"_pct" not at the end', id: 'free_to_read_pct_change', result: 'free_to_read_pct_change' },
  ])('should keep $scenario', ({ id, result }) => {
    expect(normaliseFieldId(id)).toBe(result);
  });

  it('should convert numbers to strings', () => {
    expect(normaliseFieldId(2026)).toBe('2026');
  });

  it.each([
    { scenario: 'an empty string', id: '' },
    { scenario: 'null', id: null },
    { scenario: 'undefined', id: undefined },
  ])('should return an empty string for $scenario', ({ id }) => {
    expect(normaliseFieldId(id)).toBe('');
  });
});
