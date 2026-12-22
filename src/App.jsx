import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  Clock,
  Calendar,
  Bot,
  Key,
  CreditCard,
  Globe,
  CheckCircle2
} from 'lucide-react';
import theoriesData from './data/theories.json';
import queueData from './data/upcoming_queue.json';
import { CATEGORIES, SITE_CONFIG } from './config/site.js';
import Navbar from './components/Navbar.jsx';
import Theory3DViewer from './components/Theory3DViewer.jsx';
import TheoryCardArt from './components/TheoryCardArt.jsx';
import TheoryDetail from './components/TheoryDetail.jsx';
import TheoryStudio from './components/TheoryStudio.jsx';
import PartnerPage from './components/PartnerPage.jsx';
import LegalPage from './components/LegalPage.jsx';
import AdSlot from './components/AdSlot.jsx';
import SupportModal from './components/SupportModal.jsx';
import { injectAnalytics, injectAdSenseScript, updateSEOHead, recordPageView } from './utils/seo.js';

const HERO_PRESETS = [
  { id: 'entanglement', labelEn: 'Quantum', labelHi: 'क्वांटम', color: '#22d3ee', accent: '#a78bfa' },
  { id: 'dna', labelEn: 'DNA 3D', labelHi: 'डीएनए', color: '#34d399', accent: '#fb7185' },
  { id: 'neuron', labelEn: 'Neuron', labelHi: 'न्यूरॉन', color: '#34d399', accent: '#fbbf24' },
  { id: 'neural', labelEn: 'AI Net', labelHi: 'AI नेटवर्क', color: '#fbbf24', accent: '#818cf8' }
];

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  if (raw.startsWith('/theory/')) {
    return { view: 'detail', slug: raw.replace('/theory/', '') };
  }
  if (raw === '/studio') return { view: 'studio' };
  if (raw === '/partner') return { view: 'partner' };
  if (raw === '/legal') return { view: 'legal' };
  if (raw === '/about') return { view: 'about' };
  return { view: 'home' };
}

