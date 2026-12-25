// Smart client-side Text-to-Blueprint analyzer (works offline with zero API keys).
// Keeps first-look preview clean (photo + est. cost) while producing rich micro-detail
// BOM, dimensional layout, manufacturing steps, and downloadable CAD SVG for CEO fulfillment.

const CATEGORY_RULES = [
  {
    id: 'water',
    labelEn: 'RO & Clean Water Machine',
    labelHi: 'RO और साफ़ पानी मशीन',
    image: './images/models/water-ro-desalination.webp',
    engine: 'water_ro',
    keywords: ['ro', 'water', 'pani', 'filter', 'purif', 'desalinat', 'atm', 'uv', 'mineral', 'tds'],
    baseCost: 55000,
    costPerScale: 6500,
    scaleUnit: 'Capacity (100 LPH units)',
    modules: ['Pre-Filter Housing', 'RO Membrane Vessel', 'UV Quartz Chamber', 'Solar MPPT Pump'],
    microBom: [
      { item: 'SS304 Main Frame & Skid', spec: '25×25mm Brushed Square Tube', qty: '1 Frame', cost: '₹8,500' },
      { item: '4040 RO Membrane Vessels', spec: 'Food-Grade SS304 / FRP 300 PSI', qty: '2 Units', cost: '₹14,800' },
      { item: 'High-Pressure DC Booster Pump', spec: '24V BLDC Solar Direct (10 Bar)', qty: '1 Unit', cost: '₹12,500' },
      { item: 'Quartz UV Sterilizer Chamber', spec: '36W UV-C Stainless Sleeve', qty: '1 Unit', cost: '₹6,200' },
      { item: 'Smart TDS + Flow Sensor PCB', spec: 'ESP32 Controller + OLED Display', qty: '1 Set', cost: '₹3,400' }
    ],
    steps: [
      { part: 'Skid Fabrication', method: 'Cut & TIG-weld SS304 tubular frame, grind welds flush, install rubber vibration feet.', tool: 'TIG Welder, Chop Saw, Level' },
      { part: 'Hydraulic Manifold', method: 'Mount pre-filter, carbon cartridge, RO vessels & UV cell with braided SS hoses; hydro-test at 10 bar.', tool: 'Torque Wrench, Hydro Pump' },
      { part: 'Electrical & Calibration', method: 'Wire 24V MPPT solar controller, float switches & TDS probe inside IP65 enclosure; calibrate to <100 ppm.', tool: 'Multimeter, TDS Meter' }
    ]
  },
  {
    id: 'house',
    labelEn: 'House / Tower / Building',
    labelHi: 'घर / मीनार / बिल्डिंग',
    image: './images/models/house-duplex-villa.webp',
    engine: 'house_duplex',
    keywords: ['house', 'ghar', 'villa', 'bungalow', 'bangla', 'flat', 'room', 'building', 'tower', 'minar', 'bhk', 'plot', 'school', 'hospital', 'shop', 'dukaan', 'office', 'hotel', 'farm'],
    baseCost: 1800000,
    costPerScale: 1950,
    scaleUnit: 'Built-up Area (sq.ft)',
    modules: ['RCC Foundation Grid', 'Walls & Glazing Shell', 'Electrical & Plumbing Core', 'Roof / Solar Terrace'],
    microBom: [
      { item: 'TMT Steel Rebar (Fe550D)', spec: '8mm, 12mm, 16mm & 20mm IS-1786', qty: 'Calc by sq.ft', cost: '₹340/sq.ft' },
      { item: 'M25 Structural Concrete', spec: 'Footings, Columns, Beams & Slabs', qty: '0.09 m³/sq.ft', cost: '₹420/sq.ft' },
      { item: 'AAC Lightweight Blocks', spec: '600×200×150mm Thermal Grade', qty: '8 Blocks/sq.ft', cost: '₹195/sq.ft' },
      { item: 'UPVC Low-E Glazing', spec: 'Double-Glazed Acoustic Windows', qty: '0.18 m²/sq.ft', cost: '₹260/sq.ft' },
      { item: 'Copper Wiring & PPR Plumbing', spec: 'FR-LS 1.5–4 sq.mm + CPVC Hot/Cold', qty: '1 Full Lot', cost: '₹210/sq.ft' }
    ],
    steps: [
      { part: 'Layout & Excavation', method: 'Mark plot setbacks & column centerlines with total station; excavate footing pits & pour M10 PCC bed.', tool: 'Total Station, Excavator' },
      { part: 'RCC Frame & Slabs', method: 'Tie Fe550D rebar cages, erect steel shuttering, pour M25 concrete with needle vibration & 28-day curing.', tool: 'Mixer, Vibrator, Bar Bender' },
      { part: 'MEP, Finish & Solar', method: 'Install concealed electrical conduits, plumbing risers, AAC walls, Low-E glass, waterproofing & rooftop solar.', tool: 'Laser Level, Crimper, Core Drill' }
    ]
  },
  {
    id: 'car',
    labelEn: 'Electric Vehicle / Transport',
    labelHi: 'इलेक्ट्रिक वाहन / कार / साइकिल',
    image: './images/models/car-apex-gtx.webp',
    engine: 'car_supercar',
    keywords: ['car', 'gadi', 'ev', 'bike', 'cycle', 'scooter', 'truck', 'bus', 'auto', 'rickshaw', 'vehicle', 'tractor', 'train', 'jeep', 'suv', 'hypercar'],
    baseCost: 85000,
    costPerScale: 24000,
    scaleUnit: 'Battery Pack (kWh)',
    modules: ['Tubular / Aluminum Chassis', 'Battery Pack + BMS', 'BLDC Motor & Controller', 'Body Fairing & Brakes'],
    microBom: [
      { item: '6061-T6 / Steel Chassis', spec: 'CNC Bent & TIG Welded Spaceframe', qty: '1 Frame', cost: '30% of cost' },
      { item: 'LFP Battery Modules', spec: '3.2V Prismatic Cells + Smart BMS', qty: 'Scaled by kWh', cost: '38% of cost' },
      { item: 'BLDC / PMSM Drive Motor', spec: 'Sine-Wave FOC Controller + Throttle', qty: '1–2 Units', cost: '16% of cost' },
      { item: 'Hydraulic Disc Brakes & Susp.', spec: 'Dual-Piston Calipers + Coilovers', qty: '1 Full Set', cost: '10% of cost' },
      { item: 'LED Harness & Instrument Cluster', spec: 'IP67 Connectors + CAN Display', qty: '1 Kit', cost: '6% of cost' }
    ],
    steps: [
      { part: 'Chassis Weld Jig', method: 'Fixture main rails symmetrically, tack-weld, verify diagonal squareness (<1.5mm), then finish TIG welds.', tool: 'Weld Jig, TIG Welder, Square' },
      { part: 'Battery & BMS Pack', method: 'Capacity-match LFP cells, spot-weld busbars, add thermal pads, torque terminals & program BMS cutoffs.', tool: 'Spot Welder, Thermal Camera' },
      { part: 'Integration & Dyno Check', method: 'Mount drive motor, align chain/axle, bleed hydraulic brakes, test regen braking & controller thermal limits.', tool: 'Brake Bleeder, Clamp Meter' }
    ]
  },
  {
    id: 'robotics',
    labelEn: 'Smart Machine / Robot / Automation',
    labelHi: 'रोबोट / ऑटोमैटिक मशीन',
    image: './images/models/robot-civic-helper.svg',
    engine: 'robot_civic',
    keywords: ['robot', 'machine', 'roti', 'auto', 'automatic', 'cnc', 'printer', '3d printer', 'drone', 'agri', 'farm', 'kheti', 'packer', 'cutter', 'arm', 'helper', 'medical', 'dialysis'],
    baseCost: 48000,
    costPerScale: 16500,
    scaleUnit: 'Actuator / Complexity Tier',
    modules: ['Aluminum Structural Frame', 'Motorized Actuators / Gears', 'Sensor & AI Vision Array', 'Power & Control PCB'],
    microBom: [
      { item: '7075 / 6061 Aluminum Links', spec: 'CNC Milled Hollow Extrusion Frame', qty: '1 Complete Set', cost: '24% of cost' },
      { item: 'BLDC / Stepper Actuators', spec: 'Integrated Planetary Encoder Drivers', qty: '4–24 Units', cost: '36% of cost' },
      { item: 'Edge AI + Control Board', spec: 'CAN-Bus MCU + Vision Camera Module', qty: '1 Stack', cost: '18% of cost' },
      { item: 'Linear Rails & Bearings', spec: 'MGN12H Hardened Steel + Seals', qty: '1 Kit', cost: '12% of cost' },
      { item: 'Safety Interlocks & Power PSU', spec: 'E-Stop Switch + 48V Li-ion / SMPS', qty: '1 Set', cost: '10% of cost' }
    ],
    steps: [
      { part: 'Frame Machining', method: 'CNC mill bearing pockets and mounting plates (±0.05mm tolerance); deburr and anodize surfaces.', tool: 'CNC Mill, Caliper, Tap Set' },
      { part: 'Motion Assembly', method: 'Press-fit bearings, mount linear rails, torque planetary actuators & route shielded CAN-bus cabling.', tool: 'Bearing Press, Torque Driver' },
      { part: 'Control & Safety QA', method: 'Flash firmware, tune PID loops, validate emergency-stop cutoff & run 24-hour endurance cycle test.', tool: 'Oscilloscope, Test Bench' }
    ]
  },
  {
    id: 'engines',
    labelEn: 'Electric Engine / Turbine / Generator',
    labelHi: 'नया इलेक्ट्रिक इंजन / टर्बाइन / जनरेटर',
    image: './images/models/engine-electric-turbine.webp',
    engine: 'engine_turbine',
    keywords: ['engine', 'motor', 'turbine', 'jet', 'generator', 'propulsion', 'fan', 'pump', 'compressor', 'wind'],
    baseCost: 350000,
    costPerScale: 12000,
    scaleUnit: 'Output Rating (kW)',
    modules: ['Precision Outer Housing', 'Copper Stator Winding', 'Rotor Shaft & Bearings', 'Thermal Cooling Loop'],
    microBom: [
      { item: 'Outer Alloy Housing', spec: 'CNC Machined 6061 / Ti-6Al-4V', qty: '1 Shell', cost: '28% of cost' },
      { item: 'Oxygen-Free Copper Stator', spec: 'Hairpin / Litz High-Density Coils', qty: '1 Core Set', cost: '32% of cost' },
      { item: 'Neodymium Rotor & Shaft', spec: 'Halbach Array + Ceramic Bearings', qty: '1 Rotor', cost: '22% of cost' },
      { item: 'Glycol Cooling Jacket', spec: 'Closed-Loop Finned Heat Exchanger', qty: '1 Loop', cost: '18% of cost' }
    ],
    steps: [
      { part: 'Housing & Bearing Seats', method: 'Turn outer shroud concentric to shaft axis within 0.02mm runout; machine cooling channels.', tool: 'CNC Lathe, Dial Indicator' },
      { part: 'Stator Winding & Potting', method: 'Insert laminated steel stack, wind enameled copper coils, vacuum-impregnate resin & cure.', tool: 'Coil Winder, Vacuum Oven' },
      { part: 'Dynamic Balancing', method: 'Balance rotor assembly on dual-plane rig (<0.5 g·mm) & validate no-load thermal rise.', tool: 'Spin Balance Bench, IR Cam' }
    ]
  },
  {
    id: 'aerospace',
    labelEn: 'Civilian Satellite / Space / Habitat',
    labelHi: 'सैटेलाइट / स्पेस हैबिटैट कॉन्सेप्ट',
    image: './images/models/space-lunar-habitat.webp',
    engine: 'space_habitat',
    keywords: ['rocket', 'space', 'satellite', 'lunar', 'moon', 'mars', 'habitat', 'station', 'orbit', 'cubesat', 'dome'],
    baseCost: 4500000,
    costPerScale: 2500000,
    scaleUnit: 'Payload / Crew Scale',
    modules: ['Pressure / Alloy Structure', 'Solar Power Wing', 'Avionics & Comms Bay', 'Thermal Shielding'],
    microBom: [
      { item: 'Al-Li / Stainless Shell', spec: 'Aerospace-Grade Cryo/Pressure Rings', qty: 'Concept Lot', cost: '35% of cost' },
      { item: 'Triple-Junction Solar Array', spec: 'Foldable Tracking Wing Modules', qty: '1 Array', cost: '25% of cost' },
      { item: 'Redundant Flight Avionics', spec: 'Radiation-Tolerant Bus + Telemetry', qty: '1 Stack', cost: '25% of cost' },
      { item: 'MLI Thermal Foil & Seals', spec: 'Multi-Layer Kapton + Silicone Gaskets', qty: '1 Kit', cost: '15% of cost' }
    ],
    steps: [
      { part: 'Structural Shell Fabrication', method: 'High-level civilian concept: machine alloy rings, inspect seams via non-destructive X-ray testing.', tool: 'Cleanroom, NDT Scanner' },
      { part: 'Power & Thermal Blanket', method: 'Assemble foldable solar wings and multi-layer thermal insulation foils in cleanroom conditions.', tool: 'Thermal Vac Chamber' },
      { part: 'System Verification', method: 'Vibration profile validation, RF telemetry link check & closed-loop environmental simulation.', tool: 'Shaker Table, RF Bench' }
    ]
  },
  {
    id: 'fusion',
    labelEn: 'Clean Fusion / Hydrogen / Solar Energy',
    labelHi: 'फ़्यूज़न / हाइड्रोजन / सोलर एनर्जी',
    image: './images/models/fusion-tokamak-reactor.webp',
    engine: 'fusion_tokamak',
    keywords: ['fusion', 'nuclear', 'hydrogen', 'h2', 'solar', 'grid', 'microgrid', 'battery', 'energy', 'bijli', 'power', 'reactor', 'tokamak'],
    baseCost: 1200000,
    costPerScale: 185000,
    scaleUnit: 'Energy Scale (kW / MW eq.)',
    modules: ['Core Vessel / Electrolyzer', 'Power Conditioning Rack', 'Thermal / Storage Loop', 'SCADA Safety Control'],
    microBom: [
      { item: 'Primary Containment / Stack', spec: 'Research-Grade SS316L / PEM Core', qty: '1 System', cost: '40% of cost' },
      { item: 'Power Electronics & Inverters', spec: 'SiC MPPT + Grid-Tie Bidirectional', qty: '1 Rack', cost: '25% of cost' },
      { item: 'Thermal / Cryo Cooling Loop', spec: 'Heat Exchanger + Closed Pump Skid', qty: '1 Loop', cost: '20% of cost' },
      { item: 'SCADA Sensors & Safety PLC', spec: 'Pressure, Temp & Emergency Interlocks', qty: '1 Panel', cost: '15% of cost' }
    ],
    steps: [
      { part: 'Containment / Core Assembly', method: 'High-level educational overview: fabricate certified SS316L vessel sections with strict leak testing.', tool: 'Orbital Welder, Leak Spec' },
      { part: 'Power & Thermal Loop', method: 'Install bidirectional SiC inverter racks and closed-loop heat exchanger piping with pressure relief.', tool: 'Electrical Bench, Torque Kit' },
      { part: 'SCADA & Safety Audit', method: 'Commission automated sensor interlocks, thermal cutoffs & grid synchronization monitoring.', tool: 'PLC Test Rig, Safety Audit' }
    ]
  },
  {
    id: 'electronics',
    labelEn: 'Electronic Gadget / Custom PCB',
    labelHi: 'इलेक्ट्रॉनिक गैजेट / PCB बोर्ड',
    image: './images/models/elec-edge-ai-board.webp',
    engine: 'pcb_ai_board',
    keywords: ['pcb', 'circuit', 'chip', 'esp', 'arduino', 'sensor', 'iot', 'camera', 'tv', 'phone', 'laptop', 'gadget', 'board', 'inverter', 'charger', 'led', 'controller', 'electronic'],
    baseCost: 6500,
    costPerScale: 3200,
    scaleUnit: 'PCB Layer & I/O Tier',
    modules: ['Multi-Layer FR4 Board', 'Main MCU / AI SoC', 'Power Regulator Stage', 'Enclosure & Connectors'],
    microBom: [
      { item: 'Bare Multi-Layer FR4 PCB', spec: '1.6mm High-Tg • ENIG Gold Finish', qty: '5 Proto Boards', cost: '₹2,400' },
      { item: 'Main MCU / SoC Chip', spec: 'Dual-Core Wi-Fi/BLE or Edge AI SoC', qty: '1–2 Units', cost: '₹1,100' },
      { item: 'Power Buck / LDO Stage', spec: '5V/3.3V Low-Ripple + TVS Protection', qty: '1 Set', cost: '₹650' },
      { item: 'SMD Passives & Connectors', spec: '0402/0603 R/C + USB-C + Pin Headers', qty: '1 Reel Lot', cost: '₹850' },
      { item: '3D-Printed / CNC Enclosure', spec: 'ABS/Aluminum Snap-Fit Case + Screws', qty: '1 Case', cost: '₹1,500' }
    ],
    steps: [
      { part: 'Schematic & PCB Layout', method: 'Draft schematic, route impedance-matched differential pairs, add ground plane stitching & run DRC.', tool: 'KiCad / Altium, DRC Tool' },
      { part: 'SMD Stencil & Reflow', method: 'Apply lead-free solder paste via stainless stencil, place SMD parts & run thermal reflow curve.', tool: 'Stencil Printer, Reflow Oven' },
      { part: 'Firmware & EMC Testing', method: 'Flash firmware over USB-C, verify voltage rails with oscilloscope & validate enclosure heat dissipation.', tool: 'Oscilloscope, Logic Analyzer' }
    ]
  }
];

