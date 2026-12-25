import React, { useState } from 'react';
import { Briefcase, Send, Copy, CheckCircle2, Sparkles, MessageCircle, Layers, Users, Globe } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

export default function PartnerPage({ lang, totalPosts, queuedPosts, onToast }) {
  const isHi = lang === 'hi';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [tier, setTier] = useState(SITE_CONFIG.sponsorTiers[0].id);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedTierObj = SITE_CONFIG.sponsorTiers.find((t) => t.id === tier) || SITE_CONFIG.sponsorTiers[0];
  const waNumber = SITE_CONFIG.business?.whatsappNumber || '';

  const buildProposalText = () =>
    [
      `Business / Client Inquiry — ${SITE_CONFIG.brandName}`,
      `Name: ${name || 'N/A'}`,
      `Company / Brand: ${company || 'N/A'}`,
      `Email: ${email || 'N/A'}`,
      `Phone / WhatsApp: ${phone || 'N/A'}`,
      `Selected Package: ${selectedTierObj.nameEn} (${selectedTierObj.priceLabel})`,
      `Budget Range: ${budget || 'Open to discussion'}`,
      `Details:\n${message || 'Interested in custom 3D model, CAD blueprint, or brand sponsorship.'}`
    ].join('\n');

  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(buildProposalText())}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || (!email.trim() && !phone.trim())) {
      onToast(isHi ? 'कृपया नाम और ईमेल या WhatsApp नंबर दर्ज करें।' : 'Please enter your name and email or WhatsApp number.');
      return;
    }

    const endpoint = SITE_CONFIG.business?.formEndpoint;
    if (endpoint) {
      setSubmitting(true);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, phone, company, package: selectedTierObj.nameEn, budget, message })
        });
        if (!res.ok) throw new Error('Submission failed');
        setSubmitted(true);
        onToast(isHi ? 'आपका प्रस्ताव सफलतापूर्वक भेज दिया गया!' : 'Proposal sent successfully! Our team will respond shortly.');
      } catch {
        onToast(isHi ? 'भेजने में दिक्कत आई — कृपया WhatsApp पर भेजें।' : 'Direct send failed — opening WhatsApp instead.');
        if (waNumber) window.open(waHref, '_blank', 'noopener,noreferrer');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(buildProposalText());
    } catch {
      // ignore clipboard errors
    }

    setSubmitted(true);
    if (waNumber) {
      window.open(waHref, '_blank', 'noopener,noreferrer');
      onToast(isHi ? 'प्रस्ताव कॉपी हुआ और WhatsApp पर खुल गया!' : 'Proposal ready & opened on WhatsApp!');
    } else {
      onToast(isHi ? 'प्रस्ताव कॉपी हो गया!' : 'Proposal copied to clipboard!');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildProposalText());
      onToast(isHi ? 'प्रस्ताव टेक्स्ट कॉपी हो गया!' : 'Proposal text copied!');
    } catch {
      onToast('Copy failed — please select manually.');
    }
  };

  return (
    <main className="container" style={{ padding: '38px 24px 70px' }}>
      <div style={{ maxWidth: 820, marginBottom: 28 }}>
        <span className="eyebrow" style={{ marginBottom: 12 }}>
          <Briefcase size={14} /> {isHi ? 'बिजनेस, स्पॉन्सरशिप और कस्टम 3D प्रोजेक्ट्स' : 'B2B Custom 3D Builds & Brand Partnerships'}
        </span>
        <h1 style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.75rem)', marginBottom: 12 }}>
          {isHi ? 'अपना ब्रांड या कस्टम प्रोजेक्ट हमारे साथ लॉन्च करें' : 'Commission Custom 3D Models or Sponsor TheoryVerse 3D'}
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1.02rem', margin: 0 }}>
          {isHi
            ? 'बिल्डर्स, आर्किटेक्ट्स, EV स्टार्टअप्स और इलेक्ट्रॉनिक्स कंपनियों के लिए कस्टम 3D मॉडल, CAD ब्लूप्रिंट और ब्रांड पार्टनरशिप।'
            : 'Fast-turnaround custom WebGL 3D models, CAD blueprints, BOM documentation, and sponsored Hindi + English showcases for builders, EV startups, and tech brands.'}
        </p>
      </div>

      <div className="ceo-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 28 }}>
        <div className="kpi-card">
          <Layers size={18} style={{ color: '#38bdf8' }} />
          <div className="kpi-val">{totalPosts}+</div>
          <div className="kpi-label">{isHi ? 'लाइव 3D मॉडल व थ्योरी' : 'Live 3D Assets & Posts'}</div>
        </div>
        <div className="kpi-card">
          <Sparkles size={18} style={{ color: '#34d399' }} />
          <div className="kpi-val">{queuedPosts}+</div>
          <div className="kpi-label">{isHi ? 'आने वाले डेली रिलीज़' : 'Daily Releases Queued'}</div>
        </div>
        <div className="kpi-card">
          <Globe size={18} style={{ color: '#fbbf24' }} />
          <div className="kpi-val">EN + हिं</div>
          <div className="kpi-label">{isHi ? 'द्विभाषी दर्शक वर्ग' : 'Bilingual Reach'}</div>
        </div>
      </div>

      <div className="tier-compare-grid" style={{ marginBottom: 32 }}>
        {SITE_CONFIG.sponsorTiers.map((t) => (
          <div key={t.id} className={`tier-box ${tier === t.id ? 'featured' : ''}`}>
            <div className="tier-name" style={{ color: '#38bdf8' }}>{isHi ? t.nameHi : t.nameEn}</div>
            <div className="tier-price" style={{ fontSize: '1.65rem' }}>{t.priceLabel}</div>
            <p style={{ color: '#cbd5e1', fontSize: '0.88rem', flex: 1 }}>{isHi ? t.descHi : t.descEn}</p>
            <button
              type="button"
              className={`btn btn-sm ${tier === t.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTier(t.id)}
              style={{ width: '100%' }}
            >
              {tier === t.id ? (isHi ? '✓ चुना गया' : '✓ Selected') : (isHi ? 'यह पैकेज चुनें' : 'Select Package')}
            </button>
          </div>
        ))}
      </div>

      <div className="ceo-split-grid">
        <form className="glass-panel" onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Send size={18} style={{ color: '#38bdf8' }} />
            {isHi ? 'प्रस्ताव / कस्टम कोटेशन भेजें' : 'Send Your Project or Partnership Brief'}
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label className="field-label">
              {isHi ? 'आपका नाम *' : 'Your Name *'}
              <input className="field-input" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="field-label">
              {isHi ? 'कंपनी / ब्रांड' : 'Company / Brand'}
              <input className="field-input" value={company} onChange={(e) => setCompany(e.target.value)} />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label className="field-label">
              {isHi ? 'WhatsApp / फ़ोन *' : 'WhatsApp / Phone *'}
              <input className="field-input" placeholder="+91 98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </label>
            <label className="field-label">
              {isHi ? 'बिजनेस ईमेल' : 'Business Email'}
              <input type="email" className="field-input" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label className="field-label">
              {isHi ? 'चुना गया पैकेज' : 'Package'}
              <select className="field-input" value={tier} onChange={(e) => setTier(e.target.value)}>
                {SITE_CONFIG.sponsorTiers.map((t) => (
                  <option key={t.id} value={t.id}>{t.nameEn} ({t.priceLabel})</option>
                ))}
              </select>
            </label>
            <label className="field-label">
              {isHi ? 'अनुमानित बजट' : 'Estimated Budget'}
              <input className="field-input" placeholder="e.g. ₹15,000" value={budget} onChange={(e) => setBudget(e.target.value)} />
            </label>
          </div>

          <label className="field-label">
            {isHi ? 'प्रस्ताव का विवरण' : 'Project / Campaign Details'}
            <textarea
              className="field-input"
              rows={4}
              placeholder={isHi ? 'अपना प्रोडक्ट, लक्ष्य और टाइमलाइन लिखें...' : 'Tell us about your building, vehicle, PCB, or campaign goal...'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <MessageCircle size={15} /> {submitting ? 'Sending...' : isHi ? 'WhatsApp पर प्रस्ताव भेजें' : 'Send Brief on WhatsApp'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleCopy}>
              <Copy size={15} /> {isHi ? 'कॉपी करें' : 'Copy Text'}
            </button>
          </div>

          {submitted && (
            <div style={{ marginTop: 6, padding: 12, borderRadius: 12, background: 'rgba(52,211,153,0.1)', border: '1px solid #34d399', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: '#d1fae5' }}>
              <CheckCircle2 size={17} />
              <span>
                {isHi
                  ? 'प्रस्ताव तैयार! हमारी टीम WhatsApp पर जल्द जवाब देगी।'
                  : 'Brief ready & copied! We respond directly on WhatsApp within 24 hours.'}
              </span>
            </div>
          )}
        </form>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={17} style={{ color: '#fbbf24' }} />
            {isHi ? 'हम किन क्लाइंट्स के साथ काम करते हैं?' : 'Who We Build For'}
          </h3>
          <ul className="takeaway-list">
            <li><span style={{ color: '#34d399' }}>✓</span><span>Architects, Real-Estate Builders &amp; Prefab Housing Startups</span></li>
            <li><span style={{ color: '#34d399' }}>✓</span><span>EV Manufacturers, Automotive Concepts &amp; Custom Fabrication</span></li>
            <li><span style={{ color: '#34d399' }}>✓</span><span>PCB Hardware Makers, Robotics Teams &amp; Clean-Water / Solar OEMs</span></li>
            <li><span style={{ color: '#34d399' }}>✓</span><span>EdTech Platforms, Universities &amp; Sponsored 3D Tech Launches</span></li>
          </ul>
          {waNumber && (
            <a className="btn btn-primary" href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi ${SITE_CONFIG.brandName}, I want to discuss a custom 3D model / B2B partnership.`)}`} target="_blank" rel="noreferrer" style={{ marginTop: 'auto' }}>
              <MessageCircle size={16} />
              {isHi ? 'सीधे WhatsApp पर बात करें' : 'Chat Directly on WhatsApp (+91 70142 08275)'}
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
