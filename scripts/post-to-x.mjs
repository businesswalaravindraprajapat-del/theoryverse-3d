import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const MODELS_PATH = path.join(ROOT, 'src/data/models.json');
const THEORIES_PATH = path.join(ROOT, 'src/data/theories.json');
const SOCIAL_DIR = path.join(ROOT, 'public/social');
const HISTORY_PATH = path.join(SOCIAL_DIR, 'x-history.json');
const QUEUE_PATH = path.join(SOCIAL_DIR, 'x-queue.json');
const LATEST_TXT_PATH = path.join(SOCIAL_DIR, 'latest-x-post.txt');
const LATEST_THEORY_TXT_PATH = path.join(SOCIAL_DIR, 'latest-theory-x-post.txt');
const LATEST_WA_TXT_PATH = path.join(SOCIAL_DIR, 'latest-whatsapp-post.txt');
const LATEST_REEL_TXT_PATH = path.join(SOCIAL_DIR, 'latest-reel-caption.txt');
const SITE_URL = 'https://businesswalaravindraprajapat-del.github.io/theoryverse-3d';

function rfc3986(str) {
  return encodeURIComponent(String(str)).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

function buildOAuthHeader({ method, url, apiKey, apiSecret, accessToken, accessTokenSecret }) {
  const oauth = {
    oauth_consumer_key: apiKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: accessToken,
    oauth_version: '1.0'
  };
  const paramString = Object.keys(oauth)
    .sort()
    .map((k) => `${rfc3986(k)}=${rfc3986(oauth[k])}`)
    .join('&');
  const baseString = `${method.toUpperCase()}&${rfc3986(url)}&${rfc3986(paramString)}`;
  const signingKey = `${rfc3986(apiSecret)}&${rfc3986(accessTokenSecret)}`;
  oauth.oauth_signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');
  return 'OAuth ' + Object.keys(oauth).sort().map((k) => `${rfc3986(k)}="${rfc3986(oauth[k])}"`).join(', ');
}

function categoryTags(category) {
  const map = {
    house: '#3DHouse #Architecture #CAD #TheoryVerse3D',
    car: '#EV #3DCar #AutoDesign #TheoryVerse3D',
    electronics: '#PCB #Electronics #ESP32 #TheoryVerse3D',
    engines: '#Engineering #EV #Turbine #TheoryVerse3D',
    aerospace: '#SpaceTech #Aerospace #3DModel #TheoryVerse3D',
    fusion: '#CleanEnergy #Fusion #FutureTech #TheoryVerse3D',
    water: '#WaterTech #SolarRO #StartupIndia #TheoryVerse3D',
    robotics: '#Robotics #3DPrinting #CAD #TheoryVerse3D',
    quantum: '#QuantumPhysics #Science #TheoryVerse3D',
    biology: '#Biology #HumanBody #TheoryVerse3D'
  };
  return map[category] || '#3DModel #Blueprint #CAD #TheoryVerse3D';
}

function formatInr(amount) {
  const num = Number(amount || 0);
  if (!num) return 'FREE';
  return `₹${num.toLocaleString('en-IN')}`;
}

function formatModelPost(model) {
  const tags = categoryTags(model.category);
  const url = `${SITE_URL}/#/model/${model.slug}`;
  const priceLabel = model.tier === 'free' || Number(model.priceInr) === 0 ? 'FREE Pack' : formatInr(model.priceInr);
  const titleEn = model.titleEn.length > 74 ? `${model.titleEn.slice(0, 71)}...` : model.titleEn;
  const titleHi = (model.titleHi || model.titleEn).length > 58
    ? `${(model.titleHi || model.titleEn).slice(0, 55)}...`
    : (model.titleHi || model.titleEn);
  const bomCount = (model.bom || []).length;

  let text = `NEW ${model.version || 'v1.0'} • ${titleEn} (${priceLabel})\n\n${titleHi}\n3D Preview + Blueprint + ${bomCount}-Part BOM:\n${url}\n\n${tags}`;
  let effectiveLen = text.length - url.length + 23;
  if (effectiveLen > 276) {
    text = `NEW: ${titleEn} (${priceLabel})\nBlueprint + 3D:\n${url}\n\n${tags}`;
  }

  const whatsappText = [
    `*TheoryVerse 3D — Daily Release (${model.version || 'v1.0'})*`,
    `*${model.titleEn}*`,
    model.titleHi ? `${model.titleHi}` : null,
    ``,
    `Pack Price: *${priceLabel}*`,
    model.estimatedBuildCostInr ? `Est. Real Build Cost: ${formatInr(model.estimatedBuildCostInr)}` : null,
    `Includes: Photo Preview, 2D CAD Blueprint SVG, ${bomCount}-Part BOM & 3D .OBJ`,
    ``,
    `View in 3D & Order: ${url}`,
    `Custom Blueprint Idea? ${SITE_URL}/#/ai-builder`
  ].filter((l) => l !== null).join('\n');

  const reelCaption = [
    `Naya 3D Blueprint LIVE: ${model.titleEn} (${priceLabel})!`,
    model.titleHi ? `${model.titleHi}` : '',
    ``,
    `Andar milega: Photorealistic View + Exploded 3D Model + Part-by-Part BOM (${bomCount} parts) + Manufacturing Steps.`,
    `Aaj hi website par 3 FREE starter models bhi try karein!`,
    ``,
    `Link: ${url}`,
    `Custom idea bhejna ho toh Bio/WhatsApp par message karein.`,
    ``,
    `${tags} #MadeInIndia #Engineering #DIY`
  ].filter((l) => l !== undefined).join('\n');

  return { text, whatsappText, reelCaption, url, tags, priceLabel };
}

function formatTheoryTweet(theory) {
  const tags = categoryTags(theory.category);
  const url = `${SITE_URL}/#/theory/${theory.slug}`;
  const titleEn = theory.titleEn.length > 78 ? `${theory.titleEn.slice(0, 75)}...` : theory.titleEn;
  const titleHi = theory.titleHi.length > 68 ? `${theory.titleHi.slice(0, 65)}...` : theory.titleHi;
  const text = `${titleEn}\n\n${titleHi}\n\nExplore in interactive 3D + Quiz:\n${url}\n\n${tags}`;
  const effectiveLen = text.length - url.length + 23;
  if (effectiveLen <= 278) return { text, url, tags };
  return { text: `${titleEn}\n\n${titleHi.slice(0, 42)}...\n${url}\n\n${tags}`, url, tags };
}

async function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

async function postToX(text) {
  const { X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET } = process.env;
  if (!X_API_KEY || !X_API_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_TOKEN_SECRET) {
    return { status: 'skipped_no_credentials' };
  }
  const endpoint = 'https://api.x.com/2/tweets';
  const authHeader = buildOAuthHeader({
    method: 'POST',
    url: endpoint,
    apiKey: X_API_KEY,
    apiSecret: X_API_SECRET,
    accessToken: X_ACCESS_TOKEN,
    accessTokenSecret: X_ACCESS_TOKEN_SECRET
  });
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('X API error:', res.status, JSON.stringify(data));
    return { status: 'error', httpStatus: res.status, error: data };
  }
  const tweetId = data?.data?.id;
  return { status: 'posted', tweetId, tweetUrl: tweetId ? `https://x.com/i/web/status/${tweetId}` : null };
}

