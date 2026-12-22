import React, { useState } from 'react';
import { Atom, Compass, Sparkles, Info, Heart, Menu, X, Briefcase } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

export default function Navbar({ route, navigate, lang, setLang, onOpenSupport }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a
          href="#/"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            go('/');
          }}
        >
          <span className="brand-icon">
            <Atom size={20} />
          </span>
          <span>
            Theory<span className="accent">Verse 3D</span>
          </span>
        </a>

        <nav className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          <button className={`nav-link ${route === '/' ? 'active' : ''}`} onClick={() => go('/')}>
            <Compass size={16} />
            {lang === 'hi' ? 'थ्योरी देखें' : 'Explore'}
          </button>
          <button className={`nav-link ${route === '/studio' ? 'active' : ''}`} onClick={() => go('/studio')}>
            <Sparkles size={16} />
            {lang === 'hi' ? 'नई थ्योरी' : 'Studio'}
          </button>
          <button className={`nav-link ${route === '/partner' ? 'active' : ''}`} onClick={() => go('/partner')}>
            <Briefcase size={16} />
            {lang === 'hi' ? 'विज्ञापन / प्रस्ताव' : 'Partner'}
          </button>
          <button className={`nav-link ${route === '/about' ? 'active' : ''}`} onClick={() => go('/about')}>
            <Info size={16} />
            {lang === 'hi' ? 'ऑटो सेटअप' : 'Auto Setup'}
          </button>
        </nav>

        <div className="nav-actions">
          <div className="lang-toggle" role="group" aria-label="Language switcher">
            {[
              { id: 'en', label: 'EN' },
              { id: 'hi', label: 'हिं' },
              { id: 'dual', label: 'Dual' }
            ].map((item) => (
              <button
                key={item.id}
                className={`lang-btn ${lang === item.id ? 'active' : ''}`}
                onClick={() => setLang(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {SITE_CONFIG.support.enabled && (
            <button className="btn btn-support btn-sm" onClick={onOpenSupport} title="Support & Sponsor">
              <Heart size={14} />
              <span className="label">{lang === 'hi' ? 'सपोर्ट' : 'Support'}</span>
            </button>
          )}

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
