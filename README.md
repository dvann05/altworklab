# AltWorkLab

Fast, static, SEO-first publication built with **Astro** for daily guides on **AI Tools, Practical Workflows & Free Open-Source Alternatives**.

## Features Included
- **Technical SEO:** Automatic `sitemap-index.xml`, `robots.txt`, `rss.xml`, canonical URLs, Open Graph, Twitter Cards, and JSON-LD (`WebSite`, `Organization`, `Article`, `BreadcrumbList`, `FAQPage`).
- **Automatic PNG OG Images:** Generates branded `1200x630` PNG thumbnails at build time (`/og/default.png`, `/og/category/*.png`, `/og/articles/*.png`) using Satori + Resvg WASM.
- **Instant Client-Side Search:** Zero-dependency static `/search.json` index + `/search` page with category filters and `/` keyboard shortcut.
- **AdSense & FTC Ready:** Includes About, Contact, Privacy Policy, Affiliate Disclaimer, Terms of Use, and custom 404 page.
- **Reader UX:** Light/Dark mode toggle, reading progress bar, auto Table of Contents, automatic reading time, FAQ accordion, copy-code buttons, clickable tags, share bar, and related guides.

## Daily Publishing Workflow
1. Copy `ARTICLE_TEMPLATE.md` into `src/content/articles/your-article-slug.md`.
2. Fill in the frontmatter and write your article.
3. Verify locally:
   ```bash
   npm run check && npm run build
   ```
4. Push to GitHub — Vercel automatically rebuilds and publishes the new article, sitemap, RSS feed, search index, and PNG OG image.

## Deployment (GitHub + Vercel + Cloudflare)
1. Push this repository to GitHub.
2. Import the repository in **Vercel** (Framework Preset: `Astro`).
3. Add your domain (`altworklab.web.id`) in Vercel Domains.
4. Point your Cloudflare DNS records (`A` / `CNAME`) to Vercel using **DNS Only** (gray cloud) to avoid SSL conflicts.
5. Submit `https://altworklab.web.id/sitemap-index.xml` in **Google Search Console** and **Bing Webmaster Tools**.
