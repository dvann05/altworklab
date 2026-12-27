import type { APIRoute, GetStaticPaths } from 'astro';
import { CATEGORIES, SITE_DESCRIPTION, SITE_TAGLINE } from '../../consts';
import { formatDate, getCategoryBySlug, getPublishedArticles, getReadingTime } from '../../utils/articles';
import { renderOgPng, type OgImageOptions } from '../../utils/og';

export const getStaticPaths: GetStaticPaths = async () => {
  const articles = await getPublishedArticles();

  const paths: Array<{ params: { slug: string }; props: OgImageOptions }> = [
    {
      params: { slug: 'default' },
      props: {
        title: SITE_TAGLINE,
        subtitle: SITE_DESCRIPTION,
        badge: 'Daily Tech & AI Guides',
        meta: 'AI Tools • Workflows • Open-Source',
      },
    },
  ];

  for (const cat of CATEGORIES) {
    paths.push({
      params: { slug: `category/${cat.slug}` },
      props: {
        title: `${cat.name} Guides`,
        subtitle: cat.description,
        badge: 'Topic Archive',
        meta: 'AltWorkLab Editorial',
      },
    });
  }

  for (const article of articles) {
    const cat = getCategoryBySlug(article.data.category);
    paths.push({
      params: { slug: `articles/${article.id}` },
      props: {
        title: article.data.title,
        subtitle: article.data.description,
        badge: cat?.name ?? article.data.category,
        meta: `${formatDate(article.data.pubDate, 'short')} • ${getReadingTime(article)}`,
      },
    });
  }

  return paths;
};

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOgPng(props as OgImageOptions);
  return new Response(Buffer.from(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
