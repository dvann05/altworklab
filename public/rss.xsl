<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="3.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes" />
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="en">
      <head>
        <title><xsl:value-of select="/rss/channel/title" /> — RSS Feed</title>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <style type="text/css">
          :root {
            --bg: #fafafa;
            --surface: #f2f4f1;
            --border: #e0e4df;
            --text: #181a18;
            --muted: #555a55;
            --accent: #1b5e42;
            --accent-hover: #144732;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: #111312;
              --surface: #181b19;
              --border: #262b28;
              --text: #eceeeb;
              --muted: #9ba29b;
              --accent: #52b788;
              --accent-hover: #74c69d;
            }
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            background: var(--bg);
            color: var(--text);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.65;
            padding: 2rem 1.25rem 4rem;
          }
          .wrap {
            max-width: 760px;
            margin: 0 auto;
          }
          .top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            padding-bottom: 1rem;
            margin-bottom: 1.75rem;
            border-bottom: 1px solid var(--border);
          }
          .brand {
            display: inline-flex;
            align-items: center;
            gap: 0.55rem;
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 1.25rem;
            font-weight: 600;
            color: var(--text);
            text-decoration: none;
          }
          .back {
            font-size: 0.9rem;
            color: var(--accent);
            text-decoration: none;
            font-weight: 600;
          }
          .back:hover { text-decoration: underline; }
          h1 {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: clamp(1.6rem, 4vw, 2.2rem);
            font-weight: 600;
            margin: 0 0 0.5rem;
            line-height: 1.2;
          }
          .lead {
            margin: 0 0 1.25rem;
            color: var(--muted);
            font-size: 0.98rem;
          }
          .feed-box {
            background: var(--surface);
            border-left: 3px solid var(--accent);
            padding: 1rem 1.15rem;
            margin-bottom: 2rem;
            font-size: 0.92rem;
          }
          .feed-box p {
            margin: 0 0 0.55rem;
            color: var(--muted);
          }
          .feed-url {
            display: inline-block;
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 0.86rem;
            background: var(--bg);
            border: 1px solid var(--border);
            padding: 0.35rem 0.65rem;
            border-radius: 4px;
            color: var(--text);
            word-break: break-all;
          }
          .section-title {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 1.25rem;
            margin: 0 0 0.5rem;
            padding-bottom: 0.5rem;
            border-bottom: 1px solid var(--border);
          }
          .item {
            padding: 1.15rem 0;
            border-bottom: 1px solid var(--border);
          }
          .item h2 {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 1.18rem;
            font-weight: 600;
            margin: 0 0 0.3rem;
            line-height: 1.3;
          }
          .item h2 a {
            color: var(--text);
            text-decoration: none;
          }
          .item h2 a:hover {
            color: var(--accent);
          }
          .item p {
            margin: 0 0 0.35rem;
            color: var(--muted);
            font-size: 0.94rem;
          }
          .date {
            font-size: 0.82rem;
            color: var(--muted);
          }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="top">
            <a class="brand" href="/">
              <img src="/favicon.svg" alt="" width="24" height="24" />
              <span><xsl:value-of select="/rss/channel/title" /></span>
            </a>
            <a class="back" href="/">Back to site</a>
          </div>

          <h1>RSS Feed</h1>
          <p class="lead"><xsl:value-of select="/rss/channel/description" /></p>

          <div class="feed-box">
            <p>
              <strong>This is an RSS feed.</strong> Copy the URL below into your feed reader
              (NetNewsWire, Feedly, Inoreader, Thunderbird, etc.) to follow new guides automatically:
            </p>
            <span class="feed-url">https://altworklab.web.id/rss.xml</span>
          </div>

          <h2 class="section-title">Latest published guides</h2>
          <xsl:for-each select="/rss/channel/item">
            <article class="item">
              <h2>
                <a>
                  <xsl:attribute name="href">
                    <xsl:value-of select="link" />
                  </xsl:attribute>
                  <xsl:value-of select="title" />
                </a>
              </h2>
              <p><xsl:value-of select="description" /></p>
              <div class="date"><xsl:value-of select="pubDate" /></div>
            </article>
          </xsl:for-each>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
