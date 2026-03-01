import type { StateGap } from '../../types/audit';

export interface StoryGeneratorInput {
  componentName: string;
  visualName: string;
  domIdentifier: string;
  tag: string;
  variants: string[];
  figmaNodeUrl: string | null;
  gaps: StateGap[];
}

/**
 * Generate a CSF3 Storybook story file for an extracted component.
 */
export function generateStoryFile(input: StoryGeneratorInput): string {
  const { componentName, visualName, domIdentifier, tag, variants, figmaNodeUrl, gaps } = input;

  const designParam = figmaNodeUrl
    ? '\n    design: {\n      type: \'figma\',\n      url: \'' + figmaNodeUrl + '\',\n    },'
    : '';

  const storyExports = generateStoryExports(componentName, variants, gaps);

  return "import type { Meta, StoryObj } from '@storybook/react';\n" +
    "import { " + componentName + " } from './" + componentName + "';\n" +
    '\n' +
    '/**\n' +
    ' * ' + visualName + '\n' +
    ' *\n' +
    ' * DOM: `' + domIdentifier + '`\n' +
    ' * Tag: `<' + tag + '>`\n' +
    ' */\n' +
    'const meta = {\n' +
    "  title: 'Components/" + componentName + "',\n" +
    '  component: ' + componentName + ',\n' +
    "  tags: ['autodocs'],\n" +
    '  parameters: {' + designParam + '\n' +
    '    docs: {\n' +
    '      description: {\n' +
    "        component: '" + visualName + " \u2014 extracted from \\`" + domIdentifier + "\\`',\n" +
    '      },\n' +
    '    },\n' +
    '  },\n' +
    '} satisfies Meta<typeof ' + componentName + '>;\n' +
    '\n' +
    'export default meta;\n' +
    'type Story = StoryObj<typeof meta>;\n' +
    '\n' +
    storyExports +
    '\n';
}

function generateStoryExports(componentName: string, variants: string[], gaps: StateGap[]): string {
  const stories: string[] = [];

  stories.push('export const Default: Story = {\n  args: {},\n};');

  for (const variant of variants) {
    if (variant === 'default') continue;

    const storyName = toPascalCase(variant);
    const matchingGap = gaps.find(
      (g) => g.state === variant || g.state === variant + '-visible'
    );
    const isNormalized = matchingGap !== undefined;
    const normalizedComment = isNormalized
      ? '\n  // NORMALIZED: ' + matchingGap!.description
      : '';

    if (variant === 'hover') {
      stories.push(
        'export const Hover: Story = {' + normalizedComment + '\n' +
        '  args: {},\n' +
        '  parameters: { pseudo: { hover: true } },\n' +
        '};'
      );
    } else if (variant === 'focus') {
      stories.push(
        'export const FocusVisible: Story = {' + normalizedComment + '\n' +
        '  args: {},\n' +
        '  parameters: { pseudo: { focusVisible: true } },\n' +
        '};'
      );
    } else if (variant === 'disabled') {
      stories.push(
        'export const Disabled: Story = {' + normalizedComment + '\n' +
        '  args: { disabled: true },\n' +
        '};'
      );
    } else {
      stories.push(
        'export const ' + storyName + ': Story = {' + normalizedComment + '\n' +
        "  args: { variant: '" + variant + "' },\n" +
        '};'
      );
    }
  }

  for (const gap of gaps) {
    const storyName = toPascalCase(gap.state);
    const alreadyInStories = stories.some((s) => s.includes('export const ' + storyName));
    if (!variants.includes(gap.state) && !alreadyInStories) {
      const ruleOrSeverity = gap.wcagRule
        ? 'WCAG: ' + gap.wcagRule
        : 'Severity: ' + gap.severity;
      stories.push(
        'export const ' + storyName + ': Story = {\n' +
        '  // NORMALIZED: ' + gap.description + '\n' +
        '  // ' + ruleOrSeverity + '\n' +
        '  args: {},\n' +
        '};'
      );
    }
  }

  return stories.join('\n\n');
}

function toPascalCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}
