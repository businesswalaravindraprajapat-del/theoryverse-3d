import React, { useMemo, useState } from 'react';
import { Layers, Link2, Lock, ShieldCheck, CheckCircle2, Wrench } from 'lucide-react';

function deriveJoints(model) {
  if (model.assemblyJoints?.length) return model.assemblyJoints;
  const bom = model.bom || [];
  const steps = model.manufacturingSteps || [];
  if (bom.length) {
    return bom.slice(0, 5).map((b, i) => ({
      part: `${i + 1}. ${b.item}`,
      attachesTo: i === 0 ? 'Base Foundation / Main Chassis' : `${bom[i - 1].item}`,
      method: steps[i]?.method || `Precision mount using ${b.spec}`,
      tolerance: `Qty: ${b.qty || '1 Set'} • Standard Eng. Fit`,
      step: i + 1
    }));
  }
  return [
    { part: '1. Primary Structure', attachesTo: 'Base Anchor / Mount', method: 'Bolted & aligned reference assembly', tolerance: '±0.5 mm', step: 1 },
    { part: '2. Core Power / Drive Module', attachesTo: 'Primary Structure Frame', method: 'Vibration-isolated bracket mount', tolerance: '±0.2 mm', step: 2 },
    { part: '3. Control & Safety Harness', attachesTo: 'Core Module Connectors', method: 'Shielded plug-in manifold harness', tolerance: 'IP65 Seal', step: 3 }
  ];
}

export default function AssemblyInspector({ model, lang = 'en', isFree = false, onUnlockClick }) {
  const isHi = lang === 'hi';
  const joints = useMemo(() => deriveJoints(model), [model]);
  const [activeIdx, setActiveIdx] = useState(0);
  const active = joints[activeIdx] || joints[0];

  return (
    <section className="assembly-inspector-card">
      <div className="blueprint-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Layers size={18} style={{ color: '#fbbf24' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#f8fafc' }}>
              {isHi
                ? 'पार्ट-बाय-पार्ट असेंबली मैप (कौन-सा पार्ट कैसे लगा है)'
                : 'Interactive Part-by-Part Assembly & Attachment Map'}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              {isHi
                ? 'किसी भी पार्ट नंबर पर क्लिक करें और देखें वह किससे व किस तरह जुड़ा है।'
                : 'Click any numbered part node below to inspect how it mounts, connects, and aligns.'}
            </div>
          </div>
        </div>
        <span className="badge" style={{ color: isFree ? '#34d399' : '#fbbf24' }}>
          {isFree ? (isHi ? '100% अनलॉक' : 'FULL ACCESS') : (isHi ? 'फास्टनर डिटेल्स लॉक' : 'PREVIEW MAP')}
        </span>
      </div>

      <div className="assembly-grid">
        {/* Left: Visual SVG Node-Link Schematic */}
        <div className="assembly-diagram-box">
          <svg viewBox="0 0 560 220" width="100%" height="220" role="img" aria-label="Part attachment diagram">
            <rect width="560" height="220" rx="12" fill="#06182c" />
            {joints.map((j, idx) => {
              const stepX = joints.length === 1 ? 280 : 68 + (idx * (424 / (joints.length - 1)));
              const y = idx % 2 === 0 ? 86 : 138;
              const isAct = idx === activeIdx;
              const nextIdx = idx + 1;
              let connector = null;
              if (nextIdx < joints.length) {
                const nx = 68 + (nextIdx * (424 / (joints.length - 1)));
                const ny = nextIdx % 2 === 0 ? 86 : 138;
                const lit = idx === activeIdx || nextIdx === activeIdx;
                connector = (
                  <line
                    x1={stepX}
                    y1={y}
                    x2={nx}
                    y2={ny}
                    stroke={lit ? '#fbbf24' : '#38bdf8'}
                    strokeWidth={lit ? 3.5 : 1.8}
                    strokeDasharray={lit ? undefined : '5 4'}
                    opacity={lit ? 1 : 0.45}
                  />
                );
              }
              return (
                <g key={j.part}>
                  {connector}
                  <g onClick={() => setActiveIdx(idx)} style={{ cursor: 'pointer' }}>
                    {isAct && <circle cx={stepX} cy={y} r="30" fill="rgba(251,191,36,0.22)" stroke="#fbbf24" strokeWidth="1.8" />}
                    <circle
                      cx={stepX}
                      cy={y}
                      r="22"
                      fill={isAct ? '#fbbf24' : '#0f2942'}
                      stroke={isAct ? '#fef3c7' : '#38bdf8'}
                      strokeWidth="2.2"
                    />
                    <text
                      x={stepX}
                      y={y + 5}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill={isAct ? '#070b14' : '#e0f2fe'}
                    >
                      {j.step || idx + 1}
                    </text>
                    <text
                      x={stepX}
                      y={y + (idx % 2 === 0 ? -32 : 40)}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="sans-serif"
                      fill={isAct ? '#fde68a' : '#bae6fd'}
                    >
                      {j.part.replace(/^\d+\.\s*/, '').split(' ').slice(0, 2).join(' ')}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>

          <div className="assembly-chip-row">
            {joints.map((j, idx) => (
              <button
                key={j.part}
                type="button"
                className={`stage-chip ${activeIdx === idx ? 'active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                {j.part}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Active Joint Detail Card */}
        <div className="assembly-detail-box" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#38bdf8', letterSpacing: '0.06em', marginBottom: 4 }}>
            MOUNT STEP #{active.step} OF {joints.length}
          </div>
          <h4 style={{ fontSize: '1.12rem', marginBottom: 10 }}>{active.part}</h4>

          <div className="assembly-meta-list">
            <div className="assembly-meta-row">
              <span><Link2 size={14} style={{ color: '#34d399' }} /> {isHi ? 'किससे जुड़ता है:' : 'Connects / Mounts To:'}</span>
              <strong>{active.attachesTo}</strong>
            </div>

            <div className={`assembly-meta-row ${!isFree ? 'is-paywalled' : ''}`}>
              <span><Wrench size={14} style={{ color: '#fbbf24' }} /> {isHi ? 'जोड़ने का तरीका:' : 'Attachment & Fastener:'}</span>
              <strong>{active.method}</strong>
            </div>

            <div className={`assembly-meta-row ${!isFree ? 'is-paywalled' : ''}`}>
              <span><CheckCircle2 size={14} style={{ color: '#38bdf8' }} /> {isHi ? 'टॉलरेंस / माप:' : 'Alignment Tolerance:'}</span>
              <strong>{active.tolerance}</strong>
            </div>
          </div>

          {!isFree && (
            <div className="assembly-lock-cta">
              <Lock size={15} style={{ color: '#fbbf24' }} />
              <span style={{ fontSize: '0.82rem', color: '#e2e8f0' }}>
                {isHi
                  ? 'बोल्ट साइज़, वेल्डिंग और टॉलरेंस डिटेल्स पेमेंट के बाद खुलेंगी।'
                  : 'Exact fastener torque, weld spec & tolerances unlock after purchase.'}
              </span>
              <button type="button" className="btn btn-primary btn-sm" onClick={onUnlockClick}>
                <ShieldCheck size={14} /> ₹{Number(model.priceInr || 0).toLocaleString('en-IN')}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
