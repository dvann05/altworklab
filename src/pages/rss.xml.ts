import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_TITLE, SITE_DESCRIPTION, SITE_URL } from '../consts';
import { getPublishedArticles } from '../utils/articles';

export async function GET(context: APIContext) {
  const articles = await getPublishedArticles();
  const siteBase = (context.site?.toString() ?? SITE_URL).replace(/\/$/, '');

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: siteBase,
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData: `<language>en-us</language><atom:link href="${siteBase}/rss.xml" rel="self" type="application/rss+xml" />`,
    stylesheet: '/rss.xsl',
    trailingSlash: false,
    items: articles.map((article) => ({
      title: article.data.title,
      pubDate: article.data.pubDate,
      description: article.data.description,
      link: `/articles/${article.id}`,
      categories: Array.from(new Set([article.data.category, ...article.data.tags])),
    })),
  });
}
