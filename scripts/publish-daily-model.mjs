import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const MODELS_PATH = path.join(ROOT, 'src/data/models.json');
const QUEUE_PATH = path.join(ROOT, 'src/data/models_queue.json');

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function bumpVersion(ver = 'v1.0') {
  const m = String(ver).match(/^v?(\d+)\.(\d+)$/i);
  if (!m) return `${ver}.1`;
  return `v${m[1]}.${Number(m[2]) + 1}`;
}

const UPGRADE_NOTES = [
  { en: 'Refined structural tolerances, updated BOM sourcing notes & thermal efficiency pass.', hi: 'संरचनात्मक माप, BOM मटेरियल नोट्स और थर्मल एफिशिएंसी का नया अपग्रेड।' },
  { en: 'Added modular assembly callouts, updated power efficiency & serviceability specs.', hi: 'मॉड्यूलर असेंबली नोट्स, बेहतर पावर एफिशिएंसी और मेंटेनेंस डिटेल्स जोड़े गए।' },
  { en: 'Enhanced manufacturing step clarity, safety margins & cost-optimization review.', hi: 'मैन्युफैक्चरिंग स्टेप्स को और स्पष्ट किया गया तथा लागत बचत अपग्रेड जोड़ा गया।' },
  { en: 'Updated CAD blueprint metadata, fastener schedule & next-gen material substitutions.', hi: 'CAD ब्लूप्रिंट मेटाडेटा, फास्टनर लिस्ट और आधुनिक मटेरियल विकल्प अपडेट किए गए।' }
];

async function main() {
  const models = JSON.parse(await fs.readFile(MODELS_PATH, 'utf8'));
  const queue = JSON.parse(await fs.readFile(QUEUE_PATH, 'utf8'));
  const today = todayISO();

  if (queue.length > 0) {
    const nextModel = queue.shift();
    const existingSlugs = new Set(models.map((m) => m.slug));
    let slug = nextModel.slug;
    if (existingSlugs.has(slug)) {
      slug = `${slug}-${today}`;
    }

    const entry = {
      ...nextModel,
      slug,
      publishedAt: today,
      featured: true,
      badge: nextModel.badge || 'NEW UPDATE',
      changelog: (nextModel.changelog || []).map((c) => ({
        ...c,
        date: c.date === 'scheduled' ? today : c.date
      }))
    };

    const updatedModels = [entry, ...models];
    await fs.writeFile(MODELS_PATH, `${JSON.stringify(updatedModels, null, 2)}\n`, 'utf8');
    await fs.writeFile(QUEUE_PATH, `${JSON.stringify(queue, null, 2)}\n`, 'utf8');
    console.log(`Auto-published queued 3D invention: "${entry.titleEn}" (${entry.slug}, ${entry.version}, ₹${entry.priceInr})`);
    return;
  }

  // Fallback infinite daily upgrade loop: pick the oldest updated non-free model and bump its version!
  const candidates = models.filter((m) => m.tier !== 'free');
  const pool = candidates.length ? candidates : models;
  if (!pool.length) {
    console.log('No models found to upgrade.');
    return;
  }

  // Pick oldest by publishedAt
  const target = [...pool].sort((a, b) => String(a.publishedAt || '').localeCompare(String(b.publishedAt || '')))[0];
  const nextVer = bumpVersion(target.version);
  const note = UPGRADE_NOTES[models.length % UPGRADE_NOTES.length];

  const upgradedList = models.map((m) => {
    if (m.slug !== target.slug) return m;
    return {
      ...m,
      version: nextVer,
      publishedAt: today,
      badge: `UPDATED ${nextVer}`,
      featured: true,
      changelog: [
        { version: nextVer, date: today, noteEn: note.en, noteHi: note.hi },
        ...(m.changelog || []).slice(0, 8)
      ]
    };
  });

  // Move freshly upgraded model to top
  const upgradedItem = upgradedList.find((m) => m.slug === target.slug);
  const reordered = [upgradedItem, ...upgradedList.filter((m) => m.slug !== target.slug)];
  await fs.writeFile(MODELS_PATH, `${JSON.stringify(reordered, null, 2)}\n`, 'utf8');
  console.log(`Auto-upgraded existing model to ${nextVer}: "${target.titleEn}" (${target.slug})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
