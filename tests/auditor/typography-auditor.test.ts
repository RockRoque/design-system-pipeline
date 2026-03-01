import { describe, it, expect } from 'vitest';
import { clusterTypography, findInconsistencies } from '../../src/auditor/typography-auditor';

const mockData = [
  { fontFamily: 'Inter', fontSize: '16px', fontWeight: '400', lineHeight: '1.5', letterSpacing: 'normal', color: '#000', count: 10, sampleText: 'Body text', selector: 'p' },
  { fontFamily: 'Inter', fontSize: '16px', fontWeight: '400', lineHeight: '1.5', letterSpacing: 'normal', color: '#333', count: 3, sampleText: 'More body', selector: 'span' },
  { fontFamily: 'Inter', fontSize: '14px', fontWeight: '400', lineHeight: '1.5', letterSpacing: 'normal', color: '#666', count: 1, sampleText: 'Outlier', selector: 'small' },
  { fontFamily: 'Inter', fontSize: '32px', fontWeight: '700', lineHeight: '1.2', letterSpacing: '-0.02em', color: '#000', count: 5, sampleText: 'Heading', selector: 'h1' },
  { fontFamily: 'Inter', fontSize: '28px', fontWeight: '700', lineHeight: '1.2', letterSpacing: '-0.02em', color: '#000', count: 1, sampleText: 'Outlier heading', selector: 'h2' },
];

describe('clusterTypography', () => {
  it('groups by fontSize+fontWeight+fontFamily', () => {
    const clusters = clusterTypography(mockData);
    expect(clusters.length).toBe(4);
  });

  it('sorts clusters by instance count descending', () => {
    const clusters = clusterTypography(mockData);
    expect(clusters[0].instances).toBeGreaterThanOrEqual(clusters[1].instances);
  });
});

describe('findInconsistencies', () => {
  it('flags fontSize variants within same weight class', () => {
    const inconsistencies = findInconsistencies(mockData);
    const headingIssue = inconsistencies.find(
      (i) => i.property === 'fontSize' && i.values.some((v) => v.value === '28px')
    );
    expect(headingIssue).toBeDefined();
    expect(headingIssue!.recommendation).toContain('32px');
  });
});
