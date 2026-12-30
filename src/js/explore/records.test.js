import { describe, it, expect } from 'vitest';
import { reorderArticleRecords, getNestedPropertyValue } from './records.js';

const record = {
  supplements: [
    { preprint_license: 'cc-by-nc' },
    { host_venue: { display_name: 'ssrn' } },
    { grantid__bmgf: 'INV-009540' },
    { is_compliant__bmgf: true },
    { is_covered_by_policy__bmgf: true },
  ],
  cited_by_count: 0,
  concepts: [
    { display_name: 'Computer science' },
    { display_name: 'Remote sensing' },
    { display_name: 'Meteorology' },
  ],
  published_year: 2026,
  authorships: [
    {
      institutions: [
        { display_name: 'National Bureau of Economic Research' },
        { display_name: 'University of Chicago' },
      ],
      author: { display_name: 'Amir Jina' },
    },
    { institutions: [{ display_name: 'University of Chicago' }], author: { display_name: 'Kristina Costa' } },
    { institutions: [{ display_name: 'University of Chicago' }], author: { display_name: 'Madyson Miller' } },
    { author: { display_name: 'Juli M. Trtanj' } },
  ],
  title: 'AI Weather Forecasts for Health: The Case for a Decision-first Approach',
  published_date: '2026-09-22',
  DOI: '10.2139/ssrn.7609362',
};

const includes = 'DOI,published_date,supplements.is_compliant__bmgf,supplements.is_covered_by_policy__bmgf,title,supplements.host_venue.display_name,supplements.grantid__bmgf,published_year,authorships.author.display_name,authorships.institutions.display_name,supplements.preprint_license,has_data_availability_statement,concepts.display_name,cited_by_count,supplements.is_preprint_of';

describe('getNestedPropertyValue', () => {
  it('should return a top-level value', () => {
    expect(getNestedPropertyValue(record, 'DOI')).toBe('10.2139/ssrn.7609362');
  });

  it('should follow a path through nested objects', () => {
    expect(getNestedPropertyValue(record.authorships[0], 'author.display_name')).toBe('Amir Jina');
  });

  it('should collect a value from every item in an array', () => {
    expect(getNestedPropertyValue(record, 'authorships.author.display_name'))
      .toEqual(['Amir Jina', 'Kristina Costa', 'Madyson Miller', 'Juli M. Trtanj']);
  });

  it('should return null for items in an array that lack the key', () => {
    expect(getNestedPropertyValue(record, 'supplements.grantid__bmgf'))
      .toEqual([null, null, 'INV-009540', null, null]);
  });

  it('should return nested arrays for arrays inside arrays', () => {
    expect(getNestedPropertyValue(record, 'authorships.institutions.display_name')).toEqual([
      ['National Bureau of Economic Research', 'University of Chicago'],
      ['University of Chicago'],
      ['University of Chicago'],
      null,
    ]);
  });

  it('should keep falsy values such as 0', () => {
    expect(getNestedPropertyValue(record, 'cited_by_count')).toBe(0);
  });

  it('should return null for a missing top-level key', () => {
    expect(getNestedPropertyValue(record, 'has_data_availability_statement')).toBeNull();
  });

  it('should return null when a path continues past a non-object value', () => {
    expect(getNestedPropertyValue(record, 'published_year.value')).toBeNull();
  });
});

describe('reorderArticleRecords', () => {
  const [result] = reorderArticleRecords([record], includes);

  it('should return one record for each input record', () => {
    expect(reorderArticleRecords([record, record], includes)).toHaveLength(2);
  });

  it('should order the keys as listed in includes', () => {
    expect(Object.keys(result)).toEqual(includes.split(','));
  });

  it('should keep top-level values as they are', () => {
    expect(result).toMatchObject({
      DOI: '10.2139/ssrn.7609362',
      published_date: '2026-09-22',
      published_year: 2026,
      cited_by_count: 0,
    });
  });

  it('should drop nulls from values collected across supplements', () => {
    expect(result['supplements.grantid__bmgf']).toEqual(['INV-009540']);
    expect(result['supplements.host_venue.display_name']).toEqual(['ssrn']);
  });

  it('should collect a value from every author', () => {
    expect(result['authorships.author.display_name'])
      .toEqual(['Amir Jina', 'Kristina Costa', 'Madyson Miller', 'Juli M. Trtanj']);
  });

  // Juli M. Trtanj has no institutions, so their null is dropped and the
  // institutions no longer line up with the authors by position
  it('should drop an author with no institutions from the institutions list', () => {
    expect(result['authorships.institutions.display_name']).toEqual([
      ['National Bureau of Economic Research', 'University of Chicago'],
      ['University of Chicago'],
      ['University of Chicago'],
    ]);
  });

  it('should use the string "null" when no supplement has the key', () => {
    expect(result['supplements.is_preprint_of']).toBe('null');
  });

  it('should use null when the record lacks a top-level key', () => {
    expect(result.has_data_availability_statement).toBeNull();
  });
});
