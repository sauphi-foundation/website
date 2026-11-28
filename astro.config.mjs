import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sauphi.org',
  output: 'static',
  trailingSlash: 'never',
  build: { inlineStylesheets: 'never', assetsInlineLimit: 0 },
});
