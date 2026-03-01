import { describe, it, expect } from 'vitest';
import { detectFramework, extractCustomElements, extractShadowDOMHosts } from '../../src/extractor/components/extract-components';

describe('detectFramework', () => {
  it('returns a function for page.evaluate', () => {
    const fn = detectFramework();
    expect(typeof fn).toBe('function');
  });
});

describe('extractCustomElements', () => {
  it('returns a function for page.evaluate', () => {
    const fn = extractCustomElements();
    expect(typeof fn).toBe('function');
  });
});

describe('extractShadowDOMHosts', () => {
  it('returns a function for page.evaluate', () => {
    const fn = extractShadowDOMHosts();
    expect(typeof fn).toBe('function');
  });
});
