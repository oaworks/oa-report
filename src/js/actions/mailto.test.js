// @vitest-environment jsdom
// decodeMailtoValue uses document.createElement, so these tests need a DOM

import { describe, it, expect } from 'vitest';
import { decodeMailtoValue, encodeMailtoValue, fillMailtoTemplate } from './mailto.js';

describe('decodeMailtoValue', () => {
  it('should decode HTML entities', () => {
    expect(decodeMailtoValue('The ubiquity of data &amp; communication: A double-edged sword for disparities', ''))
      .toBe('The ubiquity of data & communication: A double-edged sword for disparities');
  });

  it('should strip HTML tags but keep their text', () => {
    expect(decodeMailtoValue('A Re‐annotation of the <i>Saccharomyces cerevisiae</i> Genome', ''))
      .toBe('A Re‐annotation of the Saccharomyces cerevisiae Genome');
  });

  // Tags are removed without adding a space in their place
  it('should join words either side of a tag with no spaces around it', () => {
    expect(decodeMailtoValue('Fine-grained descending control of steering in walking<i>Drosophila</i>', ''))
      .toBe('Fine-grained descending control of steering in walkingDrosophila');
  });

  it('should strip tags that were HTML-encoded', () => {
    expect(decodeMailtoValue('&lt;i&gt;Plasmodium falciparum&lt;/i&gt; parasite prevalence in East Africa: A Review', ''))
      .toBe('Plasmodium falciparum parasite prevalence in East Africa: A Review');
  });

  it('should strip tags revealed by removing other tags', () => {
    expect(decodeMailtoValue('<<i>i>Drosophila</i> courtship song', '')).toBe('Drosophila courtship song');
  });

  it('should keep angle brackets that are not tags', () => {
    expect(decodeMailtoValue('Respiratory pathogens detected in children aged <5 years hospitalized with severe respiratory illness, South Africa, 2017', ''))
      .toBe('Respiratory pathogens detected in children aged <5 years hospitalized with severe respiratory illness, South Africa, 2017');
  });

  it('should keep an HTML-encoded angle bracket that is not a tag', () => {
    expect(decodeMailtoValue('Flow analysis and sorting of microchromosomes (&lt;3 Mb)', ''))
      .toBe('Flow analysis and sorting of microchromosomes (<3 Mb)');
  });

  it('should collapse whitespace and trim', () => {
    expect(decodeMailtoValue('Evaluation of methods for the prediction of membrane spanning\n  regions', ''))
      .toBe('Evaluation of methods for the prediction of membrane spanning regions');
  });

  // Regression test for #3961: a straight apostrophe cut the email body short
  it('should replace straight apostrophes with curly ones', () => {
    expect(decodeMailtoValue("Opening the door to the full scope of midwifery practice: Midwives' experiences of implementing continuity of care in Ethiopia", ''))
      .toBe('Opening the door to the full scope of midwifery practice: Midwives’ experiences of implementing continuity of care in Ethiopia');
  });

  // Apostrophes are swapped before entities are decoded,
  // so an encoded apostrophe stays straight
  it('should keep an HTML-encoded apostrophe straight', () => {
    expect(decodeMailtoValue('Introduction: Weimar&apos;s Queer Visual Cultures', ''))
      .toBe("Introduction: Weimar's Queer Visual Cultures");
  });

  // Entities are decoded once, so a double-encoded one stays encoded
  it('should decode a double-encoded entity only once', () => {
    expect(decodeMailtoValue('A genome wide RNAI screen by time lapse microscopy in order to identify mitotic genes &amp;#x2014; computational aspects and challenges', ''))
      .toBe('A genome wide RNAI screen by time lapse microscopy in order to identify mitotic genes &#x2014; computational aspects and challenges');
  });

  // The tag pattern doesn't allow ":" in tag names, so
  // namespaced tags (e.g. MathML in Crossref titles) are not stripped
  it('should not strip namespaced tags', () => {
    expect(decodeMailtoValue('Dark-sector seeded solution to the strong \n<mml:math xmlns:mml="http://www.w3.org/1998/Math/MathML" display="inline"><mml:mi>C</mml:mi><mml:mi>P</mml:mi></mml:math>\n problem', ''))
      .toBe('Dark-sector seeded solution to the strong <mml:math xmlns:mml="http://www.w3.org/1998/Math/MathML" display="inline"><mml:mi>C</mml:mi><mml:mi>P</mml:mi></mml:math> problem');
  });

  it.each([
    { scenario: 'an empty string', value: '' },
    { scenario: 'null', value: null },
    { scenario: 'undefined', value: undefined },
    { scenario: 'a number', value: 2026 },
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
    { scenario: 'an ampersand', value: 'The ubiquity of data &amp; communication: A double-edged sword for disparities', encoded: 'data%20%26%20communication' },
    { scenario: 'a hash', value: 'Peer Review #2 of "Development, factor structure and application of the Dog Obesity Risk and Appetite (DORA) questionnaire (v0.1)"', encoded: 'Review%20%232%20of%20%22Development' },
    { scenario: 'a question mark', value: 'Access to care for poor children. Separate and unequal?', encoded: 'unequal%3F' },
    { scenario: 'a percent sign', value: 'Fine mapping in the MHC region accounts for 18% additional genetic risk for celiac disease', encoded: '18%25%20additional' },
    { scenario: 'an equals sign', value: 'A genome-wide association study identifies genetic variants associated with hip pain in the UK Biobank cohort (N=221,127)', encoded: '(N%3D221%2C127)' },
    { scenario: 'a backslash', value: 'Irreversibility across a nonreciprocal ${\\cal PT}$-symmetry-breaking phase transition', encoded: '%24%7B%5Ccal%20PT%7D%24' },
    { scenario: 'non-ASCII characters', value: 'Eva Pérez-Martín', encoded: 'Eva%20P%C3%A9rez-Mart%C3%ADn' },
  ])('should encode $scenario', ({ value, encoded }) => {
    expect(encodeMailtoValue(value, '')).toContain(encoded);
  });

  it('should encode a whole value', () => {
    expect(encodeMailtoValue('Access to care for poor children. Separate and unequal?', ''))
      .toBe('Access%20to%20care%20for%20poor%20children.%20Separate%20and%20unequal%3F');
  });

  it('should decode HTML entities before encoding', () => {
    const result = encodeMailtoValue('The ubiquity of data &amp; communication: A double-edged sword for disparities', '');

    expect(result).toContain('data%20%26%20communication');
    expect(result).not.toContain('%26amp%3B');
  });

  it('should encode the curly apostrophe that replaces a straight one', () => {
    expect(encodeMailtoValue("Opening the door to the full scope of midwifery practice: Midwives' experiences of implementing continuity of care in Ethiopia", ''))
      .toContain('Midwives%E2%80%99%20experiences');
  });

  it('should encode the fallback when the value is missing', () => {
    expect(encodeMailtoValue(null, '[No title found]')).toBe('%5BNo%20title%20found%5D');
  });

  // Values are assumed to be plain text, so an
  // already-encoded value is encoded again
  it('should encode an already-encoded value again', () => {
    expect(encodeMailtoValue('Separate%20and%20unequal%3F', '')).toBe('Separate%2520and%2520unequal%253F');
  });
});