export default function App() {
  const [routeObj, setRouteObj] = useState(parseHashRoute);
  const [lang, setLang] = useState('dual'); // 'en' | 'hi' | 'dual'
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [heroModel, setHeroModel] = useState(HERO_PRESETS[0]);
  const [supportOpen, setSupportOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [localTheories, setLocalTheories] = useState([]);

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
    const path = window.location.hash || '#/';
    recordPageView(path);
    if (routeObj.view === 'home') {
      updateSEOHead({
        title: 'TheoryVerse 3D — Interactive Science Theories in Hindi & English',
        description:
          'Explore Quantum Physics, Human Biology, and AI through interactive 3D models and easy-to-understand Hindi & English blog posts. Daily new theories.',
        canonicalPath: '',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.siteUrl}/`,
          inLanguage: ['en', 'hi']
        }
      });
    }
  }, [routeObj]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const navigate = (path) => {
    window.location.hash = `#${path}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allTheories = useMemo(() => [...localTheories, ...theoriesData], [localTheories]);

  const filteredTheories = useMemo(() => {
    return allTheories.filter((t) => {
      const catOk = category === 'all' || t.category === category;
      if (!catOk) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        t.titleEn.toLowerCase().includes(q) ||
        t.titleHi.toLowerCase().includes(q) ||
        t.excerptEn.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [allTheories, category, query]);

  const activeTheory = useMemo(() => {
    if (routeObj.view !== 'detail') return null;
    return allTheories.find((t) => t.slug === routeObj.slug) || allTheories[0];
  }, [routeObj, allTheories]);

  const isHi = lang === 'hi';
  const navRoute =
    routeObj.view === 'studio'
      ? '/studio'
      : routeObj.view === 'partner'
        ? '/partner'
        : routeObj.view === 'about'
          ? '/about'
          : routeObj.view === 'legal'
            ? '/legal'
            : '/';

  return (
    <div>
      <Navbar
        route={navRoute}
        navigate={navigate}
        lang={lang}
        setLang={setLang}
        onOpenSupport={() => setSupportOpen(true)}
      />

      {routeObj.view === 'detail' && activeTheory && (
        <TheoryDetail
          theory={activeTheory}
          allTheories={allTheories}
          lang={lang}
          onBack={() => navigate('/')}
          onSelectTheory={(slug) => navigate(`/theory/${slug}`)}
          onPartnerClick={() => navigate('/partner')}
          onToast={showToast}
        />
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
          totalPosts={allTheories.length}
          queuedPosts={queueData.length}
          onToast={showToast}
        />
      )}

      {routeObj.view === 'legal' && <LegalPage lang={lang} />}

      {routeObj.view === 'about' && (
        <main className="container" style={{ padding: '42px 24px 64px', maxWidth: 920 }}>
          <span className="eyebrow">
            <Bot size={14} /> Automated Daily Publishing Engine
          </span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.7rem)', marginBottom: 14 }}>
            {isHi ? 'आपकी वेबसाइट खुद कैसे रोज़ नई थ्योरी पोस्ट करेगी?' : 'How Daily Automatic Theory Publishing Works'}
          </h1>
          <p className={isHi ? 'hindi-text' : ''} style={{ color: '#94a3b8', fontSize: '1.05rem', marginBottom: 28 }}>
            {isHi
              ? 'यह वेबसाइट पूरी तरह मुफ़्त GitHub Pages और GitHub Actions पर सेटअप है। हर दिन सुबह 11:30 AM IST पर एक ऑटोमैटिक बॉट नई यूनिक 3D थ्योरी (हिंदी + इंग्लिश) पब्लिश करता है।'
              : 'This platform runs completely free on GitHub Pages + GitHub Actions. Every single day at 11:30 AM IST (06:00 UTC), an automated workflow publishes a fresh bilingual 3D theory post and redeploys your site.'}
          </p>

          <div style={{ display: 'grid', gap: 18 }}>
            <div className="glass-panel">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <CheckCircle2 size={18} style={{ color: '#34d399' }} />
                1. Ready Out-of-the-Box (Zero Cost, Zero API Keys)
              </h3>
              <p style={{ color: '#cbd5e1', margin: 0 }}>
                {queueData.length} brand-new interactive bilingual theories are already queued inside <code>src/data/upcoming_queue.json</code>. Each day the scheduled action moves the next one live to your homepage automatically!
              </p>
            </div>

            <div className="glass-panel">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Key size={18} style={{ color: '#22d3ee' }} />
                2. Infinite AI-Generated Theories (Optional Gemini API)
              </h3>
              <p style={{ color: '#cbd5e1', margin: 0 }}>
                Want endless brand-new theories forever? Add a free <code>GEMINI_API_KEY</code> under your GitHub repo&apos;s <strong>Settings → Secrets and variables → Actions</strong>. The daily workflow automatically detects it and invents fresh Hindi + English 3D theories every day!
              </p>
            </div>

            <div className="glass-panel">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <CreditCard size={18} style={{ color: '#fbbf24' }} />
                3. Payments &amp; Monetization (Razorpay / Stripe / UPI)
              </h3>
              <p style={{ color: '#cbd5e1', margin: 0 }}>
                No fake checkout! Open <code>src/config/site.js</code> and add your real Razorpay link, Stripe link, Buy Me a Coffee URL, or UPI ID anytime you are ready to accept payments or sponsorships.
              </p>
            </div>

            <div className="glass-panel">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Globe size={18} style={{ color: '#a78bfa' }} />
                4. Connect Your Own Custom Domain Anytime
              </h3>
              <p style={{ color: '#cbd5e1', margin: 0 }}>
                Currently hosted on your free <code>github.io</code> domain. Later, you can plug in any custom domain (like <code>theoryverse.in</code>) directly inside GitHub Pages Settings with free HTTPS!
              </p>
            </div>
          </div>
        </main>
      )}

      {routeObj.view === 'home' && (
        <main className="container">
          {/* Hero */}
          <section className="hero">
            <div className="hero-grid">
              <div>
                <div className="eyebrow">
                  <span className="pulse-dot" />
                  {isHi
                    ? 'रोज़ 1 नई इंटरैक्टिव 3D थ्योरी • हिंदी + English'
                    : 'Daily Auto-Published 3D Theories • Hindi + English'}
                </div>

                <h1 className="hero-title">
                  {isHi ? (
                    <>
                      विज्ञान को <span className="gradient">3D मॉडल</span> से आसान भाषा में समझें
                    </>
                  ) : (
                    <>
                      Understand Science Through <span className="gradient">Living 3D Models</span>
                    </>
                  )}
                </h1>

                <p className={`hero-subtitle ${isHi ? 'hindi-text' : ''}`}>
                  {isHi
                    ? 'क्वांटम फ़िज़िक्स, मानव शरीर और आधुनिक AI के सबसे गहरे सिद्धांत — घुमाएँ, एक्सप्लोर करें और आसान हिंदी व English में पढ़ें।'
                    : 'Explore Quantum Physics, Human Biology, and Artificial Intelligence through interactive WebGL models, real-world analogies, and effortless Hindi + English explanations.'}
                </p>

                <div className="hero-cta">
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate(`/theory/${allTheories[0].slug}`)}
                  >
                    <Sparkles size={16} />
                    {isHi ? 'पहली 3D थ्योरी शुरू करें' : 'Launch First 3D Theory'}
                  </button>
                  <button className="btn btn-secondary" onClick={() => navigate('/studio')}>
                    {isHi ? 'नई थ्योरी बनाएँ' : 'Open Creator Studio'}
                  </button>
                </div>

                <div className="hero-stats">
                  <div className="stat-box">
                    <div className="stat-value">{allTheories.length}</div>
                    <div className="stat-label">{isHi ? 'लाइव 3D थ्योरी' : 'Live 3D Posts'}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value">{queueData.length}+</div>
                    <div className="stat-label">{isHi ? 'ऑटो क्यू में' : 'Daily Queued'}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value">EN / हिं</div>
                    <div className="stat-label">{isHi ? 'दोनों भाषाएँ' : 'Bilingual Mode'}</div>
                  </div>
                </div>
              </div>

              <div className="hero-stage">
                <Theory3DViewer
                  modelType={heroModel.id}
                  modelConfig={{ primaryColor: heroModel.color, accentColor: heroModel.accent }}
                  lang={isHi ? 'hi' : 'en'}
                  compact
                />
                <div className="hero-stage-caption">
                  <span style={{ color: '#cbd5e1', fontWeight: 500 }}>
                    {isHi ? 'मॉडल बदलें:' : 'Switch 3D Engine:'}
                  </span>
                  <div className="stage-switcher">
                    {HERO_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        className={`stage-chip ${heroModel.id === p.id ? 'active' : ''}`}
                        onClick={() => setHeroModel(p)}
                      >
                        {isHi ? p.labelHi : p.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Filter Toolbar */}
          <section id="explore">
            <div className="toolbar">
              <div className="category-pills">
                {Object.values(CATEGORIES).map((cat) => (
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

              <div className="search-box">
                <Search size={16} />
                <input
                  className="search-input"
                  placeholder={isHi ? 'थ्योरी खोजें (जैसे DNA, Quantum)...' : 'Search theories (DNA, Quantum, AI)...'}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="section-head">
              <div>
                <h2 className="section-title">
                  {isHi ? 'इंटरैक्टिव 3D थ्योरी ब्लॉग्स' : 'Interactive 3D Theory Library'}
                </h2>
                <p className="section-desc" style={{ margin: '4px 0 0' }}>
                  {isHi
                    ? 'किसी भी कार्ड पर क्लिक करें, 3D मॉडल के साथ खेलें और आसान क्विज़ हल करें।'
                    : 'Click any card to manipulate its 3D simulation, switch between Hindi/English/Dual modes, and take the quick quiz.'}
                </p>
              </div>
              <span style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
                {filteredTheories.length} {isHi ? 'पोस्ट' : 'theories'}
              </span>
            </div>

            <div className="theory-grid">
              {filteredTheories.map((item) => {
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
                        <span className="badge" style={{ color: cat.color, borderColor: cat.color }}>
                          <span className="dot" style={{ background: cat.color }} />
                          {isHi ? cat.labelHi : cat.labelEn}
                        </span>
                        <span className="badge">3D • {item.modelType.toUpperCase()}</span>
                      </div>
                      <TheoryCardArt
                        modelType={item.modelType}
                        primary={item.modelConfig?.primaryColor || cat.color}
                        accent={item.modelConfig?.accentColor || cat.accent}
                      />
                    </div>

                    <div className="card-body">
                      <div className="card-meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} /> {item.publishedAt}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={12} /> {item.readMinutes} min
                        </span>
                        <span>EN • हिं</span>
                      </div>

                      <h3 className="card-title">{isHi ? item.titleHi : item.titleEn}</h3>
                      {lang === 'dual' && <div className="card-subtitle-hi">{item.titleHi}</div>}

                      <p className={`card-excerpt ${isHi ? 'hindi-text' : ''}`}>
                        {isHi ? item.excerptHi : item.excerptEn}
                      </p>

                      <div className="card-footer">
                        <span>{isHi ? '3D मॉडल के साथ पढ़ें' : 'Explore Interactive 3D'}</span>
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Sponsor / AdSense Slot */}
          <div style={{ marginBottom: 34 }}>
            <AdSlot slotKey="homeFeed" lang={lang} onPartnerClick={() => navigate('/partner')} />
          </div>

          {/* Daily Auto-Publishing Status Banner */}
          <section className="daily-banner">
            <div>
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                <Bot size={14} /> GitHub Actions Auto-Publisher
              </span>
              <h2 style={{ fontSize: '1.6rem', marginBottom: 10 }}>
                {isHi
                  ? 'हर रोज़ अपने आप 1 नई 3D थ्योरी अपलोड होती है'
                  : 'Automated Daily Theory Publishing'}
              </h2>
              <p className={isHi ? 'hindi-text' : ''} style={{ color: '#cbd5e1', marginBottom: 16 }}>
                {isHi
                  ? `हमारा शेड्यूल्ड बॉट रोज़ाना ${SITE_CONFIG.dailyPublishTimeIST} पर नई हिंदी + इंग्लिश 3D थ्योरी जोड़कर वेबसाइट लाइव अपडेट करता है।`
                  : `Every day at ${SITE_CONFIG.dailyPublishTimeIST}, our automated workflow publishes a brand-new unique bilingual theory straight to this site — zero manual work needed.`}
              </p>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/about')}>
                {isHi ? 'API और पेमेंट सेटअप देखें' : 'View Automation & API Setup'}
              </button>
            </div>

            <div className="queue-preview">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em' }}>
                {isHi ? 'आने वाली थ्योरी (AUTO QUEUE)' : 'NEXT UP IN AUTO QUEUE'}
              </div>
              {queueData.slice(0, 3).map((q, idx) => (
                <div key={q.slug} className="queue-item">
                  <span>
                    <strong style={{ color: '#22d3ee' }}>#{idx + 1}</strong>{' '}
                    {isHi ? q.titleHi : q.titleEn}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <strong style={{ color: '#f1f5f9', fontFamily: 'var(--font-display)' }}>{SITE_CONFIG.brandName}</strong>
            <div style={{ fontSize: '0.82rem', marginTop: 4 }}>
              {isHi ? SITE_CONFIG.taglineHi : SITE_CONFIG.taglineEn}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.85rem' }}>
            <button className="nav-link" onClick={() => navigate('/')}>Explore</button>
            <button className="nav-link" onClick={() => navigate('/studio')}>Studio</button>
            <button className="nav-link" onClick={() => navigate('/partner')}>Partner / Ads</button>
            <button className="nav-link" onClick={() => navigate('/legal')}>Privacy &amp; Terms</button>
            <a className="nav-link" href="./feed.xml" target="_blank" rel="noreferrer">RSS Feed</a>
            <button className="nav-link" onClick={() => setSupportOpen(true)}>Support</button>
          </div>
        </div>
      </footer>

      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} lang={lang} />
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
