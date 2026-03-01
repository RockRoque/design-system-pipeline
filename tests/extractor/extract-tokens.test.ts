import { describe, it, expect } from 'vitest';
import { extractCSSCustomProperties, extractTypography } from '../../src/extractor/tokens/extract-tokens';

describe('extractCSSCustomProperties', () => {
  it('returns a function string for page.evaluate', () => {
    const fn = extractCSSCustomProperties();
    expect(typeof fn).toBe('function');
  });
});

describe('extractTypography', () => {
  it('returns a function string for page.evaluate', () => {
    const fn = extractTypography();
    expect(typeof fn).toBe('function');
  });
});
