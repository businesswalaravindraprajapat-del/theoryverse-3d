import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  Download,
  ShoppingCart,
  ShieldCheck,
  Check,
  Bot,
  Gift,
  Layers,
  Star,
  Rocket,
  X,
  Trash2,
  CreditCard,
  Clock,
  Calendar,
  Heart,
  SlidersHorizontal
} from 'lucide-react';
import modelsData from './data/models.json';
import modelsQueueData from './data/models_queue.json';
import theoriesData from './data/theories.json';
import queueData from './data/upcoming_queue.json';
import { MARKET_CATEGORIES, TIER_META, CATEGORIES, SITE_CONFIG, AI_PRICING_CONFIG } from './config/site.js';
import Navbar from './components/Navbar.jsx';
import TheoryCardArt from './components/TheoryCardArt.jsx';
import AdSlot from './components/AdSlot.jsx';
import { getSavedUser, clearUserProfile } from './utils/auth.js';
import { downloadFreeStarterBundle } from './utils/downloads.js';
import { getStoreState, getSavedCart, saveCart, trackModelDownload } from './utils/storeMetrics.js';
import { injectAnalytics, injectAdSenseScript, updateSEOHead, recordPageView } from './utils/seo.js';

const Engineering3DViewer = lazy(() => import('./components/Engineering3DViewer.jsx'));
const ModelDetail = lazy(() => import('./components/ModelDetail.jsx'));
const AiBlueprintBuilder = lazy(() => import('./components/AiBlueprintBuilder.jsx'));
const FutureCivilizationHub = lazy(() => import('./components/FutureCivilizationHub.jsx'));
const CeoDashboard = lazy(() => import('./components/CeoDashboard.jsx'));
const CheckoutModal = lazy(() => import('./components/CheckoutModal.jsx'));
const TheoryDetail = lazy(() => import('./components/TheoryDetail.jsx'));
const TheoryStudio = lazy(() => import('./components/TheoryStudio.jsx'));
const PartnerPage = lazy(() => import('./components/PartnerPage.jsx'));
const LegalPage = lazy(() => import('./components/LegalPage.jsx'));
const SupportModal = lazy(() => import('./components/SupportModal.jsx'));
const AuthModal = lazy(() => import('./components/AuthModal.jsx'));
const ProfilePage = lazy(() => import('./components/ProfilePage.jsx'));

function RouteLoader({ isHi }) {
  return (
    <div className="lazy-route-loader" role="status" aria-live="polite">
      <span className="pulse-dot" />
      <span>{isHi ? 'मॉड्यूल लोड हो रहा है...' : 'Loading module...'}</span>
    </div>
  );
}

