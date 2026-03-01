import StyleDictionary from 'style-dictionary';

// Try to use tokens-studio transforms if available and compatible.
// @tokens-studio/sd-transforms requires style-dictionary@^5; skip if unavailable.
try {
  const { register } = await import('@tokens-studio/sd-transforms');
  register(StyleDictionary);
} catch {
  // tokens-studio not available or incompatible — use default transforms only.
}

export default {
  source: ['src/tokens/tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'src/styles/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          options: { outputReferences: true },
        },
      ],
    },
    scss: {
      transformGroup: 'scss',
      buildPath: 'src/styles/',
      files: [
        {
          destination: '_tokens.scss',
          format: 'scss/variables',
        },
      ],
    },
    js: {
      transformGroup: 'js',
      buildPath: 'src/tokens/',
      files: [
        {
          destination: 'tokens.ts',
          format: 'javascript/es6',
        },
      ],
    },
  },
};
