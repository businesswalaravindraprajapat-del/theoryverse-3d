import React from 'react';
import { Atom, Rocket, Cpu, Zap, Leaf, ArrowRight, Sparkles, Lock } from 'lucide-react';

const PILLARS = [
  {
    id: 'fusion',
    icon: Atom,
    color: '#e879f9',
    stage: 'ENERGY REVOLUTION • TYPE-I CIVILIZATION',
    image: './images/models/fusion-tokamak-reactor.webp',
    titleEn: 'Clean Nuclear Fusion Energy (Tokamak & HTS Magnets)',
    titleHi: 'क्लीन न्यूक्लियर फ़्यूज़न एनर्जी (असीमित स्वच्छ बिजली)',
    problem: 'Fossil fuels pollute Earth and limit global energy growth.',
    solution: 'Magnetic confinement tokamak using superconducting REBCO coils to hold deuterium plasma safely and generate zero-carbon baseload heat & electricity.',
    parts: ['HTS Superconducting D-Coils', 'Double-Wall SS316L Vacuum Vessel', 'Tungsten Divertor Armor Tiles', 'Liquid Helium Cryostat Plant', 'Lithium Blanket Heat Exchanger'],
    linkedSlug: 'fusion-tokamak-concept-v3',
    blueprintPrice: 49999
  },
  {
    id: 'space',
    icon: Rocket,
    color: '#818cf8',
    stage: 'MULTI-PLANETARY HABITATION',
    image: './images/models/space-lunar-habitat.webp',
    titleEn: 'Reusable Civilian Rockets & Lunar Research Bio-Domes',
    titleHi: 'रीयूसबल सैटेलाइट रॉकेट और चांद पर रिसर्च कॉलोनी',
    problem: 'Humanity depends on one planet; deep-space logistics remain expensive.',
    solution: 'Stainless steel reusable satellite launchers paired with inflatable/regolith-shielded lunar habitats containing closed-loop hydroponic oxygen domes.',
    parts: ['304L Cryogenic Booster Rings', 'Titanium Grid Fins & Airlocks', '180kW Tracking Solar Wings', 'Closed-Loop Hydroponic Core', 'Regolith 3D-Printed Radiation Berm'],
    linkedSlug: 'space-lunar-habitat-v2',
    blueprintPrice: 24999
  },
  {
    id: 'propulsion',
    icon: Zap,
    color: '#fb7185',
    stage: 'ZERO-EMISSION AVIATION & TRANSPORT',
    image: './images/models/engine-electric-turbine.webp',
    titleEn: 'Next-Gen Electric Ducted Fan Engines & 800V Mobility',
    titleHi: 'नेक्स्ट-जेन इलेक्ट्रिक जेट इंजन और हाई-स्पीड EV वाहन',
    problem: 'Conventional jet fuel & ICE engines cause massive urban emissions and noise.',
    solution: 'High-power-density electromagnetic stator ducted fans paired with solid-state/LFP batteries for quiet regional electric aviation and autonomous ground EVs.',
    parts: ['Ti-6Al-4V Outer Shroud', 'Oxygen-Free Copper Hairpin Stators', 'Autoclave Carbon Fan Blades', 'Ceramic High-RPM Bearings', '800V SiC Power Inverters'],
    linkedSlug: 'engine-electric-turbine-v2',
    blueprintPrice: 4999
  },
  {
    id: 'ai',
    icon: Cpu,
    color: '#34d399',
    stage: 'AUTONOMOUS COMPUTE & CLEAN LIVING',
    image: './images/models/elec-edge-ai-board.webp',
    titleEn: 'Edge AI Compute, Robotics & Net-Zero Smart Homes',
    titleHi: 'एज AI कंप्यूट, रोबोटिक्स और नेट-ज़ीरो स्मार्ट घर',
    problem: 'Housing, clean water, and electricity are still costly for billions of families.',
    solution: 'Automated solar eco-homes paired with local Edge AI controllers optimizing rainwater, batteries, and indoor hydroponic food production.',
    parts: ['6-Layer Impedance Edge AI PCB', '12.6kW Bifacial Solar Canopy', '20kWh LiFePO4 Home Battery', 'Biophilic Hydroponic Wall', '14,000L Underground Rainwater Loop'],
    linkedSlug: 'house-solar-eco-v3',
    blueprintPrice: 1299
  }
];

