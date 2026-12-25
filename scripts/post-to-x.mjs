import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const THEORIES_PATH = path.join(ROOT, 'src/data/theories.json');
const SOCIAL_DIR = path.join(ROOT, 'public/social');
const HISTORY_PATH = path.join(SOCIAL_DIR, 'x-history.json');
const QUEUE_PATH = path.join(SOCIAL_DIR, 'x-queue.json');
const LATEST_TXT_PATH = path.join(SOCIAL_DIR, 'latest-x-post.txt');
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

function formatTweet(theory) {
  const tags =
    theory.category === 'quantum'
      ? '#QuantumPhysics #Science #TheoryVerse3D'
      : theory.category === 'biology'
        ? '#Biology #HumanBody #TheoryVerse3D'
        : '#AI #Tech #TheoryVerse3D';
  const url = `${SITE_URL}/#/theory/${theory.slug}`;
  const titleEn = theory.titleEn.length > 78 ? `${theory.titleEn.slice(0, 75)}...` : theory.titleEn;
  const titleHi = theory.titleHi.length > 68 ? `${theory.titleHi.slice(0, 65)}...` : theory.titleHi;
  const text = `🔬 ${titleEn}\n\n🇮🇳 ${titleHi}\n\nExplore in interactive 3D + Quiz:\n${url}\n\n${tags}`;
  const effectiveLen = text.length - url.length + 23;
  if (effectiveLen <= 278) return { text, url, tags };
  return { text: `🔬 ${titleEn}\n\n🇮🇳 ${titleHi.slice(0, 42)}...\n${url}\n\n${tags}`, url, tags };
}

async function readJsonSafe(filePath, fallback) {
  try { return JSON.parse(await fs.readFile(filePath, 'utf8')); } catch { return fallback; }
}

async function postToX(text) {
  const { X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET } = process.env;
  if (!X_API_KEY || !X_API_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_TOKEN_SECRET) {
    return { status: 'skipped_no_credentials' };
  }
  const endpoint = 'https://api.x.com/2/tweets';
  const authHeader = buildOAuthHeader({
    method: 'POST', url: endpoint,
    apiKey: X_API_KEY, apiSecret: X_API_SECRET,
    accessToken: X_ACCESS_TOKEN, accessTokenSecret: X_ACCESS_TOKEN_SECRET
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

async function main() {
  await fs.mkdir(SOCIAL_DIR, { recursive: true });
  const theories = await readJsonSafe(THEORIES_PATH, []);
  const history = await readJsonSafe(HISTORY_PATH, { postedSlugs: [], log: [] });
  if (!theories.length) return;

  const xQueue = theories.slice(0, 7).map((t) => {
    const { text, url } = formatTweet(t);
    return {
      slug: t.slug,
      publishedAt: t.publishedAt,
      category: t.category,
      text,
      url,
      intentUrl: `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`
    };
  });
  await fs.writeFile(QUEUE_PATH, `${JSON.stringify(xQueue, null, 2)}\n`, 'utf8');

  const postedSet = new Set(history.postedSlugs || []);
  const target = theories.find((t) => !postedSet.has(t.slug)) || theories[0];
  const { text, url } = formatTweet(target);
  await fs.writeFile(LATEST_TXT_PATH, `${text}\n`, 'utf8');

  console.log('--- Prepared X Post ---\n' + text + '\n-----------------------');
  console.log('1-Click Intent URL:', `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`);

  if (process.argv.includes('--dry-run')) {
    console.log('Dry-run complete (no X API call made).');
    return;
  }

  if (postedSet.has(target.slug)) {
    console.log(`Theory "${target.slug}" already tweeted. Skipping.`);
    return;
  }

  const result = await postToX(text);
  if (result.status === 'posted') {
    history.postedSlugs = [target.slug, ...(history.postedSlugs || [])].slice(0, 200);
    history.log = [{ slug: target.slug, url, tweetId: result.tweetId, tweetUrl: result.tweetUrl, postedAt: new Date().toISOString() }, ...(history.log || [])].slice(0, 50);
    await fs.writeFile(HISTORY_PATH, `${JSON.stringify(history, null, 2)}\n`, 'utf8');
    console.log(`SUCCESS! Posted live to X: ${result.tweetUrl || result.tweetId}`);
  } else if (result.status === 'skipped_no_credentials') {
    console.log('X API secrets not set yet. Ready-to-post copy saved to public/social/latest-x-post.txt & x-queue.json.');
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
