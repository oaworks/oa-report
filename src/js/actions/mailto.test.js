// @vitest-environment jsdom
// decodeMailtoValue uses document.createElement, so these tests need a DOM

import { describe, it, expect } from 'vitest';
import { decodeMailtoValue, encodeMailtoValue, fillMailtoTemplate } from './mailto.js';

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

describe('fillMailtoTemplate', () => {
  const createAction = (overrides) => ({
    DOI: '10.1234/abc',
    title: 'A title',
    author_email_name: 'Jane Doe',
    email: 'ENCRYPTED_EMAIL',
    ...overrides,
  });

  it('should fill a template with the action’s values', () => {
    const template = '{email}?subject=Ref%3A%20{doi}&body=Dear%20{author_email_name}%2C%20%E2%80%9C{title}%E2%80%9D';

    expect(fillMailtoTemplate(template, createAction())).toBe(
      '{email}?subject=Ref%3A%2010.1234%2Fabc&body=Dear%20Jane%20Doe%2C%20%E2%80%9CA%20title%E2%80%9D'
    );
  });

  // Regression test for the bug fixed in 12acf2a0: {email} was replaced with
  // the encrypted address before decryptEmail could fill it in
  it('should leave {email} in place for decryptEmail to fill', () => {
    const result = fillMailtoTemplate('{email}?body=Reply%20to%20{email}', createAction());

    expect(result).toBe('{email}?body=Reply%20to%20{email}');
    expect(result).not.toContain('ENCRYPTED_EMAIL');
  });

  it('should fill {doi} from the action’s DOI', () => {
    expect(fillMailtoTemplate('{doi}', createAction({ DOI: '10.5555/xyz' }))).toBe('10.5555%2Fxyz');
  });

  it('should replace every occurrence of a placeholder', () => {
    expect(fillMailtoTemplate('{doi}%20{doi}', createAction())).toBe('10.1234%2Fabc%2010.1234%2Fabc');
  });

  it('should encode characters in values that would cut the body short', () => {
    expect(fillMailtoTemplate('{title}', createAction({ title: 'Cats & Dogs #1' })))
      .toBe('Cats%20%26%20Dogs%20%231');
  });

  it.each([
    { placeholder: '{title}', field: 'title', result: '%5BNo%20title%20found%5D' },
    { placeholder: '{doi}', field: 'DOI', result: '%5BNo%20DOI%20found%5D' },
    { placeholder: '{author_email_name}', field: 'author_email_name', result: '%5BNo%20author%E2%80%99s%20name%20found%5D' },
  ])('should use the fallback for $placeholder when its value is missing', ({ placeholder, field, result }) => {
    expect(fillMailtoTemplate(placeholder, createAction({ [field]: undefined }))).toBe(result);
  });

  it('should fill any other placeholder that matches a string value', () => {
    expect(fillMailtoTemplate('{journal}', createAction({ journal: 'Nature' }))).toBe('Nature');
  });

  it('should fill placeholders for supplements keys', () => {
    const action = createAction({ 'supplements.host_venue.display_name': 'Zenodo' });

    expect(fillMailtoTemplate('{supplements.host_venue.display_name}', action)).toBe('Zenodo');
  });

  it('should leave placeholders without a matching value in place', () => {
    expect(fillMailtoTemplate('{unknown}', createAction())).toBe('{unknown}');
  });

  it('should leave placeholders for non-string values in place', () => {
    expect(fillMailtoTemplate('{apc_cost}', createAction({ apc_cost: 1500 }))).toBe('{apc_cost}');
  });

  it('should replace straight apostrophes in the template with curly ones', () => {
    expect(fillMailtoTemplate("We'd%20like", createAction())).toBe('We’d%20like');
  });
});
