import React from 'react';
import { ShieldCheck, FileText, Scale, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

export default function LegalPage({ lang }) {
  const isHi = lang === 'hi';
  const contactEmail = SITE_CONFIG.business?.contactEmail || '(Add contactEmail in src/config/site.js)';

  return (
    <main className="container" style={{ padding: '38px 24px 70px', maxWidth: 920 }}>
      <span className="eyebrow">
        <ShieldCheck size={14} /> Compliance &amp; Transparency
      </span>
      <h1 style={{ fontSize: 'clamp(1.85rem, 3.3vw, 2.5rem)', marginBottom: 10 }}>
        {isHi ? 'प्राइवेसी पॉलिसी, नियम और अस्वीकरण' : 'Privacy Policy, Terms & Disclaimer'}
      </h1>
      <p style={{ color: '#94a3b8', marginBottom: 24 }}>
        Last updated: December 22, 2026 • Required for Google AdSense, Payment Gateways (Razorpay/Stripe), and Brand Sponsorships.
      </p>

      <div style={{ display: 'grid', gap: 18 }}>
        <section className="glass-panel">
          <h2 style={{ fontSize: '1.22rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} style={{ color: '#34d399' }} />
            1. Privacy Policy
          </h2>
          <p style={{ color: '#cbd5e1', marginBottom: 10 }}>
            <strong>{SITE_CONFIG.brandName}</strong> respects your privacy. We do not sell personal data. When analytics (Google Analytics 4) or advertising (Google AdSense) are enabled by the site owner, third-party cookies may be used to measure aggregate traffic and serve relevant ads. Users may opt out of personalized advertising through Google Ads Settings.
          </p>
          <p style={{ color: '#cbd5e1', margin: 0 }}>
            Optional creator tokens entered in the Creator Studio remain solely in your browser memory and are never transmitted to or stored on any server operated by {SITE_CONFIG.brandName}. Saved bookmarks are stored locally in your browser via <code>localStorage</code>.
          </p>
        </section>

        <section className="glass-panel">
          <h2 style={{ fontSize: '1.22rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} style={{ color: '#22d3ee' }} />
            2. Terms of Service &amp; Educational Disclaimer
          </h2>
          <p style={{ color: '#cbd5e1', marginBottom: 10 }}>
            All 3D visualizations, analogies, and bilingual (Hindi &amp; English) blog explanations are created strictly for educational and informational purposes. While we strive for scientific accuracy, simplified analogies are not a substitute for peer-reviewed textbooks, medical advice, or professional engineering guidance.
          </p>
          <p style={{ color: '#cbd5e1', margin: 0 }}>
            You may link to and share our articles freely with credit. Bulk scraping, re-hosting full content as your own, or misrepresenting sponsorship relationships is prohibited.
          </p>
        </section>

        <section className="glass-panel">
          <h2 style={{ fontSize: '1.22rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Scale size={18} style={{ color: '#fbbf24' }} />
            3. Advertising &amp; Sponsorship Disclosure
          </h2>
          <p style={{ color: '#cbd5e1', margin: 0 }}>
            To keep {SITE_CONFIG.brandName} free for learners worldwide, we may display clearly labeled Google AdSense units, sponsored 3D theory posts, or voluntary support links (Razorpay / Stripe / UPI / Buy Me a Coffee). Sponsored content is always transparently marked.
          </p>
        </section>

        <section className="glass-panel">
          <h2 style={{ fontSize: '1.22rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Mail size={18} style={{ color: '#a78bfa' }} />
            4. Contact &amp; Grievance Officer
          </h2>
          <p style={{ color: '#cbd5e1', margin: 0 }}>
            For privacy questions, corrections, copyright inquiries, or business proposals, please use our <strong>Partner &amp; Proposals</strong> page (<code>#/partner</code>) or email: <strong>{contactEmail}</strong>.
          </p>
        </section>
      </div>
    </main>
  );
}
