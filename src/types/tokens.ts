export interface DesignToken {
  $value: string;
  $type: 'color' | 'dimension' | 'fontFamily' | 'fontWeight' | 'number' | 'shadow' | 'border';
  $description?: string;
  confidence?: number;
}

export interface TokenGroup {
  [key: string]: DesignToken | TokenGroup;
}

export interface ExtractedTokens {
  colors: TokenGroup;
  typography: TokenGroup;
  spacing: TokenGroup;
  shadows: TokenGroup;
  borders: TokenGroup;
  raw: {
    cssCustomProperties: Array<{ name: string; value: string }>;
    computedTypography: TypographyInstance[];
  };
}

export interface TypographyInstance {
  selector: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  letterSpacing: string;
  color: string;
  count: number;
  sampleText: string;
}
