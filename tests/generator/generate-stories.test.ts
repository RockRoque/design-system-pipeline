import { describe, it, expect } from 'vitest';
import { generateStoryFile } from '../../src/generator/storybook/generate-stories';

describe('generateStoryFile', () => {
  it('generates valid CSF3 story content', () => {
    const content = generateStoryFile({
      componentName: 'PrimaryButton',
      visualName: 'Primary CTA Button',
      domIdentifier: '.btn-primary',
      tag: 'button',
      variants: ['default', 'hover', 'focus', 'disabled'],
      figmaNodeUrl: null,
      gaps: [{ state: 'focus-visible', severity: 'error', wcagRule: 'WCAG 2.4.7', description: 'No focus ring' }],
    });

    expect(content).toContain("title: 'Components/PrimaryButton'");
    expect(content).toContain('export const Default');
    expect(content).toContain('export const Hover');
    expect(content).toContain('export const FocusVisible');
    expect(content).toContain('NORMALIZED');
  });

  it('includes Figma design parameter when URL provided', () => {
    const content = generateStoryFile({
      componentName: 'Card',
      visualName: 'Content Card',
      domIdentifier: '.card',
      tag: 'div',
      variants: ['default'],
      figmaNodeUrl: 'https://figma.com/design/abc/file?node-id=1-2',
      gaps: [],
    });

    expect(content).toContain('design:');
    expect(content).toContain('figma.com');
  });
});
