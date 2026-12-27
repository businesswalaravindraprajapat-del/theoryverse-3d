import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  Bot,
  Package,
  CalendarClock,
  Copy,
  Check,
  Download,
  IndianRupee,
  Eye,
  ShoppingBag,
  Rocket,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Sparkles
} from 'lucide-react';
import { SITE_CONFIG, MARKET_CATEGORIES, AI_PRICING_CONFIG } from '../config/site.js';
import { getTotalLocalMetrics, savePriceOverride, updateOrderStatus, updateCustomRequestStatus } from '../utils/storeMetrics.js';
import { downloadCustomFulfillmentPack } from '../utils/aiBlueprintEngine.js';

export default function CeoDashboard({ models, queue, lang, aiPercent = 1.0, onAiPercentChange, onSelectModel, onPricesUpdated, onToast }) {
  const isHi = lang === 'hi';
  const [refreshTick, setRefreshTick] = useState(0);
  const metrics = useMemo(() => getTotalLocalMetrics(), [models, refreshTick]);
  const [targetBuyers, setTargetBuyers] = useState(35);
  const [avgPrice, setAvgPrice] = useState(699);
  const [copiedId, setCopiedId] = useState('');
  const [editingPrices, setEditingPrices] = useState(() => ({ ...metrics.priceOverrides }));

  const freeCount = models.filter((m) => m.tier === 'free').length;
  const paidCount = models.filter((m) => m.tier !== 'free').length;
  const monthlyEstimate = targetBuyers * avgPrice;

  const latestModel = models[0];
  const latestModelUrl = latestModel
    ? `${SITE_CONFIG.siteUrl}/#/model/${latestModel.slug}`
    : SITE_CONFIG.siteUrl;
  const latestPriceLabel = latestModel
    ? (latestModel.tier === 'free' || Number(latestModel.priceInr) === 0
      ? 'FREE Pack'
      : `₹${Number(latestModel.priceInr).toLocaleString('en-IN')}`)
    : 'FREE';

  const latestXText = latestModel
    ? `NEW ${latestModel.version || 'v1.0'}: ${latestModel.titleEn} (${latestPriceLabel})\n\n${latestModel.titleHi || ''}\n3D Preview + CAD Blueprint + ${(latestModel.bom || []).length}-Part BOM:\n${latestModelUrl}\n\n#3DModel #Blueprint #CAD #TheoryVerse3D`
    : `Explore 3D Models & CAD Blueprints: ${SITE_CONFIG.siteUrl}`;

  const latestWaText = latestModel
    ? `*TheoryVerse 3D — Today's Release (${latestModel.version || 'v1.0'})*\n*${latestModel.titleEn}*\n${latestModel.titleHi || ''}\n\nPack Price: *${latestPriceLabel}*\nIncludes: Photo, 2D Blueprint SVG, ${(latestModel.bom || []).length}-Part BOM & 3D .OBJ\n\nView & Order: ${latestModelUrl}\nCustom Idea? ${SITE_CONFIG.siteUrl}/#/ai-builder`
    : `TheoryVerse 3D: ${SITE_CONFIG.siteUrl}`;

  const promoScripts = [
    {
      id: 'x-today',
      title: isHi ? 'आज की X (Twitter) पोस्ट (लाइव प्रोडक्ट)' : `Today's Auto X Post (${latestModel?.version || 'Latest'})`,
      text: latestXText,
      shareLabel: isHi ? 'X पर पोस्ट करें' : 'Post to X',
      shareHref: `https://x.com/intent/tweet?text=${encodeURIComponent(latestXText)}`
    },
    {
      id: 'whatsapp',
      title: isHi ? 'WhatsApp स्टेटस / ग्रुप ब्रॉडकास्ट' : 'Today\'s WhatsApp Status / Broadcast',
      text: latestWaText,
      shareLabel: isHi ? 'WhatsApp शेयर' : 'Share on WhatsApp',
      shareHref: `https://wa.me/?text=${encodeURIComponent(latestWaText)}`
    },
    {
      id: 'reels',
      title: isHi ? 'Instagram Reel / YouTube Short कैप्शन' : 'Today\'s Reel / Shorts Hook Caption',
      text: latestModel
        ? `Naya 3D Blueprint LIVE: ${latestModel.titleEn} (${latestPriceLabel})!\n\nAndar milega: Exploded 3D Model + Part-by-Part BOM (${(latestModel.bom || []).length} parts) + Manufacturing Steps.\n3 FREE starter models bhi try karein!\n\nLink: ${latestModelUrl}\n#3DModel #Engineering #MadeInIndia #TheoryVerse3D`
        : `Link Bio mein: ${SITE_CONFIG.siteUrl}`
    }
  ];

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onToast?.(isHi ? 'कैप्शन कॉपी हो गया!' : 'Marketing caption copied!');
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Ignore
    }
  };

  const handlePriceSave = (slug, val) => {
    const next = savePriceOverride(slug, val);
    setEditingPrices({ ...next });
    onPricesUpdated?.(next);
    onToast?.(isHi ? 'लोकल प्राइस प्रीव्यू अपडेट हुआ!' : 'Local price preview updated! Export JSON to publish permanently.');
  };

  const handleExportCatalogJson = () => {
    const merged = models.map((m) => ({
      ...m,
      priceInr: editingPrices[m.slug] !== undefined ? Number(editingPrices[m.slug]) : m.priceInr
    }));
    const blob = new Blob([JSON.stringify(merged, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'models.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast?.('Exported updated models.json!');
  };

  return (
    <main className="container" style={{ padding: '36px 24px 72px' }}>
      <div className="ceo-header">
        <div>
          <span className="eyebrow" style={{ marginBottom: 10 }}>
            <Rocket size={14} /> {isHi ? 'CEO कमांड सेंटर • फुल कंट्रोल' : 'CEO Command Center'}
          </span>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.55rem)' }}>
            {isHi ? 'कंपनी प्रबंधन, ऑटो-अपलोड और बिक्री डैशबोर्ड' : 'Storefront Operations, Auto-Release & Growth Hub'}
          </h1>
          <p style={{ color: '#94a3b8', marginTop: 6, maxWidth: 740 }}>
            {isHi
              ? 'यहाँ से सभी 3D मॉडल, डेली ऑटोमैटिक अपलोड क्यू, प्राइसिंग, ऑर्डर रेफरेंस और मार्केटिंग स्क्रिप्ट मैनेज करें।'
              : 'Manage your live 3D catalog, daily GitHub Actions auto-release queue, pricing previews, UPI order references, and marketing copy.'}
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={handleExportCatalogJson}>
          <Download size={15} /> {isHi ? 'अपडेटेड models.json एक्सपोर्ट' : 'Export models.json'}
        </button>
      </div>

      {/* KPI Strip (Honest Local Browser Metrics + Live Catalog) */}
      <div className="ceo-kpi-grid">
        <div className="kpi-card">
          <Package size={18} style={{ color: '#38bdf8' }} />
          <div className="kpi-val">{models.length}</div>
          <div className="kpi-label">{isHi ? `लाइव मॉडल (${freeCount} फ़्री / ${paidCount} पेड)` : `Live Models (${freeCount} Free / ${paidCount} Paid)`}</div>
        </div>
        <div className="kpi-card">
          <CalendarClock size={18} style={{ color: '#a78bfa' }} />
          <div className="kpi-val">{queue.length}</div>
          <div className="kpi-label">{isHi ? 'ऑटो क्यू में आगामी वर्ज़न' : 'Queued Auto Releases'}</div>
        </div>
        <div className="kpi-card">
          <Eye size={18} style={{ color: '#34d399' }} />
          <div className="kpi-val">{metrics.totalViews}</div>
          <div className="kpi-label">{isHi ? 'लोकल डिवाइस व्यूज़*' : 'Local Device Views*'}</div>
        </div>
        <div className="kpi-card">
          <ShoppingBag size={18} style={{ color: '#fbbf24' }} />
          <div className="kpi-val">{metrics.pendingOrders}</div>
          <div className="kpi-label">{isHi ? 'पेंडिंग UPI ऑर्डर लॉग*' : 'Pending UPI Orders*'}</div>
        </div>
      </div>
      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 8, marginBottom: 26 }}>
        * {isHi
          ? 'लोकल डिवाइस मेट्रिक्स केवल इस ब्राउज़र की गतिविधि दिखाते हैं। पूरी दुनिया के लाइव विज़िटर देखने के लिए src/config/site.js में अपना GA4 Measurement ID जोड़ें।'
          : 'Local device metrics reflect activity in this browser only. Add your real Google Analytics 4 ID in src/config/site.js for global live visitor counts.'}
      </div>

      {/* Revenue Estimator + Daily Auto Queue */}
      <div className="ceo-split-grid">
        <div className="glass-panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <TrendingUp size={18} style={{ color: '#34d399' }} />
            {isHi ? 'मासिक बिक्री लक्ष्य कैलकुलेटर' : 'Monthly Revenue Target Estimator'}
          </h3>
          <div style={{ display: 'grid', gap: 14 }}>
            <label className="field-label">
              {isHi ? `मासिक खरीदार (Buyers): ${targetBuyers}` : `Estimated Monthly Buyers: ${targetBuyers}`}
              <input type="range" min="5" max="500" step="5" value={targetBuyers} onChange={(e) => setTargetBuyers(Number(e.target.value))} />
            </label>
            <label className="field-label">
              {isHi ? `औसत ऑर्डर कीमत: ₹${avgPrice}` : `Average Order Price: ₹${avgPrice}`}
              <input type="range" min="299" max="2499" step="50" value={avgPrice} onChange={(e) => setAvgPrice(Number(e.target.value))} />
            </label>
            <div className="revenue-callout">
              <span>{isHi ? 'अनुमानित मासिक कमाई' : 'Projected Monthly Gross'}</span>
              <strong><IndianRupee size={20} style={{ display: 'inline', verticalAlign: 'middle' }} />{monthlyEstimate.toLocaleString('en-IN')}</strong>
            </div>
            {typeof onAiPercentChange === 'function' && (
              <div style={{ paddingTop: 10, borderTop: '1px solid var(--border)', display: 'grid', gap: 8 }}>
                <label className="field-label" style={{ margin: 0 }}>
                  {isHi
                    ? `AI ब्लूप्रिंट फीस नियम: लागत का ${aiPercent}% (मैक्स ₹${AI_PRICING_CONFIG.maxBlueprintPriceInr.toLocaleString('en-IN')})`
                    : `CEO AI Blueprint Fee Rule: ${aiPercent}% of Build Cost (Cap ₹${AI_PRICING_CONFIG.maxBlueprintPriceInr.toLocaleString('en-IN')})`}
                  <input
                    type="range"
                    min="0.2"
                    max="25"
                    step="0.2"
                    value={aiPercent}
                    onChange={(e) => onAiPercentChange(Number(e.target.value))}
                  />
                </label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {AI_PRICING_CONFIG.presets.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      className={`stage-chip ${Math.abs(aiPercent - pr.value) < 0.05 ? 'active' : ''}`}
                      onClick={() => onAiPercentChange(pr.value)}
                    >
                      {pr.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Bot size={18} style={{ color: '#38bdf8' }} />
            {isHi ? `ऑटो डेली अपलोड क्यू (${SITE_CONFIG.dailyPublishTimeIST})` : `Daily Auto-Publish Queue (${SITE_CONFIG.dailyPublishTimeIST})`}
          </h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {queue.map((item, idx) => (
              <div key={item.slug} className="queue-row">
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                    <span style={{ color: '#38bdf8' }}>Day +{idx + 1}</span> • {isHi ? item.titleHi : item.titleEn}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    {MARKET_CATEGORIES[item.category]?.labelEn} • {item.version} • ₹{item.priceInr}
                  </div>
                </div>
                <span className="badge">{item.tier.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing Manager Table */}
      <section className="glass-panel" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 14 }}>
          {isHi ? 'कैटलॉग और प्राइसिंग कंट्रोल (लोकल प्रीव्यू)' : 'Catalog & Price Manager (Live Local Preview)'}
        </h3>
        <div className="ceo-table-wrap">
          <table className="ceo-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Category</th>
                <th>Tier / Ver</th>
                <th>Views*</th>
                <th>Price (₹)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {models.map((m) => {
                const currentPrice = editingPrices[m.slug] !== undefined ? editingPrices[m.slug] : m.priceInr;
                return (
                  <tr key={m.slug}>
                    <td>
                      <strong>{m.titleEn}</strong>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{m.sku}</div>
                    </td>
                    <td>{MARKET_CATEGORIES[m.category]?.labelEn}</td>
                    <td><span className="badge">{m.tier.toUpperCase()} • {m.version}</span></td>
                    <td>{metrics.views[m.slug] || 0}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        className="price-inline-input"
                        value={currentPrice}
                        onChange={(e) => setEditingPrices((p) => ({ ...p, [m.slug]: e.target.value }))}
                        onBlur={(e) => handlePriceSave(m.slug, e.target.value)}
                      />
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSelectModel(m.slug)}>
                        Open
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Custom Customer Blueprint Requests (AI Builder Fulfillment) */}
      <section className="glass-panel" style={{ marginTop: 24, borderColor: 'rgba(56,189,248,0.35)' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Sparkles size={18} style={{ color: '#38bdf8' }} />
          {isHi
            ? `कस्टमर AI ब्लूप्रिंट ऑर्डर क्यू (${metrics.customRequests.length})`
            : `Custom Customer Blueprint Requests (${metrics.customRequests.length})`}
        </h3>
        {metrics.customRequests.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: 0 }}>
            {isHi
              ? 'अभी कोई कस्टम रिक्वेस्ट नहीं है। जब कोई कस्टमर #/ai-builder में अपनी ज़रूरत लिखकर भेजेगा, तो वह यहाँ दिखेगा और आप 1-क्लिक में अनलॉक्ड .SVG + .JSON डाउनलोड करके भेज सकेंगे।'
              : 'No custom requests yet on this device. When a customer submits an idea inside #/ai-builder, it appears here so you can verify UPI payment and download their unlocked .SVG + .JSON pack in 1 click.'}
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {metrics.customRequests.map((req) => (
              <div key={req.ticketId} className="queue-row" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <strong>{req.ticketId}</strong> — {req.titleEn}
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 2 }}>
                    Build Cost: ₹{Number(req.estimatedBuildCostInr || 0).toLocaleString('en-IN')} • Fee: <strong style={{ color: '#34d399' }}>₹{Number(req.blueprintPriceInr || 0).toLocaleString('en-IN')}</strong> • {req.buyerName} ({req.buyerContact})
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge" style={{ color: req.status === 'FULFILLED' ? '#34d399' : '#fbbf24' }}>{req.status}</span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      downloadCustomFulfillmentPack(req);
                      updateCustomRequestStatus(req.ticketId, 'FULFILLED');
                      setRefreshTick((t) => t + 1);
                      onToast?.(`Downloaded unlocked ${req.ticketId} (.SVG + .JSON) & marked FULFILLED!`);
                    }}
                  >
                    <Download size={13} /> Deliver Pack
                  </button>
                  <a
                    className="btn btn-secondary btn-sm"
                    href={(() => {
                      const digits = String(req.buyerContact || '').replace(/\D/g, '');
                      const phone = digits.length === 10 ? `91${digits}` : digits.length >= 11 && digits.length <= 15 ? digits : '';
                      const msg = encodeURIComponent(`Hi ${req.buyerName}, your TheoryVerse 3D custom blueprint (${req.ticketId}) is verified and ready! Thank you.`);
                      return phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`;
                    })()}
                    target="_blank"
                    rel="noreferrer"
                    title="Send fulfillment update on WhatsApp"
                  >
                    <MessageCircle size={13} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pending UPI Orders Log */}
      {metrics.orders.length > 0 && (
        <section className="glass-panel" style={{ marginTop: 24, borderColor: 'rgba(52,211,153,0.35)' }}>
          <h3 style={{ marginBottom: 12 }}>
            {isHi ? 'हाल ही में सबमिट हुए UPI ऑर्डर (इस डिवाइस पर)' : 'Recent UPI Order References (Saved Locally)'}
          </h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {metrics.orders.map((ord) => (
              <div key={ord.orderId} className="queue-row" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <strong>{ord.orderId}</strong> — ₹{ord.totalInr} • UTR: <code>{ord.utrRef}</code>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    {ord.buyerName} ({ord.buyerContact}) • {ord.items.map((i) => i.title).join(', ')}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="badge" style={{ color: ord.status === 'VERIFIED_PAID' ? '#34d399' : '#fbbf24' }}>{ord.status}</span>
                  {ord.status !== 'VERIFIED_PAID' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        updateOrderStatus(ord.orderId, 'VERIFIED_PAID');
                        setRefreshTick((t) => t + 1);
                        onToast?.(`Order ${ord.orderId} marked VERIFIED_PAID!`);
                      }}
                    >
                      <Check size={13} /> Verify Paid
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Ready-to-Use Marketing Copy + Honest CEO Checklist */}
      <div className="ceo-split-grid" style={{ marginTop: 24 }}>
        <div className="glass-panel">
          <h3 style={{ marginBottom: 12 }}>
            {isHi ? 'आज की ऑटो-जनरेटेड डेली पोस्ट्स (1-क्लिक शेयर)' : 'Today\'s Auto-Generated Daily Posts (1-Click Share)'}
          </h3>
          <div style={{ display: 'grid', gap: 12 }}>
            {promoScripts.map((ps) => (
              <div key={ps.id} className="script-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  <strong style={{ fontSize: '0.9rem', color: '#38bdf8' }}>{ps.title}</strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {ps.shareHref && (
                      <a className="btn btn-primary btn-sm" href={ps.shareHref} target="_blank" rel="noreferrer">
                        {ps.shareLabel}
                      </a>
                    )}
                    <button className="btn btn-secondary btn-sm" onClick={() => handleCopy(ps.id, ps.text)}>
                      {copiedId === ps.id ? <Check size={13} style={{ color: '#34d399' }} /> : <Copy size={13} />}
                      {copiedId === ps.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <pre className="script-pre">{ps.text}</pre>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ marginBottom: 12 }}>
            {isHi ? 'CEO चेकलिस्ट (जो केवल ओनर ही कर सकता है)' : 'Real-World Owner Checklist (One-Time Setup)'}
          </h3>
          <div style={{ display: 'grid', gap: 10, fontSize: '0.9rem' }}>
            <div className="checklist-item">
              <CheckCircle2 size={16} style={{ color: '#34d399', flexShrink: 0, marginTop: 3 }} />
              <span><strong>Live UPI Connected:</strong> <code>{SITE_CONFIG.support.upiId}</code> active with scannable QR checkout.</span>
            </div>
            <div className="checklist-item">
              <CheckCircle2 size={16} style={{ color: '#34d399', flexShrink: 0, marginTop: 3 }} />
              <span><strong>Auto Daily Website Publish:</strong> GitHub Actions live &amp; pushing daily at 11:30 AM IST (Dec 25, 26, 27 succeeded).</span>
            </div>
            <div className="checklist-item">
              <AlertCircle size={16} style={{ color: '#fbbf24', flexShrink: 0, marginTop: 3 }} />
              <span><strong>Auto-Post Live to X / Instagram:</strong> Add <code>X_API_KEY</code>, <code>X_API_SECRET</code>, <code>X_ACCESS_TOKEN</code>, <code>X_ACCESS_TOKEN_SECRET</code> (or optional <code>SOCIAL_WEBHOOK_URL</code> for Make/Zapier/Telegram) in GitHub Repo → Settings → Secrets → Actions.</span>
            </div>
            <div className="checklist-item">
              <AlertCircle size={16} style={{ color: '#fbbf24', flexShrink: 0, marginTop: 3 }} />
              <span><strong>Google Views &amp; SEO:</strong> Submit <code>sitemap.xml</code> in Google Search Console &amp; paste GA4 ID into <code>src/config/site.js</code>.</span>
            </div>
            <div className="checklist-item">
              <AlertCircle size={16} style={{ color: '#fbbf24', flexShrink: 0, marginTop: 3 }} />
              <span><strong>Real Payment Verification:</strong> Always match submitted UTR inside your PhonePe/GPay bank statement before sending final source CAD files.</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
