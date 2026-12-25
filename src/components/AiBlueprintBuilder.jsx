import React, { useMemo, useState } from 'react';
import { Sparkles, Lock, ShieldCheck, IndianRupee, Hammer, CheckCircle2, ArrowRight, MessageCircle, Send } from 'lucide-react';
import { AI_PRICING_CONFIG, MARKET_CATEGORIES, SITE_CONFIG } from '../config/site.js';
import { analyzeCustomIdea } from '../utils/aiBlueprintEngine.js';
import { saveCustomBlueprintRequest } from '../utils/storeMetrics.js';

const QUICK_IDEAS = [
  { id: 'house', labelEn: 'House / Tower', labelHi: 'घर / मीनार', image: './images/models/house-duplex-villa.webp', prompt: '30x40 ft plot mein 3BHK modern smart solar house banana hai' },
  { id: 'car', labelEn: 'EV Car / Cycle', labelHi: 'EV कार / साइकिल', image: './images/models/car-apex-gtx.webp', prompt: 'Solar charged electric cycle aur folding battery pack banana hai' },
  { id: 'water', labelEn: 'RO Water Unit', labelHi: 'RO वाटर प्लांट', image: './images/models/water-ro-desalination.webp', prompt: 'Village ke liye solar powered 500 LPH RO clean water plant' },
  { id: 'robotics', labelEn: 'Machine / Robot', labelHi: 'रोबोट / मशीन', image: './images/models/robot-civic-helper.svg', prompt: 'Automatic roti maker aur kitchen helper smart machine' },
  { id: 'electronics', labelEn: 'Gadget / PCB', labelHi: 'गैजेट / PCB', image: './images/models/elec-edge-ai-board.webp', prompt: 'AI camera aur Wi-Fi wala smart home controller PCB board' },
  { id: 'engines', labelEn: 'Engine / Turbine', labelHi: 'इंजन / टर्बाइन', image: './images/models/engine-electric-turbine.webp', prompt: 'Zero-emission electric ducted fan aircraft engine concept' },
  { id: 'aerospace', labelEn: 'Space / Habitat', labelHi: 'स्पेस हैबिटैट', image: './images/models/space-lunar-habitat.webp', prompt: 'Solar modular lunar research dome aur hydroponic station' },
  { id: 'fusion', labelEn: 'Fusion / Energy', labelHi: 'फ़्यूज़न / एनर्जी', image: './images/models/fusion-tokamak-reactor.webp', prompt: 'Compact clean fusion energy tokamak research concept' }
];

