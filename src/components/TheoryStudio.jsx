import React, { useState, useMemo } from 'react';
import { Download, Copy, UploadCloud, Sparkles, Clock } from 'lucide-react';
import Theory3DViewer from './Theory3DViewer.jsx';
import { MODEL_TYPES, SITE_CONFIG } from '../config/site.js';

export default function TheoryStudio({ queue, lang, onAddLocalTheory, onToast }) {
  const isHi = lang === 'hi';
  const [titleEn, setTitleEn] = useState('Quantum Time Crystals: Repeating Forever in Time');
  const [titleHi, setTitleHi] = useState('क्वांटम टाइम क्रिस्टल: समय में लगातार दोहराने वाली संरचना');
  const [category, setCategory] = useState('quantum');
  const [modelType, setModelType] = useState('atom');
  const [primaryColor, setPrimaryColor] = useState('#22d3ee');
  const [accentColor, setAccentColor] = useState('#a78bfa');
  const [analogyEn, setAnalogyEn] = useState('Like a bowl of jelly that wiggles in a steady rhythm forever without anyone tapping it.');
  const [analogyHi, setAnalogyHi] = useState('जैसे एक जेली का कटोरा बिना छूए हमेशा एक तय ताल पर हिलता रहे।');
  const [bodyEn, setBodyEn] = useState('Ordinary crystals like diamonds repeat in space. Time crystals repeat in TIME — flipping quantum spins steadily without burning extra energy.');
  const [bodyHi, setBodyHi] = useState('सामान्य क्रिस्टल जैसे हीरा अंतरिक्ष (space) में दोहराता है। टाइम क्रिस्टल समय (time) में बिना अतिरिक्त ऊर्जा खर्च किए लगातार दोहराता है।');

  // Optional GitHub direct-publish token kept only in memory during the session
  const [ghToken, setGhToken] = useState('');
  const [publishing, setPublishing] = useState(false);

  const draft = useMemo(() => {
    const slug = (titleEn || 'new-theory')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48);

    return {
      slug: `${slug}-${new Date().toISOString().slice(5, 10)}`,
      category,
      modelType,
      modelConfig: { primaryColor, accentColor },
      publishedAt: new Date().toISOString().slice(0, 10),
      readMinutes: 4,
      featured: false,
      titleEn,
      titleHi,
      subtitleEn: bodyEn.slice(0, 120),
      subtitleHi: bodyHi.slice(0, 120),
      excerptEn: analogyEn,
      excerptHi: analogyHi,
      analogyEn,
      analogyHi,
      sections: [
        {
          headingEn: '1. Core Concept',
          headingHi: '1. मुख्य सिद्धांत',
          bodyEn,
          bodyHi
        }
      ],
      steps: [
        {
          titleEn: 'Explore the 3D Model',
          titleHi: '3D मॉडल देखें',
          descEn: 'Rotate and trigger the live interactive simulation above.',
          descHi: 'ऊपर 3D मॉडल को घुमाकर और बटन दबाकर समझें।',
          paramA: 0.75
        }
      ],
      takeawaysEn: [bodyEn.slice(0, 100)],
      takeawaysHi: [bodyHi.slice(0, 100)],
      quiz: null
    };
  }, [titleEn, titleHi, category, modelType, primaryColor, accentColor, analogyEn, analogyHi, bodyEn, bodyHi]);

  const jsonPreview = useMemo(() => JSON.stringify(draft, null, 2), [draft]);

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(jsonPreview);
    onToast(isHi ? 'थ्योरी JSON कॉपी हो गया!' : 'Theory JSON copied to clipboard!');
  };

  const handleDownload = () => {
    const blob = new Blob([jsonPreview], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${draft.slug}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleAddLive = () => {
    onAddLocalTheory(draft);
    onToast(isHi ? 'ब्राउज़र में लाइव प्रिव्यू जोड़ दिया गया!' : 'Added to your live browser preview!');
  };

  const handleCommitToGitHub = async () => {
    if (!ghToken.trim()) {
      onToast(isHi ? 'GitHub पर सीधे पब्लिश करने के लिए अपना fine-grained token डालें।' : 'Enter a GitHub token with repo contents write access to publish directly.');
      return;
    }
    setPublishing(true);
    try {
      const apiBase = `https://api.github.com/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/contents/src/data/theories.json`;
      const headers = {
        Authorization: `Bearer ${ghToken.trim()}`,
        Accept: 'application/vnd.github+json'
      };
      const curRes = await fetch(apiBase, { headers });
      if (!curRes.ok) throw new Error('Could not read theories.json (check token permissions).');
      const curData = await curRes.json();
      const decoded = decodeURIComponent(escape(atob(curData.content.replace(/\n/g, ''))));
      const existing = JSON.parse(decoded);
      const updated = [draft, ...existing];
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(updated, null, 2))));

      const putRes = await fetch(apiBase, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `feat: publish new 3D theory "${draft.titleEn}"`,
          content: encoded,
          sha: curData.sha,
          branch: SITE_CONFIG.branch
        })
      });
      if (!putRes.ok) throw new Error('Commit rejected. Ensure token has Contents: Read & Write.');
      onAddLocalTheory(draft);
      onToast(isHi ? 'GitHub पर सफलतापूर्वक पब्लिश हो गया! ~1 मिनट में साइट अपडेट होगी।' : 'Published directly to GitHub! Live site rebuilds in ~1 min.');
    } catch (err) {
      onToast(`Error: ${err.message}`);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="container" style={{ padding: '34px 24px 64px' }}>
      <div style={{ marginBottom: 24 }}>
        <span className="eyebrow">
          <Sparkles size={14} />
          {isHi ? 'इंटरैक्टिव 3D क्रिएटर स्टूडियो' : 'Interactive 3D Creator Studio'}
        </span>
        <h1 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', marginBottom: 8 }}>
          {isHi ? 'नई 3D थ्योरी बनाएँ और पब्लिश करें' : 'Create & Publish a New 3D Theory'}
        </h1>
        <p style={{ color: '#94a3b8', maxWidth: 680 }}>
          {isHi
            ? 'दाईं तरफ़ लाइव 3D मॉडल देखें, हिंदी और इंग्लिश में लिखें, फिर तुरंत प्रिव्यू या GitHub पर पब्लिश करें।'
            : 'Preview your 3D model live while authoring bilingual Hindi + English theory posts. Save locally, export JSON, or commit directly to GitHub Pages.'}
        </p>
      </div>

      <div className="studio-grid">
        <div className="glass-panel">
          <div className="form-field">
            <label>Category</label>
            <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="quantum">Quantum Physics</option>
              <option value="biology">Human Body & Biology</option>
              <option value="ai">Technology & AI</option>
            </select>
          </div>

          <div className="form-field">
            <label>3D Interactive Engine</label>
            <select className="form-select" value={modelType} onChange={(e) => setModelType(e.target.value)}>
              {MODEL_TYPES.map((m) => (
                <option key={m.id} value={m.id}>{m.labelEn} — {m.labelHi}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-field">
              <label>Primary Glow</label>
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid rgba(148,163,184,0.2)', background: 'transparent' }} />
            </div>
            <div className="form-field">
              <label>Accent Glow</label>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid rgba(148,163,184,0.2)', background: 'transparent' }} />
            </div>
          </div>

          <div className="form-field">
            <label>Title (English)</label>
            <input className="form-input" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Title (हिन्दी)</label>
            <input className="form-input hindi-text" value={titleHi} onChange={(e) => setTitleHi(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Easy Analogy (English)</label>
            <textarea className="form-textarea" value={analogyEn} onChange={(e) => setAnalogyEn(e.target.value)} />
          </div>
          <div className="form-field">
            <label>आसान उदाहरण (हिन्दी)</label>
            <textarea className="form-textarea hindi-text" value={analogyHi} onChange={(e) => setAnalogyHi(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Detailed Explanation (English)</label>
            <textarea className="form-textarea" value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} />
          </div>
          <div className="form-field">
            <label>विस्तार से समझाएँ (हिन्दी)</label>
            <textarea className="form-textarea hindi-text" value={bodyHi} onChange={(e) => setBodyHi(e.target.value)} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
            <button className="btn btn-primary btn-sm" onClick={handleAddLive}>
              <Sparkles size={14} /> {isHi ? 'प्रिव्यू में जोड़ें' : 'Add to Live Preview'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleCopyJson}>
              <Copy size={14} /> Copy JSON
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleDownload}>
              <Download size={14} /> Download
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(148,163,184,0.14)', fontWeight: 600 }}>
              {isHi ? 'लाइव 3D मॉडल प्रिव्यू' : 'Live 3D Preview'}
            </div>
            <Theory3DViewer
              modelType={modelType}
              modelConfig={{ primaryColor, accentColor }}
              lang={lang === 'hi' ? 'hi' : 'en'}
              compact
            />
          </div>

          <div className="glass-panel">
            <h3 style={{ fontSize: '1.05rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <UploadCloud size={18} style={{ color: '#22d3ee' }} />
              {isHi ? 'GitHub पर सीधे पब्लिश करें (Optional)' : 'Direct Publish to GitHub (Optional)'}
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: 12 }}>
              Paste a GitHub fine-grained token (only held in browser memory, never stored on any server) to commit this post directly to <code>src/data/theories.json</code>.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                type="password"
                className="form-input"
                placeholder="github_pat_..."
                value={ghToken}
                onChange={(e) => setGhToken(e.target.value)}
              />
              <button className="btn btn-primary btn-sm" onClick={handleCommitToGitHub} disabled={publishing}>
                {publishing ? 'Publishing...' : 'Publish'}
              </button>
            </div>
          </div>

          <div className="glass-panel">
            <h3 style={{ fontSize: '1.02rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Clock size={16} style={{ color: '#34d399' }} />
              {isHi ? `ऑटो पब्लिश क्यू (${queue.length} तैयार)` : `Upcoming Auto-Publish Queue (${queue.length} ready)`}
            </h3>
            <div className="queue-preview">
              {queue.slice(0, 4).map((item, idx) => (
                <div key={item.slug} className="queue-item">
                  <span><strong>Day +{idx + 1}:</strong> {isHi ? item.titleHi : item.titleEn}</span>
                  <span style={{ color: '#34d399', fontSize: '0.75rem' }}>{item.category}</span>
                </div>
              ))}
            </div>
          </div>

          <pre className="code-block">{jsonPreview}</pre>
        </div>
      </div>
    </div>
  );
}
