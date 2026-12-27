import type { APIRoute } from 'astro';
import { getCategoryBySlug, getPublishedArticles, getReadingTime, formatDate } from '../utils/articles';

export const GET: APIRoute = async () => {
  const articles = await getPublishedArticles();

  const payload = articles.map((article) => {
    const category = getCategoryBySlug(article.data.category);
    return {
      id: article.id,
      url: `/articles/${article.id}`,
      title: article.data.title,
      description: article.data.description,
      category: article.data.category,
      categoryName: category?.name ?? article.data.category,
      tags: article.data.tags,
      date: formatDate(article.data.pubDate, 'short'),
      readingTime: getReadingTime(article),
    };
  });

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
