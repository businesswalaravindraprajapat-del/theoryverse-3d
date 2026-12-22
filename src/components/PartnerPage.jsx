import React, { useState } from 'react';
import { Briefcase, Send, Copy, CheckCircle2, Sparkles, Mail, Layers, Users, Globe } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

export default function PartnerPage({ lang, totalPosts, queuedPosts, onToast }) {
  const isHi = lang === 'hi';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [tier, setTier] = useState(SITE_CONFIG.sponsorTiers[0].id);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedTierObj = SITE_CONFIG.sponsorTiers.find((t) => t.id === tier) || SITE_CONFIG.sponsorTiers[0];

  const buildProposalText = () =>
    [
      `Business Proposal — ${SITE_CONFIG.brandName}`,
      `Name: ${name || 'N/A'}`,
      `Company / Brand: ${company || 'N/A'}`,
      `Email: ${email || 'N/A'}`,
      `Selected Package: ${selectedTierObj.nameEn} (${selectedTierObj.priceLabel})`,
      `Budget Range: ${budget || 'Open to discussion'}`,
      `Details:\n${message || 'Interested in partnering / sponsoring a 3D theory post.'}`
    ].join('\n');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      onToast(isHi ? 'कृपया नाम और ईमेल दर्ज करें।' : 'Please enter your name and email.');
      return;
    }

    const endpoint = SITE_CONFIG.business?.formEndpoint;
    const contactEmail = SITE_CONFIG.business?.contactEmail;

    if (endpoint) {
      setSubmitting(true);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name,
            email,
            company,
            package: selectedTierObj.nameEn,
            budget,
            message
          })
        });
        if (!res.ok) throw new Error('Submission failed');
        setSubmitted(true);
        onToast(isHi ? 'आपका प्रस्ताव सफलतापूर्वक भेज दिया गया!' : 'Proposal sent successfully! We will respond soon.');
      } catch {
        onToast(isHi ? 'भेजने में दिक्कत आई — कृपया कॉपी या ईमेल करें।' : 'Could not send directly — please copy the proposal or use email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Always copy proposal cleanly and open mailto if contactEmail is configured
    try {
      await navigator.clipboard.writeText(buildProposalText());
    } catch {
      // ignore clipboard errors
    }

    if (contactEmail) {
      const subject = encodeURIComponent(`Partnership Proposal: ${company || name} — ${selectedTierObj.nameEn}`);
      const body = encodeURIComponent(buildProposalText());
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
      setSubmitted(true);
      onToast(isHi ? 'प्रस्ताव कॉपी हुआ और ईमेल खुल गया!' : 'Proposal copied & opened in your email client!');
    } else {
      setSubmitted(true);
      onToast(isHi ? 'प्रस्ताव कॉपी हो गया! आप इसे सीधे शेयर कर सकते हैं।' : 'Proposal summary copied! Owner can add contactEmail in site.js to enable direct email.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildProposalText());
      onToast(isHi ? 'प्रस्ताव टेक्स्ट कॉपी हो गया!' : 'Proposal text copied to clipboard!');
    } catch {
      onToast('Copy failed — please select manually.');
    }
  };

  return (
    <main className="container" style={{ padding: '38px 24px 70px' }}>
      <div style={{ maxWidth: 820, marginBottom: 28 }}>
        <span className="eyebrow">
          <Briefcase size={14} /> {isHi ? 'ब्रांड पार्टनरशिप और विज्ञापन' : 'Media Kit & Sponsorship Proposals'}
        </span>
        <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.8rem)', marginBottom: 12 }}>
          {isHi ? 'TheoryVerse 3D के साथ साझेदारी करें' : 'Advertise or Partner With TheoryVerse 3D'}
        </h1>
        <p className={isHi ? 'hindi-text' : ''} style={{ color: '#94a3b8', fontSize: '1.03rem' }}>
          {isHi
            ? 'हम क्वांटम, बायोलॉजी और AI को इंटरैक्टिव 3D मॉडल व आसान हिंदी + इंग्लिश में समझाते हैं। विज्ञापन, प्रायोजन, या कस्टम 3D प्रोजेक्ट के लिए नीचे प्रस्ताव भेजें।'
            : 'We turn complex Quantum Physics, Human Biology, and AI topics into interactive WebGL 3D experiences in both Hindi & English. Submit a sponsorship, advertising, or custom 3D build proposal below.'}
        </p>
      </div>

      {/* Live Media Kit Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 16,
          marginBottom: 28
        }}
      >
        <div className="glass-panel" style={{ padding: 18 }}>
          <Layers size={18} style={{ color: '#22d3ee', marginBottom: 6 }} />
          <div className="stat-value">{totalPosts} Live + {queuedPosts} Queued</div>
          <div className="stat-label">{isHi ? 'इंटरैक्टिव 3D ब्लॉग्स' : 'Daily Publishing Pipeline'}</div>
        </div>
        <div className="glass-panel" style={{ padding: 18 }}>
          <Globe size={18} style={{ color: '#34d399', marginBottom: 6 }} />
          <div className="stat-value">Hindi + English</div>
          <div className="stat-label">{isHi ? 'भारत और वैश्विक दर्शक' : 'Dual-Language Audience'}</div>
        </div>
        <div className="glass-panel" style={{ padding: 18 }}>
          <Users size={18} style={{ color: '#fbbf24', marginBottom: 6 }} />
          <div className="stat-value">3D Interactive</div>
          <div className="stat-label">{isHi ? 'उच्च जुड़ाव (High Retention)' : 'Hands-on WebGL Engagement'}</div>
        </div>
      </div>

      {/* Sponsorship Rate Card */}
      <h2 style={{ fontSize: '1.4rem', marginBottom: 14 }}>
        {isHi ? 'प्रायोजन पैकेज (Sponsorship Rate Card)' : 'Sponsorship & Ad Packages'}
      </h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 18,
          marginBottom: 32
        }}
      >
        {SITE_CONFIG.sponsorTiers.map((t) => {
          const active = tier === t.id;
          return (
            <div
              key={t.id}
              className="glass-panel"
              onClick={() => setTier(t.id)}
              style={{
                cursor: 'pointer',
                borderColor: active ? '#22d3ee' : undefined,
                background: active ? 'rgba(34,211,238,0.08)' : undefined,
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#22d3ee', textTransform: 'uppercase' }}>
                  {active ? (isHi ? 'चुना हुआ' : 'Selected') : (isHi ? 'चुनें' : 'Select')}
                </span>
                <Sparkles size={15} style={{ color: active ? '#fbbf24' : '#64748b' }} />
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 6 }}>{isHi ? t.nameHi : t.nameEn}</h3>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700, color: '#34d399', marginBottom: 8 }}>
                {t.priceLabel}
              </div>
              <p className={isHi ? 'hindi-text' : ''} style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
                {isHi ? t.descHi : t.descEn}
              </p>
            </div>
          );
        })}
      </div>

      {/* Proposal Form */}
      <div className="studio-grid">
        <form className="glass-panel" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Send size={18} style={{ color: '#22d3ee' }} />
            {isHi ? 'अपना बिजनेस प्रस्ताव भेजें' : 'Submit a Business Proposal'}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-field">
              <label>{isHi ? 'आपका नाम *' : 'Your Name *'}</label>
              <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>{isHi ? 'कंपनी / ब्रांड' : 'Company / Brand'}</label>
              <input className="form-input" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-field">
              <label>{isHi ? 'बिजनेस ईमेल *' : 'Business Email *'}</label>
              <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>{isHi ? 'अनुमानित बजट' : 'Estimated Budget'}</label>
              <input className="form-input" placeholder="e.g. ₹10,000 / $150" value={budget} onChange={(e) => setBudget(e.target.value)} />
            </div>
          </div>

          <div className="form-field">
            <label>{isHi ? 'चुना गया पैकेज' : 'Package'}</label>
            <select className="form-select" value={tier} onChange={(e) => setTier(e.target.value)}>
              {SITE_CONFIG.sponsorTiers.map((t) => (
                <option key={t.id} value={t.id}>{t.nameEn} ({t.priceLabel})</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>{isHi ? 'प्रस्ताव का विवरण' : 'Proposal Details'}</label>
            <textarea
              className="form-textarea"
              placeholder={isHi ? 'अपना प्रोडक्ट, लक्ष्य और टाइमलाइन लिखें...' : 'Tell us about your product, target audience, and timeline...'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={15} /> {submitting ? 'Sending...' : isHi ? 'प्रस्ताव भेजें' : 'Send Proposal'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleCopy}>
              <Copy size={15} /> {isHi ? 'टेक्स्ट कॉपी करें' : 'Copy Proposal Text'}
            </button>
          </div>

          {submitted && (
            <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: 'rgba(52,211,153,0.1)', border: '1px solid #34d399', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: '#d1fae5' }}>
              <CheckCircle2 size={17} />
              <span>
                {isHi
                  ? 'प्रस्ताव तैयार और कॉपी हो गया! हम जल्द संपर्क करेंगे।'
                  : 'Proposal recorded & copied! Configure contactEmail or formEndpoint in src/config/site.js for automatic inbox delivery.'}
              </span>
            </div>
          )}
        </form>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Mail size={17} style={{ color: '#fbbf24' }} />
            {isHi ? 'हम किन प्रस्तावों के साथ काम करते हैं?' : 'What Proposals We Accept'}
          </h3>
          <ul className="takeaway-list">
            <li><span style={{ color: '#34d399' }}>✓</span><span>EdTech, AI tools, coding platforms, science kits &amp; universities</span></li>
            <li><span style={{ color: '#34d399' }}>✓</span><span>Sponsored interactive 3D explainer posts (Hindi + English)</span></li>
            <li><span style={{ color: '#34d399' }}>✓</span><span>Custom WebGL / Three.js simulations built for your product launch</span></li>
            <li><span style={{ color: '#34d399' }}>✓</span><span>Long-term newsletter, YouTube, or homepage brand partnerships</span></li>
          </ul>

          <div style={{ padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(148,163,184,0.16)', fontSize: '0.84rem', color: '#94a3b8' }}>
            <strong>Owner Setup Note:</strong> To receive proposals straight into your inbox automatically, add your email in <code>business.contactEmail</code> or a free Formspree URL in <code>business.formEndpoint</code> inside <code>src/config/site.js</code>.
          </div>
        </div>
      </div>
    </main>
  );
}