async function postWebhook(payload) {
  const webhookUrl = String(process.env.SOCIAL_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return { status: 'skipped_no_webhook' };
  if (!webhookUrl.startsWith('https://')) {
    console.error('SOCIAL_WEBHOOK_URL must use https://');
    return { status: 'invalid_url' };
  }
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      console.error('Social webhook error:', res.status);
      return { status: 'error', httpStatus: res.status };
    }
    console.log('SUCCESS! Sent daily social payload to SOCIAL_WEBHOOK_URL.');
    return { status: 'sent' };
  } catch (err) {
    console.error('Social webhook request failed:', err?.message || err);
    return { status: 'error' };
  }
}

async function main() {
  await fs.mkdir(SOCIAL_DIR, { recursive: true });
  const models = await readJsonSafe(MODELS_PATH, []);
  const theories = await readJsonSafe(THEORIES_PATH, []);
  const history = await readJsonSafe(HISTORY_PATH, { postedSlugs: [], postedModelSlugs: [], log: [] });
  if (!models.length && !theories.length) return;

  const postedModelSet = new Set(history.postedModelSlugs || []);
  const postedTheorySet = new Set(history.postedSlugs || []);

  // Build combined 7-item ready-to-post queue (newest models + latest theories)
  const modelQueueItems = models.slice(0, 5).map((m) => {
    const p = formatModelPost(m);
    return {
      type: 'model',
      slug: m.slug,
      publishedAt: m.publishedAt,
      category: m.category,
      priceInr: m.priceInr,
      text: p.text,
      whatsappText: p.whatsappText,
      reelCaption: p.reelCaption,
      url: p.url,
      intentUrl: `https://x.com/intent/tweet?text=${encodeURIComponent(p.text)}`,
      whatsappShareUrl: `https://wa.me/?text=${encodeURIComponent(p.whatsappText)}`
    };
  });

  const theoryQueueItems = theories.slice(0, 3).map((t) => {
    const p = formatTheoryTweet(t);
    return {
      type: 'theory',
      slug: t.slug,
      publishedAt: t.publishedAt,
      category: t.category,
      text: p.text,
      url: p.url,
      intentUrl: `https://x.com/intent/tweet?text=${encodeURIComponent(p.text)}`
    };
  });

  await fs.writeFile(QUEUE_PATH, `${JSON.stringify([...modelQueueItems, ...theoryQueueItems], null, 2)}\n`, 'utf8');

  const targetModel = models.find((m) => !postedModelSet.has(m.slug)) || models[0];
  const targetTheory = theories.find((t) => !postedTheorySet.has(t.slug)) || theories[0];

  let modelPack = null;
  if (targetModel) {
    modelPack = formatModelPost(targetModel);
    await fs.writeFile(LATEST_TXT_PATH, `${modelPack.text}\n`, 'utf8');
    await fs.writeFile(LATEST_WA_TXT_PATH, `${modelPack.whatsappText}\n`, 'utf8');
    await fs.writeFile(LATEST_REEL_TXT_PATH, `${modelPack.reelCaption}\n`, 'utf8');
    console.log('--- Prepared Daily Model X Post ---\n' + modelPack.text + '\n-----------------------------------');
    console.log('1-Click Model X Intent:', `https://x.com/intent/tweet?text=${encodeURIComponent(modelPack.text)}`);
  }

  let theoryPack = null;
  if (targetTheory) {
    theoryPack = formatTheoryTweet(targetTheory);
    await fs.writeFile(LATEST_THEORY_TXT_PATH, `${theoryPack.text}\n`, 'utf8');
  }

  if (process.argv.includes('--dry-run')) {
    console.log('Dry-run complete (no external X/webhook calls made).');
    return;
  }

  let historyChanged = false;

  // 1. Auto-post newest unposted 3D Model Product to X
  if (targetModel && modelPack && !postedModelSet.has(targetModel.slug)) {
    const result = await postToX(modelPack.text);
    if (result.status === 'posted') {
      history.postedModelSlugs = [targetModel.slug, ...(history.postedModelSlugs || [])].slice(0, 200);
      history.log = [
        { type: 'model', slug: targetModel.slug, url: modelPack.url, tweetId: result.tweetId, tweetUrl: result.tweetUrl, postedAt: new Date().toISOString() },
        ...(history.log || [])
      ].slice(0, 80);
      historyChanged = true;
      console.log(`SUCCESS! Posted model live to X: ${result.tweetUrl || result.tweetId}`);
    } else if (result.status === 'skipped_no_credentials') {
      console.log('X API secrets not set yet. Daily product copy saved to public/social/latest-x-post.txt, latest-whatsapp-post.txt, latest-reel-caption.txt & x-queue.json.');
    }

    // Optional generic webhook (Zapier / Make / n8n / Telegram Bot)
    await postWebhook({
      event: 'daily_release',
      date: new Date().toISOString().slice(0, 10),
      brand: 'TheoryVerse 3D',
      model: {
        slug: targetModel.slug,
        titleEn: targetModel.titleEn,
        titleHi: targetModel.titleHi,
        version: targetModel.version,
        category: targetModel.category,
        priceLabel: modelPack.priceLabel,
        url: modelPack.url,
        imageUrl: `${SITE_URL}/${String(targetModel.image || '').replace(/^\.\//, '')}`,
        igCardUrl: `${SITE_URL}/social/latest-ig-card.jpg`
      },
      instagramHandle: '@examgurushorts',
      xText: modelPack.text,
      whatsappText: modelPack.whatsappText,
      reelCaption: modelPack.reelCaption,
      theoryText: theoryPack?.text || null
    });
  } else if (targetModel) {
    console.log(`Model "${targetModel.slug}" already tweeted. Skipping duplicate X post.`);
  }

  // 2. Optionally also tweet the daily theory when POST_THEORY_TWEET=true
  if (process.env.POST_THEORY_TWEET === 'true' && targetTheory && theoryPack && !postedTheorySet.has(targetTheory.slug)) {
    const tRes = await postToX(theoryPack.text);
    if (tRes.status === 'posted') {
      history.postedSlugs = [targetTheory.slug, ...(history.postedSlugs || [])].slice(0, 200);
      history.log = [
        { type: 'theory', slug: targetTheory.slug, url: theoryPack.url, tweetId: tRes.tweetId, tweetUrl: tRes.tweetUrl, postedAt: new Date().toISOString() },
        ...(history.log || [])
      ].slice(0, 80);
      historyChanged = true;
      console.log(`SUCCESS! Posted theory live to X: ${tRes.tweetUrl || tRes.tweetId}`);
    }
  }

  if (historyChanged) {
    await fs.writeFile(HISTORY_PATH, `${JSON.stringify(history, null, 2)}\n`, 'utf8');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
