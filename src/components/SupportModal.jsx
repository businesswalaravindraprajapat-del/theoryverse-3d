import React, { useState } from 'react';
import { X, Heart, CreditCard, ShieldCheck, ExternalLink, Copy, Check, Smartphone } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

const PRESET_AMOUNTS = [49, 99, 299, 499];

export default function SupportModal({ open, onClose, lang }) {
  const [selectedAmount, setSelectedAmount] = useState(99);
  const [copied, setCopied] = useState(false);

  if (!open) return null;
  const isHi = lang === 'hi';
  const { razorpayLink, stripeLink, upiId, buyMeACoffeeUrl } = SITE_CONFIG.support;
  const hasLiveLink = Boolean(razorpayLink || stripeLink || upiId || buyMeACoffeeUrl);

  const upiUrl = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(SITE_CONFIG.brandName)}${selectedAmount ? `&am=${selectedAmount}` : ''}&cu=INR&tn=${encodeURIComponent('Support TheoryVerse 3D')}`
    : '';

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={isHi ? 'TheoryVerse 3D को सपोर्ट करें' : 'Support TheoryVerse 3D'}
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
              {isHi ? 'TheoryVerse 3D को सपोर्ट करें' : 'Support TheoryVerse 3D'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>
              {isHi ? 'मुफ़्त हिंदी-इंग्लिश 3D विज्ञान शिक्षा' : 'Keep bilingual 3D science education free'}
            </p>
          </div>
        </div>

        {hasLiveLink ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {upiId && (
              <div className="glass-panel" style={{ padding: 16, borderColor: 'rgba(52,211,153,0.35)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {isHi ? 'UPI ID (PhonePe / GPay / Paytm)' : 'Direct UPI (PhonePe / GPay / Paytm)'}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1.08rem', color: '#34d399', marginTop: 2 }}>
                      {upiId}
                    </div>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={handleCopyUpi}>
                    {copied ? <Check size={14} style={{ color: '#34d399' }} /> : <Copy size={14} />}
                    {copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : (isHi ? 'कॉपी' : 'Copy')}
                  </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {PRESET_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`stage-chip ${selectedAmount === amt ? 'active' : ''}`}
                      onClick={() => setSelectedAmount(amt)}
                      style={selectedAmount === amt ? { background: '#34d399', borderColor: '#34d399', color: '#070b14' } : undefined}
                    >
                      ₹{amt}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`stage-chip ${selectedAmount === null ? 'active' : ''}`}
                    onClick={() => setSelectedAmount(null)}
                    style={selectedAmount === null ? { background: '#34d399', borderColor: '#34d399', color: '#070b14' } : undefined}
                  >
                    {isHi ? 'अपनी मर्ज़ी से' : 'Custom'}
                  </button>
                </div>

                <a className="btn btn-primary" href={upiUrl} style={{ width: '100%' }}>
                  <Smartphone size={16} />
                  {selectedAmount
                    ? isHi ? `UPI ऐप से ₹${selectedAmount} भेजें` : `Pay ₹${selectedAmount} via UPI App`
                    : isHi ? 'UPI ऐप खोलें' : 'Open UPI App'}
                </a>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 8, textAlign: 'center' }}>
                  {isHi
                    ? 'डेस्कटॉप पर UPI ID कॉपी करके अपने फोन के GPay / PhonePe / Paytm से भुगतान करें।'
                    : 'On desktop, copy the UPI ID above and pay from PhonePe, GPay, Paytm, or BHIM.'}
                </div>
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

            <div style={{ padding: 11, borderRadius: 12, background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.28)', display: 'flex', gap: 9, fontSize: '0.8rem', color: '#a7f3d0' }}>
              <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                {isHi
                  ? '100% सुरक्षित: भुगतान सीधे आपके अपने UPI ऐप से जाता है, इस साइट पर कोई कार्ड/पिन सेव नहीं होता।'
                  : '100% direct: payment opens securely inside your own UPI app. No card or PIN ever touches this site.'}
              </span>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className={isHi ? 'hindi-text' : ''} style={{ color: '#cbd5e1', fontSize: '0.94rem', margin: 0 }}>
              {isHi
                ? 'पेमेंट लिंक अभी सेट नहीं हैं।'
                : 'Payment links are not yet configured in src/config/site.js.'}
            </p>
            <button className="btn btn-secondary" onClick={onClose}>
              {isHi ? 'समझ गया' : 'Got it'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
