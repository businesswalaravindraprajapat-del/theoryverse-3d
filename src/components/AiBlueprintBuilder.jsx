import React, { useMemo, useState } from 'react';
import { Sparkles, Lock, ShieldCheck, IndianRupee, Hammer, Ruler, Layers, CheckCircle2, ArrowRight } from 'lucide-react';
import { AI_PRICING_CONFIG, MARKET_CATEGORIES } from '../config/site.js';

const PRESETS = [
  {
    id: 'house',
    labelEn: 'House / Villa / Building',
    labelHi: 'घर / विला / बिल्डिंग',
    image: './images/models/house-duplex-villa.jpg',
    baseCost: 2500000,
    unitLabel: 'Plot Area (sq.ft)',
    unitDefault: 1200,
    unitMin: 600,
    unitMax: 6000,
    unitStep: 100,
    costPerUnit: 2100,
    defaultPrompt: '30x40 ft plot mein 3BHK modern smart solar house banana hai',
    roomsPreview: ['Living & Dining Hall', 'Modular Kitchen', 'Master Bedroom + Bath', 'Carport & Solar Roof'],
    lockedParts: [
      'Exact foot-by-foot room layout (Living 16×14 ft, Kitchen 10×9 ft, Master 14×12 ft...)',
      'RCC M25 Foundation footing depth, column grid & TMT Fe550D rebar schedule',
      'Complete electrical wiring zones, plumbing risers & rainwater harvesting diagram',
      'Step-by-step construction process + contractor BOQ material sheet'
    ]
  },
  {
    id: 'car',
    labelEn: 'Electric Vehicle / Car',
    labelHi: 'इलेक्ट्रिक कार / वाहन',
    image: './images/models/car-apex-gtx.jpg',
    baseCost: 1400000,
    unitLabel: 'Battery Capacity (kWh)',
    unitDefault: 65,
    unitMin: 20,
    unitMax: 160,
    unitStep: 5,
    costPerUnit: 28000,
    defaultPrompt: 'High-range aerodynamic electric SUV / coupe design banana hai',
    roomsPreview: ['Aluminum Chassis Frame', 'Underfloor Battery Bay', 'Electric Drive Axle', 'Aero Cabin Shell'],
    lockedParts: [
      'Chassis weld jig dimensions, suspension wishbone geometry & torque specs',
      'Thermal cooling loop layout for LFP/NMC battery pack + 800V inverter wiring',
      'Carbon/aluminum stamping steps + robotic assembly sequence',
      'Aerodynamic Cd optimization notes & complete mechanical BOM'
    ]
  },
  {
    id: 'electronics',
    labelEn: 'Smart Electronic Product / PCB',
    labelHi: 'इलेक्ट्रॉनिक प्रोडक्ट / PCB',
    image: './images/models/elec-edge-ai-board.jpg',
    baseCost: 8500,
    unitLabel: 'PCB Complexity (Layers)',
    unitDefault: 4,
    unitMin: 2,
    unitMax: 12,
    unitStep: 2,
    costPerUnit: 4500,
    defaultPrompt: 'AI camera aur Wi-Fi wala smart home automation controller board',
    roomsPreview: ['Multi-Layer FR4 Core', 'Power Regulator Rail', 'Main SoC / MCU Die', 'I/O Connectors & Antenna'],
    lockedParts: [
      'Complete schematic pinout mapping + 90Ω impedance-controlled trace stackup',
      'Full SMD BOM with component specs, power budgets & thermal via map',
      'PCB fabrication steps: etching, ENIG gold plating, stencil reflow & AOI testing',
      'Enclosure CAD clearances & FCC/EMC shielding checklist'
    ]
  },
  {
    id: 'engines',
    labelEn: 'Electric Jet / Next-Gen Engine',
    labelHi: 'नया इलेक्ट्रिक इंजन / टर्बाइन',
    image: './images/models/engine-electric-turbine.jpg',
    baseCost: 1800000,
    unitLabel: 'Power Rating (kW)',
    unitDefault: 500,
    unitMin: 100,
    unitMax: 3000,
    unitStep: 50,
    costPerUnit: 4200,
    defaultPrompt: 'Zero-emission electric ducted fan aircraft engine concept',
    roomsPreview: ['Titanium Outer Shroud', 'Carbon Compressor Blades', 'Copper EM Stator Coils', 'Ceramic Bearing Shaft'],
    lockedParts: [
      '5-axis CNC duct machining tolerances & carbon blade airfoil curvature sheet',
      'Hairpin copper stator winding diagram & liquid glycol cooling jacket flow',
      'High-RPM dynamic balancing procedure & ceramic bearing preload specs',
      'Full aerospace materials list & assembly sequence'
    ]
  },
  {
    id: 'aerospace',
    labelEn: 'Civilian Rocket / Space Habitat',
    labelHi: 'सिविलियन रॉकेट / स्पेस हैबिटैट',
    image: './images/models/space-lunar-habitat.jpg',
    baseCost: 25000000,
    unitLabel: 'Crew / Payload Scale',
    unitDefault: 6,
    unitMin: 2,
    unitMax: 24,
    unitStep: 2,
    costPerUnit: 4500000,
    defaultPrompt: 'Solar-powered modular lunar research dome aur orbital station',
    roomsPreview: ['Pressurized Airlock Shell', 'Hydroponic Life Support', 'Solar Power Wing Array', 'Radiation Shield Berm'],
    lockedParts: [
      'Conceptual habitat pressure shell architecture & airlock triple-seal design',
      'Closed-loop hydroponic O2 / water recycling system engineering overview',
      'Regolith shielding geometry & thermal foil layering sequence',
      'Educational aerospace R&D milestone & materials roadmap'
    ]
  },
  {
    id: 'fusion',
    labelEn: 'Clean Fusion Energy Concept',
    labelHi: 'क्लीन फ़्यूज़न एनर्जी रिएक्टर',
    image: './images/models/fusion-tokamak-reactor.jpg',
    baseCost: 50000000,
    unitLabel: 'Thermal Target (MW)',
    unitDefault: 100,
    unitMin: 20,
    unitMax: 500,
    unitStep: 20,
    costPerUnit: 350000,
    defaultPrompt: 'Compact HTS magnetic confinement clean fusion power concept',
    roomsPreview: ['Toroidal Vacuum Vessel', 'HTS Superconducting Coils', 'Central Solenoid Column', 'Tungsten Divertor'],
    lockedParts: [
      'High-level magnetic confinement geometry & cryo-cooled magnet architecture',
      'Double-wall vacuum vessel manufacturing overview & tungsten heat-tile concept',
      'Liquid helium cooling cycle & lithium breeding heat-exchanger summary',
      'Scientific R&D feasibility roadmap toward clean baseload fusion power'
    ]
  }
];

