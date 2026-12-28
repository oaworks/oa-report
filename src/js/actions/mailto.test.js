// @vitest-environment jsdom
// decodeMailtoValue uses document.createElement, so these tests need a DOM

import { describe, it, expect } from 'vitest';
import { decodeMailtoValue } from './mailto.js';

describe('decodeMailtoValue', () => {
  it('should decode HTML entities', () => {
    expect(decodeMailtoValue('Cats &amp; Dogs', '')).toBe('Cats & Dogs');
  });
});
