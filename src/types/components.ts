export interface ComponentEntry {
  visualName: string;
  domIdentifier: string;
  tag: string;
  classes: string[];
  role: string | null;
  ariaLabel: string | null;
  dataAttributes: Array<{ name: string; value: string }>;
  children: string[];
  boundingBox: { x: number; y: number; width: number; height: number } | null;
  screenshotPath: string | null;
  variants: string[];
  framework: string | null;
  inconsistencies: {
    typography: string[];
    states: string[];
  };
}

export interface ComponentCatalog {
  url: string;
  extractedAt: string;
  framework: FrameworkInfo;
  cssConvention: CSSConventionInfo;
  components: ComponentEntry[];
}

export interface FrameworkInfo {
  name: string;
  version: string | null;
  signals: string[];
}

export interface CSSConventionInfo {
  primary: 'bem' | 'utility-first' | 'css-modules' | 'custom' | 'unknown';
  counts: { bem: number; tailwind: number; cssModules: number; total: number };
}
