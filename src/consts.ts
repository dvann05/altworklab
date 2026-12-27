export const SITE_TITLE = 'AltWorkLab';
export const SITE_TAGLINE = 'AI Tools, Practical Workflows & Free Open-Source Alternatives';
export const SITE_DESCRIPTION =
  'Daily guides on AI tools, practical automation workflows, and free open-source alternatives to expensive software.';
export const SITE_URL = 'https://altworklab.web.id';
export const SITE_EMAIL = 'hello@altworklab.web.id';
export const SITE_AUTHOR = 'AltWorkLab Editorial';

export const CATEGORIES = [
  {
    slug: 'ai-tools',
    name: 'AI Tools',
    description: 'Reviews, practical guides, and real-world use cases for modern AI tools.',
  },
  {
    slug: 'workflows',
    name: 'Workflows',
    description: 'Step-by-step automation and productivity playbooks that save hours every week.',
  },
  {
    slug: 'alternatives',
    name: 'Open-Source Alternatives',
    description: 'Free and open-source replacements for expensive subscription software.',
  },
  {
    slug: 'comparisons',
    name: 'Comparisons',
    description: 'Honest head-to-head breakdowns to help you pick the right tool fast.',
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
