import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  LogOut,
  CheckCircle2,
  Heart,
  ShoppingBag,
  Sparkles,
  Download,
  Save,
  ShieldCheck,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { getInitials, saveUserProfile } from '../utils/auth.js';
import { getTotalLocalMetrics } from '../utils/storeMetrics.js';
import { downloadFreeStarterBundle } from '../utils/downloads.js';

export default function ProfilePage({
  user,
  allModels,
  wishlist = [],
  lang,
  onOpenAuth,
  onUpdateUser,
  onSignOut,
  onSelectModel,
  onToast
}) {
  const isHi = lang === 'hi';
  const [tab, setTab] = useState('wishlist'); // wishlist | orders | custom | downloads
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    role: user?.role || 'Maker / Engineer',
    bio: user?.bio || ''
  }));

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      phone: user.phone || '',
      city: user.city || '',
      role: user.role || 'Maker / Engineer',
      bio: user.bio || ''
    });
  }, [user?.id, user?.name, user?.phone, user?.city, user?.role, user?.bio]);

  const metrics = useMemo(() => getTotalLocalMetrics(), [user]);
  const wishedModels = useMemo(
    () => allModels.filter((m) => wishlist.includes(m.slug)),
    [allModels, wishlist]
  );
  const downloadedModels = useMemo(
    () => allModels.filter((m) => (metrics.downloads?.[m.slug] || 0) > 0),
    [allModels, metrics.downloads]
  );

  if (!user) {
    return (
      <main className="container" style={{ padding: '64px 24px 96px', maxWidth: 620, textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: 36 }}>
          <div className="profile-avatar-lg" style={{ margin: '0 auto 14px' }}>
            <User size={30} />
          </div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: 8 }}>
            {isHi ? 'अपनी पर्सनल प्रोफ़ाइल खोलें' : 'Access Your Personal Profile'}
          </h1>
          <p style={{ color: '#94a3b8', marginBottom: 22 }}>
            {isHi
              ? 'Gmail से साइन-इन करें या तुरंत लोकल प्रोफ़ाइल बनाएँ — अपने ऑर्डर, विशलिस्ट, AI ब्लूप्रिंट और डाउनलोड एक जगह देखने के लिए।'
              : 'Sign in with Gmail (when OAuth is configured) or create a local profile to manage your wishlist, UPI orders, custom AI blueprints, and downloads.'}
          </p>
          <button className="btn btn-primary" onClick={onOpenAuth}>
            <ShieldCheck size={16} />
            {isHi ? 'लॉगिन / प्रोफ़ाइल बनाएँ' : 'Sign In / Create Profile'}
          </button>
        </div>
      </main>
    );
  }

  const handleSave = (e) => {
    e.preventDefault();
    const updated = saveUserProfile({
      ...user,
      name: form.name.trim() || user.name,
      phone: form.phone.trim(),
      city: form.city.trim(),
      role: form.role,
      bio: form.bio.trim()
    });
    onUpdateUser?.(updated);
    onToast?.(isHi ? 'प्रोफ़ाइल अपडेट हो गई!' : 'Profile saved!');
  };

  const isGoogleVerified = user.provider === 'google' && user.emailVerified;

  return (
    <main className="container" style={{ padding: '36px 24px 72px' }}>
      {/* Profile Hero Header */}
      <section className="profile-hero-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          {user.picture ? (
            <img src={user.picture} alt={user.name} className="profile-avatar-img" referrerPolicy="no-referrer" />
          ) : (
            <div className="profile-avatar-lg">{getInitials(user.name)}</div>
          )}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 'clamp(1.45rem, 2.5vw, 1.95rem)' }}>{user.name}</h1>
              {isGoogleVerified ? (
                <span className="badge" style={{ color: '#34d399', borderColor: 'rgba(52,211,153,0.45)' }}>
                  <CheckCircle2 size={12} /> Google Verified
                </span>
              ) : (
                <span className="badge" style={{ color: '#fbbf24', borderColor: 'rgba(251,191,36,0.45)' }}>
                  <AlertCircle size={12} /> Local Profile
                </span>
              )}
            </div>
            <div style={{ color: '#94a3b8', fontSize: '0.92rem', marginTop: 2 }}>{user.email}</div>
            <div style={{ color: '#38bdf8', fontSize: '0.8rem', marginTop: 4 }}>{user.role}{user.city ? ` • ${user.city}` : ''}</div>
          </div>
        </div>

        <button className="btn btn-secondary btn-sm" onClick={onSignOut}>
          <LogOut size={14} /> {isHi ? 'साइन आउट' : 'Sign Out'}
        </button>
      </section>

      {/* Main Split: Edit Profile + Personal Activity */}
      <div className="profile-grid">
        <form className="glass-panel" onSubmit={handleSave} style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <h3 style={{ marginBottom: 4 }}>
            {isHi ? 'पर्सनल जानकारी संपादित करें' : 'Edit Personal Details'}
          </h3>
          <label className="field-label">
            {isHi ? 'पूरा नाम' : 'Full Name'}
            <input className="field-input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </label>
          <label className="field-label">
            {isHi ? 'WhatsApp / फ़ोन नंबर' : 'WhatsApp / Phone Number'}
            <input className="field-input" placeholder="+91 98XXXXXXXX" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <label className="field-label">
              {isHi ? 'शहर (City)' : 'City'}
              <input className="field-input" placeholder="Jaipur / Delhi" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
            </label>
            <label className="field-label">
              {isHi ? 'भूमिका (Role)' : 'Role'}
              <select className="field-input" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
                <option value="Maker / Engineer">Maker / Engineer</option>
                <option value="Architect / Builder">Architect / Builder</option>
                <option value="Student / Learner">Student / Learner</option>
                <option value="Business Owner">Business Owner</option>
                <option value="Researcher">Researcher</option>
              </select>
            </label>
          </div>
          <label className="field-label">
            {isHi ? 'संक्षिप्त परिचय (Bio)' : 'Short Bio / Building Goal'}
            <textarea className="field-input" rows={3} placeholder={isHi ? 'आप क्या बनाना चाहते हैं?' : 'What are you building or researching?'} value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} />
          </label>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <Save size={15} /> {isHi ? 'प्रोफ़ाइल सेव करें' : 'Save Changes'}
          </button>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
            {isHi
              ? 'आपका नाम और फ़ोन चेकआउट और AI ब्लूप्रिंट फ़ॉर्म में अपने आप भर जाएंगे।'
              : 'Saved details auto-fill inside UPI Checkout & AI Blueprint Builder forms.'}
          </div>
        </form>

        {/* Right: Activity Tabs */}
        <div className="glass-panel">
          <div className="profile-tabs">
            {[
              { id: 'wishlist', icon: Heart, label: `${isHi ? 'विशलिस्ट' : 'Wishlist'} (${wishedModels.length})` },
              { id: 'orders', icon: ShoppingBag, label: `${isHi ? 'ऑर्डर' : 'Orders'} (${metrics.orders.length})` },
              { id: 'custom', icon: Sparkles, label: `${isHi ? 'AI ब्लूप्रिंट' : 'AI Requests'} (${metrics.customRequests.length})` },
              { id: 'downloads', icon: Download, label: `${isHi ? 'डाउनलोड' : 'Downloads'} (${downloadedModels.length})` }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`profile-tab ${tab === t.id ? 'active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>

          {tab === 'wishlist' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {wishedModels.length === 0 ? (
                <p style={{ color: '#94a3b8', padding: '18px 0', margin: 0 }}>
                  {isHi ? 'आपकी विशलिस्ट खाली है। किसी भी मॉडल पर ♥ दबाकर सेव करें।' : 'No saved models yet. Click ♥ on any product card to bookmark it here.'}
                </p>
              ) : wishedModels.map((m) => (
                <div key={m.slug} className="queue-row" style={{ cursor: 'pointer' }} onClick={() => onSelectModel(m.slug)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img src={m.image} alt={m.titleEn} style={{ width: 64, height: 42, objectFit: 'cover', borderRadius: 8 }} />
                    <div>
                      <strong>{isHi ? m.titleHi : m.titleEn}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                        {m.version} • {m.priceInr === 0 ? 'FREE' : `₹${m.priceInr.toLocaleString('en-IN')}`}
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={16} style={{ color: '#38bdf8' }} />
                </div>
              ))}
            </div>
          )}

          {tab === 'orders' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {metrics.orders.length === 0 ? (
                <p style={{ color: '#94a3b8', padding: '18px 0', margin: 0 }}>
                  {isHi ? 'अभी कोई UPI ऑर्डर नहीं मिला।' : 'No UPI order references logged on this browser yet.'}
                </p>
              ) : metrics.orders.map((ord) => (
                <div key={ord.orderId} className="queue-row" style={{ flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <strong>{ord.orderId}</strong> — ₹{Number(ord.totalInr || 0).toLocaleString('en-IN')} • UTR: <code>{ord.utrRef}</code>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      {ord.items.map((i) => i.title).join(', ')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="badge" style={{ color: ord.status === 'VERIFIED_PAID' ? '#34d399' : '#fbbf24' }}>{ord.status}</span>
                    {ord.status === 'VERIFIED_PAID' && ord.items.map((it) => {
                      const match = allModels.find((m) => m.slug === it.slug);
                      if (!match) return null;
                      return (
                        <button
                          key={it.slug}
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            downloadFreeStarterBundle(match);
                            onToast?.(`Downloading ${match.slug} unlocked pack!`);
                          }}
                        >
                          <Download size={12} /> Pack
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'custom' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {metrics.customRequests.length === 0 ? (
                <p style={{ color: '#94a3b8', padding: '18px 0', margin: 0 }}>
                  {isHi ? 'अभी कोई कस्टम AI ब्लूप्रिंट रिक्वेस्ट नहीं है।' : 'No custom AI blueprint requests submitted yet.'}
                </p>
              ) : metrics.customRequests.map((req) => (
                <div key={req.ticketId} className="queue-row">
                  <div>
                    <strong>{req.ticketId}</strong> — {req.titleEn}
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      Est. Build: ₹{Number(req.estimatedBuildCostInr || 0).toLocaleString('en-IN')} • Unlock Fee: ₹{Number(req.blueprintPriceInr || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <span className="badge" style={{ color: req.status === 'FULFILLED' ? '#34d399' : '#fbbf24' }}>{req.status}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'downloads' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {downloadedModels.length === 0 ? (
                <p style={{ color: '#94a3b8', padding: '18px 0', margin: 0 }}>
                  {isHi ? 'अभी तक कोई फ़्री पैक डाउनलोड नहीं किया गया।' : 'No starter packs downloaded on this browser yet.'}
                </p>
              ) : downloadedModels.map((m) => (
                <div key={m.slug} className="queue-row" style={{ cursor: 'pointer' }} onClick={() => onSelectModel(m.slug)}>
                  <div>
                    <strong>{isHi ? m.titleHi : m.titleEn}</strong>
                    <div style={{ fontSize: '0.78rem', color: '#34d399' }}>
                      Downloaded {metrics.downloads[m.slug]}×
                    </div>
                  </div>
                  <ArrowRight size={16} style={{ color: '#34d399' }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
