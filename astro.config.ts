import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import { remarkFrench, remarkSiteLinks } from './src/lib/links';

export default defineConfig({
  site: 'https://voyavist.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  // The origin check lives in src/middleware.ts so that /mcp and the signed HelloSafe webhook can be exempted.
  security: { checkOrigin: false },
  markdown: { remarkPlugins: [remarkSiteLinks, remarkFrench], smartypants: true },
  adapter: netlify()
});
