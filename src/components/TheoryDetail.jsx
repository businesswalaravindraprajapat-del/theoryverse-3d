import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Lightbulb,
  CheckCircle2,
  Share2,
  HelpCircle,
  Sparkles,
  Box,
  Bookmark,
  MessageCircle
} from 'lucide-react';
import Theory3DViewer from './Theory3DViewer.jsx';
import AdSlot from './AdSlot.jsx';
import { CATEGORIES, SITE_CONFIG } from '../config/site.js';
import { updateSEOHead, trackTheoryBookmark, toggleTheoryBookmark } from '../utils/seo.js';

export default function TheoryDetail({ theory, allTheories, lang, onBack, onSelectTheory, onPartnerClick, onToast }) {
  const [activeStepIdx, setActiveStepIdx] = useState(-1);
  const [externalTrigger, setExternalTrigger] = useState(null);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState(() => trackTheoryBookmark(theory.slug));

  useEffect(() => {
    setActiveStepIdx(-1);
    setExternalTrigger(null);
    setQuizAnswer(null);
    setSaved(trackTheoryBookmark(theory.slug));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    updateSEOHead({
      title: `${theory.titleEn} | ${SITE_CONFIG.brandName}`,
      description: theory.excerptEn,
      canonicalPath: `#/theory/${theory.slug}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: theory.titleEn,
        alternativeHeadline: theory.titleHi,
        description: theory.excerptEn,
        datePublished: theory.publishedAt,
        inLanguage: ['en', 'hi'],
        publisher: { '@type': 'Organization', name: SITE_CONFIG.brandName }
      }
    });
  }, [theory.slug, theory.titleEn, theory.titleHi, theory.excerptEn, theory.publishedAt]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      setProgress(total > 0 ? Math.min(100, (h.scrollTop / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cat = CATEGORIES[theory.category] || CATEGORIES.quantum;
  const isHi = lang === 'hi';
  const isDual = lang === 'dual';
  const related = allTheories.filter((t) => t.slug !== theory.slug).slice(0, 3);

  const handleStepClick = (step, idx) => {
    setActiveStepIdx(idx);
    setExternalTrigger({ ...step, _nonce: Date.now() });
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      onToast(isHi ? 'लिंक कॉपी हो गया!' : 'Theory link copied to clipboard!');
    } catch {
      onToast(url);
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `${isHi ? theory.titleHi : theory.titleEn}\n${isHi ? theory.subtitleHi : theory.subtitleEn}\n\n3D में देखें: ${window.location.href}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleXShare = () => {
    const text = encodeURIComponent(`${theory.titleEn} — interactive 3D explainer in Hindi & English`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener,noreferrer');
  };

  const handleToggleSave = () => {
    const nowSaved = toggleTheoryBookmark(theory.slug);
    setSaved(nowSaved);
    onToast(nowSaved ? (isHi ? 'बुकमार्क में सेव हो गया!' : 'Saved to your bookmarks!') : (isHi ? 'बुकमार्क हटाया गया' : 'Removed from bookmarks'));
  };

  return (
    <div className="detail-page">
      <div className="reading-progress" style={{ width: `${progress}%` }} />

      <div className="container">
        <button className="back-link" onClick={onBack}>
          <ArrowLeft size={16} />
          {isHi ? 'सभी थ्योरी पर वापस जाएँ' : 'Back to all theories'}
        </button>

        <div className="detail-header">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span className="badge" style={{ color: cat.color, borderColor: cat.color }}>
              <span className="dot" style={{ background: cat.color }} />
              {isHi ? cat.labelHi : cat.labelEn}
            </span>
            <span className="badge">
              <Box size={12} /> Interactive 3D ({theory.modelType})
            </span>
          </div>

          <h1 className="detail-title">
            {isHi ? theory.titleHi : theory.titleEn}
          </h1>
          {isDual && (
            <div className="card-subtitle-hi" style={{ fontSize: '1.25rem', marginTop: 4 }}>
              {theory.titleHi}
            </div>
          )}

          <p className={`detail-subtitle ${isHi ? 'hindi-text' : ''}`}>
            {isHi ? theory.subtitleHi : theory.subtitleEn}
          </p>

          <div className="detail-meta-row" style={{ alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={14} /> {theory.publishedAt}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={14} /> {theory.readMinutes} min {isHi ? 'पठन' : 'read'}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={handleWhatsAppShare} style={{ borderColor: 'rgba(52,211,153,0.45)', color: '#34d399' }}>
              <MessageCircle size={14} /> WhatsApp
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleXShare}>
              𝕏 Post
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleShare}>
              <Share2 size={14} />
              {isHi ? 'कॉपी' : 'Copy Link'}
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleToggleSave}
              style={saved ? { borderColor: '#fbbf24', color: '#fbbf24' } : undefined}
            >
              <Bookmark size={14} fill={saved ? '#fbbf24' : 'none'} />
              {saved ? (isHi ? 'सेव्ड' : 'Saved') : (isHi ? 'सेव' : 'Save')}
            </button>
          </div>
        </div>

        <Theory3DViewer
          modelType={theory.modelType}
          modelConfig={theory.modelConfig}
          lang={lang === 'hi' ? 'hi' : 'en'}
          externalTrigger={externalTrigger}
        />

        <div className="article-layout">
          <article className="article-main">
            {/* Easy Analogy */}
            <section className="glass-panel analogy-box">
              <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: '#fbbf24' }}>
                <Lightbulb size={20} />
                {isHi ? 'आसान उदाहरण (Easy Analogy)' : isDual ? 'Easy Analogy • आसान उदाहरण' : 'Easy Real-World Analogy'}
              </h2>
              {isDual ? (
                <div className="dual-grid">
                  <div className="dual-col">
                    <span className="lang-tag en">English</span>
                    <p style={{ margin: 0 }}>{theory.analogyEn}</p>
                  </div>
                  <div className="dual-col">
                    <span className="lang-tag hi">हिन्दी</span>
                    <p className="hindi-text" style={{ margin: 0 }}>{theory.analogyHi}</p>
                  </div>
                </div>
              ) : (
                <p className={isHi ? 'hindi-text' : ''} style={{ margin: 0, fontSize: '1.02rem' }}>
                  {isHi ? theory.analogyHi : theory.analogyEn}
                </p>
              )}
            </section>

            {/* Detailed Sections */}
            {theory.sections.map((sec, idx) => (
              <section key={idx} className="glass-panel">
                <h2 style={{ fontSize: '1.35rem', marginBottom: 14 }}>
                  {isHi ? sec.headingHi : sec.headingEn}
                </h2>
                {isDual ? (
                  <div className="dual-grid">
                    <div className="dual-col">
                      <span className="lang-tag en">English</span>
                      <p style={{ margin: 0 }}>{sec.bodyEn}</p>
                    </div>
                    <div className="dual-col">
                      <span className="lang-tag hi">हिन्दी</span>
                      <p className="hindi-text" style={{ margin: 0 }}>{sec.bodyHi}</p>
                    </div>
                  </div>
                ) : (
                  <p className={isHi ? 'hindi-text' : ''} style={{ margin: 0, fontSize: '1.01rem', color: '#e2e8f0' }}>
                    {isHi ? sec.bodyHi : sec.bodyEn}
                  </p>
                )}
              </section>
            ))}

            {/* Ad / Sponsor Slot */}
            <AdSlot slotKey="inArticle" lang={lang} onPartnerClick={onPartnerClick} />

            {/* Key Takeaways */}
            <section className="glass-panel">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={20} style={{ color: '#34d399' }} />
                {isHi ? 'मुख्य बातें (Key Takeaways)' : 'Key Takeaways'}
              </h2>
              {isDual ? (
                <div className="dual-grid">
                  <ul className="takeaway-list">
                    {theory.takeawaysEn.map((t, i) => (
                      <li key={i}>
                        <span style={{ color: '#34d399' }}>•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                  <ul className="takeaway-list hindi-text">
                    {theory.takeawaysHi.map((t, i) => (
                      <li key={i}>
                        <span style={{ color: '#fbbf24' }}>•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <ul className={`takeaway-list ${isHi ? 'hindi-text' : ''}`}>
                  {(isHi ? theory.takeawaysHi : theory.takeawaysEn).map((t, i) => (
                    <li key={i}>
                      <span style={{ color: '#34d399' }}>✓</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Quick Interactive Quiz */}
            {theory.quiz && (
              <section className="glass-panel">
                <h2 style={{ fontSize: '1.25rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <HelpCircle size={20} style={{ color: '#a78bfa' }} />
                  {isHi ? 'त्वरित समझ की जाँच (Quiz)' : 'Quick Check Quiz'}
                </h2>
                <p className={isHi ? 'hindi-text' : ''} style={{ fontWeight: 600, fontSize: '1.02rem', marginBottom: 14 }}>
                  {isHi ? theory.quiz.questionHi : theory.quiz.questionEn}
                </p>

                <div>
                  {(isHi ? theory.quiz.optionsHi : theory.quiz.optionsEn).map((opt, idx) => {
                    const chosen = quizAnswer === idx;
                    const isCorrect = idx === theory.quiz.correctIndex;
                    let cls = 'quiz-option';
                    if (quizAnswer !== null) {
                      if (isCorrect) cls += ' correct';
                      else if (chosen) cls += ' wrong';
                    }
                    return (
                      <button
                        key={idx}
                        className={`${cls} ${isHi ? 'hindi-text' : ''}`}
                        onClick={() => setQuizAnswer(idx)}
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </button>
                    );
                  })}
                </div>

                {quizAnswer !== null && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: 14,
                      borderRadius: 12,
                      background: quizAnswer === theory.quiz.correctIndex ? 'rgba(52, 211, 153, 0.12)' : 'rgba(251, 113, 133, 0.12)',
                      border: `1px solid ${quizAnswer === theory.quiz.correctIndex ? '#34d399' : '#fb7185'}`
                    }}
                  >
                    <strong style={{ display: 'block', marginBottom: 4 }}>
                      {quizAnswer === theory.quiz.correctIndex
                        ? isHi ? 'सही जवाब! शाबाश!' : 'Spot on! Brilliant!'
                        : isHi ? 'कोई बात नहीं — सही उत्तर देखें:' : 'Good try — here is why:'}
                    </strong>
                    <span className={isHi ? 'hindi-text' : ''} style={{ fontSize: '0.92rem' }}>
                      {isHi ? theory.quiz.explainHi : theory.quiz.explainEn}
                    </span>
                  </div>
                )}
              </section>
            )}
          </article>

          {/* Sidebar */}
          <aside className="sidebar">
            {theory.steps && theory.steps.length > 0 && (
              <div className="glass-panel">
                <h3 style={{ fontSize: '1.05rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Sparkles size={17} style={{ color: '#22d3ee' }} />
                  {isHi ? '3D मॉडल के अनुसार समझें' : 'Guided 3D Steps'}
                </h3>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: 12 }}>
                  {isHi ? 'किसी भी स्टेप पर क्लिक करें और ऊपर 3D मॉडल बदलते देखें।' : 'Click any step to trigger the matching 3D simulation state.'}
                </p>
                {theory.steps.map((step, i) => (
                  <div
                    key={i}
                    className={`step-item ${activeStepIdx === i ? 'active' : ''}`}
                    onClick={() => handleStepClick(step, i)}
                  >
                    <div className="step-num">{i + 1}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2 }}>
                        {isHi ? step.titleHi : step.titleEn}
                      </div>
                      <div className={isHi ? 'hindi-text' : ''} style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.45 }}>
                        {isHi ? step.descHi : step.descEn}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="glass-panel">
              <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>
                {isHi ? 'और इंटरैक्टिव थ्योरी पढ़ें' : 'Explore Next'}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {related.map((r) => {
                  const rc = CATEGORIES[r.category] || CATEGORIES.quantum;
                  return (
                    <div key={r.slug} className="related-item" onClick={() => onSelectTheory(r.slug)}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: rc.color }}>
                        {isHi ? rc.labelHi : rc.labelEn}
                      </span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                        {isHi ? r.titleHi : r.titleEn}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
