import type { APIContext } from 'astro';
import { SITE_TITLE, SITE_DESCRIPTION, SITE_URL, SITE_EMAIL, CATEGORIES } from '../consts';
import { getPublishedArticles } from '../utils/articles';

export async function GET(context: APIContext) {
  const articles = await getPublishedArticles();
  const siteBase = (context.site?.toString() ?? SITE_URL).replace(/\/$/, '');

  const lines: string[] = [
    `# ${SITE_TITLE}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `- Website: ${siteBase}`,
    `- Contact: ${SITE_EMAIL}`,
    `- RSS Feed: ${siteBase}/rss.xml`,
    `- Sitemap: ${siteBase}/sitemap-index.xml`,
    '',
    '## Core Pages',
    '',
    `- [Home](${siteBase}/): Latest practical AI workflows and open-source software field guides.`,
    `- [About](${siteBase}/about): Editorial standards, testing methodology, and mission.`,
    `- [Feed & Subscribe](${siteBase}/feed): RSS feed subscription options.`,
    `- [Contact](${siteBase}/contact): Editorial inquiries, corrections, and suggestions.`,
    '',
  ];

  for (const cat of CATEGORIES) {
    const catArticles = articles.filter((a) => a.data.category === cat.slug);
    if (catArticles.length === 0) continue;

    lines.push(`## ${cat.name}`, '', `> ${cat.description}`, '');
    for (const article of catArticles) {
      lines.push(
        `- [${article.data.title}](${siteBase}/articles/${article.id}): ${article.data.description}`
      );
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
