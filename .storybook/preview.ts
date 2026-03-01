import { definePreview } from '@storybook/react';
import '../src/styles/global.css';

export const preview = definePreview({
  addons: [],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: 'centered',
  },
});
