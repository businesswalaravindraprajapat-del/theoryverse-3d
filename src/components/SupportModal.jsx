import React from 'react';
import { X, Heart, CreditCard, ShieldCheck, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

export default function SupportModal({ open, onClose, lang }) {
  if (!open) return null;
  const isHi = lang === 'hi';
  const { razorpayLink, stripeLink, upiId, buyMeACoffeeUrl } = SITE_CONFIG.support;
  const hasLiveLink = Boolean(razorpayLink || stripeLink || upiId || buyMeACoffeeUrl);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={isHi ? 'TheoryVerse 3D को सपोर्ट करें' : 'Support & Monetization Setup'}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div className="brand-icon" style={{ borderColor: 'rgba(251,191,36,0.45)', color: '#fbbf24' }}>
            <Heart size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>
              {isHi ? 'TheoryVerse 3D को सपोर्ट करें' : 'Support & Monetization Setup'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>
              {isHi ? 'मुफ़्त हिंदी-इंग्लिश 3D विज्ञान शिक्षा' : 'Free Bilingual 3D Science Education'}
            </p>
          </div>
        </div>

        {hasLiveLink ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
            {upiId && (
              <div className="glass-panel" style={{ padding: 14 }}>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>UPI ID</div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#34d399' }}>{upiId}</div>
              </div>
            )}
            {razorpayLink && (
              <a className="btn btn-primary" href={razorpayLink} target="_blank" rel="noreferrer">
                <CreditCard size={16} /> Pay with Razorpay <ExternalLink size={14} />
              </a>
            )}
            {stripeLink && (
              <a className="btn btn-secondary" href={stripeLink} target="_blank" rel="noreferrer">
                <CreditCard size={16} /> Pay with Stripe <ExternalLink size={14} />
              </a>
            )}
            {buyMeACoffeeUrl && (
              <a className="btn btn-support" href={buyMeACoffeeUrl} target="_blank" rel="noreferrer">
                <Heart size={16} /> Buy Me a Coffee <ExternalLink size={14} />
              </a>
            )}
          </div>
        ) : (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className={isHi ? 'hindi-text' : ''} style={{ color: '#cbd5e1', fontSize: '0.94rem', margin: 0 }}>
              {isHi
                ? 'पेमेंट ऑप्शन अभी सुरक्षा के लिए डिसेबल रखा गया है (कोई नकली पेमेंट फॉर्म नहीं)। जब भी आप अपना Razorpay, Stripe, या UPI लिंक जोड़ना चाहें, बस src/config/site.js में लिंक पेस्ट करें — यह बटन तुरंत लाइव हो जाएगा!'
                : 'Payment links are kept safely unconfigured right now (no fake checkout). Whenever you are ready to accept sponsorships, donations, or paid packs, simply paste your real Razorpay, Stripe, Buy Me a Coffee link, or UPI ID inside src/config/site.js.'}
            </p>
            <div style={{ padding: 12, borderRadius: 12, background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.28)', display: 'flex', gap: 10, fontSize: '0.84rem', color: '#a7f3d0' }}>
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                {isHi
                  ? '100% सुरक्षित: सीधे आपके Razorpay/UPI खाते में भुगतान होगा।'
                  : '100% secure: payments go directly through your verified payment provider.'}
              </span>
            </div>
            <button className="btn btn-secondary" onClick={onClose}>
              {isHi ? 'समझ गया' : 'Got it'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