function extractNumericHint(text) {
  const lower = (text || '').toLowerCase();
  const dimMatch = lower.match(/(\d{2,3})\s*[x×*]\s*(\d{2,3})/);
  if (dimMatch) return Number(dimMatch[1]) * Number(dimMatch[2]);
  const sqftMatch = lower.match(/(\d{3,5})\s*(?:sq\.?\s*ft|sqft|square)/);
  if (sqftMatch) return Number(sqftMatch[1]);
  return null;
}

export function analyzeCustomIdea(rawPrompt, qualityTier = 'pro', forcedCategoryId = 'auto', ceoPercent = 1.0, maxCap = 500000) {
  const prompt = (rawPrompt || '').trim();
  const lower = prompt.toLowerCase();

  let matched = CATEGORY_RULES.find((c) => c.id === forcedCategoryId);
  if (!matched) {
    matched = CATEGORY_RULES.find((c) => c.keywords.some((kw) => lower.includes(kw))) || CATEGORY_RULES[CATEGORY_RULES.length - 1];
  }

  const tierMultiplier = qualityTier === 'master' ? 1.85 : qualityTier === 'standard' ? 0.72 : 1.0;
  const numericHint = extractNumericHint(prompt);
  let scaleVal = matched.id === 'house'
    ? (numericHint && numericHint >= 200 && numericHint <= 20000 ? numericHint : 1200)
    : matched.id === 'car'
      ? (lower.includes('cycle') || lower.includes('bike') || lower.includes('scooter') ? 2 : 55)
      : 6;

  // Keep small gadgets realistic in cost
  let estimatedBuildCost = Math.round((matched.baseCost + scaleVal * matched.costPerScale) * tierMultiplier / 100) * 100;
  if (matched.id === 'car' && (lower.includes('cycle') || lower.includes('bike'))) {
    estimatedBuildCost = Math.round((32000 + (lower.includes('solar') ? 14000 : 0)) * tierMultiplier);
  }
  if (matched.id === 'robotics' && lower.includes('roti')) {
    estimatedBuildCost = Math.round(28000 * tierMultiplier);
  }

  const rawFee = Math.round((estimatedBuildCost * ceoPercent) / 100 / 100) * 100 - 1;
  const blueprintFeeInr = Math.min(maxCap, Math.max(499, rawFee));

  const cleanTitle = prompt.length > 52 ? `${prompt.slice(0, 50).trim()}…` : (prompt || matched.labelEn);
  const ticketId = `AI-${Math.floor(10000 + Math.random() * 89999)}`;

  return {
    ticketId,
    prompt,
    titleEn: `Custom ${matched.labelEn}: ${cleanTitle}`,
    titleHi: `${matched.labelHi}: ${cleanTitle}`,
    category: matched.id,
    categoryLabelEn: matched.labelEn,
    categoryLabelHi: matched.labelHi,
    image: matched.image,
    engine: matched.engine,
    qualityTier,
    scaleVal,
    scaleUnit: matched.scaleUnit,
    estimatedBuildCostInr: estimatedBuildCost,
    blueprintPriceInr: blueprintFeeInr,
    ceoPercentUsed: ceoPercent,
    previewModules: matched.modules,
    // Full micro-details (kept locked behind payment on customer view, unlocked for CEO fulfillment!)
    microBom: matched.microBom,
    manufacturingSteps: matched.steps,
    toleranceNotes: qualityTier === 'master'
      ? 'Industrial / Commercial Grade tolerances, redundant safety factors, full wiring & QC checklist.'
      : qualityTier === 'standard'
        ? 'Practical Starter Prototype tolerances, simplified sourcing list & assembly sequence.'
        : 'Pro Engineering tolerances, exact part specs, tooling notes & step-by-step SOP.',
    createdAt: new Date().toISOString()
  };
}

