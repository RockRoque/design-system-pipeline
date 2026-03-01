/**
 * Detect front-end framework from DOM signals.
 */
export function detectFramework() {
  return () => {
    const signals: string[] = [];
    let name = 'unknown';
    let version: string | null = null;

    // React
    const anyEl = document.querySelector('[data-reactroot]') ||
      document.querySelector('#__next') ||
      document.querySelector('#root');
    if (anyEl) {
      const keys = Object.keys(anyEl);
      if (keys.some((k) => k.startsWith('__reactFiber') || k.startsWith('__reactProps'))) {
        name = 'react';
        signals.push('__reactFiber on DOM nodes');
      }
    }

    // Next.js
    if (document.querySelector('#__next') || document.querySelector('script[src*="_next"]')) {
      name = 'next.js';
      signals.push('#__next or _next scripts');
    }

    // Vue
    const vueEl = document.querySelector('[data-v-]') ||
      [...document.querySelectorAll('*')].find((el: any) => el.__vue__ || el.__vueParentComponent);
    if (vueEl) {
      name = (vueEl as any).__vueParentComponent ? 'vue3' : 'vue2';
      signals.push('__vue__ or data-v- attributes');
    }

    // Angular
    const ngMeta = document.querySelector('meta[name="ng-version"]');
    if (ngMeta || document.querySelector('[_nghost]') || document.querySelector('[ng-version]')) {
      name = 'angular';
      version = ngMeta?.getAttribute('content') || null;
      signals.push('ng-version meta or _nghost attributes');
    }

    // Svelte
    if (document.querySelector('[data-svelte-h]') || document.querySelector('.svelte-')) {
      name = 'svelte';
      signals.push('data-svelte-h or svelte- classes');
    }

    // Web Components (custom elements with Shadow DOM)
    const customEls = [...document.querySelectorAll('*')].filter((el) => el.tagName.includes('-'));
    if (customEls.length > 5 && name === 'unknown') {
      name = 'web-components';
      signals.push(`${customEls.length} custom elements found`);
    }

    // WordPress
    if (document.querySelector('meta[name="generator"][content*="WordPress"]') ||
        document.querySelector('link[href*="wp-content"]')) {
      name = 'wordpress';
      const gen = document.querySelector('meta[name="generator"]');
      version = gen?.getAttribute('content')?.replace('WordPress ', '') || null;
      signals.push('WordPress generator meta or wp-content links');
    }

    return { name, version, signals };
  };
}

/**
 * Extract all custom elements (web components) from the page.
 */
export function extractCustomElements() {
  return () => {
    const elements = [...document.querySelectorAll('*')]
      .filter((el) => el.tagName.includes('-'));

    const unique = new Map<string, { tag: string; count: number; classes: string[]; attributes: string[] }>();

    for (const el of elements) {
      const tag = el.tagName.toLowerCase();
      if (!unique.has(tag)) {
        unique.set(tag, {
          tag,
          count: 0,
          classes: [...new Set([...el.classList])],
          attributes: [...el.attributes]
            .filter((a) => a.name !== 'class' && a.name !== 'style')
            .map((a) => a.name),
        });
      }
      unique.get(tag)!.count++;
    }

    return [...unique.values()].sort((a, b) => b.count - a.count);
  };
}

/**
 * Extract all Shadow DOM hosts and inspect their open shadow roots.
 */
export function extractShadowDOMHosts() {
  return () => {
    return [...document.querySelectorAll('*')]
      .filter((el) => el.shadowRoot !== null)
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        id: el.id || null,
        classes: [...el.classList],
        shadowChildren: [...(el.shadowRoot?.children || [])].map((c) => c.tagName.toLowerCase()),
        slottedCount: el.shadowRoot?.querySelectorAll('slot').length || 0,
      }));
  };
}

/**
 * Extract interactive elements and their ARIA information.
 */
export function extractInteractiveElements() {
  return () => {
    const selector = 'a, button, input, select, textarea, [role="button"], [role="link"], [role="tab"], [tabindex]:not([tabindex="-1"])';
    const elements = document.querySelectorAll(selector);

    return [...elements].map((el) => ({
      tag: el.tagName.toLowerCase(),
      type: (el as HTMLInputElement).type || null,
      classes: [...el.classList],
      role: el.getAttribute('role'),
      ariaLabel: el.getAttribute('aria-label'),
      ariaDescribedBy: el.getAttribute('aria-describedby'),
      hasDisabledAttr: el.hasAttribute('disabled'),
      ariaDisabled: el.getAttribute('aria-disabled'),
      href: (el as HTMLAnchorElement).href || null,
      text: (el.textContent || '').trim().slice(0, 80),
      selector: generateSelector(el),
    }));

    function generateSelector(el: Element): string {
      if (el.id) return `#${el.id}`;
      const tag = el.tagName.toLowerCase();
      const classes = [...el.classList].slice(0, 3).join('.');
      return classes ? `${tag}.${classes}` : tag;
    }
  };
}
