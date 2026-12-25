export function buildBlueprintSvg(model) {
  const bp = model.blueprintMeta || {};
  const sheet = bp.sheetCode || model.sku || 'TV-BP-01';
  const scale = bp.scale || '1:50';
  const rev = bp.revision || model.version || 'v1.0';
  const isHouse = model.category === 'house';
  const isCar = model.category === 'car';

  let bodyMarkup = '';

  if (model.modelEngine === 'floating_ecocity') {
    bodyMarkup = `
      <text x="90" y="72" fill="#38bdf8" font-size="12" font-weight="bold" font-family="monospace">MARINE PLAN — FLOATING CIRCULAR ECO-CITY POD (${model.dimensions?.length || '68m dia'})</text>
      <circle cx="340" cy="255" r="158" fill="rgba(2,132,199,0.12)" stroke="#38bdf8" stroke-width="2" stroke-dasharray="8 5" />
      <circle cx="340" cy="255" r="118" fill="rgba(56,189,248,0.14)" stroke="#e0f2fe" stroke-width="3" />
      <circle cx="340" cy="255" r="78" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2.4" />
      <circle cx="340" cy="255" r="36" fill="rgba(2,132,199,0.35)" stroke="#7dd3fc" stroke-width="2" />
      <text x="340" y="259" fill="#f0f9ff" font-size="9.5" font-weight="bold" text-anchor="middle" font-family="monospace">LAGOON</text>
      <text x="340" y="198" fill="#6ee7b7" font-size="9.5" text-anchor="middle" font-family="monospace">HABITAT TERRACES</text>
      <text x="340" y="158" fill="#e0f2fe" font-size="9.5" text-anchor="middle" font-family="monospace">420 kW SOLAR RING</text>
      <text x="530" y="155" fill="#7dd3fc" font-size="11" font-family="monospace">• Diameter: 68.0 m</text>
      <text x="530" y="180" fill="#6ee7b7" font-size="11" font-family="monospace">• Residents: 180 Eco Pods</text>
      <text x="530" y="205" fill="#fde68a" font-size="11" font-family="monospace">• Mooring: 6-Pt Tension Leg</text>
      <text x="530" y="230" fill="#bae6fd" font-size="11" font-family="monospace">• Power: 420 kW Solar Ring</text>
    `;
  } else if (model.modelEngine === 'ion_probe') {
    bodyMarkup = `
      <text x="90" y="72" fill="#38bdf8" font-size="12" font-weight="bold" font-family="monospace">SPACECRAFT LAYOUT — XENON ION-DRIVE ORBITAL PROBE</text>
      <rect x="275" y="175" width="145" height="125" rx="14" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" stroke-width="2.5" />
      <text x="347" y="234" fill="#fef3c7" font-size="10.5" font-weight="bold" text-anchor="middle" font-family="monospace">AVIONICS BUS</text>
      <text x="347" y="250" fill="#fde68a" font-size="9" text-anchor="middle" font-family="monospace">AL-LI ISOGRID</text>
      <rect x="95" y="200" width="175" height="75" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2" />
      <text x="182" y="242" fill="#bae6fd" font-size="9.5" text-anchor="middle" font-family="monospace">SOLAR WING (-Z)</text>
      <rect x="425" y="200" width="175" height="75" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2" />
      <text x="512" y="242" fill="#bae6fd" font-size="9.5" text-anchor="middle" font-family="monospace">SOLAR WING (+Z)</text>
      <circle cx="347" cy="128" r="32" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" stroke-width="2.2" />
      <text x="347" y="132" fill="#fde68a" font-size="9" text-anchor="middle" font-family="monospace">RF DISH</text>
      <polygon points="318,300 376,300 364,342 330,342" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2" />
      <text x="347" y="368" fill="#7dd3fc" font-size="10.5" text-anchor="middle" font-family="monospace">HALL-EFFECT XENON ION THRUSTER • Isp 3,100s</text>
    `;
  } else if (model.modelEngine === 'carbon_capture') {
    bodyMarkup = `
      <text x="90" y="72" fill="#34d399" font-size="12" font-weight="bold" font-family="monospace">ARRAY SCHEMATIC — DIRECT-AIR CARBON CAPTURE (120 TONS CO2/YR)</text>
      ${[0, 1, 2].map((c) => [0, 1].map((r) => `
        <rect x="${135 + c * 140}" y="${125 + r * 115}" width="118" height="96" rx="14" fill="rgba(52,211,153,0.14)" stroke="#e0f2fe" stroke-width="2.2" />
        <circle cx="${194 + c * 140}" cy="${173 + r * 115}" r="32" fill="rgba(15,23,42,0.55)" stroke="#34d399" stroke-width="1.8" />
        <text x="${194 + c * 140}" y="${177 + r * 115}" fill="#6ee7b7" font-size="9.5" text-anchor="middle" font-family="monospace">HEX ${r * 3 + c + 1}</text>
      `).join('')).join('')}
      <rect x="135" y="365" width="398" height="36" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2" />
      <text x="334" y="387" fill="#bae6fd" font-size="10.5" text-anchor="middle" font-family="monospace">SS316L VACUUM CO₂ COLLECTOR MANIFOLD • 95°C SOLAR REGEN</text>
      <text x="565" y="160" fill="#6ee7b7" font-size="11" font-family="monospace">• 6 Modular Hex Bays</text>
      <text x="565" y="185" fill="#bae6fd" font-size="11" font-family="monospace">• 12 Sorbent Beds</text>
      <text x="565" y="210" fill="#fde68a" font-size="11" font-family="monospace">• 18 kW Solar/Grid</text>
    `;
  } else if (isHouse) {
    const rooms = bp.rooms || [
      { name: 'Living Hall', size: '5.0m × 4.0m', x: 110, y: 130, w: 220, h: 180 },
      { name: 'Kitchen', size: '3.2m × 2.8m', x: 330, y: 130, w: 180, h: 130 },
      { name: 'Master Bed', size: '4.0m × 3.4m', x: 110, y: 310, w: 220, h: 150 }
    ];
    bodyMarkup = `
      <!-- Exterior Dimension Lines -->
      <line x1="95" y1="84" x2="550" y2="84" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#arrow)" marker-end="url(#arrow)" />
      <text x="322" y="76" fill="#7dd3fc" font-size="13" text-anchor="middle" font-family="monospace">${model.dimensions?.length || '12.0 m'} OVERALL WIDTH</text>
      <line x1="62" y1="115" x2="62" y2="465" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#arrow)" marker-end="url(#arrow)" />
      <text x="48" y="295" fill="#7dd3fc" font-size="12" text-anchor="middle" font-family="monospace" transform="rotate(-90 48 295)">${model.dimensions?.width || '10.0 m'} DEPTH</text>

      <!-- Structural Walls & Rooms -->
      ${rooms
        .map(
          (r) => `
        <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="rgba(56,189,248,0.08)" stroke="#e0f2fe" stroke-width="3" />
        <rect x="${r.x + 6}" y="${r.y + 6}" width="${r.w - 12}" height="${r.h - 12}" fill="none" stroke="#38bdf8" stroke-width="0.8" stroke-dasharray="4 3" />
        <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 - 4}" fill="#f0f9ff" font-size="13" font-weight="bold" text-anchor="middle" font-family="sans-serif">${r.name}</text>
        <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 14}" fill="#7dd3fc" font-size="11" text-anchor="middle" font-family="monospace">${r.size}</text>
      `
        )
        .join('')}

      <!-- North Arrow -->
      <g transform="translate(650 120)">
        <circle cx="0" cy="0" r="26" fill="none" stroke="#38bdf8" stroke-width="1.5" />
        <polygon points="0,-20 7,10 0,4 -7,10" fill="#38bdf8" />
        <text x="0" y="-32" fill="#e0f2fe" font-size="13" font-weight="bold" text-anchor="middle" font-family="monospace">N</text>
      </g>

      <!-- Electrical / Structural Notes -->
      <g transform="translate(590 190)">
        <text x="0" y="0" fill="#38bdf8" font-size="12" font-weight="bold" font-family="monospace">ENGINEERING NOTES:</text>
        <text x="0" y="22" fill="#bae6fd" font-size="11" font-family="monospace">• Slab: RCC M25 (150mm)</text>
        <text x="0" y="40" fill="#bae6fd" font-size="11" font-family="monospace">• Area: ${model.dimensions?.area || '1,480 sq.ft'}</text>
        <text x="0" y="58" fill="#bae6fd" font-size="11" font-family="monospace">• Glazing: Low-E Double</text>
        <text x="0" y="76" fill="#bae6fd" font-size="11" font-family="monospace">• Units: Metric (mm / m)</text>
        <text x="0" y="94" fill="#34d399" font-size="11" font-family="monospace">• Tier: ${model.tier.toUpperCase()}</text>
      </g>
    `;
  } else if (isCar) {
    const isSuv = model.modelEngine === 'car_suv';
    const wb = bp.wheelbaseMm || 2720;
    const len = bp.lengthMm || 4320;
    const ht = bp.heightMm || 1340;
    const clr = bp.clearanceMm || 135;

    bodyMarkup = `
      <!-- Side Elevation View -->
      <text x="90" y="72" fill="#7dd3fc" font-size="12" font-weight="bold" font-family="monospace">VIEW A — SIDE ORTHOGRAPHIC ELEVATION</text>
      <line x1="85" y1="275" x2="710" y2="275" stroke="#38bdf8" stroke-width="1" stroke-dasharray="6 4" />
      ${
        isSuv
          ? `<path d="M125 225 L125 140 L170 130 L270 130 L295 85 L540 85 L560 130 L620 135 L635 225 Z" fill="rgba(56,189,248,0.12)" stroke="#e0f2fe" stroke-width="2.5" />
             <rect x="308" y="98" width="105" height="40" fill="rgba(125,211,252,0.15)" stroke="#38bdf8" stroke-width="1.2" />
             <rect x="424" y="98" width="105" height="40" fill="rgba(125,211,252,0.15)" stroke="#38bdf8" stroke-width="1.2" />`
          : `<path d="M120 228 Q145 170 250 158 L330 112 Q420 105 515 152 Q615 162 635 220 L625 232 L130 232 Z" fill="rgba(56,189,248,0.12)" stroke="#e0f2fe" stroke-width="2.5" />
             <path d="M275 154 L335 120 Q415 115 485 152 Z" fill="rgba(125,211,252,0.18)" stroke="#38bdf8" stroke-width="1.4" />`
      }
      <!-- Underfloor EV Battery Pack Outline -->
      <rect x="255" y="212" width="245" height="16" fill="rgba(52,211,153,0.28)" stroke="#34d399" stroke-width="1.4" />
      <text x="377" y="224" fill="#a7f3d0" font-size="9.5" text-anchor="middle" font-family="monospace">EV BATTERY PACK BAY</text>

      <!-- Wheels -->
      <circle cx="220" cy="235" r="${isSuv ? 44 : 36}" fill="#082f49" stroke="#e0f2fe" stroke-width="2.8" />
      <circle cx="220" cy="235" r="${isSuv ? 26 : 21}" fill="none" stroke="#38bdf8" stroke-width="1.4" />
      <circle cx="535" cy="235" r="${isSuv ? 44 : 36}" fill="#082f49" stroke="#e0f2fe" stroke-width="2.8" />
      <circle cx="535" cy="235" r="${isSuv ? 26 : 21}" fill="none" stroke="#38bdf8" stroke-width="1.4" />

      <!-- Dimension Callouts -->
      <line x1="220" y1="305" x2="535" y2="305" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#arrow)" marker-end="url(#arrow)" />
      <text x="377" y="322" fill="#e0f2fe" font-size="12" text-anchor="middle" font-family="monospace">WHEELBASE: ${wb} mm</text>
      <line x1="120" y1="342" x2="635" y2="342" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#arrow)" marker-end="url(#arrow)" />
      <text x="377" y="359" fill="#7dd3fc" font-size="12" text-anchor="middle" font-family="monospace">OVERALL LENGTH: ${len} mm  •  HEIGHT: ${ht} mm  •  CLEARANCE: ${clr} mm</text>

      <!-- Top View Schematic -->
      <text x="90" y="395" fill="#7dd3fc" font-size="12" font-weight="bold" font-family="monospace">VIEW B — TOP CHASSIS / AERO FOOTPRINT</text>
      <rect x="135" y="408" width="490" height="72" rx="28" fill="rgba(56,189,248,0.1)" stroke="#e0f2fe" stroke-width="2" />
      <line x1="100" y1="444" x2="660" y2="444" stroke="#38bdf8" stroke-width="1" stroke-dasharray="10 5" />
      <text x="380" y="449" fill="#bae6fd" font-size="11" text-anchor="middle" font-family="monospace">${bp.drivetrain || 'EV AWD ARCHITECTURE'}</text>
    `;
  } else if (model.modelEngine === 'hydrogen_hub') {
    bodyMarkup = `
      <text x="90" y="72" fill="#34d399" font-size="12" font-weight="bold" font-family="monospace">STATION PLAN — GREEN HYDROGEN MICROGRID &amp; EV SWAP HUB</text>
      <rect x="115" y="120" width="590" height="44" rx="8" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2" />
      <text x="410" y="146" fill="#bae6fd" font-size="11" text-anchor="middle" font-family="monospace">OVERHEAD SOLAR CANOPY ARRAY (40 kW BIFACIAL)</text>
      ${[160, 265, 370].map((x) => `<rect x="${x}" y="205" width="76" height="150" rx="28" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2.4" /><text x="${x + 38}" y="285" fill="#d1fae5" font-size="10" text-anchor="middle" font-family="monospace">H₂ 350B</text>`).join('')}
      <rect x="495" y="205" width="165" height="150" rx="12" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="2.2" />
      <text x="577" y="275" fill="#f0f9ff" font-size="11" font-weight="bold" text-anchor="middle" font-family="monospace">EV BATTERY</text>
      <text x="577" y="294" fill="#67e8f9" font-size="10" text-anchor="middle" font-family="monospace">SWAP KIOSK</text>
      <text x="410" y="395" fill="#6ee7b7" font-size="11" text-anchor="middle" font-family="monospace">PEM ELECTROLYZER • ${model.dimensions?.output || '120 kW + 60 kg H₂/day'}</text>
    `;
  } else if (model.category === 'water') {
    bodyMarkup = `
      <text x="90" y="72" fill="#06b6d4" font-size="12" font-weight="bold" font-family="monospace">FLOW SCHEMATIC — SOLAR RO + UV PURIFICATION (${model.dimensions?.output || '500 LPH'})</text>
      <rect x="115" y="135" width="110" height="75" rx="8" fill="rgba(56,189,248,0.12)" stroke="#e0f2fe" stroke-width="2" />
      <text x="170" y="177" fill="#bae6fd" font-size="10.5" text-anchor="middle" font-family="monospace">PRE-FILTER</text>
      <line x1="225" y1="172" x2="275" y2="172" stroke="#22d3ee" stroke-width="2.5" marker-end="url(#arrow)" />
      <rect x="280" y="125" width="145" height="95" rx="12" fill="rgba(6,182,212,0.18)" stroke="#06b6d4" stroke-width="2.4" />
      <text x="352" y="168" fill="#f0f9ff" font-size="11" font-weight="bold" text-anchor="middle" font-family="monospace">DUAL 4040 RO</text>
      <text x="352" y="186" fill="#67e8f9" font-size="9.5" text-anchor="middle" font-family="monospace">MEMBRANE VESSELS</text>
      <line x1="425" y1="172" x2="475" y2="172" stroke="#34d399" stroke-width="2.5" marker-end="url(#arrow)" />
      <rect x="480" y="135" width="125" height="75" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2.4" />
      <text x="542" y="170" fill="#f0f9ff" font-size="10.5" font-weight="bold" text-anchor="middle" font-family="monospace">UV QUARTZ</text>
      <text x="542" y="186" fill="#6ee7b7" font-size="9.5" text-anchor="middle" font-family="monospace">STERILIZER</text>
      <rect x="210" y="275" width="290" height="58" rx="8" fill="rgba(251,191,36,0.14)" stroke="#fbbf24" stroke-width="2" />
      <text x="355" y="309" fill="#fde68a" font-size="11" text-anchor="middle" font-family="monospace">1.2 kW SOLAR MPPT + 24V DC PUMP</text>
      <text x="355" y="388" fill="#7dd3fc" font-size="11.5" text-anchor="middle" font-family="monospace">OUTPUT: ${model.dimensions?.output || '500 LPH'} • OFF-GRID CLEAN WATER</text>
    `;
  } else if (model.category === 'robotics') {
    bodyMarkup = `
      <text x="90" y="72" fill="#f472b6" font-size="12" font-weight="bold" font-family="monospace">KINEMATIC DIAGRAM — 24-DOF HUMANOID HELPER ROBOT</text>
      <rect x="285" y="102" width="76" height="56" rx="18" fill="rgba(244,114,182,0.14)" stroke="#e0f2fe" stroke-width="2.2" />
      <text x="323" y="134" fill="#bae6fd" font-size="9.5" text-anchor="middle" font-family="monospace">VISION</text>
      <rect x="255" y="168" width="136" height="120" rx="20" fill="rgba(56,189,248,0.12)" stroke="#e0f2fe" stroke-width="2.4" />
      <text x="323" y="224" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle" font-family="monospace">64 TOPS AI</text>
      <text x="323" y="242" fill="#67e8f9" font-size="9.5" text-anchor="middle" font-family="monospace">48V BATTERY</text>
      <rect x="200" y="180" width="46" height="110" rx="14" fill="rgba(244,114,182,0.16)" stroke="#f472b6" stroke-width="2" />
      <rect x="400" y="180" width="46" height="110" rx="14" fill="rgba(244,114,182,0.16)" stroke="#f472b6" stroke-width="2" />
      <rect x="272" y="296" width="42" height="110" rx="12" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2" />
      <rect x="332" y="296" width="42" height="110" rx="12" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2" />
      <text x="515" y="165" fill="#f9a8d4" font-size="11" font-family="monospace">• 24× BLDC Actuators</text>
      <text x="515" y="190" fill="#bae6fd" font-size="11" font-family="monospace">• Payload: 25 kg</text>
      <text x="515" y="215" fill="#6ee7b7" font-size="11" font-family="monospace">• Runtime: 6.5 hrs</text>
      <text x="515" y="240" fill="#fde68a" font-size="11" font-family="monospace">• Frame: 7075 Alloy</text>
    `;
  } else if (model.modelEngine === 'tower_minar') {
    bodyMarkup = `
      <text x="90" y="72" fill="#38bdf8" font-size="12" font-weight="bold" font-family="monospace">STRUCTURAL ELEVATION — 42-FLOOR ECO-MINAR TOWER (186m)</text>
      <line x1="85" y1="430" x2="720" y2="430" stroke="#38bdf8" stroke-width="1.5" />
      <rect x="250" y="388" width="210" height="42" fill="rgba(56,189,248,0.12)" stroke="#e0f2fe" stroke-width="2.2" />
      <polygon points="278,388 432,388 418,295 292,295" fill="rgba(56,189,248,0.14)" stroke="#e0f2fe" stroke-width="2" />
      <polygon points="295,295 415,295 402,205 308,205" fill="rgba(52,211,153,0.14)" stroke="#34d399" stroke-width="2" />
      <polygon points="312,205 398,205 384,125 326,125" fill="rgba(56,189,248,0.14)" stroke="#e0f2fe" stroke-width="2" />
      <line x1="355" y1="125" x2="355" y2="62" stroke="#22d3ee" stroke-width="3.5" />
      <text x="500" y="160" fill="#7dd3fc" font-size="11" font-family="monospace">• Height: 186 m (42F)</text>
      <text x="500" y="185" fill="#6ee7b7" font-size="11" font-family="monospace">• 6 Terraced Sky Gardens</text>
      <text x="500" y="210" fill="#fde68a" font-size="11" font-family="monospace">• Core: M60 RCC + Steel</text>
      <text x="500" y="235" fill="#bae6fd" font-size="11" font-family="monospace">• Damper: 600-Ton TMD</text>
    `;
  } else if (model.category === 'engines') {
    bodyMarkup = `
      <text x="90" y="72" fill="#fb7185" font-size="12" font-weight="bold" font-family="monospace">CROSS-SECTION — ELECTRIC DUCTED FAN TURBINE</text>
      <rect x="130" y="120" width="490" height="230" rx="24" fill="rgba(251,113,133,0.08)" stroke="#e0f2fe" stroke-width="2.6" />
      <line x1="90" y1="235" x2="670" y2="235" stroke="#38bdf8" stroke-width="1.1" stroke-dasharray="10 5" />
      <!-- Fan Stages -->
      <rect x="165" y="140" width="32" height="190" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2" />
      <text x="181" y="112" fill="#7dd3fc" font-size="10" text-anchor="middle" font-family="monospace">CARBON FAN</text>
      <!-- Stator Coils -->
      <rect x="295" y="152" width="160" height="36" fill="rgba(245,158,11,0.28)" stroke="#fbbf24" stroke-width="2" />
      <rect x="295" y="282" width="160" height="36" fill="rgba(245,158,11,0.28)" stroke="#fbbf24" stroke-width="2" />
      <text x="375" y="144" fill="#fde68a" font-size="10" text-anchor="middle" font-family="monospace">COPPER EM STATOR COILS</text>
      <!-- Rotor Core -->
      <rect x="250" y="205" width="250" height="60" rx="6" fill="rgba(148,163,184,0.2)" stroke="#e0f2fe" stroke-width="2" />
      <text x="375" y="239" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle" font-family="monospace">TITANIUM SHAFT + CERAMIC BEARINGS</text>
      <!-- Nozzle -->
      <polygon points="560,150 620,175 620,295 560,320" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="2" />
      <text x="375" y="395" fill="#bae6fd" font-size="11.5" text-anchor="middle" font-family="monospace">THRUST FLOW  >>>  ZERO-EMISSION ELECTRIC PROPULSION  >>></text>
    `;
  } else if (model.category === 'aerospace') {
    const isHab = model.modelEngine === 'space_habitat';
    bodyMarkup = isHab
      ? `
      <text x="90" y="72" fill="#818cf8" font-size="12" font-weight="bold" font-family="monospace">SITE PLAN — PRESSURIZED LUNAR HABITAT DOME</text>
      <circle cx="330" cy="245" r="115" fill="rgba(129,140,248,0.12)" stroke="#e0f2fe" stroke-width="2.5" />
      <circle cx="330" cy="245" r="65" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="1.8" stroke-dasharray="5 3" />
      <text x="330" y="242" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle" font-family="monospace">HYDROPONIC</text>
      <text x="330" y="258" fill="#6ee7b7" font-size="10" text-anchor="middle" font-family="monospace">LIFE-SUPPORT CORE</text>
      <rect x="445" y="218" width="120" height="54" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" stroke-width="2" />
      <text x="505" y="249" fill="#fde68a" font-size="10" text-anchor="middle" font-family="monospace">AIRLOCK BAY</text>
      <rect x="115" y="218" width="100" height="54" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" stroke-width="2" />
      <text x="165" y="249" fill="#bae6fd" font-size="10" text-anchor="middle" font-family="monospace">CREW LAB</text>
      <rect x="275" y="360" width="110" height="65" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2" />
      <text x="330" y="396" fill="#bae6fd" font-size="10" text-anchor="middle" font-family="monospace">POWER &amp; O2</text>
      <text x="580" y="140" fill="#7dd3fc" font-size="11" font-family="monospace">PRESSURE: 101.3 kPa</text>
      <text x="580" y="160" fill="#7dd3fc" font-size="11" font-family="monospace">SHIELD: Regolith + Ti</text>
      <text x="580" y="180" fill="#34d399" font-size="11" font-family="monospace">SOLAR: 180 kW Array</text>
      `
      : `
      <text x="90" y="72" fill="#818cf8" font-size="12" font-weight="bold" font-family="monospace">ELEVATION — REUSABLE CIVILIAN ORBITAL LAUNCH VEHICLE</text>
      <line x1="80" y1="240" x2="720" y2="240" stroke="#38bdf8" stroke-width="1" stroke-dasharray="8 5" />
      <!-- Payload Fairing -->
      <path d="M590 198 Q665 215 695 240 Q665 265 590 282 Z" fill="rgba(129,140,248,0.18)" stroke="#e0f2fe" stroke-width="2.4" />
      <text x="640" y="180" fill="#bae6fd" font-size="10" text-anchor="middle" font-family="monospace">PAYLOAD FAIRING</text>
      <!-- Upper Stage -->
      <rect x="445" y="198" width="145" height="84" fill="rgba(56,189,248,0.12)" stroke="#e0f2fe" stroke-width="2.4" />
      <text x="517" y="244" fill="#f8fafc" font-size="10" text-anchor="middle" font-family="monospace">STAGE 2 (LOX/CH4)</text>
      <!-- Interstage -->
      <rect x="405" y="198" width="40" height="84" fill="rgba(251,191,36,0.22)" stroke="#fbbf24" stroke-width="2" />
      <!-- Booster Stage -->
      <rect x="145" y="198" width="260" height="84" fill="rgba(56,189,248,0.12)" stroke="#e0f2fe" stroke-width="2.4" />
      <text x="275" y="244" fill="#f8fafc" font-size="10.5" text-anchor="middle" font-family="monospace">BOOSTER CORE (REUSABLE)</text>
      <!-- Engine Cluster -->
      <rect x="105" y="206" width="40" height="68" fill="rgba(148,163,184,0.25)" stroke="#38bdf8" stroke-width="2" />
      <text x="125" y="310" fill="#7dd3fc" font-size="10" text-anchor="middle" font-family="monospace">NOZZLES</text>
      <text x="395" y="365" fill="#bae6fd" font-size="11.5" text-anchor="middle" font-family="monospace">CONCEPTUAL EDUCATIONAL ARCHITECTURE • CIVILIAN SATELLITE LAUNCH</text>
      `;
  } else if (model.category === 'fusion') {
    bodyMarkup = `
      <text x="90" y="72" fill="#e879f9" font-size="12" font-weight="bold" font-family="monospace">CROSS-SECTION — TOKAMAK MAGNETIC FUSION CONCEPT</text>
      <!-- Outer Cryostat -->
      <rect x="120" y="105" width="460" height="290" rx="34" fill="rgba(232,121,249,0.06)" stroke="#94a3b8" stroke-width="2.2" />
      <!-- Central Solenoid -->
      <rect x="322" y="120" width="56" height="260" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2.2" />
      <text x="350" y="96" fill="#7dd3fc" font-size="10" text-anchor="middle" font-family="monospace">CENTRAL SOLENOID</text>
      <!-- D-Shaped Plasma Torus Cross-Sections -->
      <ellipse cx="242" cy="250" rx="48" ry="86" fill="rgba(232,121,249,0.25)" stroke="#e879f9" stroke-width="3" />
      <ellipse cx="458" cy="250" rx="48" ry="86" fill="rgba(232,121,249,0.25)" stroke="#e879f9" stroke-width="3" />
      <text x="242" y="254" fill="#fae8ff" font-size="10" font-weight="bold" text-anchor="middle" font-family="monospace">PLASMA</text>
      <text x="458" y="254" fill="#fae8ff" font-size="10" font-weight="bold" text-anchor="middle" font-family="monospace">PLASMA</text>
      <!-- TF Coils -->
      <ellipse cx="242" cy="250" rx="70" ry="112" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="6 3" />
      <ellipse cx="458" cy="250" rx="70" ry="112" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="6 3" />
      <text x="350" y="428" fill="#f0abfc" font-size="11" text-anchor="middle" font-family="monospace">CONCEPTUAL CLEAN ENERGY R&amp;D • HTS MAGNETIC CONFINEMENT (150M °C)</text>
    `;
  } else {
    // Electronics PCB Schematic Blueprint
    const pins = bp.pins || ['3V3', 'GND', 'SDA', 'SCL', 'TX', 'RX', '5V', 'IO1'];
    bodyMarkup = `
      <text x="90" y="72" fill="#7dd3fc" font-size="12" font-weight="bold" font-family="monospace">PCB LAYOUT — ${bp.layers || 2}-LAYER STACKUP (${bp.boardW || 52}×${bp.boardH || 28} mm)</text>
      <!-- Outer PCB Board -->
      <rect x="130" y="100" width="420" height="270" rx="14" fill="rgba(52,211,153,0.1)" stroke="#34d399" stroke-width="3" />
      <!-- Corner Mounting Pads -->
      ${[
        [156, 126],
        [524, 126],
        [156, 344],
        [524, 344]
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="14" fill="#082f49" stroke="#fbbf24" stroke-width="3" /><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#38bdf8" stroke-width="1" />`
        )
        .join('')}
      <!-- Main IC Footprint -->
      <rect x="275" y="175" width="130" height="120" rx="6" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="2.2" />
      <text x="340" y="232" fill="#f0f9ff" font-size="13" font-weight="bold" text-anchor="middle" font-family="monospace">${bp.chip || 'CORE IC'}</text>
      <text x="340" y="250" fill="#7dd3fc" font-size="10" text-anchor="middle" font-family="monospace">U1 • ${bp.layers || 2}L ENIG</text>

      <!-- Copper Bus Traces -->
      ${pins
        .slice(0, 6)
        .map(
          (_, i) =>
            `<polyline points="275,${190 + i * 18} 200,${190 + i * 18} 170,${150 + i * 32}" fill="none" stroke="#fbbf24" stroke-width="1.6" />`
        )
        .join('')}

      <!-- Header Pinout Bar -->
      ${pins
        .map(
          (pin, i) => `
        <rect x="${145 + i * 39}" y="388" width="32" height="24" rx="4" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" stroke-width="1.3" />
        <text x="${161 + i * 39}" y="404" fill="#fef08a" font-size="9" text-anchor="middle" font-family="monospace">${pin}</text>
      `
        )
        .join('')}

      <!-- PCB Spec Panel -->
      <g transform="translate(580 120)">
        <text x="0" y="0" fill="#34d399" font-size="12" font-weight="bold" font-family="monospace">STACKUP SPECS:</text>
        <text x="0" y="24" fill="#bae6fd" font-size="11" font-family="monospace">• Size: ${model.dimensions?.length || '52mm'} × ${model.dimensions?.width || '28mm'}</text>
        <text x="0" y="44" fill="#bae6fd" font-size="11" font-family="monospace">• Layers: ${model.dimensions?.layers || '2-Layer FR4'}</text>
        <text x="0" y="64" fill="#bae6fd" font-size="11" font-family="monospace">• Finish: ENIG Gold</text>
        <text x="0" y="84" fill="#bae6fd" font-size="11" font-family="monospace">• Tol: ±0.10 mm CNC</text>
        <text x="0" y="108" fill="#fbbf24" font-size="11" font-family="monospace">• Tier: ${model.tier.toUpperCase()}</text>
      </g>
      <text x="340" y="452" fill="#7dd3fc" font-size="11" text-anchor="middle" font-family="monospace">PINOUT HEADER INTERFACE (2.54mm / SMD REFERENCE)</text>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 560" width="820" height="560">
  <defs>
    <pattern id="gridMinor" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,189,248,0.12)" stroke-width="0.6"/>
    </pattern>
    <pattern id="gridMajor" width="100" height="100" patternUnits="userSpaceOnUse">
      <rect width="100" height="100" fill="url(#gridMinor)"/>
      <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="1.1"/>
    </pattern>
    <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
    </marker>
  </defs>

  <rect width="820" height="560" fill="#06182c" />
  <rect x="20" y="20" width="780" height="520" fill="url(#gridMajor)" stroke="#38bdf8" stroke-width="2" />
  <rect x="28" y="28" width="764" height="504" fill="none" stroke="rgba(125,211,252,0.5)" stroke-width="0.8" />

  ${bodyMarkup}

  <!-- Title Block -->
  <rect x="460" y="472" width="332" height="60" fill="#082442" stroke="#38bdf8" stroke-width="1.4" />
  <line x1="460" y1="498" x2="792" y2="498" stroke="#38bdf8" stroke-width="0.9" />
  <text x="472" y="490" fill="#f0f9ff" font-size="11.5" font-weight="bold" font-family="monospace">THEORYVERSE 3D • ${sheet}</text>
  <text x="472" y="514" fill="#7dd3fc" font-size="10" font-family="monospace">SCALE ${scale} | ${rev} | ${model.version}</text>
  <text x="472" y="527" fill="#34d399" font-size="9" font-family="monospace">${(model.titleEn.split('—')[0] || model.titleEn).trim().toUpperCase()}</text>
</svg>`;
}
