export const SITE_TITLE = 'AltWorkLab';
export const SITE_TAGLINE = 'Practical AI workflows and open-source software field guides';
export const SITE_DESCRIPTION =
  'Independent field guides on local AI tools, practical automation workflows, and open-source software that replaces expensive subscriptions.';
export const SITE_URL = 'https://altworklab.web.id';
export const SITE_EMAIL = 'hello@altworklab.web.id';
export const SITE_AUTHOR = 'AltWorkLab Editorial';

export const SOCIAL_LINKS = [
  {
    name: 'Bluesky',
    handle: '@altworklab.web.id',
    url: 'https://bsky.app/profile/altworklab.web.id',
  },
  {
    name: 'DEV Community',
    handle: 'dev.to/altworklab',
    url: 'https://dev.to/altworklab',
  },
] as const;

export const SAME_AS_URLS = SOCIAL_LINKS.map((link) => link.url);

export const CATEGORIES = [
  {
    slug: 'ai-tools',
    name: 'AI Tools',
    description:
      'Hands-on field guides covering local AI models, free coding assistants, self-hosted chat UIs, and practical AI utilities you can run privately.',
  },
  {
    slug: 'workflows',
    name: 'Workflows',
    description:
      'Step-by-step reproducible automation workflows for private AI research, local meeting notes, RAG knowledge bases, and self-hosted solo operations.',
  },
  {
    slug: 'alternatives',
    name: 'Open-Source Alternatives',
    description:
      'Free, open-source, and self-hostable software tested as practical drop-in replacements for expensive paid SaaS tools across notes, design, and work.',
  },
  {
    slug: 'comparisons',
    name: 'Comparisons',
    description:
      'Honest side-by-side software comparisons breaking down pricing, privacy, local support, and real tradeoffs so you can pick the right tool fast.',
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
