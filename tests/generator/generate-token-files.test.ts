import { describe, it, expect } from 'vitest';
import {
  generateColorTokens,
  generateTypographyTokens,
} from '../../src/generator/tokens/generate-token-files';
import type { NormalizationDecision } from '../../src/types/audit';

// ---------------------------------------------------------------------------
// generateColorTokens
// ---------------------------------------------------------------------------

describe('generateColorTokens', () => {
  it('converts CSS custom properties to DTCG format', () => {
    const props = [
      { name: '--color-primary', value: '#2563eb', source: ':root' },
      { name: '--color-secondary', value: 'rgb(100, 100, 100)', source: ':root' },
    ];
    const tokens = generateColorTokens(props) as Record<
      string,
      { $value: string; $type: string; $description: string }
    >;

    expect(tokens['color-primary'].$value).toBe('#2563eb');
    expect(tokens['color-primary'].$type).toBe('color');
    expect(tokens['color-secondary'].$value).toBe('rgb(100, 100, 100)');
  });

  it('detects colour values even when the property name has no colour prefix', () => {
    const props = [{ name: '--brand-accent', value: '#ff5500', source: ':root' }];
    const tokens = generateColorTokens(props) as Record<string, { $type: string }>;
    // Should be included because value matches the colour-literal pattern.
    expect(tokens['brand-accent'].$type).toBe('color');
  });

  it('applies normalization decisions when present', () => {
    const props = [{ name: '--color-text', value: '#333333', source: ':root' }];
    const normalizations: NormalizationDecision[] = [
      {
        component: 'body',
        property: 'color',
        originalValues: [
          { value: '#333333', count: 5 },
          { value: '#222222', count: 1 },
        ],
        normalizedTo: '#333333',
        reason: 'Most frequent value',
        approvedBy: 'user',
        approvedAt: '2026-02-28',
      },
    ];
    const tokens = generateColorTokens(props, normalizations) as Record<
      string,
      { $description: string; $value: string }
    >;

    expect(tokens['color-text'].$description).toContain('Normalized');
    expect(tokens['color-text'].$value).toBe('#333333');
  });

  it('uses the source description when no normalization matches', () => {
    const props = [{ name: '--color-bg', value: '#ffffff', source: 'body' }];
    const tokens = generateColorTokens(props) as Record<
      string,
      { $description: string }
    >;

    expect(tokens['color-bg'].$description).toContain('body');
  });

  it('excludes non-colour custom properties', () => {
    const props = [
      { name: '--spacing-md', value: '16px', source: ':root' },
      { name: '--radius-lg', value: '8px', source: ':root' },
    ];
    const tokens = generateColorTokens(props);
    expect(Object.keys(tokens)).toHaveLength(0);
  });

  it('returns an empty object when given an empty array', () => {
    expect(generateColorTokens([])).toEqual({});
  });
});

// ---------------------------------------------------------------------------
// generateTypographyTokens
// ---------------------------------------------------------------------------

describe('generateTypographyTokens', () => {
  const baseTypo = [
    {
      fontFamily: 'Inter',
      fontSize: '16px',
      fontWeight: '400',
      lineHeight: '1.5',
      letterSpacing: 'normal',
      count: 10,
    },
    {
      fontFamily: 'Inter',
      fontSize: '32px',
      fontWeight: '700',
      lineHeight: '1.2',
      letterSpacing: '-0.02em',
      count: 5,
    },
  ];

  it('extracts unique font sizes sorted ascending', () => {
    const tokens = generateTypographyTokens(baseTypo) as {
      fontSize: Record<string, { $value: string }>;
    };

    const sizes = Object.values(tokens.fontSize);
    expect(sizes[0].$value).toBe('16px');
    expect(sizes[1].$value).toBe('32px');
  });

  it('assigns semantic names to font sizes', () => {
    const tokens = generateTypographyTokens(baseTypo) as {
      fontSize: Record<string, { $value: string }>;
    };

    expect(tokens.fontSize['xs'].$value).toBe('16px');
    expect(tokens.fontSize['sm'].$value).toBe('32px');
  });

  it('maps font weights to human-readable names', () => {
    const tokens = generateTypographyTokens(baseTypo) as {
      fontWeight: Record<string, { $value: string }>;
    };

    expect(tokens.fontWeight['regular'].$value).toBe('400');
    expect(tokens.fontWeight['bold'].$value).toBe('700');
  });

  it('deduplicates font families', () => {
    const typo = [
      { ...baseTypo[0], fontFamily: 'Inter' },
      { ...baseTypo[1], fontFamily: 'Inter' },
    ];
    const tokens = generateTypographyTokens(typo) as {
      fontFamily: Record<string, unknown>;
    };

    expect(Object.keys(tokens.fontFamily)).toHaveLength(1);
  });

  it('normalises font family names to kebab-case lowercase', () => {
    const typo = [
      {
        fontFamily: '"Source Sans Pro", sans-serif',
        fontSize: '14px',
        fontWeight: '400',
        lineHeight: '1.4',
        letterSpacing: '0',
        count: 3,
      },
    ];
    const tokens = generateTypographyTokens(typo) as {
      fontFamily: Record<string, unknown>;
    };

    expect(tokens.fontFamily['source-sans-pro']).toBeDefined();
  });

  it('uses fallback name for font sizes beyond the named scale', () => {
    const sizes = Array.from({ length: 12 }, (_, i) => ({
      fontFamily: 'Inter',
      fontSize: `${8 + i * 2}px`,
      fontWeight: '400',
      lineHeight: '1.5',
      letterSpacing: '0',
      count: 1,
    }));
    const tokens = generateTypographyTokens(sizes) as {
      fontSize: Record<string, { $value: string }>;
    };

    // Index 10 and 11 exceed the named scale; expect fallback keys.
    expect(tokens.fontSize['size-10']).toBeDefined();
    expect(tokens.fontSize['size-11']).toBeDefined();
  });

  it('returns empty collections when given an empty array', () => {
    const tokens = generateTypographyTokens([]) as {
      fontFamily: Record<string, unknown>;
      fontSize: Record<string, unknown>;
      fontWeight: Record<string, unknown>;
    };

    expect(Object.keys(tokens.fontFamily)).toHaveLength(0);
    expect(Object.keys(tokens.fontSize)).toHaveLength(0);
    expect(Object.keys(tokens.fontWeight)).toHaveLength(0);
  });
});
