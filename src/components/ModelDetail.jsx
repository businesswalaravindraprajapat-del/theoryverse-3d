import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  ShoppingCart,
  ShieldCheck,
  Sparkles,
  Check,
  Layers,
  Image as ImageIcon,
  Box,
  Share2,
  ArrowUpRight,
  GitBranch,
  Star,
  Ruler,
  Wrench,
  MessageCircle
} from 'lucide-react';
import { MARKET_CATEGORIES, TIER_META, SITE_CONFIG } from '../config/site.js';
import Engineering3DViewer from './Engineering3DViewer.jsx';
import BlueprintSheet from './BlueprintSheet.jsx';
import AssemblyInspector from './AssemblyInspector.jsx';
import { downloadFreeStarterBundle, downloadBlueprintSvg, downloadSpecPackJson } from '../utils/downloads.js';
import { trackModelView, trackModelDownload, isSlugUnlocked } from '../utils/storeMetrics.js';
import { updateSEOHead } from '../utils/seo.js';

export default function ModelDetail({
  model,
  allModels,
  lang,
  onBack,
  onSelectModel,
  onAddToCart,
  onBuyNow,
  onToast
}) {
  // Photo-First Layout: show crisp realistic product photo first, blueprint/assembly/3D below!
  const [mediaTab, setMediaTab] = useState('photo'); // 'photo' | '3d'
  const isHi = lang === 'hi';
  const cat = MARKET_CATEGORIES[model.category] || MARKET_CATEGORIES.house;
  const tier = TIER_META[model.tier] || TIER_META.free;
  const isFree = model.tier === 'free' || model.priceInr === 0 || isSlugUnlocked(model.slug);
  const upgradeModel = model.upgradeSlug ? allModels.find((m) => m.slug === model.upgradeSlug) : null;
  const related = allModels.filter((m) => m.slug !== model.slug && m.category === model.category).slice(0, 3);
  const waEngineerHref = SITE_CONFIG.business?.whatsappNumber
    ? `https://wa.me/${SITE_CONFIG.business.whatsappNumber}?text=${encodeURIComponent(`Hi ${SITE_CONFIG.brandName} Engineer! I have a question / custom size request for ${model.titleEn} (${model.sku}).`)}`
    : '';

  useEffect(() => {
    trackModelView(model.slug);
    updateSEOHead({
      title: `${model.titleEn} (${model.version}) — 3D Model & Blueprint | TheoryVerse 3D`,
      description: model.summaryEn,
      canonicalPath: `#/model/${model.slug}`,
      ogImage: model.image,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: model.titleEn,
        sku: model.sku,
        description: model.summaryEn,
        image: `https://businesswalaravindraprajapat-del.github.io/theoryverse-3d/${model.image.replace(/^\.\//, '')}`,
        brand: { '@type': 'Brand', name: 'TheoryVerse 3D' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: String(model.priceInr),
          availability: 'https://schema.org/InStock',
          url: `https://businesswalaravindraprajapat-del.github.io/theoryverse-3d/#/model/${model.slug}`
        }
      }
    });
  }, [model.slug, model.titleEn, model.version, model.summaryEn, model.sku, model.image, model.priceInr]);

  const handleFreeDownload = () => {
    trackModelDownload(model.slug);
    downloadFreeStarterBundle(model);
    onToast?.(
      isHi
        ? `${model.titleHi} फ़्री पैक (.OBJ + .SVG + .JSON) डाउनलोड हो रहा है!`
        : `Downloading ${model.slug} (.OBJ + .SVG Blueprint + .JSON Specs)!`
    );
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const text = `${model.titleEn} (${isFree ? 'FREE' : `₹${model.priceInr}`}) — 3D Model & CAD Blueprint on TheoryVerse 3D: ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      onToast?.(isHi ? 'शेयर लिंक कॉपी हो गया!' : 'Product link copied for sharing!');
    } catch {
      onToast?.(shareUrl);
    }
  };

  return (
    <main className="container detail-page">
      <div className="detail-topbar">
        <button className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={15} /> {isHi ? 'सभी मॉडल पर वापस' : 'Back to Marketplace'}
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={handleShare}>
            <Share2 size={14} /> {isHi ? 'शेयर करें' : 'Share'}
          </button>
        </div>
      </div>

      {/* Main Split Showcase */}
      <div className="product-hero-grid">
        <div>
          {/* Media Switcher Tabs */}
          <div className="media-tabs">
            <button
              type="button"
              className={`media-tab ${mediaTab === '3d' ? 'active' : ''}`}
              onClick={() => setMediaTab('3d')}
            >
              <Box size={15} /> {isHi ? 'इंटरैक्टिव 3D + ब्लूप्रिंट मोड' : 'Interactive 3D Viewer'}
            </button>
            <button
              type="button"
              className={`media-tab ${mediaTab === 'photo' ? 'active' : ''}`}
              onClick={() => setMediaTab('photo')}
            >
              <ImageIcon size={15} /> {isHi ? 'रियलिस्टिक प्रोडक्ट फोटो' : 'Realistic Studio Photo'}
            </button>
          </div>

          {mediaTab === '3d' ? (
            <Engineering3DViewer
              model={model}
              lang={lang}
              allowDownload={isFree}
              onToast={onToast}
            />
          ) : (
            <div className="studio-photo-frame">
              <img src={model.image} alt={model.titleEn} />
              <span className="photo-caption">
                <Sparkles size={13} /> {isHi ? 'स्टूडियो रियलिस्टिक रेंडर' : 'Photorealistic Studio Render'} • {model.sku}
              </span>
            </div>
          )}

          {/* Thumbnail Strip */}
          <div className="thumb-strip">
            <button
              type="button"
              className={`thumb-card ${mediaTab === 'photo' ? 'active' : ''}`}
              onClick={() => setMediaTab('photo')}
            >
              <img src={model.image} alt="Studio view" />
              <span>{isHi ? 'रियलिस्टिक फोटो' : 'Studio Render'}</span>
            </button>
            <button
              type="button"
              className={`thumb-card thumb-3d ${mediaTab === '3d' ? 'active' : ''}`}
              onClick={() => setMediaTab('3d')}
            >
              <Box size={22} />
              <span>{isHi ? '3D / वायरफ़्रेम' : 'Live 3D / Explode'}</span>
            </button>
            <a className="thumb-card thumb-bp" href="#blueprint-section">
              <Layers size={22} />
              <span>{isHi ? '2D ब्लूप्रिंट शीट' : '2D Blueprint Sheet'}</span>
            </a>
          </div>
        </div>

        {/* Right Purchase & Spec Summary Column */}
        <aside className="product-buy-panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <span className="badge" style={{ color: cat.color, borderColor: cat.color }}>
              {isHi ? cat.labelHi : cat.labelEn}
            </span>
            <span
              className="badge"
              style={{ color: tier.color, background: tier.bg, borderColor: tier.border, fontWeight: 700 }}
            >
              {isHi ? tier.labelHi : tier.labelEn}
            </span>
            <span className="badge">{model.version}</span>
            <span className="badge" style={{ color: '#fbbf24' }}>
              <Star size={11} fill="#fbbf24" /> {model.rating}
            </span>
          </div>

          <h1 className="product-detail-title">{isHi ? model.titleHi : model.titleEn}</h1>
          {lang === 'dual' && <div className="hindi-text" style={{ color: '#94a3b8', fontSize: '1.02rem', marginBottom: 8 }}>{model.titleHi}</div>}
          <p style={{ color: '#cbd5e1', fontSize: '0.96rem', marginBottom: 18 }}>
            {isHi ? model.summaryHi : model.summaryEn}
          </p>

          {/* Price Block */}
          <div className="price-panel">
            {isFree ? (
              <div>
                <div className="price-big free">{isHi ? '₹0 — बिल्कुल फ़्री' : 'FREE — ₹0'}</div>
                <div style={{ fontSize: '0.82rem', color: '#86efac' }}>
                  {isHi ? 'तुरंत डाउनलोड करें (.OBJ + .SVG ब्लूप्रिंट + स्पेक्स)' : 'Instant Starter Download (.OBJ + .SVG Blueprint + Specs)'}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span className="price-big">₹{model.priceInr}</span>
                  {model.originalPriceInr > model.priceInr && (
                    <>
                      <span className="price-strike">₹{model.originalPriceInr}</span>
                      <span className="discount-chip">
                        {Math.round((1 - model.priceInr / model.originalPriceInr) * 100)}% OFF
                      </span>
                    </>
                  )}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  {isHi ? 'वन-टाइम पेमेंट • पूरा ब्लूप्रिंट और BOM शामिल' : 'One-time payment via UPI • Includes full Blueprint & BOM pack'}
                </div>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
            {isFree ? (
              <>
                <button className="btn btn-primary" onClick={handleFreeDownload} style={{ width: '100%' }}>
                  <Download size={16} />
                  {isHi ? 'फ़्री स्टार्टर पैक डाउनलोड करें (.OBJ + .SVG)' : 'Download Free Starter Pack (.OBJ + .SVG)'}
                </button>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => { downloadBlueprintSvg(model); onToast?.('Blueprint SVG downloaded!'); }}>
                    Blueprint .SVG
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => { downloadSpecPackJson(model); onToast?.('Spec pack JSON downloaded!'); }}>
                    Specs .JSON
                  </button>
                </div>
              </>
            ) : (
              <>
                <button className="btn btn-primary" onClick={() => onBuyNow(model)} style={{ width: '100%' }}>
                  <ShieldCheck size={16} />
                  {isHi ? `UPI से अभी खरीदें — ₹${model.priceInr}` : `Buy Now via UPI — ₹${model.priceInr}`}
                </button>
                <button className="btn btn-secondary" onClick={() => onAddToCart(model)} style={{ width: '100%' }}>
                  <ShoppingCart size={16} />
                  {isHi ? 'कार्ट में जोड़ें' : 'Add to Cart'}
                </button>
                {waEngineerHref && (
                  <a
                    className="btn btn-secondary btn-wa-outline"
                    href={waEngineerHref}
                    target="_blank"
                    rel="noreferrer"
                    style={{ width: '100%' }}
                  >
                    <MessageCircle size={16} />
                    {isHi ? 'इंजीनियर से WhatsApp पर पूछें / कस्टम साइज़' : 'Ask Engineer / Custom Size on WhatsApp'}
                  </a>
                )}
              </>
            )}
          </div>

          {/* What's Included Deliverables */}
          <div className="deliverables-box">
            <div className="deliverables-title">
              {isHi ? 'इस पैक में क्या-क्या मिलेगा:' : 'Included Deliverables:'}
            </div>
            {model.deliverables.map((d) => (
              <div key={d} className="deliverable-item">
                <Check size={14} style={{ color: '#34d399', flexShrink: 0, marginTop: 2 }} />
                <span>{d}</span>
              </div>
            ))}
          </div>

          {/* Upgrade Upsell Box */}
          {upgradeModel && (
            <div className="upgrade-callout" onClick={() => onSelectModel(upgradeModel.slug)}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {isHi ? 'नया अपग्रेड उपलब्ध!' : 'NEXT UPGRADE AVAILABLE'}
                </div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>
                  {isHi ? upgradeModel.titleHi : upgradeModel.titleEn} ({upgradeModel.version})
                </div>
                <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                  ₹{upgradeModel.priceInr} — {upgradeModel.subtitleEn}
                </div>
              </div>
              <ArrowUpRight size={20} style={{ color: '#fbbf24', flexShrink: 0 }} />
            </div>
          )}
        </aside>
      </div>

      {/* 2D Engineering Blueprint Section */}
      <section id="blueprint-section" style={{ marginTop: 40 }}>
        <BlueprintSheet
          model={model}
          lang={lang}
          canDownload={isFree}
          onUnlockClick={() => onBuyNow(model)}
          onToast={onToast}
        />
      </section>

      {/* Interactive Part-by-Part Assembly & Attachment Explorer */}
      <div style={{ marginTop: 26 }}>
        <AssemblyInspector
          model={model}
          lang={lang}
          isFree={isFree}
          onUnlockClick={() => onBuyNow(model)}
        />
      </div>

      {/* Live 3D Exploded / Wireframe Viewer right below Blueprint & Assembly (avoid duplicate WebGL context) */}
      {mediaTab !== '3d' && (
        <section style={{ marginTop: 26 }}>
          <h3 style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Box size={18} style={{ color: '#38bdf8' }} />
            {isHi ? 'इंटरैक्टिव 3D व्यू (घुमाएँ • एक्सप्लोड करें • ब्लूप्रिंट मोड)' : 'Interactive 3D Inspection (Orbit • Explode • Wireframe Blueprint)'}
          </h3>
          <Engineering3DViewer
            model={model}
            lang={lang}
            allowDownload={isFree}
            onToast={onToast}
          />
        </section>
      )}

      {/* Full Technical Specs & BOM Grid */}
      <section className="specs-bom-grid">
        <div className="glass-panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Ruler size={18} style={{ color: '#38bdf8' }} />
            {isHi ? 'पूरी टेक्निकल डिटेल्स व माप' : 'Full Technical Specifications'}
          </h3>
          {model.estimatedBuildCostInr > 0 && (
            <div className="build-cost-strip">
              <span>{isHi ? 'अनुमानित बनने की कुल लागत:' : 'Est. Real-World Build Cost:'}</span>
              <strong>₹{model.estimatedBuildCostInr.toLocaleString('en-IN')}</strong>
            </div>
          )}
          <div className="spec-table">
            {model.specs.map((sp) => (
              <div key={sp.labelEn} className="spec-row">
                <span className="spec-label">{isHi ? sp.labelHi : sp.labelEn}</span>
                <strong className="spec-value">{sp.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Wrench size={18} style={{ color: '#fbbf24' }} />
            {isHi ? 'बिल ऑफ़ मटेरियल्स (BOM) और अनुमान' : 'Bill of Materials (BOM) & Estimates'}
          </h3>
          <div className={`bom-table ${!isFree ? 'is-paywalled' : ''}`}>
            <div className="bom-head">
              <span>Component</span>
              <span>Spec</span>
              <span>Qty</span>
            </div>
            {model.bom.map((b) => (
              <div key={b.item} className="bom-row">
                <strong>{b.item}</strong>
                <span>{b.spec}</span>
                <span className="bom-qty">{b.qty}</span>
              </div>
            ))}
          </div>
          {!isFree && (
            <div className="paywall-glass-overlay">
              <button className="btn btn-primary btn-sm" onClick={() => onBuyNow(model)}>
                <ShieldCheck size={14} />
                {isHi ? `₹${model.priceInr.toLocaleString('en-IN')} में BOM अनलॉक करें` : `Unlock Full BOM (₹${model.priceInr.toLocaleString('en-IN')})`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Step-by-Step Manufacturing Guide ("Kaunsa Part Kaise Banta Hai") */}
      {model.manufacturingSteps?.length > 0 && (
        <section className="glass-panel" style={{ marginTop: 22, position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Wrench size={18} style={{ color: '#38bdf8' }} />
            {isHi ? 'कौन-सा पार्ट कैसे बनता है (Manufacturing Process)' : 'How Each Part Is Made (Manufacturing Guide)'}
          </h3>
          <div className={`mfg-steps-grid ${!isFree ? 'is-paywalled' : ''}`}>
            {model.manufacturingSteps.map((st, i) => (
              <div key={st.part} className="mfg-step-card">
                <div className="mfg-num">STEP {i + 1}</div>
                <h4>{st.part}</h4>
                <p>{st.method}</p>
                <span className="badge">Tools: {st.tool}</span>
              </div>
            ))}
          </div>
          {!isFree && (
            <div className="paywall-glass-overlay">
              <button className="btn btn-primary" onClick={() => onBuyNow(model)}>
                <ShieldCheck size={16} />
                {isHi
                  ? `पूरी निर्माण विधि और ब्लूप्रिंट अनलॉक करें — ₹${model.priceInr.toLocaleString('en-IN')}`
                  : `Unlock Full Build Guide & Blueprint — ₹${model.priceInr.toLocaleString('en-IN')}`}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Version Changelog */}
      <section className="glass-panel" style={{ marginTop: 22 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <GitBranch size={18} style={{ color: '#34d399' }} />
          {isHi ? 'वर्ज़न अपडेट हिस्ट्री' : 'Version Release Changelog'}
        </h3>
        {model.changelog.map((c) => (
          <div key={c.version} className="changelog-row">
            <span className="badge" style={{ color: '#34d399', borderColor: 'rgba(52,211,153,0.4)' }}>{c.version}</span>
            <span style={{ color: '#94a3b8', fontSize: '0.84rem' }}>{c.date}</span>
            <span style={{ color: '#e2e8f0' }}>{isHi ? c.noteHi : c.noteEn}</span>
          </div>
        ))}
      </section>

      {/* Related Upgrades */}
      {related.length > 0 && (
        <section style={{ marginTop: 42 }}>
          <h2 style={{ fontSize: '1.45rem', marginBottom: 16 }}>
            {isHi ? 'इसी कैटेगरी के अन्य अपग्रेड मॉडल' : 'Upgrade Options in This Category'}
          </h2>
          <div className="model-grid">
            {related.map((rm) => (
              <article key={rm.slug} className="model-card" onClick={() => onSelectModel(rm.slug)}>
                <div className="model-card-img">
                  <img src={rm.image} alt={rm.titleEn} />
                  <span className="model-tier-float" style={{ color: TIER_META[rm.tier]?.color }}>
                    {rm.priceInr === 0 ? 'FREE' : `₹${rm.priceInr}`}
                  </span>
                </div>
                <div className="model-card-body">
                  <h3 className="model-card-title">{isHi ? rm.titleHi : rm.titleEn}</h3>
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                    {rm.version} • {rm.sku}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
