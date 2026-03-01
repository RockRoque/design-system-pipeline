import type { StateGap } from '../types/audit';

/**
 * Analyze pixel diff results to produce a gap report.
 */
export function analyzeStateGaps(results: {
  selector: string;
  hoverDiffPixels: number;
  focusDiffPixels: number;
  activeDiffPixels: number;
  hasDisabled: boolean;
  hasFocusVisible: boolean;
}): StateGap[] {
  const gaps: StateGap[] = [];

  if (results.focusDiffPixels === 0 && !results.hasFocusVisible) {
    gaps.push({
      state: 'focus-visible',
      severity: 'error',
      wcagRule: 'WCAG 2.4.7 Focus Visible',
      description: `No visible focus indicator on ${results.selector}`,
    });
  }

  if (results.hoverDiffPixels === 0) {
    gaps.push({
      state: 'hover',
      severity: 'warning',
      wcagRule: null,
      description: `No hover state visual change on ${results.selector}`,
    });
  }

  if (results.activeDiffPixels === 0) {
    gaps.push({
      state: 'active',
      severity: 'info',
      wcagRule: null,
      description: `No active state visual change on ${results.selector}`,
    });
  }

  if (!results.hasDisabled) {
    gaps.push({
      state: 'disabled',
      severity: 'info',
      wcagRule: null,
      description: `No disabled state found for ${results.selector}`,
    });
  }

  return gaps;
}
