import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    rules: {
      // The docs' content is Markdown, imported as strings.
      '*.md': { type: 'text' },
      // A demo's own source, shown beside it: `import.meta.glob(…, { query: '?raw' })`.
      '*': { condition: { query: '?raw' }, type: 'text' },
    },
  },
};

export default config;
