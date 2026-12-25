import React, { useEffect, useRef, useState } from 'react';
import { X, ShieldCheck, UserPlus, AlertCircle, Copy, Check } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import {
  createLocalProfile,
  decodeGoogleJwt,
  loadGoogleIdentityScript,
  saveUserProfile
} from '../utils/auth.js';

export default function AuthModal({ open, onClose, lang, onSignedIn, onToast }) {
  const gsiBtnRef = useRef(null);
  const [gsiReady, setGsiReady] = useState(false);
  const [gsiError, setGsiError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Maker / Engineer');
  const [copiedOrigin, setCopiedOrigin] = useState(false);

  const isHi = lang === 'hi';
  const clientId = SITE_CONFIG.auth?.googleClientId?.trim() || '';
  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://businesswalaravindraprajapat-del.github.io';

  useEffect(() => {
    if (!open || !clientId) return;
    let active = true;
    setGsiError('');

    loadGoogleIdentityScript().then((ok) => {
      if (!active) return;
      if (!ok || !window.google?.accounts?.id) {
        setGsiError(isHi ? 'Google Sign-In स्क्रिप्ट लोड नहीं हुई।' : 'Could not load Google Sign-In script.');
        return;
      }
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            const parsed = decodeGoogleJwt(response?.credential);
            if (!parsed) {
              setGsiError(isHi ? 'Google लॉगिन टोकन मान्य नहीं था।' : 'Could not verify Google sign-in token.');
              return;
            }
            const existing = onSignedIn?.(saveUserProfile(parsed));
            if (existing !== false) {
              onToast?.(isHi ? `स्वागत है, ${parsed.name}!` : `Signed in with Google as ${parsed.name}!`);
              onClose();
            }
          }
        });
        if (gsiBtnRef.current) {
          gsiBtnRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(gsiBtnRef.current, {
            theme: 'filled_black',
            size: 'large',
            shape: 'pill',
            text: 'signin_with',
            width: 300
          });
        }
        setGsiReady(true);
      } catch (err) {
        setGsiError(err?.message || 'Google Sign-In initialization failed.');
      }
    });

    return () => {
      active = false;
    };
  }, [open, clientId]);

  if (!open) return null;

  const handleCopyOrigin = async () => {
    try {
      await navigator.clipboard.writeText(originUrl);
      setCopiedOrigin(true);
      setTimeout(() => setCopiedOrigin(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleLocalSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      onToast?.(isHi ? 'कृपया नाम और Gmail ID लिखें।' : 'Please enter your name and email.');
      return;
    }
    const profile = createLocalProfile({ name, email, phone, role });
    if (!profile) return;
    saveUserProfile(profile);
    onSignedIn?.(profile);
    onToast?.(isHi ? `लोकल प्रोफ़ाइल बन गई: ${profile.name}` : `Profile created: ${profile.name}`);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div className="brand-icon" style={{ borderColor: 'rgba(56,189,248,0.45)', color: '#38bdf8' }}>
            <UserPlus size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>
              {isHi ? 'लॉगिन / अपनी प्रोफ़ाइल बनाएँ' : 'Sign In / Create Profile'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>
              {isHi ? 'ऑर्डर, विशलिस्ट और AI ब्लूप्रिंट एक जगह सेव करें' : 'Save wishlist, orders & custom AI blueprints'}
            </p>
          </div>
        </div>

        {/* Official Google Sign-In Section */}
        {clientId ? (
          <div className="auth-google-box">
            <div ref={gsiBtnRef} style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }} />
            {!gsiReady && !gsiError && (
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>
                Loading official Google Sign-In…
              </div>
            )}
            {gsiError && (
              <div style={{ fontSize: '0.8rem', color: '#fb7185', textAlign: 'center' }}>{gsiError}</div>
            )}
            <div style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center', marginTop: 6 }}>
              {isHi
                ? '100% सुरक्षित Google OAuth — कोई पासवर्ड इस साइट पर सेव नहीं होता।'
                : 'Secured by Google OAuth 2.0 — no password is ever stored on this site.'}
            </div>
          </div>
        ) : (
          <div className="auth-setup-banner">
            <AlertCircle size={16} style={{ color: '#fbbf24', flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: '0.8rem', color: '#fde68a' }}>
              <strong>{isHi ? 'Live Google / Gmail OAuth के लिए 1 सेटअप:' : 'Live Gmail Sign-In Ready (1-Time Owner Setup):'}</strong>{' '}
              {isHi
                ? 'src/config/site.js में अपना Google Cloud Web Client ID जोड़ते ही आधिकारिक "Sign in with Google" बटन यहाँ चालू हो जाएगा।'
                : 'Add your free Google Cloud OAuth Web Client ID in src/config/site.js (auth.googleClientId) to enable real verified Google Sign-In.'}
              <div className="origin-copy-row">
                <code>{originUrl}</code>
                <button type="button" onClick={handleCopyOrigin} title="Copy authorized origin">
                  {copiedOrigin ? <Check size={12} style={{ color: '#34d399' }} /> : <Copy size={12} />}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="auth-divider">
          <span>{isHi ? 'या तुरंत लोकल प्रोफ़ाइल बनाएँ' : 'OR CREATE A LOCAL PROFILE NOW'}</span>
        </div>

        <form onSubmit={handleLocalSubmit} style={{ display: 'grid', gap: 10 }}>
          <label className="field-label">
            {isHi ? 'पूरा नाम *' : 'Full Name *'}
            <input
              className="field-input"
              required
              placeholder={isHi ? 'जैसे: राहुल शर्मा' : 'e.g. Rahul Sharma'}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="field-label">
            {isHi ? 'Gmail / ईमेल ID *' : 'Gmail / Email Address *'}
            <input
              type="email"
              className="field-input"
              required
              placeholder="yourname@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <label className="field-label">
              {isHi ? 'WhatsApp नंबर' : 'WhatsApp / Phone'}
              <input
                className="field-input"
                placeholder="+91..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <label className="field-label">
              {isHi ? 'पेशा / भूमिका' : 'Role'}
              <select className="field-input" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Maker / Engineer">Maker / Engineer</option>
                <option value="Architect / Builder">Architect / Builder</option>
                <option value="Student / Learner">Student / Learner</option>
                <option value="Business Owner">Business Owner</option>
                <option value="Researcher">Researcher</option>
              </select>
            </label>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 4 }}>
            <ShieldCheck size={16} />
            {isHi ? 'प्रोफ़ाइल सेव करें' : 'Create Local Profile'}
          </button>
          <div style={{ fontSize: '0.73rem', color: '#64748b', textAlign: 'center' }}>
            {isHi
              ? 'लोकल प्रोफ़ाइल केवल इस ब्राउज़र में सेव होती है (बिना पासवर्ड)। वेरिफाइड Gmail लॉगिन के लिए ऊपर वाला Google Client ID सेट करें।'
              : 'Local profile saves in this browser only (no password collected, not Gmail-verified until Google OAuth Client ID is set).'}
          </div>
        </form>
      </div>
    </div>
  );
}