function computeBlueprintPrice(buildCost, percentRule) {
  const raw = Math.round((buildCost * percentRule) / 100 / 100) * 100 - 1;
  return Math.min(
    AI_PRICING_CONFIG.maxBlueprintPriceInr,
    Math.max(AI_PRICING_CONFIG.minBlueprintPriceInr, raw)
  );
}

export default function AiBlueprintBuilder({ lang, ceoPercent = AI_PRICING_CONFIG.blueprintPercentOfBuildCost, onBuyCustomBlueprint, onNavigateFuture }) {
  const [selectedId, setSelectedId] = useState('house');
  const [scaleVal, setScaleVal] = useState(1200);
  const [promptText, setPromptText] = useState(PRESETS[0].defaultPrompt);
  const [generated, setGenerated] = useState(true);
  const isHi = lang === 'hi';

  const preset = PRESETS.find((p) => p.id === selectedId) || PRESETS[0];

  const handleSelectPreset = (p) => {
    setSelectedId(p.id);
    setScaleVal(p.unitDefault);
    setPromptText(p.defaultPrompt);
    setGenerated(true);
  };

  const estimatedBuildCost = useMemo(() => {
    return preset.baseCost + scaleVal * preset.costPerUnit;
  }, [preset, scaleVal]);

  const blueprintUnlockPrice = useMemo(() => {
    return computeBlueprintPrice(estimatedBuildCost, ceoPercent);
  }, [estimatedBuildCost, ceoPercent]);

  const handleUnlock = () => {
    onBuyCustomBlueprint({
      id: `ai-custom-${preset.id}-${scaleVal}`,
      slug: `ai-custom-${preset.id}-${scaleVal}`,
      titleEn: `AI Custom Blueprint: ${preset.labelEn} (${scaleVal} scale)`,
      titleHi: `AI कस्टम ब्लूप्रिंट: ${preset.labelHi}`,
      priceInr: blueprintUnlockPrice,
      image: preset.image
    });
  };

  return (
    <main className="container" style={{ padding: '36px 24px 72px' }}>
      <div style={{ maxWidth: 820, marginBottom: 24 }}>
        <span className="eyebrow">
          <Sparkles size={14} /> {isHi ? 'AI डिज़ाइन और ब्लूप्रिंट इंजन (CEO प्राइस्ड)' : 'AI Blueprint & Engineering Estimator'}
        </span>
        <h1 style={{ fontSize: 'clamp(1.85rem, 3.3vw, 2.65rem)', marginBottom: 10 }}>
          {isHi ? 'कुछ भी बनाना हो? AI पहले फोटो दिखाएगा, फिर पूरा ब्लूप्रिंट!' : 'Describe Anything You Want to Build — AI Calculates It All'}
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1.02rem', margin: 0 }}>
          {isHi
            ? 'पहले मुफ़्त में प्रोडक्ट का रियलिस्टिक फोटो और अनुमानित लागत देखें। पूरे नाप (फुट × फुट), कौन-सा पार्ट कैसे बनेगा (Manufacturing Steps) और सामग्री लिस्ट (BOM) अनलॉक करने के लिए प्रोजेक्ट लागत के अनुसार तय शुल्क दें।'
            : 'Preview the realistic product photo and estimated build cost FREE first. Unlock the complete dimensional blueprint, step-by-step manufacturing guide, and full material BOM priced dynamically by project scale.'}
        </p>
      </div>

      {/* Category Picker */}
      <div className="ai-preset-grid">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`ai-preset-card ${selectedId === p.id ? 'active' : ''}`}
            onClick={() => handleSelectPreset(p)}
          >
            <img src={p.image} alt={p.labelEn} />
            <span>{isHi ? p.labelHi : p.labelEn}</span>
          </button>
        ))}
      </div>

      {/* Builder Split Grid */}
      <div className="ai-builder-grid">
        {/* Left: User Input Form */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Hammer size={18} style={{ color: '#38bdf8' }} />
            {isHi ? '1. अपनी ज़रूरत लिखें' : '1. Specify What You Want to Build'}
          </h3>

          <label className="field-label" style={{ marginBottom: 14 }}>
            {isHi ? 'प्रोजेक्ट विवरण / आइडिया:' : 'Project Description / Requirements:'}
            <textarea
              className="field-input"
              rows={3}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
            />
          </label>

          <label className="field-label" style={{ marginBottom: 18 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{preset.unitLabel}</span>
              <strong style={{ color: '#38bdf8' }}>{scaleVal}</strong>
            </span>
            <input
              type="range"
              min={preset.unitMin}
              max={preset.unitMax}
              step={preset.unitStep}
              value={scaleVal}
              onChange={(e) => setScaleVal(Number(e.target.value))}
            />
          </label>

          <div className="ai-cost-summary">
            <div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {isHi ? 'अनुमानित बनने की कुल लागत (Build Cost)' : 'Estimated Real-World Build Cost'}
              </div>
              <div style={{ fontSize: '1.55rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-display)' }}>
                <IndianRupee size={18} style={{ display: 'inline', verticalAlign: 'middle' }} />
                {estimatedBuildCost.toLocaleString('en-IN')}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: '#fbbf24' }}>
                {isHi ? `AI ब्लूप्रिंट फीस (${ceoPercent}% CEO रूल)` : `Blueprint Unlock (${ceoPercent}% CEO Rule)`}
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#34d399', fontFamily: 'var(--font-display)' }}>
                ₹{blueprintUnlockPrice.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', marginTop: 14 }} onClick={() => setGenerated(true)}>
            <Sparkles size={16} />
            {isHi ? 'AI प्रोडक्ट प्रीव्यू और कोटेशन बनाएँ' : 'Generate AI Product Preview & Quote'}
          </button>

          <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 10 }} onClick={onNavigateFuture}>
            {isHi ? 'फ़्यूज़न और मानव सभ्यता रिसर्च देखें' : 'Explore Fusion & Future Civilization R&D'} <ArrowRight size={14} />
          </button>
        </div>

        {/* Right: Free First-Look Photo + Locked Full Blueprint Paywall */}
        {generated && (
          <div className="ai-result-panel">
            <div className="ai-preview-head">
              <span className="badge" style={{ color: '#34d399', borderColor: 'rgba(52,211,153,0.45)' }}>
                FREE FIRST-LOOK PREVIEW
              </span>
              <span className="badge" style={{ color: MARKET_CATEGORIES[preset.id]?.color }}>
                {preset.labelEn}
              </span>
            </div>

            <div className="studio-photo-frame" style={{ marginTop: 10 }}>
              <img src={preset.image} alt={preset.labelEn} />
              <span className="photo-caption">
                <Sparkles size={12} /> {isHi ? 'केवल प्रोडक्ट फोटो मुफ़्त — पूरी डिटेल लॉक' : 'Product Photo Free • Full Blueprint Locked'}
              </span>
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#94a3b8', marginBottom: 6 }}>
                <Ruler size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 5 }} />
                {isHi ? 'मुख्य हिस्से (Preview Modules):' : 'Preview Architecture Modules:'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {preset.roomsPreview.map((rm) => (
                  <span key={rm} className="badge">{rm}</span>
                ))}
              </div>
            </div>

            {/* LOCKED PAYWALL SECTION */}
            <div className="ai-locked-vault">
              <div className="vault-header">
                <Lock size={18} style={{ color: '#fbbf24' }} />
                <strong>
                  {isHi
                    ? 'पूरा ब्लूप्रिंट, नाप और बनाने का तरीका (Paid Unlock)'
                    : 'Locked: Full Blueprint, Dimensions & Manufacturing Steps'}
                </strong>
              </div>
              <ul className="vault-list-blurred">
                {preset.lockedParts.map((lp) => (
                  <li key={lp}>
                    <CheckCircle2 size={14} style={{ color: '#34d399', flexShrink: 0, marginTop: 3 }} />
                    <span>{lp}</span>
                  </li>
                ))}
              </ul>
              <div className="vault-cta-overlay">
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: 8 }}>
                  {isHi
                    ? `अनुमानित लागत ₹${estimatedBuildCost.toLocaleString('en-IN')} के हिसाब से CEO प्राइस्ड पैक`
                    : `Scaled fairly from ₹${estimatedBuildCost.toLocaleString('en-IN')} estimated build cost (capped ₹50,000 max)`}
                </div>
                <button className="btn btn-primary" onClick={handleUnlock}>
                  <ShieldCheck size={16} />
                  {isHi
                    ? `UPI से पूरा ब्लूप्रिंट अनलॉक करें — ₹${blueprintUnlockPrice.toLocaleString('en-IN')}`
                    : `Unlock Full Blueprint & Guide — ₹${blueprintUnlockPrice.toLocaleString('en-IN')}`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
