import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Smartphone, Copy, Check, ShieldCheck, CheckCircle2, MessageCircle, ExternalLink, Receipt } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import { saveOrderSubmission } from '../utils/storeMetrics.js';

export default function CheckoutModal({ open, onClose, items = [], totalInr = 0, lang = 'en', user = null, onOrderSubmitted, onUpgradeBundle, onToast }) {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [orderId] = useState(() => `TV-${Math.floor(100000 + Math.random() * 900000)}`);
  const [utrRef, setUtrRef] = useState('');
  const [buyerName, setBuyerName] = useState(() => user?.name || '');
  const [buyerContact, setBuyerContact] = useState(() => user?.phone || user?.email || '');
  const [submitted, setSubmitted] = useState(null);

  const isHi = lang === 'hi';
  const { upiId, merchantName, razorpayLink, stripeLink } = SITE_CONFIG.support;
  const note = `Order ${orderId} (${items.length} item${items.length === 1 ? '' : 's'})`;
  const upiUri = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(merchantName || SITE_CONFIG.brandName)}&am=${totalInr}&cu=INR&tn=${encodeURIComponent(note)}`
    : '';
  const hasBundle = items.some((i) => (i.slug || i.id) === SITE_CONFIG.bundle.id);
  const showBundleUpsell = Boolean(!hasBundle && totalInr > 0 && totalInr < SITE_CONFIG.bundle.priceInr && onUpgradeBundle);

  useEffect(() => {
    if (!open || !upiUri) return;
    QRCode.toDataURL(upiUri, { width: 220, margin: 1, color: { dark: '#070b14', light: '#f8fafc' } })
      .then((url) => setQrUrl(url))
      .catch(() => setQrUrl(''));
  }, [open, upiUri]);

  useEffect(() => {
    if (!open) {
      setSubmitted(null);
      setUtrRef('');
    } else if (user) {
      setBuyerName((prev) => prev || user.name || '');
      setBuyerContact((prev) => prev || user.phone || user.email || '');
    }
  }, [open, user]);

  if (!open) return null;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      onToast?.(isHi ? 'UPI ID कॉपी हो गया!' : 'UPI ID copied!');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    const cleanUtr = utrRef.trim().replace(/\s+/g, '');
    if (!/^[A-Za-z0-9]{10,22}$/.test(cleanUtr)) {
      onToast?.(isHi ? 'कृपया सही 12-अंकों का UPI UTR / ट्रांज़ैक्शन ID दर्ज करें।' : 'Please enter a valid 10–22 character UPI UTR / Transaction ID.');
      return;
    }
    if (!buyerContact.trim()) {
      onToast?.(isHi ? 'कृपया फ़ाइल डिलीवरी के लिए WhatsApp या ईमेल लिखें।' : 'Please enter your WhatsApp or email so we can deliver your files.');
      return;
    }
    const order = saveOrderSubmission({
      orderId,
      items: items.map((it) => ({ slug: it.slug || it.id, title: it.titleEn, priceInr: it.priceInr })),
      totalInr,
      utrRef: cleanUtr,
      buyerName: buyerName.trim() || 'Guest Buyer',
      buyerContact: buyerContact.trim()
    });
    setSubmitted(order);
    onOrderSubmitted?.(order);
    onToast?.(isHi ? 'ऑर्डर रेफरेंस सेव हो गया!' : 'Order reference saved! Please share receipt on WhatsApp.');
  };

  const whatsappText = encodeURIComponent(
    `Hi ${SITE_CONFIG.brandName}! I just paid ₹${totalInr} via UPI (${upiId}).\nOrder ID: ${orderId}\nUTR Ref: ${submitted?.utrRef || utrRef}\nItems: ${items.map((i) => i.titleEn).join(', ')}\nBuyer: ${buyerName || 'Customer'} (${buyerContact || '—'})`
  );
  const waHref = SITE_CONFIG.business.whatsappNumber
    ? `https://wa.me/${SITE_CONFIG.business.whatsappNumber}?text=${whatsappText}`
    : `https://wa.me/?text=${whatsappText}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div className="brand-icon" style={{ borderColor: 'rgba(52,211,153,0.45)', color: '#34d399' }}>
            <Receipt size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.3rem' }}>
              {isHi ? 'डायरेक्ट UPI चेकआउट' : 'Direct UPI Checkout'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>
              {isHi ? `ऑर्डर आईडी: ${orderId} • मैन्युअल सत्यापन` : `Order ${orderId} • 100% Direct to Owner UPI`}
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="checkout-summary">
          {items.map((item) => (
            <div key={item.slug || item.id} className="checkout-row">
              <span>{isHi ? item.titleHi || item.titleEn : item.titleEn}</span>
              <strong>₹{item.priceInr}</strong>
            </div>
          ))}
          <div className="checkout-row total">
            <span>{isHi ? 'कुल भुगतान राशि' : 'Total Payable'}</span>
            <strong style={{ color: '#34d399', fontSize: '1.25rem' }}>₹{totalInr}</strong>
          </div>
          {showBundleUpsell && !submitted && (
            <div className="bundle-upsell-strip">
              <span>
                {isHi
                  ? `सिर्फ ₹${SITE_CONFIG.bundle.priceInr - totalInr} और देकर पूरा Master Bundle (सभी Pro/Master) पाएँ!`
                  : `Upgrade to Complete Master Bundle for ₹${SITE_CONFIG.bundle.priceInr} (just ₹${SITE_CONFIG.bundle.priceInr - totalInr} more)`}
              </span>
              <button type="button" className="btn btn-support btn-sm" onClick={onUpgradeBundle}>
                {isHi ? 'अपग्रेड' : 'Switch to Bundle'}
              </button>
            </div>
          )}
        </div>

        {submitted ? (
          <div className="glass-panel" style={{ borderColor: 'rgba(52,211,153,0.4)', marginTop: 14, textAlign: 'center' }}>
            <CheckCircle2 size={38} style={{ color: '#34d399', marginBottom: 8 }} />
            <h3 style={{ marginBottom: 6 }}>
              {isHi ? 'भुगतान रेफरेंस दर्ज हो गया!' : 'Payment Reference Logged!'}
            </h3>
            <p style={{ color: '#cbd5e1', fontSize: '0.88rem', marginBottom: 12 }}>
              {isHi
                ? `आपका UTR (${submitted.utrRef}) इस डिवाइस के CEO ऑर्डर लॉग में सेव है। तुरंत फ़ाइल डिलीवरी के लिए नीचे WhatsApp पर विवरण भेजें।`
                : `Your Order ID (${submitted.orderId}) and UTR (${submitted.utrRef}) are recorded. Send the confirmation message below on WhatsApp/Email so our team verifies your UPI receipt and unlocks your master pack.`}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a className="btn btn-primary btn-sm" href={waHref} target="_blank" rel="noreferrer">
                <MessageCircle size={15} /> {isHi ? 'WhatsApp पर रसीद भेजें' : 'Share Receipt on WhatsApp'}
              </a>
              <button className="btn btn-secondary btn-sm" onClick={onClose}>
                {isHi ? 'बंद करें' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          <div className="checkout-grid">
            {/* Left: Scannable QR & UPI App */}
            <div className="checkout-qr-box">
              {qrUrl && (
                <div className="qr-frame">
                  <img src={qrUrl} alt={`UPI QR for ₹${totalInr}`} />
                </div>
              )}
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 8 }}>
                {isHi ? 'PhonePe / GPay / Paytm से स्कैन करें' : 'Scan with GPay, PhonePe, Paytm or BHIM'}
              </div>
              <div className="upi-copy-pill">
                <span>{upiId}</span>
                <button type="button" onClick={handleCopyUpi} title="Copy UPI ID">
                  {copied ? <Check size={14} style={{ color: '#34d399' }} /> : <Copy size={14} />}
                </button>
              </div>
              <a className="btn btn-primary btn-sm" href={upiUri} style={{ width: '100%', marginTop: 10 }}>
                <Smartphone size={15} /> {isHi ? `UPI ऐप से ₹${totalInr} भेजें` : `Pay ₹${totalInr} in UPI App`}
              </a>
              {(razorpayLink || stripeLink) && (
                <div style={{ display: 'flex', gap: 8, marginTop: 8, width: '100%' }}>
                  {razorpayLink && (
                    <a className="btn btn-secondary btn-sm" href={razorpayLink} target="_blank" rel="noreferrer" style={{ flex: 1 }}>
                      Razorpay <ExternalLink size={12} />
                    </a>
                  )}
                  {stripeLink && (
                    <a className="btn btn-secondary btn-sm" href={stripeLink} target="_blank" rel="noreferrer" style={{ flex: 1 }}>
                      Stripe <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Right: UTR Verification Submission */}
            <form className="checkout-form" onSubmit={handleSubmitOrder}>
              <h4 style={{ marginBottom: 6, fontSize: '0.96rem' }}>
                {isHi ? 'स्टेप 2: भुगतान के बाद UTR दर्ज करें' : 'Step 2: Confirm Your UPI Reference'}
              </h4>
              <label className="field-label">
                {isHi ? '12-अंकों का UTR / ट्रांज़ैक्शन ID *' : '12-digit UTR / Transaction ID *'}
                <input
                  className="field-input"
                  required
                  placeholder="e.g. 435612345678"
                  value={utrRef}
                  onChange={(e) => setUtrRef(e.target.value)}
                />
              </label>
              <label className="field-label">
                {isHi ? 'आपका नाम' : 'Your Name'}
                <input
                  className="field-input"
                  placeholder={isHi ? 'जैसे: राहुल शर्मा' : 'e.g. Rahul Sharma'}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                />
              </label>
              <label className="field-label">
                {isHi ? 'ईमेल या WhatsApp नंबर *' : 'Email or WhatsApp Number *'}
                <input
                  className="field-input"
                  required
                  placeholder="you@example.com / +91..."
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 4 }}>
                <CheckCircle2 size={16} /> {isHi ? 'ऑर्डर रेफरेंस सबमिट करें' : 'Submit Order Reference'}
              </button>
              <div className="trust-note">
                <ShieldCheck size={14} style={{ flexShrink: 0, color: '#34d399' }} />
                <span>
                  {isHi
                    ? 'कोई फ़ेक कार्ड गेटवे नहीं — पेमेंट सीधे आपके UPI ऐप से ऑनर के खाते में जाता है।'
                    : 'No fake gateway — payment goes directly from your UPI app to the owner UPI ID. Files are verified against your UTR.'}
                </span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
