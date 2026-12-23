import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const MODELS_PATH = path.join(ROOT, 'src/data/models.json');
const QUEUE_PATH = path.join(ROOT, 'src/data/models_queue.json');

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

async function main() {
  const models = JSON.parse(await fs.readFile(MODELS_PATH, 'utf8'));
  const queue = JSON.parse(await fs.readFile(QUEUE_PATH, 'utf8'));
  const today = todayISO();

  if (!queue.length) {
    console.log('models_queue.json is empty — nothing new to publish today.');
    return;
  }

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
    changelog: (nextModel.changelog || []).map((c) => ({
      ...c,
      date: c.date === 'scheduled' ? today : c.date
    }))
  };

  const updatedModels = [entry, ...models];
  await fs.writeFile(MODELS_PATH, `${JSON.stringify(updatedModels, null, 2)}\n`, 'utf8');
  await fs.writeFile(QUEUE_PATH, `${JSON.stringify(queue, null, 2)}\n`, 'utf8');

  console.log(`Auto-published daily 3D model: "${entry.titleEn}" (${entry.slug}, ${entry.version}, ₹${entry.priceInr})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
