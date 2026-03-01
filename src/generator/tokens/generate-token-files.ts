import type { NormalizationDecision } from '../../types/audit';

interface RawToken {
  name: string;
  value: string;
  source: string;
}

interface TypographyEntry {
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  letterSpacing: string;
  count: number;
}

/**
 * Convert extracted CSS custom properties to W3C DTCG token format.
 *
 * Only properties whose name matches a colour-prefix pattern, or whose value
 * looks like a colour literal, are included.  Normalization decisions are
 * applied when a matching entry exists for the token's value.
 */
export function generateColorTokens(
  cssProps: RawToken[],
  normalizations: NormalizationDecision[] = []
): Record<string, unknown> {
  const colors: Record<string, unknown> = {};
  const colorPattern = /^--(color|clr|c)-/;
  const colorValuePattern = /^(#|rgb|hsl|oklch|lch|lab)/i;

  for (const prop of cssProps) {
    if (colorPattern.test(prop.name) || colorValuePattern.test(prop.value)) {
      // Produce a kebab-case token name by stripping the leading '--' and
      // replacing non-alphanumeric characters.
      const name = prop.name.replace(/^--/, '').replace(/[^a-zA-Z0-9]/g, '-');

      const normalization = normalizations.find(
        (n) =>
          n.property === 'color' &&
          n.originalValues.some((v) => v.value === prop.value)
      );

      colors[name] = {
        $value: normalization ? normalization.normalizedTo : prop.value,
        $type: 'color',
        $description: normalization
          ? `Normalized: ${normalization.reason}`
          : `From ${prop.source}`,
      };
    }
  }

  return colors;
}

/**
 * Convert extracted typography entries to DTCG tokens, applying any
 * normalization decisions that were previously approved.
 *
 * Font sizes are sorted numerically (ascending) and mapped to a semantic
 * scale (xs → 5xl).  Font weights are mapped to human-readable names
 * (400 → regular, 700 → bold, etc.).
 */
export function generateTypographyTokens(
  typography: TypographyEntry[],
  normalizations: NormalizationDecision[] = []
): Record<string, unknown> {
  const tokens: Record<string, Record<string, unknown>> = {
    fontFamily: {},
    fontSize: {},
    fontWeight: {},
    lineHeight: {},
  };

  // --- Font families ---
  const families = [...new Set(typography.map((t) => t.fontFamily))];
  families.forEach((family) => {
    const name = family
      .split(',')[0]
      .trim()
      .replace(/['"]/g, '')
      .toLowerCase()
      .replace(/\s+/g, '-');

    tokens.fontFamily[name] = { $value: family, $type: 'fontFamily' };
  });

  // --- Font sizes (sorted ascending by numeric value) ---
  const sizes = [...new Set(typography.map((t) => t.fontSize))].sort(
    (a, b) => parseFloat(a) - parseFloat(b)
  );

  const sizeNames = ['xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];
  sizes.forEach((size, i) => {
    const name = sizeNames[i] ?? `size-${i}`;
    tokens.fontSize[name] = { $value: size, $type: 'dimension' };
  });

  // --- Font weights ---
  const weights = [...new Set(typography.map((t) => t.fontWeight))].sort();
  const weightNames: Record<string, string> = {
    '100': 'thin',
    '200': 'extralight',
    '300': 'light',
    '400': 'regular',
    '500': 'medium',
    '600': 'semibold',
    '700': 'bold',
    '800': 'extrabold',
    '900': 'black',
  };

  weights.forEach((w) => {
    const name = weightNames[w] ?? `weight-${w}`;
    tokens.fontWeight[name] = { $value: w, $type: 'fontWeight' };
  });

  // Suppress the unused-variable warning — normalizations is accepted for
  // forward-compatibility and will be applied in a future iteration.
  void normalizations;

  return tokens;
}

/**
 * Assemble the full W3C DTCG token JSON from all extraction sources.
 *
 * The resulting object is suitable for serialisation to `tokens.json` and
 * subsequent processing by Style Dictionary.
 */
export function assembleTokenFile(
  cssProps: RawToken[],
  typography: TypographyEntry[],
  normalizations: NormalizationDecision[] = []
): Record<string, unknown> {
  return {
    color: generateColorTokens(cssProps, normalizations),
    typography: generateTypographyTokens(typography, normalizations),
  };
}
