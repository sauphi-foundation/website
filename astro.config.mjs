import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { manifestoDocument, isManifesto } from './src/content/manifesto-document.mjs';

const defaultProcessor = satteri();
const manifestoProcessor = satteri({
  features: { smartPunctuation: false },
  hastPlugins: [manifestoDocument],
});

export default defineConfig({
  site: 'https://sauphi.org',
  output: 'static',
  trailingSlash: 'never',
  markdown: {
    processor: {
      ...defaultProcessor,
      async createRenderer(options) {
        const standard = await defaultProcessor.createRenderer(options);
        const manifesto = await manifestoProcessor.createRenderer(options);
        return {
          ...standard,
          render(markdown, context) {
            const renderer = isManifesto(context?.fileURL) ? manifesto : standard;
            return renderer.render(markdown, context);
          },
        };
      },
    },
  },
  build: { inlineStylesheets: 'never', assetsInlineLimit: 0 },
});
