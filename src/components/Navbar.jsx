import React, { useState } from 'react';
import { Box, Rocket, Atom, ShoppingCart, Heart, Menu, X, Briefcase, Gift, User } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import { getInitials } from '../utils/auth.js';

export default function Navbar({
  route,
  navigate,
  lang,
  setLang,
  cartCount,
  user,
  onOpenAuth,
  onOpenCart,
  onOpenSupport
}) {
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
            <Box size={20} />
          </span>
          <span>
            Theory<span className="accent">Verse 3D</span>
          </span>
        </a>

        <nav className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          <button className={`nav-link ${route === '/' ? 'active' : ''}`} onClick={() => go('/')}>
            <Box size={15} />
            {lang === 'hi' ? '3D स्टोर' : 'Models'}
          </button>
          <button className={`nav-link ${route === '/ai-builder' ? 'active' : ''}`} onClick={() => go('/ai-builder')}>
            <Box size={15} />
            {lang === 'hi' ? 'AI ब्लूप्रिंट' : 'AI Builder'}
          </button>
          <button className={`nav-link ${route === '/future' ? 'active' : ''}`} onClick={() => go('/future')}>
            <Atom size={15} />
            {lang === 'hi' ? 'फ्यूचर R&D' : 'Future Lab'}
          </button>
          <button className={`nav-link ${route === '/ceo' ? 'active' : ''}`} onClick={() => go('/ceo')}>
            <Rocket size={15} />
            {lang === 'hi' ? 'CEO हब' : 'CEO Hub'}
          </button>
          <button className={`nav-link ${route === '/free' ? 'active' : ''}`} onClick={() => go('/free')}>
            <Gift size={15} />
            {lang === 'hi' ? 'फ़्री पैक' : 'Free'}
          </button>
          <button className={`nav-link ${route === '/partner' ? 'active' : ''}`} onClick={() => go('/partner')}>
            <Briefcase size={15} />
            {lang === 'hi' ? 'पार्टनर' : 'Partner'}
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

          <button className="btn btn-secondary btn-sm cart-trigger" onClick={onOpenCart} title="Open Cart">
            <ShoppingCart size={15} />
            <span className="cart-badge">{cartCount}</span>
          </button>

          {user ? (
            <button
              className={`nav-profile-btn ${route === '/profile' ? 'active' : ''}`}
              onClick={() => go('/profile')}
              title={`${user.name} (${user.email})`}
            >
              {user.picture ? (
                <img src={user.picture} alt={user.name} className="nav-avatar-img" referrerPolicy="no-referrer" />
              ) : (
                <span className="nav-avatar-initials">{getInitials(user.name)}</span>
              )}
              <span className="label">{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={onOpenAuth} title="Sign in with Google or create profile">
              <User size={14} />
              <span className="label">{lang === 'hi' ? 'लॉगिन' : 'Sign In'}</span>
            </button>
          )}

          {SITE_CONFIG.support.enabled && (
            <button className="btn btn-support btn-sm" onClick={onOpenSupport} title="Support" aria-label="Support">
              <Heart size={14} />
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
