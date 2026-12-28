import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://altworklab.web.id',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      lastmod: new Date(),
      filter: (page) =>
        !page.endsWith('/search') &&
        !page.endsWith('/feed') &&
        !page.endsWith('/404') &&
        !page.includes('/tags/'),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
