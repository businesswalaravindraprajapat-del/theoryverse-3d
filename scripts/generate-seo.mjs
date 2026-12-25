import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const SITE_URL = 'https://businesswalaravindraprajapat-del.github.io/theoryverse-3d';
const MODELS_PATH = path.join(ROOT, 'src/data/models.json');
const THEORIES_PATH = path.join(ROOT, 'src/data/theories.json');
const PUBLIC_DIR = path.join(ROOT, 'public');

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function main() {
  const models = JSON.parse(await fs.readFile(MODELS_PATH, 'utf8'));
  const theories = JSON.parse(await fs.readFile(THEORIES_PATH, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  // Private/admin routes (/ceo, /profile) intentionally excluded from public sitemap
  const staticUrls = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${SITE_URL}/#/ai-builder`, priority: '0.95', changefreq: 'weekly' },
    { loc: `${SITE_URL}/#/future`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/#/free`, priority: '0.95', changefreq: 'weekly' },
    { loc: `${SITE_URL}/#/theories`, priority: '0.85', changefreq: 'daily' },
    { loc: `${SITE_URL}/#/partner`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${SITE_URL}/#/legal`, priority: '0.5', changefreq: 'monthly' }
  ];

  const modelUrls = models.map((m) => ({
    loc: `${SITE_URL}/#/model/${m.slug}`,
    lastmod: m.publishedAt || today,
    priority: m.tier === 'free' ? '0.95' : '0.9',
    changefreq: 'weekly'
  }));

  const theoryUrls = theories.map((t) => ({
    loc: `${SITE_URL}/#/theory/${t.slug}`,
    lastmod: t.publishedAt || today,
    priority: '0.8',
    changefreq: 'weekly'
  }));

  const allUrls = [...staticUrls, ...modelUrls, ...theoryUrls];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod || today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // Use deterministic latest content date for lastBuildDate to prevent no-op git churn
  const latestDate = [...models, ...theories]
    .map((x) => x.publishedAt || today)
    .sort()
    .pop() || today;

  const rssItems = [
    ...models.slice(0, 15).map(
      (m) => `    <item>
      <title>${escapeXml(`${m.titleEn} (${m.version}) — ${m.priceInr === 0 ? 'FREE' : `₹${m.priceInr}`}`)}</title>
      <link>${escapeXml(`${SITE_URL}/#/model/${m.slug}`)}</link>
      <guid isPermaLink="false">${escapeXml(m.slug)}</guid>
      <pubDate>${new Date(`${m.publishedAt || today}T06:00:00Z`).toUTCString()}</pubDate>
      <category>${escapeXml(m.category)}</category>
      <description>${escapeXml(`${m.subtitleEn} — ${m.summaryEn}`)}</description>
    </item>`
    ),
    ...theories.slice(0, 10).map(
      (t) => `    <item>
      <title>${escapeXml(`${t.titleEn} | ${t.titleHi}`)}</title>
      <link>${escapeXml(`${SITE_URL}/#/theory/${t.slug}`)}</link>
      <guid isPermaLink="false">${escapeXml(t.slug)}</guid>
      <pubDate>${new Date(`${t.publishedAt || today}T06:00:00Z`).toUTCString()}</pubDate>
      <category>${escapeXml(t.category)}</category>
      <description>${escapeXml(`${t.excerptEn}`)}</description>
    </item>`
    )
  ].join('\n');

  const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>TheoryVerse 3D — House, Car &amp; Electronics 3D Models + Blueprints</title>
    <link>${SITE_URL}/</link>
    <description>Daily 3D models, CAD blueprints, BOM specs, and interactive science explainers in Hindi &amp; English.</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date(`${latestDate}T06:00:00Z`).toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'feed.xml'), feedXml, 'utf8');

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`Generated SEO assets: sitemap.xml (${allUrls.length} URLs), feed.xml, robots.txt`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
