import { SITE_CONFIG } from '../config/site.js';

export function injectAnalytics() {
  const gaId = SITE_CONFIG.analytics?.ga4MeasurementId;
  if (!gaId || document.getElementById('ga4-script')) return;

  const s = document.createElement('script');
  s.id = 'ga4-script';
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', gaId);
}

export function injectAdSenseScript() {
  const { enabled, adsenseClientId } = SITE_CONFIG.ads || {};
  if (!enabled || !adsenseClientId || document.getElementById('adsense-script')) return;

  const s = document.createElement('script');
  s.id = 'adsense-script';
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClientId)}`;
  document.head.appendChild(s);
}

export function updateSEOHead({ title, description, canonicalPath = '', jsonLd = null }) {
  document.title = title;

  const setMeta = (selector, attr, value) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      if (selector.includes('property=')) {
        el.setAttribute('property', selector.match(/property="([^"]+)"/)[1]);
      } else {
        el.setAttribute('name', selector.match(/name="([^"]+)"/)[1]);
      }
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
  setMeta('meta[name="twitter:title"]', 'content', title);
  setMeta('meta[name="twitter:description"]', 'content', description);

  const canonicalUrl = `${SITE_CONFIG.siteUrl}/${canonicalPath}`;
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);

  const existingLd = document.getElementById('tv-jsonld');
  if (existingLd) existingLd.remove();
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

export function recordPageView(path) {
  if (window.gtag && SITE_CONFIG.analytics?.ga4MeasurementId) {
    window.gtag('event', 'page_view', { page_path: path });
  }
}
