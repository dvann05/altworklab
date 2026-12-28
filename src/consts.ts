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
    description: 'Hands-on notes on local models, coding assistants, and everyday AI utilities.',
  },
  {
    slug: 'workflows',
    name: 'Workflows',
    description: 'Reproducible automation setups for research, notes, and solo operations.',
  },
  {
    slug: 'alternatives',
    name: 'Open-Source Alternatives',
    description: 'Free and self-hostable tools tested as drop-in replacements for paid SaaS.',
  },
  {
    slug: 'comparisons',
    name: 'Comparisons',
    description: 'Side-by-side tradeoffs to help you pick a tool and move on.',
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