export default function AiBlueprintBuilder({
  lang,
  user = null,
  ceoPercent = AI_PRICING_CONFIG.blueprintPercentOfBuildCost,
  onBuyCustomBlueprint,
  onNavigateFuture,
  onToast
}) {
  const [selectedCat, setSelectedCat] = useState('auto');
  const [qualityTier, setQualityTier] = useState('pro');
  const [promptText, setPromptText] = useState(QUICK_IDEAS[0].prompt);
  const [customerName, setCustomerName] = useState(() => user?.name || '');
  const [customerContact, setCustomerContact] = useState(() => user?.phone || user?.email || '');
  const [result, setResult] = useState(() =>
    analyzeCustomIdea(QUICK_IDEAS[0].prompt, 'pro', 'auto', ceoPercent, AI_PRICING_CONFIG.maxBlueprintPriceInr)
  );
  const [savedTicket, setSavedTicket] = useState('');
  const isHi = lang === 'hi';

  const liveResult = useMemo(() => {
    return analyzeCustomIdea(promptText, qualityTier, selectedCat, ceoPercent, AI_PRICING_CONFIG.maxBlueprintPriceInr);
  }, [promptText, qualityTier, selectedCat, ceoPercent]);

  const handleQuickIdea = (idea) => {
    setSelectedCat(idea.id);
    setPromptText(idea.prompt);
    setSavedTicket('');
    setResult(analyzeCustomIdea(idea.prompt, qualityTier, idea.id, ceoPercent, AI_PRICING_CONFIG.maxBlueprintPriceInr));
  };

  const handleGenerate = (e) => {
    e?.preventDefault();
    if (!promptText.trim()) {
      onToast?.(isHi ? 'कृपया पहले लिखें कि आप क्या बनाना चाहते हैं!' : 'Please describe what you want to build first!');
      return;
    }
    const analysis = analyzeCustomIdea(promptText, qualityTier, selectedCat, ceoPercent, AI_PRICING_CONFIG.maxBlueprintPriceInr);
    setResult(analysis);
    setSavedTicket('');
    onToast?.(
      isHi
        ? 'फोटो और लागत प्रीव्यू तैयार! पूरा ब्लूप्रिंट अनलॉक करने के लिए पेमेंट करें।'
        : 'First-look photo & cost estimate ready! Complete payment to unlock full blueprint.'
    );
  };

  const persistRequest = () => {
    const saved = saveCustomBlueprintRequest({
      ...liveResult,
      buyerName: customerName.trim() || 'Guest Customer',
      buyerContact: customerContact.trim()
    });
    setSavedTicket(saved.ticketId);
    return saved;
  };

  const handleUnlockAndPay = () => {
    if (!customerContact.trim()) {
      onToast?.(isHi ? 'कृपया डिलीवरी के लिए अपना WhatsApp नंबर या ईमेल लिखें।' : 'Please enter your WhatsApp number or email for blueprint delivery.');
      return;
    }
    const saved = persistRequest();
    onBuyCustomBlueprint({
      id: saved.ticketId,
      slug: saved.ticketId,
      titleEn: saved.titleEn,
      titleHi: saved.titleHi,
      priceInr: saved.blueprintPriceInr,
      image: saved.image
    });
  };

  const handleSendTextToCeo = () => {
    if (!customerContact.trim()) {
      onToast?.(isHi ? 'कृपया पहले अपना WhatsApp नंबर या ईमेल लिखें।' : 'Please enter your WhatsApp number or email first.');
      return;
    }
    const saved = persistRequest();
    if (SITE_CONFIG.business.whatsappNumber) {
      window.open(waHref, '_blank', 'noopener,noreferrer');
    }
    onToast?.(isHi ? `ऑर्डर टिकट ${saved.ticketId} सेव हुआ और WhatsApp खुल गया!` : `Request ${saved.ticketId} saved & opened on WhatsApp!`);
  };

  const waHref = (() => {
    const msg = encodeURIComponent(
      `Hi ${SITE_CONFIG.brandName} CEO! Custom Blueprint Request:\nTicket: ${savedTicket || liveResult.ticketId}\nIdea: ${liveResult.prompt}\nQuality: ${liveResult.qualityTier.toUpperCase()}\nEst. Build Cost: ₹${liveResult.estimatedBuildCostInr.toLocaleString('en-IN')}\nBlueprint Unlock Fee: ₹${liveResult.blueprintPriceInr.toLocaleString('en-IN')}\nName: ${customerName || 'Customer'} (${customerContact || '—'})`
    );
    return SITE_CONFIG.business.whatsappNumber
      ? `https://wa.me/${SITE_CONFIG.business.whatsappNumber}?text=${msg}`
      : `https://wa.me/?text=${msg}`;
  })();

  return (
    <main className="container" style={{ padding: '36px 24px 72px' }}>
      <div style={{ maxWidth: 860, marginBottom: 24 }}>
        <span className="eyebrow">
          <Sparkles size={14} /> {isHi ? 'कस्टम AI टेक्स्ट-टू-ब्लूप्रिंट इंजन' : 'Custom AI Text-to-Blueprint Order Studio'}
        </span>
        <h1 style={{ fontSize: 'clamp(1.85rem, 3.3vw, 2.65rem)', marginBottom: 10 }}>
          {isHi ? 'कोई भी नई चीज़ लिखें — पहले केवल फोटो दिखेगा, फिर पूरा ब्लूप्रिंट!' : 'Write Any Invention or Product — Preview Photo Free, Unlock Every Detail'}
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1.02rem', margin: 0 }}>
          {isHi
            ? 'आपको घर, रोटी मेकर मशीन, सोलर साइकिल, RO प्लांट, रोबोट या कोई नई तकनीक बनानी हो — नीचे हिंदी या English में लिखें। पहले केवल प्रोडक्ट का फोटो और अनुमानित लागत फ्री दिखेगी; कौन-से पार्ट/आइटम लगेंगे, नाप और बनाने का बारीक तरीका भुगतान के बाद ही खुलेगा।'
            : 'Type any house, vehicle, machine, RO plant, robot, or PCB idea in Hindi or English. First view shows only the product preview photo and estimated build cost. Every micro-detail, BOM item list, dimensions, and manufacturing step unlocks after UPI payment.'}
        </p>
      </div>

      {/* Quick Idea Pickers */}
      <div className="ai-preset-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
        {QUICK_IDEAS.map((idea) => (
          <button
            key={idea.id}
            type="button"
            className={`ai-preset-card ${selectedCat === idea.id ? 'active' : ''}`}
            onClick={() => handleQuickIdea(idea)}
          >
            <img src={idea.image} alt={idea.labelEn} />
            <span>{isHi ? idea.labelHi : idea.labelEn}</span>
          </button>
        ))}
      </div>

      <div className="ai-builder-grid">
        {/* Left: Customer Custom Text Order Form */}
        <form className="glass-panel" onSubmit={handleGenerate}>
          <h3 style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Hammer size={18} style={{ color: '#38bdf8' }} />
            {isHi ? '1. आपको क्या बनाना है? (पूरी बात लिखें)' : '1. Describe Your Custom Product / Idea'}
          </h3>

          <label className="field-label" style={{ marginBottom: 12 }}>
            {isHi ? 'अपना आइडिया / नाप / ज़रूरत लिखें (हिंदी या English):' : 'What should be built? (Include size, capacity, features):'}
            <textarea
              className="field-input"
              rows={4}
              required
              placeholder={isHi ? 'जैसे: मुझे 40x60 प्लॉट पर 4BHK सोलर बंगला या ऑटोमैटिक पैकिंग मशीन बनानी है...' : 'e.g. Solar powered electric cargo cycle with 80km range and GPS lock...'}
              value={promptText}
              onChange={(e) => {
                setPromptText(e.target.value);
                setSelectedCat('auto');
              }}
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <label className="field-label">
              {isHi ? 'ब्लूप्रिंट ग्रेड (Quality Tier)' : 'Blueprint Detail Level'}
              <select className="field-input" value={qualityTier} onChange={(e) => setQualityTier(e.target.value)}>
                <option value="standard">{isHi ? 'Standard (प्रोटोटाइप)' : 'Standard (Prototype)'}</option>
                <option value="pro">{isHi ? 'Pro (बारीक डिटेल + BOM)' : 'Pro (Micro BOM + SOP)'}</option>
                <option value="master">{isHi ? 'Master (इंडस्ट्रियल)' : 'Master (Industrial Grade)'}</option>
              </select>
            </label>
            <label className="field-label">
              {isHi ? 'आपका नाम (वैकल्पिक)' : 'Your Name (Optional)'}
              <input className="field-input" placeholder="Rahul / Priya" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </label>
          </div>

          <label className="field-label" style={{ marginBottom: 14 }}>
            {isHi ? 'WhatsApp / ईमेल (डिलीवरी के लिए)' : 'WhatsApp / Email (For Blueprint Delivery)'}
            <input className="field-input" placeholder="+91 98XXXXXXXX / you@email.com" value={customerContact} onChange={(e) => setCustomerContact(e.target.value)} />
          </label>

          <div className="ai-cost-summary">
            <div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {isHi ? 'अनुमानित बनने की कुल लागत (Build Cost)' : 'Estimated Real-World Build Cost'}
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-display)' }}>
                <IndianRupee size={17} style={{ display: 'inline', verticalAlign: 'middle' }} />
                {liveResult.estimatedBuildCostInr.toLocaleString('en-IN')}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: '#fbbf24' }}>
                {isHi ? `ब्लूप्रिंट फीस (${ceoPercent}% CEO रूल)` : `Unlock Fee (${ceoPercent}% CEO Rule)`}
              </div>
              <div style={{ fontSize: '1.58rem', fontWeight: 700, color: '#34d399', fontFamily: 'var(--font-display)' }}>
                ₹{liveResult.blueprintPriceInr.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 14 }}>
            <Sparkles size={16} />
            {isHi ? 'फोटो प्रीव्यू और कोटेशन बनाएँ' : 'Analyze Idea & Preview Photo'}
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleSendTextToCeo}>
              <Send size={14} /> {isHi ? 'CEO को भेजें' : 'Save Request'}
            </button>
            <a className="btn btn-secondary btn-sm" href={waHref} target="_blank" rel="noreferrer">
              <MessageCircle size={14} /> WhatsApp
            </a>
          </div>

          {savedTicket && (
            <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 10, background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.35)', fontSize: '0.82rem', color: '#6ee7b7' }}>
              {isHi
                ? `रिक्वेस्ट सेव हो गई! टिकट: ${savedTicket} (CEO Hub में वेरिफाई व फ़ाइल डाउनलोड उपलब्ध)`
                : `Saved to CEO Fulfillment Queue! Ticket: ${savedTicket}`}
            </div>
          )}

          <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 10 }} onClick={onNavigateFuture}>
            {isHi ? 'फ़्यूज़न और फ्यूचर रिसर्च देखें' : 'Explore Fusion & Future Lab'} <ArrowRight size={14} />
          </button>
        </form>

        {/* Right: STRICT FIRST-LOOK PHOTO PREVIEW + LOCKED MICRO-DETAIL VAULT */}
        <div className="ai-result-panel">
          <div className="ai-preview-head">
            <span className="badge" style={{ color: '#34d399', borderColor: 'rgba(52,211,153,0.45)' }}>
              {isHi ? 'केवल फोटो प्रीव्यू (FREE)' : 'PHOTO ONLY • FREE PREVIEW'}
            </span>
            <span className="badge" style={{ color: MARKET_CATEGORIES[liveResult.category]?.color || '#38bdf8' }}>
              {isHi ? liveResult.categoryLabelHi : liveResult.categoryLabelEn}
            </span>
          </div>

          <h3 style={{ marginTop: 10, fontSize: '1.08rem' }}>{isHi ? liveResult.titleHi : liveResult.titleEn}</h3>

          <div className="studio-photo-frame" style={{ marginTop: 10 }}>
            <img src={liveResult.image} alt={liveResult.titleEn} />
            <span className="photo-caption">
              <Sparkles size={12} /> {isHi ? 'केवल पहला फोटो मुफ़्त — सारी बारीक डिटेल लॉक' : 'Only Product Photo Shown Free • Blueprint Locked'}
            </span>
          </div>

          {/* LOCKED MICRO-DETAILS PAYWALL */}
          <div className="ai-locked-vault">
            <div className="vault-header">
              <Lock size={18} style={{ color: '#fbbf24' }} />
              <strong>
                {isHi
                  ? 'लॉक: हर बारीक डिटेल, आइटम/पार्ट लिस्ट, नाप और बनाने का तरीका'
                  : 'Locked: Micro BOM, Exact Item List, Blueprint SVG & Build SOP'}
              </strong>
            </div>
            <ul className="vault-list-blurred">
              {liveResult.microBom.slice(0, 4).map((b) => (
                <li key={b.item}>
                  <CheckCircle2 size={14} style={{ color: '#34d399', flexShrink: 0, marginTop: 3 }} />
                  <span>{b.item} — {b.spec} ({b.qty})</span>
                </li>
              ))}
              {liveResult.manufacturingSteps.slice(0, 2).map((s) => (
                <li key={s.part}>
                  <CheckCircle2 size={14} style={{ color: '#38bdf8', flexShrink: 0, marginTop: 3 }} />
                  <span>{s.part}: {s.method}</span>
                </li>
              ))}
            </ul>
            <div className="vault-cta-overlay">
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: 8 }}>
                {isHi
                  ? `अनुमानित लागत ₹${liveResult.estimatedBuildCostInr.toLocaleString('en-IN')} के अनुसार • पेमेंट वेरिफाई होने पर पूरा .SVG + .JSON पैक मिलेगा`
                  : `Priced from ₹${liveResult.estimatedBuildCostInr.toLocaleString('en-IN')} est. cost • Full .SVG + .JSON pack unlocked upon UPI verification`}
              </div>
              <button type="button" className="btn btn-primary" onClick={handleUnlockAndPay}>
                <ShieldCheck size={16} />
                {isHi
                  ? `UPI से ब्लूप्रिंट अनलॉक करें — ₹${liveResult.blueprintPriceInr.toLocaleString('en-IN')}`
                  : `Unlock Full Blueprint via UPI — ₹${liveResult.blueprintPriceInr.toLocaleString('en-IN')}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
