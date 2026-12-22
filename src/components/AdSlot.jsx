import React, { useEffect } from 'react';
import { Megaphone, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

export default function AdSlot({ slotKey = 'inArticle', lang = 'en', onPartnerClick }) {
  const { enabled, adsenseClientId, slots } = SITE_CONFIG.ads || {};
  const slotId = slots?.[slotKey] || '';
  const hasRealAd = enabled && adsenseClientId && slotId;

  useEffect(() => {
    if (!hasRealAd) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push before script loads
    }
  }, [hasRealAd, slotId]);

  if (hasRealAd) {
    return (
      <div
        className="glass-panel"
        style={{ padding: 12, textAlign: 'center', margin: '10px 0' }}
        aria-label="Advertisement"
      >
        <div style={{ fontSize: '0.68rem', color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
          Advertisement
        </div>
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={adsenseClientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  const isHi = lang === 'hi';
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        padding: '16px 20px',
        borderRadius: 16,
        background: 'linear-gradient(110deg, rgba(34,211,238,0.08), rgba(167,139,250,0.08))',
        border: '1px dashed rgba(34,211,238,0.34)',
        margin: '6px 0'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            background: 'rgba(34,211,238,0.14)',
            color: '#22d3ee',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0
          }}
        >
          <Megaphone size={18} />
        </div>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.06em', color: '#22d3ee', textTransform: 'uppercase' }}>
            {isHi ? 'प्रायोजक स्लॉट (Ad Ready)' : 'Sponsor Slot • AdSense Ready'}
          </div>
          <div style={{ fontSize: '0.92rem', color: '#e2e8f0' }}>
            {isHi
              ? 'अपने ब्रांड या EdTech प्रोडक्ट को हिंदी + इंग्लिश 3D विज्ञान पाठकों तक पहुँचाएँ।'
              : 'Feature your brand, SaaS, or EdTech product to bilingual Hindi + English science learners.'}
          </div>
        </div>
      </div>
      <button className="btn btn-secondary btn-sm" onClick={onPartnerClick}>
        {isHi ? 'प्रस्ताव भेजें' : 'Partner With Us'} <ArrowUpRight size={14} />
      </button>
    </div>
  );
}