describe('fillMailtoTemplate', () => {
  const createAction = (overrides) => ({
    DOI: '10.64898/2026.08.06.743418',
    title: 'Protective pan-betacoronavirus neutralizing antibodies by vaccination',
    author_email_name: 'Dr. Wilson',
    journal: 'bioRxiv (Cold Spring Harbor Laboratory)',
    email: '9f2c41e7a0b35d86c1e4f7a29b0d3c58e6a1f4b72d9c0e3a',
    ...overrides,
  });

  it('should fill a template with the action’s values', () => {
    const template = 'subject=Gates%20Foundation%20Open%20Access%20compliance%20required%20ref%3A{doi}&body=Dear%20{author_email_name}%2C%0D%0DThank%20you%20for%20posting%20your%20preprint%2C%20%E2%80%9C{title}%E2%80%9D%2C%20on%20{supplements.host_venue.display_name}';
    const action = createAction({ 'supplements.host_venue.display_name': 'biorxiv' });

    expect(fillMailtoTemplate(template, action)).toBe(
      'subject=Gates%20Foundation%20Open%20Access%20compliance%20required%20ref%3A10.64898%2F2026.08.06.743418&body=Dear%20Dr.%20Wilson%2C%0D%0DThank%20you%20for%20posting%20your%20preprint%2C%20%E2%80%9CProtective%20pan-betacoronavirus%20neutralizing%20antibodies%20by%20vaccination%E2%80%9D%2C%20on%20biorxiv'
    );
  });

  // Regression test for the bug fixed in 12acf2a0: {email} was replaced with
  // the encrypted address before decryptEmail could fill it in
  it('should leave {email} in place for decryptEmail to fill', () => {
    const template = 'Upload%20instructions%3A%20https%3A%2F%2Fbmgf.oa.support%2Fpmc%3Fdoi%3D{doi}%0A%0AOption%203%3A%20Gates%20Community%20on%20Zenodo%0AWith%20one%20click%2C%20your%20manuscript%20will%20be%20available%20immediately%20through%20Zenodo%2C%20an%20established%20repository%20operated%20by%20CERN.%0A%F0%9F%91%89%20Upload%20to%20Zenodo%3A%20https%3A%2F%2Fbmgf.oa.support%2Fsyp%3Fdoi%3D{doi}%26email%3D{email}';
    const result = fillMailtoTemplate(template, createAction());

    expect(result).toContain('%26email%3D{email}');
    expect(result).not.toContain('9f2c41e7a0b35d86c1e4f7a29b0d3c58e6a1f4b72d9c0e3a');
  });

  it('should replace every occurrence of a placeholder', () => {
    const template = 'Upload%20instructions%3A%20https%3A%2F%2Fbmgf.oa.support%2Fpmc%3Fdoi%3D{doi}%0A%0AOption%203%3A%20Gates%20Community%20on%20Zenodo%0AWith%20one%20click%2C%20your%20manuscript%20will%20be%20available%20immediately%20through%20Zenodo%2C%20an%20established%20repository%20operated%20by%20CERN.%0A%F0%9F%91%89%20Upload%20to%20Zenodo%3A%20https%3A%2F%2Fbmgf.oa.support%2Fsyp%3Fdoi%3D{doi}%26email%3D{email}';
    const result = fillMailtoTemplate(template, createAction());

    expect(result).not.toContain('{doi}');
    expect(result.split('10.64898%2F2026.08.06.743418')).toHaveLength(3);
  });

  it('should encode characters in values that would cut the body short', () => {
    const action = createAction({ title: 'Fine mapping in the MHC region accounts for 18% additional genetic risk for celiac disease' });

    expect(fillMailtoTemplate('%E2%80%9C{title}%E2%80%9D', action)).toContain('18%25%20additional');
  });

  it.each([
    { placeholder: '{title}', field: 'title', result: '%5BNo%20title%20found%5D' },
    { placeholder: '{doi}', field: 'DOI', result: '%5BNo%20DOI%20found%5D' },
    { placeholder: '{author_email_name}', field: 'author_email_name', result: '%5BNo%20author%E2%80%99s%20name%20found%5D' },
  ])('should use the fallback for $placeholder when its value is missing', ({ placeholder, field, result }) => {
    expect(fillMailtoTemplate(placeholder, createAction({ [field]: undefined }))).toBe(result);
  });

  it('should fill any other placeholder that matches a string value', () => {
    expect(fillMailtoTemplate('following%20article%3A%0D%0A{title}%0D%0A{journal}%0D%0A{doi}', createAction())).toBe(
      'following%20article%3A%0D%0AProtective%20pan-betacoronavirus%20neutralizing%20antibodies%20by%20vaccination%0D%0AbioRxiv%20(Cold%20Spring%20Harbor%20Laboratory)%0D%0A10.64898%2F2026.08.06.743418'
    );
  });

  it('should fill placeholders for supplements keys', () => {
    const action = createAction({ 'supplements.host_venue.display_name': 'biorxiv' });

    expect(fillMailtoTemplate('%20on%20{supplements.host_venue.display_name}', action)).toBe('%20on%20biorxiv');
  });

  it('should leave placeholders without a matching value in place', () => {
    expect(fillMailtoTemplate('https%3A%2F%2FShareYourPaper.org%2F{doi}%3Femail%3D{author_email}', createAction()))
      .toBe('https%3A%2F%2FShareYourPaper.org%2F10.64898%2F2026.08.06.743418%3Femail%3D{author_email}');
  });

  it('should leave placeholders for non-string values in place', () => {
    expect(fillMailtoTemplate('{apc_cost}', createAction({ apc_cost: 1750 }))).toBe('{apc_cost}');
  });

  it('should replace straight apostrophes in the template with curly ones', () => {
    expect(fillMailtoTemplate("article%2C%20'{title}'%20open%20access", createAction()))
      .toBe('article%2C%20’Protective%20pan-betacoronavirus%20neutralizing%20antibodies%20by%20vaccination’%20open%20access');
  });
});
