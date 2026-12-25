import { SITE_CONFIG } from '../config/site.js';

export function injectAnalytics() {
  const gaId = SITE_CONFIG.analytics?.ga4MeasurementId?.trim();
  if (gaId && !document.getElementById('tv-ga4-script')) {
    const s = document.createElement('script');
    s.id = 'tv-ga4-script';
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true });
  }

  const gsc = SITE_CONFIG.analytics?.googleSiteVerification?.trim();
  if (gsc && !document.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    meta.content = gsc;
    document.head.appendChild(meta);
  }
}

export function injectAdSenseScript() {
  const { enabled, adsenseClientId } = SITE_CONFIG.ads || {};
  const client = adsenseClientId?.trim();
  if (!enabled || !client || document.getElementById('tv-adsense-script')) return;

  const s = document.createElement('script');
  s.id = 'tv-adsense-script';
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
  document.head.appendChild(s);
}

function setMeta(selector, attr, value) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    if (selector.includes('property=')) {
      el.setAttribute('property', selector.match(/property="([^"]+)"/)[1]);
    } else if (selector.includes('name=')) {
      el.setAttribute('name', selector.match(/name="([^"]+)"/)[1]);
    }
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

export function updateSEOHead({ title, description, canonicalPath = '', ogImage = '', noindex = false, jsonLd = null }) {
  if (title) {
    document.title = title;
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[name="twitter:title"]', 'content', title);
  }
  if (description) {
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:description"]', 'content', description);
  }

  const fullUrl = canonicalPath ? `${SITE_CONFIG.siteUrl}/${canonicalPath.replace(/^\//, '')}` : `${SITE_CONFIG.siteUrl}/`;
  setMeta('meta[property="og:url"]', 'content', fullUrl);
  if (ogImage) {
    const absImg = ogImage.startsWith('http')
      ? ogImage
      : `${SITE_CONFIG.siteUrl}/${ogImage.replace(/^\.\//, '')}`;
    setMeta('meta[property="og:image"]', 'content', absImg);
    setMeta('meta[name="twitter:image"]', 'content', absImg);
  }

  setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
  setMeta('meta[name="robots"]', 'content', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', fullUrl);

  const oldLd = document.getElementById('tv-jsonld');
  if (oldLd) oldLd.remove();
  if (jsonLd) {
    const script = document.createElement('script');
    script.id = 'tv-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}

export function trackTheoryBookmark(slug) {
  try {
    const key = 'tv3d_saved_theories';
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw.includes(slug) : false;
  } catch {
    return false;
  }
}

export function toggleTheoryBookmark(slug) {
  try {
    const key = 'tv3d_saved_theories';
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    const set = new Set(Array.isArray(raw) ? raw : []);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    localStorage.setItem(key, JSON.stringify([...set]));
    return set.has(slug);
  } catch {
    return false;
  }
}

export function recordPageView(pagePath) {
  if (typeof window.gtag === 'function' && SITE_CONFIG.analytics?.ga4MeasurementId) {
    window.gtag('event', 'page_view', { page_path: pagePath });
  }
}
