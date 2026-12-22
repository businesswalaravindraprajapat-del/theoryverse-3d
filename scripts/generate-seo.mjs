import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const SITE_URL = 'https://businesswalaravindraprajapat-del.github.io/theoryverse-3d';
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
  const theories = JSON.parse(await fs.readFile(THEORIES_PATH, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  // 1. sitemap.xml
  const staticUrls = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${SITE_URL}/#/partner`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${SITE_URL}/#/studio`, priority: '0.7', changefreq: 'weekly' },
    { loc: `${SITE_URL}/#/about`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${SITE_URL}/#/legal`, priority: '0.5', changefreq: 'monthly' }
  ];

  const theoryUrls = theories.map((t) => ({
    loc: `${SITE_URL}/#/theory/${t.slug}`,
    lastmod: t.publishedAt || today,
    priority: '0.9',
    changefreq: 'weekly'
  }));

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...theoryUrls]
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

  // 2. RSS feed.xml
  const rssItems = theories
    .slice(0, 25)
    .map(
      (t) => `    <item>
      <title>${escapeXml(`${t.titleEn} | ${t.titleHi}`)}</title>
      <link>${escapeXml(`${SITE_URL}/#/theory/${t.slug}`)}</link>
      <guid isPermaLink="false">${escapeXml(t.slug)}</guid>
      <pubDate>${new Date(`${t.publishedAt || today}T06:00:00Z`).toUTCString()}</pubDate>
      <category>${escapeXml(t.category)}</category>
      <description>${escapeXml(`${t.excerptEn} — ${t.excerptHi}`)}</description>
    </item>`
    )
    .join('\n');

  const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>TheoryVerse 3D — Interactive Science in Hindi &amp; English</title>
    <link>${SITE_URL}/</link>
    <description>Daily interactive 3D theories covering Quantum Physics, Human Biology, and AI in easy Hindi and English.</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'feed.xml'), feedXml, 'utf8');

  // 3. robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // 4. ads.txt (placeholder — uncomment & paste your Publisher ID after AdSense approval)
  const adsPath = path.join(PUBLIC_DIR, 'ads.txt');
  try {
    await fs.access(adsPath);
  } catch {
    await fs.writeFile(
      adsPath,
      '# TheoryVerse 3D ads.txt\n# After Google AdSense approval, replace pub-0000000000000000 with your real Publisher ID:\n# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n',
      'utf8'
    );
  }

  console.log(`Generated SEO assets: sitemap.xml (${staticUrls.length + theoryUrls.length} URLs), feed.xml (${Math.min(25, theories.length)} items), robots.txt`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
