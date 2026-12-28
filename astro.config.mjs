import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

function getArticleLastmodMap() {
  const articlesDir = path.resolve('./src/content/articles');
  const map = new Map();
  let latestDate = null;

  if (!fs.existsSync(articlesDir)) return { map, latestDate };

  for (const file of fs.readdirSync(articlesDir)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/\.md$/, '');
    const content = fs.readFileSync(path.join(articlesDir, file), 'utf8');
    const fm = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fm) continue;

    const updatedMatch = fm[1].match(/^updatedDate:\s*["']?([^\s"']+)["']?/m);
    const pubMatch = fm[1].match(/^pubDate:\s*["']?([^\s"']+)["']?/m);
    const rawDate = updatedMatch?.[1] ?? pubMatch?.[1];
    if (!rawDate) continue;

    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) continue;

    const iso = parsed.toISOString();
    map.set(`https://altworklab.web.id/articles/${slug}`, iso);
    if (!latestDate || parsed > latestDate) latestDate = parsed;
  }

  return { map, latestDate };
}

const { map: articleLastmodMap, latestDate } = getArticleLastmodMap();
const latestIso = latestDate ? latestDate.toISOString() : undefined;

export default defineConfig({
  site: 'https://altworklab.web.id',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      filter: (page) =>
        !page.endsWith('/search') &&
        !page.endsWith('/feed') &&
        !page.endsWith('/404') &&
        !page.includes('/tags/'),
      serialize(item) {
        const cleanUrl = item.url.length > 1 && item.url.endsWith('/') && item.url !== 'https://altworklab.web.id/'
          ? item.url.slice(0, -1)
          : item.url;
        const articleDate = articleLastmodMap.get(cleanUrl);
        if (articleDate) {
          return { ...item, lastmod: articleDate };
        }
        if (
          latestIso &&
          (cleanUrl === 'https://altworklab.web.id/' || cleanUrl.includes('/category/'))
        ) {
          return { ...item, lastmod: latestIso };
        }
        return item;
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
