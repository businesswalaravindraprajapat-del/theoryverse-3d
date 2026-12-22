import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const THEORIES_PATH = path.join(ROOT, 'src/data/theories.json');
const QUEUE_PATH = path.join(ROOT, 'src/data/upcoming_queue.json');
const VALID_MODELS = ['entanglement', 'bloch', 'dna', 'neuron', 'neural', 'atom'];
const VALID_CATEGORIES = ['quantum', 'biology', 'ai'];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

async function generateWithGemini(existingTitles) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = `Invent 1 completely new, unique, fascinating science theory blog post in BOTH simple English and easy Hindi (Devanagari).
Topic must rotate across: quantum physics, human body/biology, or technology/AI.
Avoid duplicating these existing titles: ${existingTitles.slice(0, 20).join(' | ')}.
Choose the best matching 3D engine from: ${VALID_MODELS.join(', ')}.
Return STRICT valid JSON only (no markdown fences) matching this exact schema:
{
  "slug": "lowercase-hyphen-slug",
  "category": "quantum" | "biology" | "ai",
  "modelType": one of ${JSON.stringify(VALID_MODELS)},
  "modelConfig": { "primaryColor": "#22d3ee", "accentColor": "#a78bfa" },
  "readMinutes": 5,
  "titleEn": "Catchy English title",
  "titleHi": "आकर्षक हिंदी शीर्षक",
  "subtitleEn": "1 crisp English subtitle",
  "subtitleHi": "1 आसान हिंदी उपशीर्षक",
  "excerptEn": "2 short English teaser sentences",
  "excerptHi": "2 आसान हिंदी वाक्य",
  "analogyEn": "Simple everyday English analogy",
  "analogyHi": "रोज़मर्रा के जीवन का आसान हिंदी उदाहरण",
  "sections": [
    { "headingEn": "1. ...", "headingHi": "1. ...", "bodyEn": "...", "bodyHi": "..." },
    { "headingEn": "2. ...", "headingHi": "2. ...", "bodyEn": "...", "bodyHi": "..." }
  ],
  "steps": [
    { "titleEn": "...", "titleHi": "...", "descEn": "...", "descHi": "...", "paramA": 0.75 }
  ],
  "takeawaysEn": ["...", "..."],
  "takeawaysHi": ["...", "..."],
  "quiz": {
    "questionEn": "...",
    "questionHi": "...",
    "optionsEn": ["A", "B", "C", "D"],
    "optionsHi": ["क", "ख", "ग", "घ"],
    "correctIndex": 0,
    "explainEn": "...",
    "explainHi": "..."
  }
}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.85 }
    })
  });

  if (!res.ok) {
    console.warn(`Gemini API returned HTTP ${res.status}, falling back to queue.`);
    return null;
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  const parsed = JSON.parse(cleaned);
  if (!parsed?.titleEn || !parsed?.titleHi || !parsed?.slug) return null;
  if (!VALID_MODELS.includes(parsed.modelType)) parsed.modelType = 'atom';
  if (!VALID_CATEGORIES.includes(parsed.category)) parsed.category = 'quantum';
  return parsed;
}

async function main() {
  const theories = JSON.parse(await fs.readFile(THEORIES_PATH, 'utf8'));
  const queue = JSON.parse(await fs.readFile(QUEUE_PATH, 'utf8'));
  const today = todayISO();

  const existingSlugs = new Set(theories.map((t) => t.slug));
  let newPost = null;
  let usedQueue = false;

  try {
    newPost = await generateWithGemini(theories.map((t) => t.titleEn));
  } catch (err) {
    console.warn('Gemini generation failed, falling back to queue:', err.message);
  }

  if (!newPost && queue.length > 0) {
    newPost = queue.shift();
    usedQueue = true;
  }

  if (!newPost) {
    console.log('No new post generated and queue is currently empty. Add GEMINI_API_KEY secret or more entries to src/data/upcoming_queue.json.');
    return;
  }

  // Guarantee unique slug
  let slug = newPost.slug;
  if (existingSlugs.has(slug)) {
    slug = `${slug}-${today}`;
  }

  const entry = {
    ...newPost,
    slug,
    publishedAt: today,
    featured: false
  };

  const updatedTheories = [entry, ...theories];
  await fs.writeFile(THEORIES_PATH, `${JSON.stringify(updatedTheories, null, 2)}\n`, 'utf8');

  if (usedQueue) {
    await fs.writeFile(QUEUE_PATH, `${JSON.stringify(queue, null, 2)}\n`, 'utf8');
  }

  console.log(`Published new daily 3D theory: "${entry.titleEn}" (${entry.slug}) [source=${usedQueue ? 'queue' : 'gemini-ai'}]`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