function parseHashRoute() {
  const full = window.location.hash.replace(/^#/, '') || '/';
  const [raw, qs] = full.split('?');
  const params = new URLSearchParams(qs || '');
  const qParam = params.get('q') || '';
  if (raw.startsWith('/model/')) return { view: 'model', slug: raw.replace('/model/', ''), qParam };
  if (raw.startsWith('/theory/')) return { view: 'theory', slug: raw.replace('/theory/', ''), qParam };
  if (raw === '/ai-builder') return { view: 'ai-builder', qParam };
  if (raw === '/future') return { view: 'future', qParam };
  if (raw === '/profile') return { view: 'profile', qParam };
  if (raw === '/free') return { view: 'home', onlyFree: true, qParam };
  if (raw === '/ceo') return { view: 'ceo', qParam };
  if (raw === '/theories') return { view: 'theories', qParam };
  if (raw === '/studio') return { view: 'studio', qParam };
  if (raw === '/partner') return { view: 'partner', qParam };
  if (raw === '/legal') return { view: 'legal', qParam };
  if (raw === '/about') return { view: 'ceo', qParam };
  return { view: 'home', onlyFree: false, qParam };
}

export default function App() {
  const [routeObj, setRouteObj] = useState(parseHashRoute);
  const [lang, setLang] = useState('dual');
  const [category, setCategory] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [query, setQuery] = useState(() => parseHashRoute().qParam || '');
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tv_wishlist_v1') || '[]'); } catch { return []; }
  });
  const [heroIdx, setHeroIdx] = useState(0);
  const [cart, setCart] = useState(() => getSavedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState(() => getSavedUser());
  const [toast, setToast] = useState('');
  const [priceOverrides, setPriceOverrides] = useState(() => getStoreState().priceOverrides || {});
  const [aiPercent, setAiPercent] = useState(AI_PRICING_CONFIG.blueprintPercentOfBuildCost);
  const [localTheories, setLocalTheories] = useState([]);

  const toggleWishlist = (slug) => {
    setWishlist((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try { localStorage.setItem('tv_wishlist_v1', JSON.stringify(next)); } catch {}
      showToast(prev.includes(slug) ? (isHi ? 'विशलिस्ट से हटाया गया' : 'Removed from wishlist') : (isHi ? 'विशलिस्ट में सेव किया!' : 'Saved to wishlist!'));
      return next;
    });
  };

  const isHi = lang === 'hi';

  useEffect(() => {
    injectAnalytics();
    injectAdSenseScript();
  }, []);

  useEffect(() => {
    const onHash = () => setRouteObj(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    recordPageView(window.location.hash || '#/');
    if (routeObj.view === 'home') {
      setTierFilter(routeObj.onlyFree ? 'free' : 'all');
      updateSEOHead({
        title: routeObj.onlyFree
          ? 'Free 3D Starter Models & Blueprints | TheoryVerse 3D'
          : 'TheoryVerse 3D — House, Car & Electronics 3D Models + Blueprints',
        description:
          'Download Free Starter 3D models & CAD blueprints for House, Car, and Electronics. Upgrade to Pro & Master engineering packs with full BOM & specs. Daily new releases.',
        canonicalPath: routeObj.onlyFree ? '#/free' : ''
      });
    } else if (routeObj.view === 'ceo') {
      updateSEOHead({
        title: 'CEO Command Center | TheoryVerse 3D',
        description: 'Internal operations dashboard for TheoryVerse 3D.',
        canonicalPath: '#/ceo',
        noindex: true
      });
    } else if (routeObj.view === 'theories') {
      updateSEOHead({
        title: 'Interactive 3D Science Lab | TheoryVerse 3D',
        description: 'Explore Quantum Physics, Biology, and AI in Hindi & English with interactive 3D models.',
        canonicalPath: '#/theories'
      });
    } else if (routeObj.view === 'partner') {
      updateSEOHead({
        title: 'Partner & Sponsorships | TheoryVerse 3D',
        description: 'Commission custom 3D models, CAD blueprints, and sponsor bilingual science explainers.',
        canonicalPath: '#/partner'
      });
    } else if (routeObj.view === 'ai-builder') {
      updateSEOHead({
        title: 'AI Blueprint & Cost Estimator Studio | TheoryVerse 3D',
        description: 'Preview any House, EV, Engine, Electronic PCB, or Fusion concept free, then unlock full blueprints and build steps.',
        canonicalPath: '#/ai-builder'
      });
    } else if (routeObj.view === 'future') {
      updateSEOHead({
        title: 'Future Civilization & Fusion Research Lab | TheoryVerse 3D',
        description: 'Explore clean fusion tokamaks, lunar habitats, electric turbines, and human civilization expansion.',
        canonicalPath: '#/future'
      });
    } else if (routeObj.view === 'profile') {
      updateSEOHead({
        title: 'My Profile & Orders | TheoryVerse 3D',
        description: 'Manage your personal profile, saved wishlist, UPI orders, custom AI blueprint requests, and free downloads.',
        canonicalPath: '#/profile',
        noindex: true
      });
    } else if (routeObj.view === 'legal') {
      updateSEOHead({
        title: 'Privacy, Terms & Disclosure | TheoryVerse 3D',
        description: 'Privacy policy, licensing terms, and advertising disclosure for TheoryVerse 3D.',
        canonicalPath: '#/legal'
      });
    }
  }, [routeObj]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const navigate = (path) => {
    window.location.hash = `#${path}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allModels = useMemo(() => {
    return modelsData.map((m) => ({
      ...m,
      priceInr: priceOverrides[m.slug] !== undefined ? Number(priceOverrides[m.slug]) : m.priceInr
    }));
  }, [priceOverrides]);

  const heroModels = useMemo(() => [
    allModels.find((m) => m.slug === 'earth-floating-ecocity-v1') || allModels[0],
    allModels.find((m) => m.slug === 'space-ion-probe-v2') || allModels[0],
    allModels.find((m) => m.slug === 'earth-carbon-capture-v2') || allModels[1],
    allModels.find((m) => m.slug === 'fusion-tokamak-concept-v3') || allModels[2]
  ], [allModels]);

  const freeStarters = useMemo(() => allModels.filter((m) => m.tier === 'free'), [allModels]);

  const filteredModels = useMemo(() => {
    const list = allModels.filter((m) => {
      if (category !== 'all' && m.category !== category) return false;
      if (tierFilter === 'wishlist' && !wishlist.includes(m.slug)) return false;
      if (tierFilter !== 'all' && tierFilter !== 'wishlist' && m.tier !== tierFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        m.titleEn.toLowerCase().includes(q) ||
        m.titleHi.toLowerCase().includes(q) ||
        (m.subtitleEn || '').toLowerCase().includes(q) ||
        (m.subtitleHi || '').toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q)
      );
    });
    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceInr - b.priceInr);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceInr - a.priceInr);
    else if (sortBy === 'rating') sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sortBy === 'free-first') sorted.sort((a, b) => (a.priceInr === 0 ? -1 : b.priceInr === 0 ? 1 : a.priceInr - b.priceInr));
    else if (sortBy === 'featured') sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return sorted;
  }, [allModels, category, tierFilter, query, sortBy, wishlist]);

  const activeModel = useMemo(() => {
    if (routeObj.view !== 'model') return null;
    return allModels.find((m) => m.slug === routeObj.slug) || allModels[0];
  }, [routeObj, allModels]);

  const allTheories = useMemo(() => [...localTheories, ...theoriesData], [localTheories]);
  const activeTheory = useMemo(() => {
    if (routeObj.view !== 'theory') return null;
    return allTheories.find((t) => t.slug === routeObj.slug) || allTheories[0];
  }, [routeObj, allTheories]);

  const handleAddToCart = (item) => {
    if (item.priceInr === 0) {
      downloadFreeStarterBundle(item);
      trackModelDownload(item.slug);
      showToast(isHi ? 'फ़्री पैक डाउनलोड शुरू!' : `Downloading free pack: ${item.slug}`);
      return;
    }
    setCart((prev) => {
      if (prev.some((x) => (x.slug || x.id) === (item.slug || item.id))) {
        showToast(isHi ? 'यह मॉडल पहले से कार्ट में है!' : 'Already in your cart!');
        return prev;
      }
      showToast(isHi ? 'कार्ट में जोड़ दिया गया!' : `Added ${item.titleEn} to cart!`);
      return [...prev, item];
    });
  };

  const handleBuyNow = (item) => {
    setCheckoutItems([item]);
  };

  const handleBuyBundle = () => {
    setCheckoutItems([{
      id: SITE_CONFIG.bundle.id,
      slug: SITE_CONFIG.bundle.id,
      titleEn: SITE_CONFIG.bundle.titleEn,
      titleHi: SITE_CONFIG.bundle.titleHi,
      priceInr: SITE_CONFIG.bundle.priceInr
    }]);
  };

  const cartTotal = cart.reduce((sum, it) => sum + Number(it.priceInr || 0), 0);
  const navRoute =
    routeObj.view === 'home' && routeObj.onlyFree
      ? '/free'
      : routeObj.view === 'ai-builder'
        ? '/ai-builder'
        : routeObj.view === 'future'
          ? '/future'
          : routeObj.view === 'profile'
            ? '/profile'
            : routeObj.view === 'ceo'
              ? '/ceo'
              : routeObj.view === 'theories' || routeObj.view === 'theory'
                ? '/theories'
                : routeObj.view === 'partner'
                  ? '/partner'
                  : '/';

  return (
    <div>
      <Navbar
        route={navRoute}
        navigate={navigate}
        lang={lang}
        setLang={setLang}
        cartCount={cart.length}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenSupport={() => setSupportOpen(true)}
      />

      {/* PERSONAL PROFILE PAGE */}
      <Suspense fallback={<RouteLoader isHi={isHi} />}>
      {routeObj.view === 'profile' && (
        <ProfilePage
          user={user}
          allModels={allModels}
          wishlist={wishlist}
          lang={lang}
          onOpenAuth={() => setAuthOpen(true)}
          onUpdateUser={(u) => setUser(u)}
          onSignOut={() => {
            clearUserProfile();
            setUser(null);
            showToast(isHi ? 'साइन आउट हो गया!' : 'Signed out.');
            navigate('/');
          }}
          onSelectModel={(slug) => navigate(`/model/${slug}`)}
          onToast={showToast}
        />
      )}

      {/* AI BLUEPRINT STUDIO */}
      {routeObj.view === 'ai-builder' && (
        <AiBlueprintBuilder
          lang={lang}
          user={user}
          ceoPercent={aiPercent}
          onBuyCustomBlueprint={handleBuyNow}
          onNavigateFuture={() => navigate('/future')}
          onToast={showToast}
        />
      )}

      {/* FUTURE CIVILIZATION & FUSION R&D LAB */}
      {routeObj.view === 'future' && (
        <FutureCivilizationHub
          lang={lang}
          onSelectModel={(slug) => navigate(`/model/${slug}`)}
          onOpenAiBuilder={() => navigate('/ai-builder')}
        />
      )}

      {/* PRODUCT DETAIL */}
      {routeObj.view === 'model' && activeModel && (
        <ModelDetail
          model={activeModel}
          allModels={allModels}
          lang={lang}
          onBack={() => navigate('/')}
          onSelectModel={(slug) => navigate(`/model/${slug}`)}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onToast={showToast}
        />
      )}

      {/* CEO DASHBOARD */}
      {routeObj.view === 'ceo' && (
        <CeoDashboard
          models={allModels}
          queue={modelsQueueData}
          lang={lang}
          aiPercent={aiPercent}
          onAiPercentChange={(val) => {
            setAiPercent(val);
            showToast(isHi ? `AI प्राइसिंग नियम अपडेट: ${val}%` : `CEO AI Blueprint fee updated to ${val}% of build cost`);
          }}
          onSelectModel={(slug) => navigate(`/model/${slug}`)}
          onPricesUpdated={(overrides) => setPriceOverrides({ ...overrides })}
          onToast={showToast}
        />
      )}

      {/* PRESERVED SCIENCE THEORY LAB */}
      {routeObj.view === 'theory' && activeTheory && (
        <TheoryDetail
          theory={activeTheory}
          allTheories={allTheories}
          lang={lang}
          onBack={() => navigate('/theories')}
          onSelectTheory={(slug) => navigate(`/theory/${slug}`)}
          onPartnerClick={() => navigate('/partner')}
          onToast={showToast}
        />
      )}

      {routeObj.view === 'theories' && (
        <main className="container" style={{ padding: '38px 24px 72px' }}>
          <span className="eyebrow"><Sparkles size={14} /> Interactive 3D Science Lab</span>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', marginBottom: 8 }}>
            {isHi ? 'क्वांटम, बायोलॉजी और AI 3D थ्योरी लाइब्रेरी' : 'Quantum, Biology & AI 3D Science Theories'}
          </h1>
          <p style={{ color: '#94a3b8', marginBottom: 24 }}>
            {isHi ? 'हमारे सभी इंटरैक्टिव विज्ञान ब्लॉग यहाँ सुरक्षित और लाइव हैं।' : 'All interactive bilingual science theories remain live and accessible here.'}
          </p>
          <div className="theory-grid">
            {allTheories.map((item) => {
              const cat = CATEGORIES[item.category] || CATEGORIES.quantum;
              return (
                <article
                  key={item.slug}
                  className="theory-card"
                  style={{ '--card-accent': cat.color }}
                  onClick={() => navigate(`/theory/${item.slug}`)}
                >
                  <div className="card-preview">
                    <div className="card-preview-badges">
                      <span className="badge" style={{ color: cat.color, borderColor: cat.color }}>{isHi ? cat.labelHi : cat.labelEn}</span>
                    </div>
                    <TheoryCardArt
                      modelType={item.modelType}
                      primary={item.modelConfig?.primaryColor || cat.color}
                      accent={item.modelConfig?.accentColor || cat.accent}
                    />
                  </div>
                  <div className="card-body">
                    <div className="card-meta">
                      <span><Calendar size={12} /> {item.publishedAt}</span>
                      <span><Clock size={12} /> {item.readMinutes} min</span>
                    </div>
                    <h3 className="card-title">{isHi ? item.titleHi : item.titleEn}</h3>
                    <p className="card-excerpt">{isHi ? item.excerptHi : item.excerptEn}</p>
                    <div className="card-footer"><span>Explore 3D</span><ArrowRight size={15} /></div>
                  </div>
                </article>
              );
            })}
          </div>
        </main>
      )}

      {routeObj.view === 'studio' && (
        <TheoryStudio
          queue={queueData}
          lang={lang}
          onAddLocalTheory={(draft) => setLocalTheories((prev) => [draft, ...prev])}
          onToast={showToast}
        />
      )}

      {routeObj.view === 'partner' && (
        <PartnerPage
          lang={lang}
          totalPosts={allModels.length + allTheories.length}
          queuedPosts={modelsQueueData.length}
          onToast={showToast}
        />
      )}

      {routeObj.view === 'legal' && <LegalPage lang={lang} />}
      </Suspense>

      {/* FLAGSHIP 3D MODELS & BLUEPRINTS MARKETPLACE HOME */}
      {routeObj.view === 'home' && (
        <main className="container">
          {/* Hero */}
          <section className="hero">
            <div className="hero-grid">
              <div>
                <div className="eyebrow">
                  <span className="pulse-dot" />
                  {isHi
                    ? '3 फ़्री स्टार्टर मॉडल लाइव • रोज़ 1 नया ऑटो वर्ज़न'
                    : '3 Free Starters Live • Daily Auto-Upgraded Releases'}
                </div>

                <h1 className="hero-title">
                  {isHi ? (
                    <>
                      हाउस, कार और इलेक्ट्रॉनिक्स के <span className="gradient">3D मॉडल &amp; ब्लूप्रिंट</span>
                    </>
                  ) : (
                    <>
                      Realistic <span className="gradient">3D Models &amp; Blueprints</span> Ready to Build
                    </>
                  )}
                </h1>

                <p className={`hero-subtitle ${isHi ? 'hindi-text' : ''}`}>
                  {isHi
                    ? 'हर कैटेगरी में 1-1 मॉडल बिल्कुल फ़्री शुरू करें! अपग्रेडेड Pro और Master वर्ज़न में रियलिस्टिक फोटो, एक्सप्लोडेड 3D व्यू, पूरे 2D CAD ब्लूप्रिंट और BOM मटेरियल डिटेल्स पाएँ।'
                    : 'Start with 1 FREE starter 3D model in House, Car, and Electronics. Upgrade to Pro & Master Blueprint packs with photorealistic renders, exploded WebGL viewers, 2D CAD sheets, and full engineering BOMs.'}
                </p>

                <div className="hero-cta">
                  <button className="btn btn-primary" onClick={() => navigate('/ai-builder')}>
                    <Sparkles size={16} />
                    {isHi ? 'AI ब्लूप्रिंट बनाएँ' : 'Launch AI Builder'}
                  </button>
                  <button className="btn btn-secondary" onClick={() => navigate('/future')}>
                    <Rocket size={16} />
                    {isHi ? 'फ्यूज़न & स्पेस R&D' : 'Fusion & Space Lab'}
                  </button>
                </div>

                <div className="hero-stats">
                  <div className="stat-box">
                    <div className="stat-value">3 FREE</div>
                    <div className="stat-label">{isHi ? 'हाउस • कार • PCB' : 'House • Car • PCB'}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value">{allModels.length}</div>
                    <div className="stat-label">{isHi ? 'लाइव 3D मॉडल' : 'Live 3D Assets'}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value">{modelsQueueData.length}+</div>
                    <div className="stat-label">{isHi ? 'डेली ऑटो क्यू' : 'Daily Releases'}</div>
                  </div>
                </div>
              </div>

              <div className="hero-stage">
                <Suspense
                  fallback={
                    <div className="hero-viewer-fallback">
                      <img src={heroModels[heroIdx]?.image} alt={heroModels[heroIdx]?.titleEn || '3D Model Preview'} />
                      <span>{isHi ? '3D इंजन लोड हो रहा है...' : 'Loading Interactive 3D...'}</span>
                    </div>
                  }
                >
                  <Engineering3DViewer model={heroModels[heroIdx]} lang={lang} compact />
                </Suspense>
                <div className="hero-stage-caption">
                  <span style={{ color: '#cbd5e1', fontWeight: 500, fontSize: '0.84rem' }}>
                    {isHi ? '3D प्रीव्यू:' : 'Live Showcase:'}
                  </span>
                  <div className="stage-switcher">
                    {[
                      { label: isHi ? 'इको-सिटी' : 'Eco-City', idx: 0 },
                      { label: isHi ? 'अंतरिक्ष यान' : 'Ion Probe', idx: 1 },
                      { label: isHi ? 'कार्बन टावर' : 'Carbon DAC', idx: 2 },
                      { label: isHi ? 'फ़्यूज़न' : 'Fusion', idx: 3 }
                    ].map((s) => (
                      <button
                        key={s.label}
                        className={`stage-chip ${heroIdx === s.idx ? 'active' : ''}`}
                        onClick={() => setHeroIdx(s.idx)}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PROFESSIONAL COMPANY TRUST STRIP */}
          <section className="company-trust-strip">
            <div className="trust-item">
              <ShieldCheck size={20} style={{ color: '#34d399' }} />
              <div>
                <strong>{isHi ? '100% डायरेक्ट UPI भुगतान' : 'Direct Verified UPI'}</strong>
                <span>{isHi ? 'कोई छिपा शुल्क नहीं • सुरक्षित QR' : 'Zero middleman • Instant QR checkout'}</span>
              </div>
            </div>
            <div className="trust-item">
              <Layers size={20} style={{ color: '#38bdf8' }} />
              <div>
                <strong>{isHi ? 'पार्ट-बाय-पार्ट असेंबली मैप' : 'Joint-by-Joint Blueprints'}</strong>
                <span>{isHi ? 'हर पार्ट कैसे जुड़ा है — साफ़ दिखे' : 'Exact mounting, torque & tolerances'}</span>
              </div>
            </div>
            <div className="trust-item">
              <Bot size={20} style={{ color: '#a78bfa' }} />
              <div>
                <strong>{isHi ? 'रोज़ नया ऑटोमैटिक वर्ज़न' : 'Automated Daily R&D'}</strong>
                <span>{isHi ? '11:30 AM IST पर लाइव अपडेट' : 'New models & upgrades published daily'}</span>
              </div>
            </div>
            <div className="trust-item">
              <Sparkles size={20} style={{ color: '#fbbf24' }} />
              <div>
                <strong>{isHi ? 'कस्टम AI ऑर्डर स्टूडियो' : 'Custom Idea Engine'}</strong>
                <span>{isHi ? 'लिखें क्या बनाना है — फोटो पहले फ्री' : 'Photo preview free • Micro-BOM on unlock'}</span>
              </div>
            </div>
          </section>

          {/* FREE STARTER LAUNCH SECTION */}
          {!routeObj.onlyFree && (
            <section className="free-launch-strip">
              <div className="section-head" style={{ marginBottom: 16 }}>
                <div>
                  <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <Gift size={22} style={{ color: '#34d399' }} />
                    {isHi ? 'शुरुआत फ़्री में करें — हर कैटेगरी का 1-1 मॉडल ₹0' : 'Start Free — 1 Starter Model per Category (₹0)'}
                  </h2>
                  <p className="section-desc" style={{ margin: '4px 0 0' }}>
                    {isHi
                      ? 'हाउस, कार और इलेक्ट्रॉनिक्स — तीनों के वर्किंग 3D .OBJ, ब्लूप्रिंट .SVG और स्पेक्स बिना पेमेंट डाउनलोड करें!'
                      : 'Test our quality first! Real .OBJ 3D mesh, 2D blueprint SVG, and spec JSON included free.'}
                  </p>
                </div>
              </div>
              <div className="free-three-grid">
                {freeStarters.map((m) => (
                  <div key={m.slug} className="free-mini-card" onClick={() => navigate(`/model/${m.slug}`)}>
                    <img src={m.image} alt={m.titleEn} />
                    <div className="free-mini-body">
                      <span className="badge free-badge">FREE • {m.category.toUpperCase()}</span>
                      <h4>{isHi ? m.titleHi : m.titleEn}</h4>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ marginTop: 8, width: '100%' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          trackModelDownload(m.slug);
                          downloadFreeStarterBundle(m);
                          showToast(isHi ? 'फ़्री पैक डाउनलोड शुरू!' : `Downloading ${m.slug} free pack!`);
                        }}
                      >
                        <Download size={14} /> {isHi ? 'तुरंत डाउनलोड (.OBJ + .SVG)' : 'Download Free Pack'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* E-COMMERCE SHOP SEARCH & FILTER BAR */}
          <section id="catalog" style={{ marginTop: 42 }}>
            <div className="shop-search-hero">
              <div className="shop-search-input-wrap">
                <Search size={20} style={{ color: '#38bdf8', flexShrink: 0 }} />
                <input
                  className="shop-search-input"
                  placeholder={
                    isHi
                      ? 'कोई भी प्रोडक्ट खोजें: House, Minar Tower, EV Car, RO Water, PCB, Robot, Rocket, Fusion...'
                      : 'Search the 3D Store: House, Tower, EV Car, RO Water, PCB, Robot, Turbine, Rocket, Fusion...'
                  }
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button type="button" className="clear-search-btn" onClick={() => setQuery('')}>
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="shop-sort-wrap">
                <SlidersHorizontal size={15} style={{ color: '#94a3b8' }} />
                <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="featured">{isHi ? 'फ़ीचर्ड (लोकप्रिय)' : 'Sort: Featured'}</option>
                  <option value="free-first">{isHi ? 'फ़्री पहले' : 'Free First'}</option>
                  <option value="price-asc">{isHi ? 'कीमत: कम → ज़्यादा' : 'Price: Low → High'}</option>
                  <option value="price-desc">{isHi ? 'कीमत: ज़्यादा → कम' : 'Price: High → Low'}</option>
                  <option value="rating">{isHi ? 'टॉप रेटेड' : 'Top Rated'}</option>
                </select>
              </div>
            </div>

            <div className="toolbar" style={{ marginTop: 14 }}>
              <div className="category-pills">
                {Object.values(MARKET_CATEGORIES).map((cat) => (
                  <button
                    key={cat.id}
                    className={`category-pill ${category === cat.id ? 'active' : ''}`}
                    style={{ '--pill-color': cat.color }}
                    onClick={() => setCategory(cat.id)}
                  >
                    <span className="dot" style={{ background: cat.color }} />
                    {isHi ? cat.labelHi : cat.labelEn}
                  </button>
                ))}
              </div>

              <div className="tier-pills">
                {['all', 'free', 'pro', 'master', 'wishlist'].map((tf) => (
                  <button
                    key={tf}
                    className={`stage-chip ${tierFilter === tf ? 'active' : ''}`}
                    onClick={() => setTierFilter(tf)}
                  >
                    {tf === 'wishlist' ? `♥ ${wishlist.length}` : tf.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="shop-results-bar">
              <span>
                {isHi
                  ? `${allModels.length} में से ${filteredModels.length} मॉडल दिखाए जा रहे हैं`
                  : `Showing ${filteredModels.length} of ${allModels.length} 3D products & blueprints`}
              </span>
              {(category !== 'all' || tierFilter !== 'all' || query) && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setCategory('all');
                    setTierFilter('all');
                    setQuery('');
                  }}
                >
                  {isHi ? 'फ़िल्टर साफ़ करें' : 'Reset Filters'}
                </button>
              )}
            </div>

            {filteredModels.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '48px 24px', marginTop: 18 }}>
                <Search size={34} style={{ color: '#64748b', marginBottom: 10 }} />
                <h3>{isHi ? 'कोई मॉडल नहीं मिला' : 'No matching 3D models found'}</h3>
                <p style={{ color: '#94a3b8', marginBottom: 16 }}>
                  {isHi ? 'कृपया कोई दूसरा शब्द खोजें या AI Builder से कस्टम ब्लूप्रिंट बनाएँ।' : 'Try another keyword or generate a custom blueprint in the AI Builder.'}
                </p>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/ai-builder')}>
                  <Sparkles size={14} /> {isHi ? 'AI ब्लूप्रिंट स्टूडियो खोलें' : 'Build with AI'}
                </button>
              </div>
            ) : (
              <div className="model-grid">
                {filteredModels.map((m) => {
                  const cat = MARKET_CATEGORIES[m.category] || MARKET_CATEGORIES.house;
                  const tier = TIER_META[m.tier] || TIER_META.free;
                  const isFree = m.tier === 'free' || m.priceInr === 0;
                  const isWished = wishlist.includes(m.slug);
                  const pctOff = m.originalPriceInr > m.priceInr ? Math.round((1 - m.priceInr / m.originalPriceInr) * 100) : 0;

                  return (
                    <article key={m.slug} className="model-card" onClick={() => navigate(`/model/${m.slug}`)}>
                      <div className="model-card-img">
                        <img src={m.image} alt={m.titleEn} loading="lazy" decoding="async" width="1200" height="675" />
                        <div className="model-card-badges">
                          <span className="badge" style={{ color: tier.color, background: 'rgba(7,11,20,0.88)', borderColor: tier.border }}>
                            {m.badge || (isHi ? tier.labelHi : tier.labelEn)}
                          </span>
                          <button
                            type="button"
                            className={`wishlist-btn ${isWished ? 'active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(m.slug);
                            }}
                            title="Save to Wishlist"
                          >
                            <Heart size={14} fill={isWished ? '#fb7185' : 'none'} />
                          </button>
                        </div>
                        {pctOff > 0 && <span className="model-discount-flag">-{pctOff}%</span>}
                      </div>

                      <div className="model-card-body">
                        <div className="card-meta" style={{ justifyContent: 'space-between' }}>
                          <span style={{ color: cat.color, fontWeight: 600 }}>{isHi ? cat.labelHi : cat.labelEn}</span>
                          <span style={{ color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Star size={12} fill="#fbbf24" /> {m.rating} • {m.version}
                          </span>
                        </div>

                        <h3 className="model-card-title">{isHi ? m.titleHi : m.titleEn}</h3>
                        {lang === 'dual' && <div className="card-subtitle-hi">{m.titleHi}</div>}
                        <p className="model-card-desc">{isHi ? m.subtitleHi : m.subtitleEn}</p>

                        <div className="model-card-footer" style={{ gap: 8 }}>
                          <div>
                            {isFree ? (
                              <span className="card-price free">FREE</span>
                            ) : (
                              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                                <span className="card-price">₹{m.priceInr.toLocaleString('en-IN')}</span>
                                {m.originalPriceInr > m.priceInr && <span className="card-price-old">₹{m.originalPriceInr.toLocaleString('en-IN')}</span>}
                              </div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {isFree ? (
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/model/${m.slug}`);
                                }}
                              >
                                <Layers size={14} /> View 3D
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-secondary"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToCart(m);
                                  }}
                                  title="Add to Cart"
                                >
                                  <ShoppingCart size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-primary"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBuyNow(m);
                                  }}
                                >
                                  {isHi ? 'खरीदें' : 'Buy'}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* TIER PRICING COMPARISON (Blueprint & Details Depth) */}
          <section className="pricing-tiers-section">
            <div style={{ textAlign: 'center', marginBottom: 26 }}>
              <span className="eyebrow"><ShieldCheck size={14} /> Transparent Blueprint Pricing</span>
              <h2 className="section-title" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}>
                {isHi ? 'ब्लूप्रिंट और डिटेल्स के हिसाब से सही पैक चुनें' : 'Pricing Built Around Blueprint & Engineering Depth'}
              </h2>
            </div>

            <div className="tier-compare-grid">
              <div className="tier-box">
                <div className="tier-name" style={{ color: '#34d399' }}>FREE STARTER (v1.0)</div>
                <div className="tier-price">₹0</div>
                <ul>
                  <li><Check size={15} /> 1 Free Model per Category (House / Car / PCB)</li>
                  <li><Check size={15} /> Basic 3D .OBJ Mesh Export</li>
                  <li><Check size={15} /> 2D Outline Blueprint (.SVG)</li>
                  <li><Check size={15} /> Key Dimensions JSON Pack</li>
                </ul>
                <button className="btn btn-secondary" onClick={() => navigate('/free')} style={{ width: '100%' }}>
                  {isHi ? 'फ़्री पैक देखें' : 'Grab Free Starters'}
                </button>
              </div>

              <div className="tier-box featured">
                <div className="tier-badge">MOST POPULAR</div>
                <div className="tier-name" style={{ color: '#38bdf8' }}>PRO BLUEPRINT (v2.0)</div>
                <div className="tier-price">₹349 – ₹12,999</div>
                <ul>
                  <li><Check size={15} /> Upgraded Realistic Renders &amp; Exploded 3D</li>
                  <li><Check size={15} /> Detailed Multi-View Blueprint (.SVG)</li>
                  <li><Check size={15} /> Full Material BOM &amp; Column/Power Specs</li>
                  <li><Check size={15} /> Commercial Client Use License</li>
                </ul>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setTierFilter('pro');
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{ width: '100%' }}
                >
                  {isHi ? 'Pro मॉडल देखें' : 'Browse Pro Packs'}
                </button>
              </div>

              <div className="tier-box">
                <div className="tier-name" style={{ color: '#fbbf24' }}>MASTER ENGINEERING (v3.0)</div>
                <div className="tier-price">₹999 – ₹49,999</div>
                <ul>
                  <li><Check size={15} /> Flagship Solar / 4x4 / 8-Layer PCB Assemblies</li>
                  <li><Check size={15} /> Full Exploded Sub-Assemblies + MEP / Drivetrain</li>
                  <li><Check size={15} /> Complete BOQ, Cost Estimate &amp; Pinout Schedule</li>
                  <li><Check size={15} /> Studio &amp; Manufacturing Reference License</li>
                </ul>
                <button className="btn btn-support" onClick={handleBuyBundle} style={{ width: '100%' }}>
                  {isHi ? `पूरा बंडल ₹${SITE_CONFIG.bundle.priceInr}` : `All-Access Bundle ₹${SITE_CONFIG.bundle.priceInr}`}
                </button>
              </div>
            </div>
          </section>

          {/* ALL-ACCESS BUNDLE BANNER */}
          <section className="bundle-banner">
            <div>
              <span className="discount-chip" style={{ marginBottom: 10 }}>{SITE_CONFIG.bundle.discountLabel}</span>
              <h2 style={{ fontSize: 'clamp(1.45rem, 2.6vw, 2.1rem)', marginBottom: 8 }}>
                {isHi ? SITE_CONFIG.bundle.titleHi : SITE_CONFIG.bundle.titleEn}
              </h2>
              <p style={{ color: '#cbd5e1', maxWidth: 620, margin: 0 }}>
                {isHi ? SITE_CONFIG.bundle.descHi : SITE_CONFIG.bundle.descEn}
              </p>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ color: '#94a3b8', textDecoration: 'line-through', fontSize: '0.95rem' }}>
                ₹{SITE_CONFIG.bundle.originalPriceInr}
              </div>
              <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#fbbf24', fontFamily: 'var(--font-display)' }}>
                ₹{SITE_CONFIG.bundle.priceInr}
              </div>
              <button className="btn btn-primary" onClick={handleBuyBundle} style={{ marginTop: 8 }}>
                <CreditCard size={16} /> {isHi ? 'UPI से बंडल अनलॉक करें' : 'Unlock Bundle via UPI'}
              </button>
            </div>
          </section>

          {/* DAILY AUTO-PUBLISHING BANNER */}
          <section className="daily-banner" style={{ marginTop: 34 }}>
            <div>
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                <Bot size={14} /> Daily R&amp;D Releases
              </span>
              <h2 style={{ fontSize: '1.55rem', marginBottom: 10 }}>
                {isHi ? 'हर दिन अपने आप नया 3D मॉडल व अपग्रेड अपलोड होता है' : 'Daily Automatic New 3D Version Publishing'}
              </h2>
              <p style={{ color: '#cbd5e1', marginBottom: 14 }}>
                {isHi
                  ? `हमारा ऑटोमैटिक सिस्टम रोज़ ${SITE_CONFIG.dailyPublishTimeIST} पर अगला अपग्रेडेड मॉडल और ब्लूप्रिंट लाइव करता है।`
                  : `Every day at ${SITE_CONFIG.dailyPublishTimeIST}, a brand-new upgraded engineering model and blueprint goes live automatically.`}
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a
                  className="btn btn-primary btn-sm"
                  href={`https://wa.me/${SITE_CONFIG.business.whatsappNumber}?text=${encodeURIComponent(`Hi ${SITE_CONFIG.brandName}, please send me daily new 3D model & blueprint updates!`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {isHi ? 'WhatsApp पर डेली अपडेट पाएँ' : 'Get Daily Alerts on WhatsApp'}
                </a>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/partner')}>
                  {isHi ? 'कस्टम B2B ऑर्डर' : 'Request Custom B2B Build'}
                </button>
              </div>
            </div>

            <div className="queue-preview">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em' }}>
                {isHi ? 'अगले ऑटो रिलीज़ (UPCOMING)' : 'NEXT AUTO-RELEASES IN QUEUE'}
              </div>
              {modelsQueueData.slice(0, 3).map((q, idx) => (
                <div key={q.slug} className="queue-item">
                  <span>
                    <strong style={{ color: '#38bdf8' }}>Day +{idx + 1}</strong>{' '}
                    {isHi ? q.titleHi : q.titleEn} <em style={{ color: '#64748b' }}>({q.version})</em>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div style={{ marginTop: 28 }}>
            <AdSlot slotKey="homeFeed" lang={lang} onPartnerClick={() => navigate('/partner')} />
          </div>
        </main>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <strong style={{ color: '#f1f5f9', fontFamily: 'var(--font-display)' }}>{SITE_CONFIG.brandName}</strong>
            <div style={{ fontSize: '0.82rem', marginTop: 4 }}>
              {isHi ? SITE_CONFIG.taglineHi : SITE_CONFIG.taglineEn}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.85rem' }}>
            <button className="nav-link" onClick={() => navigate('/')}>Models</button>
            <button className="nav-link" onClick={() => navigate('/free')}>Free Packs</button>
            <button className="nav-link" onClick={() => navigate('/partner')}>B2B / Partner</button>
            <button className="nav-link" onClick={() => navigate('/theories')}>Science Lab</button>
            <button className="nav-link" onClick={() => navigate('/legal')}>Privacy &amp; Terms</button>
            <a className="nav-link" href="./feed.xml" target="_blank" rel="noreferrer">RSS Feed</a>
            {SITE_CONFIG.business.instagramUrl && (
              <a
                className="nav-link"
                href={SITE_CONFIG.business.instagramUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: '#f472b6' }}
              >
                Instagram {SITE_CONFIG.business.instagramHandle || ''}
              </a>
            )}
            {SITE_CONFIG.business.whatsappNumber && (
              <a
                className="nav-link"
                href={`https://wa.me/${SITE_CONFIG.business.whatsappNumber}?text=${encodeURIComponent(`Hi ${SITE_CONFIG.brandName}, I have a question about a 3D model or blueprint.`)}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: '#34d399' }}
              >
                WhatsApp Support
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* SHOPPING CART DRAWER */}
      {cartOpen && (
        <div className="modal-backdrop" onClick={() => setCartOpen(false)}>
          <div className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3>{isHi ? `आपका कार्ट (${cart.length})` : `Your Cart (${cart.length})`}</h3>
              <button className="modal-close" style={{ position: 'static' }} onClick={() => setCartOpen(false)} aria-label="Close cart">
                <X size={16} />
              </button>
            </div>
            {cart.length === 0 ? (
              <div style={{ color: '#94a3b8', textAlign: 'center', padding: '40px 10px' }}>
                <ShoppingCart size={34} style={{ opacity: 0.4, marginBottom: 10 }} />
                <div>{isHi ? 'आपका कार्ट खाली है।' : 'Your cart is empty.'}</div>
              </div>
            ) : (
              <>
                <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gap: 10, alignContent: 'start' }}>
                  {cart.map((it) => (
                    <div key={it.slug || it.id} className="cart-item">
                      {it.image && <img src={it.image} alt={it.titleEn} />}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{isHi ? it.titleHi : it.titleEn}</div>
                        <div style={{ color: '#34d399', fontWeight: 700, fontSize: '0.9rem' }}>₹{it.priceInr}</div>
                      </div>
                      <button
                        type="button"
                        className="cart-remove"
                        aria-label={`Remove ${it.titleEn}`}
                        onClick={() => setCart((p) => p.filter((x) => (x.slug || x.id) !== (it.slug || it.id)))}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                {cartTotal > 0 && cartTotal < SITE_CONFIG.bundle.priceInr && !cart.some((x) => (x.slug || x.id) === SITE_CONFIG.bundle.id) && (
                  <div className="bundle-upsell-strip">
                    <span>
                      {isHi
                        ? `₹${SITE_CONFIG.bundle.priceInr - cartTotal} और देकर पूरा Master Bundle पाएँ!`
                        : `Get all Pro + Master packs for ₹${SITE_CONFIG.bundle.priceInr} (₹${SITE_CONFIG.bundle.priceInr - cartTotal} more)`}
                    </span>
                    <button
                      type="button"
                      className="btn btn-support btn-sm"
                      onClick={() => {
                        setCartOpen(false);
                        handleBuyBundle();
                      }}
                    >
                      Upgrade
                    </button>
                  </div>
                )}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, marginTop: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '1.05rem' }}>
                    <span>Total:</span>
                    <strong style={{ color: '#34d399' }}>₹{cartTotal}</strong>
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutItems(cart);
                    }}
                  >
                    <ShieldCheck size={16} /> {isHi ? 'UPI से चेकआउट करें' : 'Checkout via UPI'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {Boolean(checkoutItems) && (
          <CheckoutModal
            open
            items={checkoutItems || []}
            totalInr={(checkoutItems || []).reduce((s, i) => s + Number(i.priceInr || 0), 0)}
            lang={lang}
            user={user}
            onUpgradeBundle={handleBuyBundle}
            onOrderSubmitted={() => setCart([])}
            onClose={() => setCheckoutItems(null)}
            onToast={showToast}
          />
        )}

        {authOpen && (
          <AuthModal
            open
            onClose={() => setAuthOpen(false)}
            lang={lang}
            onSignedIn={(profile) => setUser(profile)}
            onToast={showToast}
          />
        )}

        {supportOpen && (
          <SupportModal open onClose={() => setSupportOpen(false)} lang={lang} />
        )}
      </Suspense>
      {toast && <div className="toast" role="status" aria-live="polite">{toast}</div>}
    </div>
  );
}