export function buildCustomBlueprintSvg(req) {
  const safeTitle = String(req.titleEn || 'CUSTOM BLUEPRINT').replace(/[<>&"]/g, '').slice(0, 52).toUpperCase();
  const safePrompt = String(req.prompt || '').replace(/[<>&"]/g, '').slice(0, 74);
  const mods = (req.previewModules || ['Core Structure', 'Power Unit', 'Control System', 'Safety Shell']).slice(0, 4);
  const bomRows = (req.microBom || []).slice(0, 5);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 620" width="920" height="620">
  <defs>
    <pattern id="gMinor" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,189,248,0.12)" stroke-width="0.6"/>
    </pattern>
    <pattern id="gMajor" width="100" height="100" patternUnits="userSpaceOnUse">
      <rect width="100" height="100" fill="url(#gMinor)"/>
      <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="920" height="620" fill="#06182c"/>
  <rect x="20" y="20" width="880" height="580" fill="url(#gMajor)" stroke="#38bdf8" stroke-width="2"/>
  <text x="44" y="60" fill="#38bdf8" font-size="14" font-weight="bold" font-family="monospace">THEORYVERSE 3D • CUSTOM VERIFIED BLUEPRINT (${req.ticketId || 'CUSTOM'})</text>
  <text x="44" y="84" fill="#e0f2fe" font-size="13" font-family="monospace">${safeTitle}</text>
  <text x="44" y="106" fill="#94a3b8" font-size="11" font-family="monospace">REQ: ${safePrompt}</text>

  <!-- System Architecture Blocks -->
  ${mods.map((m, i) => `
    <rect x="${44 + i * 210}" y="132" width="190" height="84" rx="8" fill="rgba(56,189,248,0.14)" stroke="#e0f2fe" stroke-width="2"/>
    <text x="${139 + i * 210}" y="166" fill="#7dd3fc" font-size="10" font-family="monospace" text-anchor="middle">MODULE 0${i + 1}</text>
    <text x="${139 + i * 210}" y="188" fill="#f8fafc" font-size="11.5" font-weight="bold" font-family="sans-serif" text-anchor="middle">${String(m).replace(/[<>&"]/g, '')}</text>
  `).join('')}

  <!-- Micro BOM Table -->
  <rect x="44" y="242" width="832" height="205" rx="6" fill="rgba(8,36,66,0.72)" stroke="#38bdf8" stroke-width="1.3"/>
  <text x="60" y="268" fill="#34d399" font-size="12" font-weight="bold" font-family="monospace">BILL OF MATERIALS &amp; MICRO SPECIFICATIONS (GRADE: ${String(req.qualityTier || 'PRO').toUpperCase()})</text>
  ${bomRows.map((b, i) => `
    <line x1="56" y1="${282 + i * 32}" x2="862" y2="${282 + i * 32}" stroke="rgba(125,211,252,0.2)" stroke-width="1"/>
    <text x="60" y="${304 + i * 32}" fill="#f8fafc" font-size="11" font-family="monospace">${i + 1}. ${String(b.item).replace(/[<>&"]/g, '').slice(0, 32)}</text>
    <text x="355" y="${304 + i * 32}" fill="#bae6fd" font-size="10.5" font-family="monospace">${String(b.spec).replace(/[<>&"]/g, '').slice(0, 38)}</text>
    <text x="720" y="${304 + i * 32}" fill="#fbbf24" font-size="10.5" font-family="monospace">${String(b.qty).replace(/[<>&"]/g, '')}</text>
  `).join('')}

  <!-- Title & Cost Block -->
  <rect x="44" y="472" width="460" height="104" fill="#082442" stroke="#38bdf8" stroke-width="1.3"/>
  <text x="60" y="498" fill="#7dd3fc" font-size="11" font-weight="bold" font-family="monospace">BUILD TOLERANCE &amp; NOTES:</text>
  <text x="60" y="520" fill="#cbd5e1" font-size="10" font-family="monospace">${String(req.toleranceNotes || '').replace(/[<>&"]/g, '').slice(0, 62)}</text>
  <text x="60" y="544" fill="#34d399" font-size="10.5" font-family="monospace">EST. BUILD COST: INR ${Number(req.estimatedBuildCostInr || 0).toLocaleString('en-IN')}</text>
  <text x="60" y="564" fill="#94a3b8" font-size="9.5" font-family="monospace">PEACEFUL CIVILIAN CONCEPT • CONSULT LICENSED ENGINEER FOR BUILD</text>

  <rect x="524" y="472" width="352" height="104" fill="#082442" stroke="#34d399" stroke-width="1.6"/>
  <text x="542" y="502" fill="#f0f9ff" font-size="13" font-weight="bold" font-family="monospace">THEORYVERSE 3D • MASTER PACK</text>
  <text x="542" y="528" fill="#7dd3fc" font-size="11" font-family="monospace">TICKET: ${req.ticketId || 'CUSTOM'} | ${String(req.category || 'TECH').toUpperCase()}</text>
  <text x="542" y="552" fill="#34d399" font-size="11.5" font-weight="bold" font-family="monospace">FEE: INR ${Number(req.blueprintPriceInr || 0).toLocaleString('en-IN')} (${req.ceoPercentUsed || 1}%)</text>
</svg>`;
}

export function downloadCustomFulfillmentPack(req) {
  const svg = buildCustomBlueprintSvg(req);
  const blobSvg = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const u1 = URL.createObjectURL(blobSvg);
  const a1 = document.createElement('a');
  a1.href = u1;
  a1.download = `${(req.ticketId || 'custom').toLowerCase()}-blueprint.svg`;
  a1.click();
  setTimeout(() => URL.revokeObjectURL(u1), 1200);

  const json = JSON.stringify({
    brand: 'TheoryVerse 3D — Verified Custom Blueprint Pack',
    ...req,
    fulfilledAt: new Date().toISOString()
  }, null, 2);
  setTimeout(() => {
    const blobJson = new Blob([json], { type: 'application/json;charset=utf-8' });
    const u2 = URL.createObjectURL(blobJson);
    const a2 = document.createElement('a');
    a2.href = u2;
    a2.download = `${(req.ticketId || 'custom').toLowerCase()}-full-specs-bom.json`;
    a2.click();
    setTimeout(() => URL.revokeObjectURL(u2), 1200);
  }, 320);
}
