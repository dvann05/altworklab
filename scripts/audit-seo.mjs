import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const SITE_URL = 'https://altworklab.web.id';

const REQUIRED_ROOT_FILES = [
  'robots.txt',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'rss.xml',
  'llms.txt',
  'ads.txt',
  'search.json',
  'favicon.ico',
  'site.webmanifest',
];

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, acc);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

function routeFromFile(filePath) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'/index.html'.length);
  return '/' + rel;
}

function internalTargetExists(hrefPath) {
  const clean = hrefPath.split('#')[0].split('?')[0];
  if (!clean || clean === '/') {
    return fs.existsSync(path.join(DIST_DIR, 'index.html'));
  }
  const trimmed = clean.replace(/^\/+/, '').replace(/\/+$/, '');
  const candidates = [
    path.join(DIST_DIR, trimmed),
    path.join(DIST_DIR, trimmed, 'index.html'),
    path.join(DIST_DIR, `${trimmed}.html`),
  ];
  return candidates.some((candidate) => {
    if (!fs.existsSync(candidate)) return false;
    const stat = fs.statSync(candidate);
    return stat.isFile();
  });
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('Error: dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

const errors = [];

for (const file of REQUIRED_ROOT_FILES) {
  if (!fs.existsSync(path.join(DIST_DIR, file))) {
    errors.push(`[ROOT] Missing required file in dist/: ${file}`);
  }
}

const htmlFiles = walkHtml(DIST_DIR).sort();
const seenTitles = new Map();
const seenDescriptions = new Map();

let minTitle = Infinity;
let maxTitle = 0;
let minDesc = Infinity;
let maxDesc = 0;
let totalInternalLinks = 0;

for (const file of htmlFiles) {
  const route = routeFromFile(file);
  const html = fs.readFileSync(file, 'utf8');

  // 1. <title>
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch) {
    errors.push(`[TITLE] Missing <title> on ${route}`);
  } else {
    const rawTitle = titleMatch[1].trim();
    const title = decodeHtml(rawTitle);
    minTitle = Math.min(minTitle, title.length);
    maxTitle = Math.max(maxTitle, title.length);

    if (title.length < 15) {
      errors.push(`[TITLE] Too short (${title.length} chars) on ${route}: "${title}"`);
    }
    if (title.length > 65 || rawTitle.length > 70) {
      errors.push(
        `[TITLE] Too long (dec=${title.length}, raw=${rawTitle.length}) on ${route}: "${title}"`
      );
    }
    if (seenTitles.has(title)) {
      errors.push(`[TITLE] Duplicate title on ${route} and ${seenTitles.get(title)}: "${title}"`);
    } else {
      seenTitles.set(title, route);
    }
  }

  // 2. <meta name="description">
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch) {
    errors.push(`[META] Missing meta description on ${route}`);
  } else {
    const desc = decodeHtml(descMatch[1].trim());
    minDesc = Math.min(minDesc, desc.length);
    maxDesc = Math.max(maxDesc, desc.length);

    if (desc.length < 120) {
      errors.push(`[META] Description too short (${desc.length} chars) on ${route}`);
    }
    if (desc.length > 160) {
      errors.push(`[META] Description too long (${desc.length} chars) on ${route}`);
    }
    if (seenDescriptions.has(desc)) {
      errors.push(
        `[META] Duplicate description on ${route} and ${seenDescriptions.get(desc)}`
      );
    } else {
      seenDescriptions.set(desc, route);
    }
  }

  // 3. <h1> count
  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) ?? [];
  if (h1Matches.length === 0) {
    errors.push(`[H1] Missing <h1> on ${route}`);
  } else if (h1Matches.length > 1) {
    errors.push(`[H1] Multiple <h1> tags (${h1Matches.length}) on ${route}`);
  }

  // 4. Canonical
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (route === '/404.html') {
    if (canonicalMatch) {
      errors.push(`[CANONICAL] /404.html should not have a canonical link`);
    }
  } else if (!canonicalMatch) {
    errors.push(`[CANONICAL] Missing canonical link on ${route}`);
  } else {
    const href = canonicalMatch[1];
    if (!href.startsWith(SITE_URL)) {
      errors.push(`[CANONICAL] Unexpected canonical host on ${route}: ${href}`);
    }
    if (href.length > SITE_URL.length + 1 && href.endsWith('/')) {
      errors.push(`[CANONICAL] Trailing slash in canonical on ${route}: ${href}`);
    }
  }

  // Strip <script> blocks before scanning DOM elements (<img>, <a>)
  const htmlWithoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

  // 5. <img> alt attributes
  const imgTags = htmlWithoutScripts.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of imgTags) {
    const altMatch = tag.match(/\balt="([^"]*)"/i);
    const isDecorative = /aria-hidden="true"/i.test(tag);
    if (!altMatch || (!altMatch[1].trim() && !isDecorative)) {
      errors.push(`[IMG] Missing non-empty alt attribute on ${route}: ${tag.slice(0, 80)}`);
    }
  }

  // 6. Internal <a href="/..."> links
  const linkRegex = /<a\b[^>]*\bhref="(\/[^"]*)"/gi;
  let linkMatch;
  while ((linkMatch = linkRegex.exec(htmlWithoutScripts)) !== null) {
    const href = linkMatch[1];
    if (href.startsWith('//')) continue;
    totalInternalLinks++;
    if (!internalTargetExists(href)) {
      errors.push(`[LINK] Broken internal link on ${route} -> ${href}`);
    }
  }
}

console.log('=== AltWorkLab SEO Audit ===');
console.log(`Pages scanned      : ${htmlFiles.length}`);
console.log(`Title length       : ${minTitle}–${maxTitle} chars (target: 15–65)`);
console.log(`Description length : ${minDesc}–${maxDesc} chars (target: 120–160)`);
console.log(`Internal links     : ${totalInternalLinks} checked`);
console.log(`Errors found       : ${errors.length}`);

if (errors.length > 0) {
  console.error('\nSEO Audit Failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('\nSEO Audit Passed (100% clean).');
