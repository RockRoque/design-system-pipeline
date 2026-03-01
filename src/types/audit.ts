export interface TypographyCluster {
  fontSize: string;
  fontWeight: string;
  fontFamily: string;
  lineHeight: string;
  letterSpacing: string;
  instances: number;
  elements: string[];
}

export interface TypographyAuditResult {
  clusters: TypographyCluster[];
  inconsistencies: TypographyInconsistency[];
  recommendedScale: TypographyCluster[];
}

export interface TypographyInconsistency {
  property: 'fontSize' | 'fontWeight' | 'fontFamily' | 'lineHeight';
  element: string;
  values: Array<{ value: string; count: number }>;
  recommendation: string;
}

export interface InteractionStateResult {
  selector: string;
  tag: string;
  visualName: string;
  states: {
    default: { screenshotPath: string };
    hover: { screenshotPath: string; hasDiff: boolean; diffPixels: number };
    focus: { screenshotPath: string; hasDiff: boolean; diffPixels: number };
    active: { screenshotPath: string; hasDiff: boolean; diffPixels: number };
    disabled: { exists: boolean; screenshotPath: string | null };
  };
  gaps: StateGap[];
}

export interface StateGap {
  state: 'hover' | 'focus' | 'active' | 'focus-visible' | 'disabled';
  severity: 'error' | 'warning' | 'info';
  wcagRule: string | null;
  description: string;
}

export interface NormalizationDecision {
  component: string;
  property: string;
  originalValues: Array<{ value: string; count: number }>;
  normalizedTo: string;
  reason: string;
  approvedBy: string;
  approvedAt: string;
}
