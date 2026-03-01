/**
 * Returns a function to run inside page.evaluate() that extracts
 * all CSS custom properties from :root and all stylesheets.
 */
export function extractCSSCustomProperties() {
  return () => {
    const rootProps: Array<{ name: string; value: string; source: string }> = [];

    // From :root computed styles
    const rootStyles = getComputedStyle(document.documentElement);
    for (const prop of rootStyles) {
      if (prop.startsWith('--')) {
        rootProps.push({
          name: prop,
          value: rootStyles.getPropertyValue(prop).trim(),
          source: ':root (computed)',
        });
      }
    }

    // From stylesheets directly (gets declared values, not computed)
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSStyleRule && rule.style) {
            for (const prop of rule.style) {
              if (prop.startsWith('--')) {
                rootProps.push({
                  name: prop,
                  value: rule.style.getPropertyValue(prop).trim(),
                  source: rule.selectorText,
                });
              }
            }
          }
        }
      } catch {
        // Cross-origin stylesheet — skip
      }
    }

    return rootProps;
  };
}

/**
 * Returns a function to run inside page.evaluate() that extracts
 * computed typography values from every text element on the page.
 */
export function extractTypography() {
  return () => {
    const selectors = 'h1,h2,h3,h4,h5,h6,p,a,button,label,span,li,td,th,figcaption,blockquote,cite';
    const elements = document.querySelectorAll(selectors);
    const map: Record<string, {
      fontFamily: string;
      fontSize: string;
      fontWeight: string;
      lineHeight: string;
      letterSpacing: string;
      color: string;
      count: number;
      sampleText: string;
    }> = {};

    elements.forEach((el) => {
      const styles = getComputedStyle(el);
      const key = [
        styles.fontFamily,
        styles.fontSize,
        styles.fontWeight,
        styles.lineHeight,
        styles.letterSpacing,
      ].join('|');

      if (!map[key]) {
        map[key] = {
          fontFamily: styles.fontFamily,
          fontSize: styles.fontSize,
          fontWeight: styles.fontWeight,
          lineHeight: styles.lineHeight,
          letterSpacing: styles.letterSpacing,
          color: styles.color,
          count: 0,
          sampleText: (el.textContent || '').trim().slice(0, 60),
        };
      }
      map[key].count++;
    });

    return Object.values(map).sort((a, b) => b.count - a.count);
  };
}

/**
 * Returns a function to run inside page.evaluate() that detects
 * the site's CSS naming convention (BEM, utility-first, CSS Modules).
 */
export function detectCSSConvention() {
  return () => {
    const classes = new Set<string>();
    document.querySelectorAll('[class]').forEach((el) => {
      for (const c of el.classList) classes.add(c);
    });
    const arr = [...classes];
    return {
      total: arr.length,
      bem: arr.filter((c) => c.includes('__') || /--(?!-)/.test(c)).length,
      tailwind: arr.filter((c) => /^(text-|bg-|flex|grid|p-|m-|w-|h-|border-|rounded|shadow|font-)/.test(c)).length,
      cssModules: arr.filter((c) => /_[A-Za-z0-9]{5,}$/.test(c)).length,
      sample: arr.slice(0, 40),
    };
  };
}