export default function FutureCivilizationHub({ lang, onSelectModel, onOpenAiBuilder }) {
  const isHi = lang === 'hi';

  return (
    <main className="container" style={{ padding: '38px 24px 72px' }}>
      <div style={{ maxWidth: 860, marginBottom: 30 }}>
        <span className="eyebrow">
          <Sparkles size={14} /> {isHi ? 'मानव सभ्यता और फ्यूज़न R&D लैब' : 'Human Civilization & Fusion Research Lab'}
        </span>
        <h1 style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.8rem)', marginBottom: 12 }}>
          {isHi
            ? 'भविष्य की दुनिया कैसे बनेगी? — रिसर्च और रोडमैप'
            : 'Building a Type-I Clean Energy & Spacefaring Civilization'}
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1.05rem', marginBottom: 18 }}>
          {isHi
            ? 'यहाँ हम नई तकनीक, क्लीन फ़्यूज़न एनर्जी, स्पेस स्टेशन, इलेक्ट्रिक इंजन और स्मार्ट घरों पर लगातार रिसर्च कर रहे हैं — ताकि हर इंसान के लिए जीवन आसान, स्वच्छ और उन्नत हो सके।'
            : 'Our CEO Research Roadmap focuses exclusively on peaceful civilian innovation: clean fusion power, sustainable space habitats, zero-emission electric turbines, Edge AI, and affordable net-zero homes.'}
        </p>
        <button className="btn btn-primary" onClick={onOpenAiBuilder}>
          <Sparkles size={16} />
          {isHi ? 'AI से अपना नया प्रोडक्ट ब्लूप्रिंट बनाएँ' : 'Launch AI Custom Blueprint Builder'}
        </button>
      </div>

      {/* Kardashev Progress Strip */}
      <div className="kardashev-strip">
        <div className="k-step">
          <div className="k-level">TODAY • ~0.73</div>
          <strong>Fossil + Solar Transition</strong>
          <span>Global EVs, smart homes &amp; Edge AI adoption</span>
        </div>
        <div className="k-arrow">→</div>
        <div className="k-step active">
          <div className="k-level">NEXT • TYPE-I</div>
          <strong>Clean Fusion + Net-Zero Earth</strong>
          <span>Abundant clean power, zero-emission jets &amp; desalination</span>
        </div>
        <div className="k-arrow">→</div>
        <div className="k-step">
          <div className="k-level">FUTURE • TYPE-II</div>
          <strong>Spacefaring Civilization</strong>
          <span>Orbital logistics, lunar bio-domes &amp; solar arrays</span>
        </div>
      </div>

      {/* Research Pillars */}
      <div className="research-grid">
        {PILLARS.map((p) => {
          const Icon = p.icon;
          return (
            <article key={p.id} className="research-card" style={{ '--pillar-color': p.color }}>
              <div className="research-img-wrap">
                <img src={p.image} alt={p.titleEn} />
                <span className="badge" style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(7,11,20,0.85)', color: p.color, borderColor: p.color }}>
                  <Icon size={12} /> {p.stage}
                </span>
              </div>
              <div className="research-body">
                <h3>{isHi ? p.titleHi : p.titleEn}</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: 8 }}>
                  <strong style={{ color: '#fb7185' }}>Challenge:</strong> {p.problem}
                </p>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: 14 }}>
                  <strong style={{ color: '#34d399' }}>Breakthrough:</strong> {p.solution}
                </p>

                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 6 }}>
                  {isHi ? 'कौन-कौन से मुख्य पार्ट्स चाहिए:' : 'Core Components Needed:'}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                  {p.parts.map((pt) => (
                    <span key={pt} className="badge">{pt}</span>
                  ))}
                </div>

                <div className="research-footer">
                  <span style={{ fontSize: '0.82rem', color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Lock size={13} /> R&amp;D Pack: ₹{p.blueprintPrice.toLocaleString('en-IN')}
                  </span>
                  <button className="btn btn-primary btn-sm" onClick={() => onSelectModel(p.linkedSlug)}>
                    {isHi ? '3D मॉडल व डिटेल्स देखें' : 'Inspect 3D Model'} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Responsible Research Note */}
      <div className="glass-panel" style={{ marginTop: 28, display: 'flex', gap: 12, alignItems: 'center' }}>
        <Leaf size={22} style={{ color: '#34d399', flexShrink: 0 }} />
        <p style={{ margin: 0, fontSize: '0.86rem', color: '#94a3b8' }}>
          {isHi
            ? 'शांतिपूर्ण एवं शैक्षिक शोध: यह रिसर्च हब केवल स्वच्छ ऊर्जा (फ़्यूज़न), नागरिक स्पेस विज्ञान, इलेक्ट्रिक वाहन और स्मार्ट इन्फ्रास्ट्रक्चर पर केंद्रित है।'
            : 'Peaceful Civilian R&D Notice: All aerospace, rocket, and fusion models on TheoryVerse 3D are high-level educational engineering concepts focused strictly on clean energy, science, and civilian advancement — no weaponized or dual-use missile instructions are included.'}
        </p>
      </div>
    </main>
  );
}
