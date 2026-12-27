import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const MODELS_PATH = path.join(ROOT, 'src/data/models.json');
const SOCIAL_DIR = path.join(ROOT, 'public/social');
const HISTORY_PATH = path.join(SOCIAL_DIR, 'ig-history.json');
const CAPTION_PATH = path.join(SOCIAL_DIR, 'latest-reel-caption.txt');
const SITE_URL = 'https://businesswalaravindraprajapat-del.github.io/theoryverse-3d';
const IG_CARD_URL = `${SITE_URL}/social/latest-ig-card.jpg`;
const GRAPH_VERSION = 'v21.0';

async function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createAndPublishInstagramPost({ igUserId, accessToken, imageUrl, caption }) {
  const base = `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(igUserId)}`;

  // Step 1: Create media container
  const createParams = new URLSearchParams({
    image_url: imageUrl,
    caption,
    access_token: accessToken
  });
  const createRes = await fetch(`${base}/media`, {
    method: 'POST',
    body: createParams
  });
  const createData = await createRes.json().catch(() => ({}));
  if (!createRes.ok || !createData.id) {
    throw new Error(`IG media container failed (${createRes.status}): ${JSON.stringify(createData)}`);
  }
  const creationId = createData.id;
  console.log('Created IG media container:', creationId);

  // Step 2: Wait until Meta finishes fetching & processing the JPEG
  for (let attempt = 1; attempt <= 12; attempt++) {
    await sleep(5000);
    const statusRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(creationId)}?fields=status_code&access_token=${encodeURIComponent(accessToken)}`
    );
    const statusData = await statusRes.json().catch(() => ({}));
    const code = statusData?.status_code;
    console.log(`IG container check #${attempt}: ${code || 'UNKNOWN'}`);
    if (code === 'FINISHED') break;
    if (code === 'ERROR' || code === 'EXPIRED') {
      throw new Error(`IG container processing error: ${JSON.stringify(statusData)}`);
    }
  }

  // Step 3: Publish container to @examgurushorts feed
  const pubParams = new URLSearchParams({
    creation_id: creationId,
    access_token: accessToken
  });
  const pubRes = await fetch(`${base}/media_publish`, {
    method: 'POST',
    body: pubParams
  });
  const pubData = await pubRes.json().catch(() => ({}));
  if (!pubRes.ok || !pubData.id) {
    throw new Error(`IG publish failed (${pubRes.status}): ${JSON.stringify(pubData)}`);
  }

  // Optional permalink lookup
  let permalink = null;
  try {
    const infoRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(pubData.id)}?fields=permalink&access_token=${encodeURIComponent(accessToken)}`
    );
    const infoData = await infoRes.json().catch(() => ({}));
    permalink = infoData?.permalink || null;
  } catch {
    // Non-fatal
  }

  return { mediaId: pubData.id, permalink };
}

async function main() {
  const models = await readJsonSafe(MODELS_PATH, []);
  if (!models.length) {
    console.log('No models found. Skipping Instagram auto-post.');
    return;
  }

  const history = await readJsonSafe(HISTORY_PATH, { postedSlugs: [], log: [] });
  const postedSet = new Set(history.postedSlugs || []);
  const target = models[0];

  const igUserId = String(process.env.IG_USER_ID || '').trim();
  const accessToken = String(process.env.IG_ACCESS_TOKEN || '').trim();

  if (!igUserId || !accessToken) {
    console.log(
      'Instagram Graph API secrets (IG_USER_ID / IG_ACCESS_TOKEN) not set yet.\n' +
      `Ready-to-post card: ${IG_CARD_URL}\n` +
      'See docs/INSTAGRAM_AUTO_POST_SETUP.md to enable 100% hands-free daily posting to @examgurushorts.'
    );
    return;
  }

  if (process.argv.includes('--dry-run')) {
    console.log(`Dry-run OK. Would post "${target.slug}" with card ${IG_CARD_URL}`);
    return;
  }

  if (postedSet.has(target.slug)) {
    console.log(`Model "${target.slug}" already posted to Instagram. Skipping duplicate.`);
    return;
  }

  let caption = '';
  try {
    caption = (await fs.readFile(CAPTION_PATH, 'utf8')).trim();
  } catch {
    caption = `${target.titleEn}\nExplore 3D + Blueprint: ${SITE_URL}/#/model/${target.slug}\n#TheoryVerse3D #3DModel #Engineering`;
  }

  // Ensure @examgurushorts brand tag is present without exceeding IG 2200-char caption limit
  if (!caption.toLowerCase().includes('examgurushorts')) {
    caption = `${caption}\n\nFollow @examgurushorts for daily 3D Blueprint drops!`;
  }
  caption = caption.slice(0, 2150);

  // Cache-buster ensures Meta downloads today's freshly deployed JPEG
  const cardUrlWithVer = `${IG_CARD_URL}?v=${Date.now()}`;

  try {
    const result = await createAndPublishInstagramPost({
      igUserId,
      accessToken,
      imageUrl: cardUrlWithVer,
      caption
    });
    history.postedSlugs = [target.slug, ...(history.postedSlugs || [])].slice(0, 200);
    history.log = [
      {
        slug: target.slug,
        mediaId: result.mediaId,
        permalink: result.permalink,
        cardUrl: IG_CARD_URL,
        postedAt: new Date().toISOString()
      },
      ...(history.log || [])
    ].slice(0, 80);
    await fs.writeFile(HISTORY_PATH, `${JSON.stringify(history, null, 2)}\n`, 'utf8');
    console.log(`SUCCESS! Posted live to Instagram @examgurushorts: ${result.permalink || result.mediaId}`);
  } catch (err) {
    console.error('Instagram auto-post error (non-fatal to website deploy):', err?.message || err);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
