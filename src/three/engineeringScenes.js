import * as THREE from 'three';

function addBox(parent, w, h, d, x, y, z, mat, explodeOffset = [0, 0, 0], cast = true) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  mesh.userData.basePos = mesh.position.clone();
  mesh.userData.explodeOffset = new THREE.Vector3(...explodeOffset);
  parent.add(mesh);
  return mesh;
}

function addCyl(parent, rt, rb, h, seg, x, y, z, mat, rot = [0, 0, 0], explodeOffset = [0, 0, 0]) {
  const geo = new THREE.CylinderGeometry(rt, rb, h, seg);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(...rot);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.basePos = mesh.position.clone();
  mesh.userData.explodeOffset = new THREE.Vector3(...explodeOffset);
  parent.add(mesh);
  return mesh;
}

function makeMat(color, roughness = 0.45, metalness = 0.1, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function buildHouse(engine, colors = {}) {
  const group = new THREE.Group();
  const isDuplex = engine === 'house_duplex';
  const isSolar = engine === 'house_solar';

  const wallMat = makeMat(colors.wall || (isDuplex ? '#d6d3d1' : isSolar ? '#334155' : '#e2e8f0'), 0.72, 0.05);
  const slabMat = makeMat(isDuplex ? '#1e293b' : '#cbd5e1', 0.55, 0.18);
  const trimMat = makeMat(colors.trim || '#78350f', 0.65, 0.08);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#7dd3fc',
    metalness: 0.15,
    roughness: 0.08,
    transmission: 0.55,
    transparent: true,
    opacity: 0.72
  });
  const warmGlow = makeMat('#fde68a', 0.3, 0.0, { emissive: '#f59e0b', emissiveIntensity: 0.65 });
  const lawnMat = makeMat('#14532d', 0.92, 0.0);
  const waterMat = makeMat('#0284c7', 0.12, 0.25, { emissive: '#0ea5e9', emissiveIntensity: 0.25, transparent: true, opacity: 0.88 });
  const solarMat = makeMat('#0f172a', 0.2, 0.85, { emissive: '#0284c7', emissiveIntensity: 0.14 });
  const leafMat = makeMat('#16a34a', 0.85, 0.0);
  const deckMat = makeMat('#92400e', 0.75, 0.05);

  // Ground Plot / Lawn Base
  addBox(group, 9.6, 0.22, 7.6, 0, -0.11, 0, lawnMat, [0, -0.5, 0], false);
  // Concrete plinth / driveway
  addBox(group, 7.8, 0.12, 5.8, -0.3, 0.06, 0, makeMat('#475569', 0.8, 0.05), [0, -0.25, 0], false);

  if (isSolar) {
    // Timber deck + firepit
    addBox(group, 4.6, 0.22, 2.2, -1.2, 0.14, 1.9, deckMat, [0, -0.1, 0.8]);
    addBox(group, 0.8, 0.22, 0.8, -1.2, 0.32, 2.0, makeMat('#1e293b', 0.5, 0.3), [0, 0.1, 0.8]);
    addBox(group, 0.4, 0.08, 0.4, -1.2, 0.44, 2.0, makeMat('#fb923c', 0.2, 0, { emissive: '#f97316', emissiveIntensity: 1.5 }), [0, 0.2, 0.8]);

    // Main bungalow body
    addBox(group, 5.0, 2.0, 3.2, -0.8, 1.12, -0.3, wallMat, [0, 0.2, 0]);
    // Interior warm glow behind glass
    addBox(group, 3.2, 1.5, 0.12, -1.2, 1.0, 1.24, warmGlow, [0, 0.2, 0.2]);
    // Glass facade
    addBox(group, 3.6, 1.65, 0.08, -1.2, 1.02, 1.32, glassMat, [0, 0.2, 0.65]);
    // Biophilic vertical green wall
    addBox(group, 1.35, 1.98, 0.24, 1.1, 1.1, 1.28, leafMat, [0.4, 0.25, 0.8]);
    for (let i = 0; i < 6; i++) {
      addBox(group, 0.32, 0.32, 0.15, 0.72 + (i % 3) * 0.38, 0.6 + Math.floor(i / 3) * 0.7, 1.42, makeMat(i % 2 === 0 ? '#22c55e' : '#15803d', 0.8), [0.5, 0.3, 0.9]);
    }
    // EV Carport canopy & pillar
    addBox(group, 2.4, 2.0, 3.0, 2.8, 1.1, -0.2, makeMat('#1e293b', 0.6, 0.4, { transparent: true, opacity: 0.1 }), [0.8, 0.2, 0]);
    addBox(group, 0.22, 2.0, 0.22, 3.85, 1.1, 1.1, trimMat, [1.1, 0.2, 0.4]);
    addBox(group, 0.22, 2.0, 0.22, 3.85, 1.1, -1.5, trimMat, [1.1, 0.2, -0.4]);
    // EV Charger Wallbox + LED strip
    addBox(group, 0.26, 0.9, 0.18, 2.1, 0.6, 0.95, makeMat('#e2e8f0', 0.3, 0.2), [0.6, 0.1, 0.3]);
    addBox(group, 0.08, 0.65, 0.05, 2.1, 0.62, 1.05, makeMat('#22d3ee', 0.2, 0, { emissive: '#06b6d4', emissiveIntensity: 1.6 }), [0.6, 0.1, 0.3]);

    // Tilted Solar Canopy Roof
    const roofGroup = new THREE.Group();
    roofGroup.position.set(0.3, 2.55, -0.1);
    roofGroup.rotation.z = -0.16;
    roofGroup.userData.basePos = roofGroup.position.clone();
    roofGroup.userData.explodeOffset = new THREE.Vector3(0, 1.85, 0);
    addBox(roofGroup, 8.2, 0.22, 4.4, 0, 0, 0, slabMat);
    // Solar panel grid (2 rows x 5 cols)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        addBox(roofGroup, 1.4, 0.07, 1.75, -3.0 + c * 1.5, 0.15, -0.95 + r * 1.9, solarMat, [0, 0.85, 0]);
      }
    }
    group.add(roofGroup);
  } else {
    // Studio Villa (v1) or Luxury Duplex (v2)
    // Ground Floor Core
    addBox(group, isDuplex ? 5.6 : 4.2, 1.8, isDuplex ? 3.8 : 3.2, isDuplex ? -0.4 : -0.6, 1.02, -0.2, wallMat, [0, 0.1, 0]);
    // Interior glow
    addBox(group, isDuplex ? 3.8 : 2.8, 1.35, 0.12, isDuplex ? -0.6 : -0.8, 0.92, isDuplex ? 1.64 : 1.36, warmGlow, [0, 0.1, 0.15]);
    // Ground Glass curtain wall
    addBox(group, isDuplex ? 4.4 : 3.0, 1.5, 0.08, isDuplex ? -0.6 : -0.8, 0.95, isDuplex ? 1.72 : 1.42, glassMat, [0, 0.1, 0.65]);
    // Cedar feature door & slats
    addBox(group, 1.15, 1.72, 0.18, isDuplex ? 1.8 : 1.0, 0.98, isDuplex ? 1.66 : 1.36, trimMat, [0.4, 0.1, 0.5]);

    // Mid Floor Cantilever Slab
    addBox(group, isDuplex ? 7.2 : 5.2, 0.24, isDuplex ? 5.0 : 4.0, isDuplex ? -0.2 : -0.4, 2.02, isDuplex ? 0.1 : 0, slabMat, [0, 0.75, 0]);

    // Upper Floor Core
    addBox(group, isDuplex ? 5.2 : 3.8, 1.7, isDuplex ? 3.5 : 2.9, isDuplex ? -0.6 : -0.7, 2.98, isDuplex ? -0.2 : -0.25, wallMat, [0, 1.3, 0]);
    addBox(group, isDuplex ? 4.0 : 2.6, 1.25, 0.12, isDuplex ? -0.6 : -0.8, 2.88, isDuplex ? 1.5 : 1.18, warmGlow, [0, 1.3, 0.18]);
    addBox(group, isDuplex ? 4.4 : 2.9, 1.4, 0.08, isDuplex ? -0.6 : -0.8, 2.9, isDuplex ? 1.58 : 1.24, glassMat, [0, 1.3, 0.7]);
    // Glass Balcony Railing
    addBox(group, isDuplex ? 6.6 : 4.5, 0.52, 0.06, isDuplex ? -0.2 : -0.4, 2.4, isDuplex ? 2.52 : 1.92, glassMat, [0, 0.9, 0.95]);

    // Roof Cantilever Slab + LED cove line
    addBox(group, isDuplex ? 7.8 : 5.6, 0.26, isDuplex ? 5.4 : 4.2, isDuplex ? -0.1 : -0.4, 3.96, isDuplex ? 0.1 : -0.05, slabMat, [0, 2.25, 0]);
    addBox(group, isDuplex ? 7.4 : 5.2, 0.05, 0.08, isDuplex ? -0.1 : -0.4, 3.81, isDuplex ? 2.74 : 2.0, makeMat(colors.primary || '#38bdf8', 0.2, 0, { emissive: colors.primary || '#38bdf8', emissiveIntensity: 1.4 }), [0, 2.15, 0]);

    // Studio Carport slats or Duplex Infinity Pool
    if (isDuplex) {
      addBox(group, 4.4, 0.24, 1.85, 0.2, 0.12, 2.7, makeMat('#cbd5e1', 0.5, 0.1), [0, -0.1, 1.0]);
      addBox(group, 4.0, 0.22, 1.55, 0.2, 0.18, 2.7, waterMat, [0, 0.05, 1.0]);
    } else {
      for (let s = 0; s < 5; s++) {
        addBox(group, 0.08, 1.85, 0.12, 1.9 + s * 0.36, 1.0, 1.25, trimMat, [0.85, 0.1, 0.3]);
      }
      addBox(group, 2.1, 0.16, 2.8, 2.55, 2.0, -0.1, slabMat, [0.85, 0.65, 0]);
    }
  }

  // Stylized Architectural Trees
  [[-3.9, -2.0], [3.8, -2.4], [-3.8, 2.2]].forEach(([tx, tz], i) => {
    addCyl(group, 0.09, 0.12, 0.9, 8, tx, 0.45, tz, trimMat, [0, 0, 0], [i === 1 ? 0.4 : -0.4, 0, 0]);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58 + (i % 2) * 0.12, 1), leafMat);
    crown.position.set(tx, 1.15, tz);
    crown.castShadow = true;
    crown.userData.basePos = crown.position.clone();
    crown.userData.explodeOffset = new THREE.Vector3(i === 1 ? 0.4 : -0.4, 0.45, 0);
    group.add(crown);
  });

  group.position.y = -0.7;
  return group;
}

function buildCar(engine, colors = {}) {
  const group = new THREE.Group();
  const isSuv = engine === 'car_suv';
  const isSuper = engine === 'car_supercar';

  const bodyColor = colors.body || (isSuper ? '#0f172a' : isSuv ? '#6b6e65' : '#94a3b8');
  const bodyMat = makeMat(bodyColor, isSuv ? 0.62 : 0.24, isSuv ? 0.25 : 0.78);
  const darkMat = makeMat('#0f172a', 0.55, 0.45);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#0f172a',
    metalness: 0.3,
    roughness: 0.06,
    transmission: 0.35,
    transparent: true,
    opacity: 0.85
  });
  const tireMat = makeMat('#111827', 0.9, 0.05);
  const rimMat = makeMat(isSuv ? '#b45309' : '#cbd5e1', 0.25, 0.9);
  const caliperMat = makeMat(colors.caliper || '#22d3ee', 0.25, 0.6, { emissive: colors.caliper || '#22d3ee', emissiveIntensity: 0.35 });
  const headLed = makeMat('#e0f2fe', 0.1, 0, { emissive: isSuper ? '#22d3ee' : '#f8fafc', emissiveIntensity: 2.0 });
  const tailLed = makeMat('#fb7185', 0.1, 0, { emissive: '#ef4444', emissiveIntensity: 1.8 });
  const batteryMat = makeMat('#059669', 0.35, 0.55, { emissive: '#10b981', emissiveIntensity: 0.32 });

  // Underfloor Chassis & EV Battery Pack (revealed cleanly in Exploded mode!)
  addBox(group, 4.9, 0.18, 2.0, 0, isSuv ? 0.58 : 0.34, 0, darkMat, [0, -0.55, 0]);
  addBox(group, 3.1, 0.16, 1.55, 0, isSuv ? 0.72 : 0.44, 0, batteryMat, [0, -0.15, 0]);
  // Front & rear motor housings
  addCyl(group, 0.24, 0.24, 0.85, 16, 1.6, isSuv ? 0.74 : 0.46, 0, makeMat('#64748b', 0.3, 0.8), [Math.PI / 2, 0, 0], [0.55, -0.2, 0]);
  addCyl(group, 0.26, 0.26, 0.92, 16, -1.55, isSuv ? 0.74 : 0.46, 0, makeMat('#64748b', 0.3, 0.8), [Math.PI / 2, 0, 0], [-0.55, -0.2, 0]);

  if (isSuv) {
    // Rugged boxy SUV lower body + hood
    addBox(group, 5.2, 0.86, 2.26, 0, 1.05, 0, bodyMat, [0, 0.65, 0]);
    // Upper Cabin
    addBox(group, 3.3, 0.88, 2.05, -0.35, 1.88, 0, bodyMat, [0, 1.3, 0]);
    // Tinted glass wrap
    addBox(group, 3.05, 0.62, 2.08, -0.35, 1.88, 0, glassMat, [0, 1.3, 0]);
    addBox(group, 3.34, 0.62, 1.85, -0.35, 1.88, 0, glassMat, [0, 1.3, 0]);
    // Front steel winch bumper
    addBox(group, 0.4, 0.46, 2.34, 2.66, 0.78, 0, darkMat, [0.9, 0.4, 0]);
    // Fender flares
    [[-1.65, 1.12], [-1.65, -1.12], [1.65, 1.12], [1.65, -1.12]].forEach(([wx, wz]) => {
      addBox(group, 1.25, 0.36, 0.16, wx, 0.94, wz, darkMat, [0, 0.55, wz > 0 ? 0.6 : -0.6]);
    });
    // Expedition roof rack + LED bar
    addBox(group, 2.9, 0.1, 1.85, -0.35, 2.4, 0, darkMat, [0, 2.1, 0]);
    addBox(group, 0.08, 0.1, 1.5, 1.12, 2.44, 0, headLed, [0, 2.1, 0]);
  } else {
    // Sleek Coupe or Hypercar Lower Body
    const bodyLen = isSuper ? 5.3 : 4.85;
    const bodyH = isSuper ? 0.54 : 0.64;
    addBox(group, bodyLen, bodyH, 2.16, 0, 0.66, 0, bodyMat, [0, 0.6, 0]);
    // Sculpted Nose Wedge
    addBox(group, 1.4, bodyH * 0.68, 2.02, bodyLen / 2 - 0.5, 0.52, 0, bodyMat, [0.45, 0.55, 0]);
    // Glass Cabin Greenhouse
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(isSuper ? 2.5 : 2.7, isSuper ? 0.5 : 0.58, 1.76), glassMat);
    cabin.position.set(isSuper ? -0.15 : -0.25, isSuper ? 1.14 : 1.22, 0);
    cabin.castShadow = true;
    cabin.userData.basePos = cabin.position.clone();
    cabin.userData.explodeOffset = new THREE.Vector3(0, 1.35, 0);
    group.add(cabin);
    // Roof cap
    addBox(group, isSuper ? 1.8 : 2.1, 0.08, 1.66, isSuper ? -0.2 : -0.3, isSuper ? 1.41 : 1.52, 0, isSuper ? darkMat : bodyMat, [0, 1.85, 0]);
    // Active rear wing & diffuser for Supercar
    if (isSuper) {
      addBox(group, 0.42, 0.06, 2.18, -2.52, 1.26, 0, darkMat, [-0.6, 1.45, 0]);
      addBox(group, 0.14, 0.34, 0.08, -2.46, 1.07, 0.65, darkMat, [-0.6, 1.2, 0]);
      addBox(group, 0.14, 0.34, 0.08, -2.46, 1.07, -0.65, darkMat, [-0.6, 1.2, 0]);
      addBox(group, 0.25, 0.24, 1.95, -2.62, 0.42, 0, darkMat, [-0.8, 0.15, 0]);
    }
  }

  // Headlight LED Strip & Taillight Bar
  const frontX = isSuv ? 2.62 : isSuper ? 2.66 : 2.44;
  const backX = isSuv ? -2.62 : isSuper ? -2.66 : -2.44;
  addBox(group, 0.08, 0.1, isSuv ? 1.9 : 1.82, frontX, isSuv ? 1.22 : 0.68, 0, headLed, [0.8, 0.6, 0]);
  addBox(group, 0.08, 0.1, isSuv ? 1.9 : 1.88, backX, isSuv ? 1.22 : 0.72, 0, tailLed, [-0.8, 0.6, 0]);

  // 4 Detailed Wheels + Spokes + Brake Calipers
  const wheelR = isSuv ? 0.56 : 0.44;
  const wheelW = isSuv ? 0.36 : 0.28;
  const wheelPos = [
    [isSuv ? 1.68 : 1.62, wheelR, 1.12],
    [isSuv ? 1.68 : 1.62, wheelR, -1.12],
    [isSuv ? -1.68 : -1.62, wheelR, 1.12],
    [isSuv ? -1.68 : -1.62, wheelR, -1.12]
  ];
  wheelPos.forEach(([wx, wy, wz]) => {
    const outZ = wz > 0 ? 0.75 : -0.75;
    addCyl(group, wheelR, wheelR, wheelW, 28, wx, wy, wz, tireMat, [Math.PI / 2, 0, 0], [0, -0.05, outZ]);
    addCyl(group, wheelR * 0.66, wheelR * 0.66, wheelW + 0.04, 18, wx, wy, wz, rimMat, [Math.PI / 2, 0, 0], [0, -0.05, outZ * 1.15]);
    addBox(group, 0.18, 0.22, 0.12, wx + 0.14, wy + 0.06, wz + (wz > 0 ? 0.08 : -0.08), caliperMat, [0, -0.05, outZ * 0.9]);
  });

  group.position.y = -0.65;
  return group;
}

function buildPCB(engine, colors = {}) {
  const group = new THREE.Group();
  const isDrone = engine === 'pcb_drone_stack';
  const isAi = engine === 'pcb_ai_board';

  const pcbColor = colors.pcb || (isDrone ? '#064e3b' : isAi ? '#111827' : '#0f3d5e');
  const pcbMat = makeMat(pcbColor, 0.42, 0.25);
  const goldMat = makeMat('#f59e0b', 0.22, 0.92);
  const siliconMat = makeMat('#1e293b', 0.3, 0.6);
  const metalMat = makeMat('#cbd5e1', 0.22, 0.92);
  const copperMat = makeMat('#b45309', 0.28, 0.88);
  const ledCyan = makeMat('#22d3ee', 0.15, 0, { emissive: '#06b6d4', emissiveIntensity: 2.2 });
  const ledAmber = makeMat('#fbbf24', 0.15, 0, { emissive: '#f59e0b', emissiveIntensity: 2.0 });

  const bw = isAi ? 6.2 : isDrone ? 4.4 : 5.4;
  const bd = isAi ? 4.6 : isDrone ? 4.4 : 3.0;

  // Main PCB Board
  addBox(group, bw, 0.2, bd, 0, 0, 0, pcbMat, [0, isDrone ? 0.9 : 0, 0]);

  // Gold Mounting Hole Rings
  [[-bw / 2 + 0.32, -bd / 2 + 0.32], [bw / 2 - 0.32, -bd / 2 + 0.32], [-bw / 2 + 0.32, bd / 2 - 0.32], [bw / 2 - 0.32, bd / 2 - 0.32]].forEach(([hx, hz]) => {
    addCyl(group, 0.18, 0.18, 0.24, 16, hx, 0.01, hz, goldMat, [0, 0, 0], [0, isDrone ? 0.9 : 0, 0]);
  });

  // Decorative Gold Copper Routing Traces
  for (let t = 0; t < 7; t++) {
    addBox(group, bw * 0.65, 0.02, 0.04, -0.3 + (t % 2) * 0.4, 0.11, -bd * 0.34 + t * (bd * 0.11), goldMat, [0, isDrone ? 0.9 : 0, 0]);
  }

  if (isDrone) {
    // Lower 4-in-1 ESC Power Board
    addBox(group, bw, 0.22, bd, 0, -1.25, 0, makeMat('#0f172a', 0.4, 0.35), [0, -0.8, 0]);
    // 4 Brass Hex Standoffs
    [[-1.75, -1.75], [1.75, -1.75], [-1.75, 1.75], [1.75, 1.75]].forEach(([sx, sz]) => {
      addCyl(group, 0.16, 0.16, 1.25, 6, sx, -0.62, sz, goldMat, [0, 0, 0], [0, 0.05, 0]);
    });
    // Heavy copper battery pads
    [-0.9, 0.9].forEach((pz) => {
      addBox(group, 0.85, 0.08, 0.52, -bw / 2 + 0.42, -1.1, pz, copperMat, [0, -0.8, 0]);
    });
    // Array of 12 MOSFET chips on ESC board
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++) {
        addBox(group, 0.42, 0.12, 0.36, -1.1 + i * 0.85, -1.08, -1.25 + j * 1.25, siliconMat, [0, -0.45, 0]);
      }
    }
    // Toroidal Copper Choke Coil
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.16, 14, 28), copperMat);
    torus.position.set(1.25, -0.92, 0.9);
    torus.rotation.x = Math.PI / 2;
    torus.userData.basePos = torus.position.clone();
    torus.userData.explodeOffset = new THREE.Vector3(0, -0.35, 0);
    group.add(torus);
    // Upper STM32 Flight Controller MCU
    addBox(group, 1.35, 0.2, 1.35, 0, 0.2, 0, siliconMat, [0, 1.35, 0]);
    addBox(group, 0.55, 0.14, 0.55, 1.2, 0.17, -0.9, siliconMat, [0, 1.3, 0]);
    addBox(group, 0.16, 0.1, 0.16, -1.1, 0.16, 1.1, ledAmber, [0, 1.25, 0]);
    addBox(group, 0.16, 0.1, 0.16, -0.8, 0.16, 1.1, ledCyan, [0, 1.25, 0]);
  } else if (isAi) {
    // Large CNC Anodized Aluminum Finned Heatsink
    addBox(group, 2.35, 0.24, 2.35, 0, 0.22, 0, siliconMat, [0, 0.35, 0]);
    addBox(group, 2.45, 0.2, 2.45, 0, 0.44, 0, makeMat('#1f2937', 0.25, 0.85), [0, 1.3, 0]);
    for (let f = 0; f < 9; f++) {
      addBox(group, 0.1, 0.72, 2.42, -1.04 + f * 0.26, 0.88, 0, makeMat('#334155', 0.25, 0.9), [0, 1.45, 0]);
    }
    // Gigabit Ethernet + USB-C + Dual CSI Camera Headers
    addBox(group, 0.95, 0.82, 0.95, 2.3, 0.51, -1.25, metalMat, [0.4, 0.35, -0.3]);
    addBox(group, 0.55, 0.32, 0.65, 2.4, 0.26, 0.15, metalMat, [0.4, 0.25, 0]);
    addBox(group, 0.24, 0.22, 1.4, -2.55, 0.21, -0.8, makeMat('#e2e8f0', 0.4, 0.2), [-0.5, 0.3, 0]);
    addBox(group, 0.24, 0.22, 1.4, -2.55, 0.21, 0.95, makeMat('#e2e8f0', 0.4, 0.2), [-0.5, 0.3, 0]);
    // Solid Capacitors
    for (let c = 0; c < 4; c++) {
      addCyl(group, 0.22, 0.22, 0.55, 16, -0.6 + c * 0.56, 0.38, -1.8, metalMat, [0, 0, 0], [0, 0.65, -0.35]);
    }
    // GPIO Header Row
    for (let p = 0; p < 12; p++) {
      addCyl(group, 0.04, 0.04, 0.48, 8, -1.8 + p * 0.32, 0.34, 1.85, goldMat, [0, 0, 0], [0, 0.45, 0.35]);
    }
    addBox(group, 0.16, 0.1, 0.16, 1.8, 0.16, 1.75, ledCyan, [0, 0.3, 0]);
    addBox(group, 0.16, 0.1, 0.16, 1.5, 0.16, 1.75, makeMat('#a78bfa', 0.15, 0, { emissive: '#8b5cf6', emissiveIntensity: 2.0 }), [0, 0.3, 0]);
  } else {
    // ESP32 Smart Sensor Core Module
    // RF Shield Metal Can
    addBox(group, 1.95, 0.34, 1.95, 0.45, 0.27, 0, metalMat, [0, 1.15, 0]);
    // PCB Meander Gold Antenna
    for (let a = 0; a < 5; a++) {
      addBox(group, 0.1, 0.04, 1.25 - (a % 2) * 0.3, 1.85 + a * 0.16, 0.12, (a % 2 === 0 ? 0.15 : -0.15), goldMat, [0.35, 0.1, 0]);
    }
    // USB-C Connector
    addBox(group, 0.85, 0.34, 0.92, -2.35, 0.25, 0, metalMat, [-0.65, 0.3, 0]);
    // Side Gold Header Pins
    for (let p = 0; p < 10; p++) {
      addCyl(group, 0.045, 0.045, 0.52, 8, -1.7 + p * 0.38, 0.0, 1.28, goldMat, [0, 0, 0], [0, -0.35, 0.35]);
      addCyl(group, 0.045, 0.045, 0.52, 8, -1.7 + p * 0.38, 0.0, -1.28, goldMat, [0, 0, 0], [0, -0.35, -0.35]);
    }
    // SMD Boot/Reset Buttons & Status LED
    addBox(group, 0.36, 0.18, 0.26, -1.6, 0.18, 0.72, siliconMat, [0, 0.45, 0]);
    addBox(group, 0.36, 0.18, 0.26, -1.6, 0.18, -0.72, siliconMat, [0, 0.45, 0]);
    addBox(group, 0.18, 0.12, 0.18, -0.95, 0.16, 0.72, ledCyan, [0, 0.35, 0]);
  }

  group.position.y = 0.2;
  return group;
}

function buildRocket(colors = {}) {
  const group = new THREE.Group();
  const steelMat = makeMat('#cbd5e1', 0.25, 0.88);
  const darkCarbon = makeMat('#1e293b', 0.42, 0.55);
  const glowBlue = makeMat('#38bdf8', 0.15, 0, { emissive: '#0ea5e9', emissiveIntensity: 2.0 });

  // Booster Tank Core
  addCyl(group, 0.72, 0.74, 5.2, 28, 0, 0.6, 0, steelMat, [0, 0, 0], [0, -0.8, 0]);
  // Interstage Ring
  addCyl(group, 0.75, 0.75, 0.55, 28, 0, 3.45, 0, darkCarbon, [0, 0, 0], [0, 0.2, 0]);
  // Upper Orbital Stage
  addCyl(group, 0.7, 0.72, 2.2, 28, 0, 4.78, 0, steelMat, [0, 0, 0], [0, 1.3, 0]);
  // Payload Fairing Cone
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.75, 28), steelMat);
  cone.position.set(0, 6.75, 0);
  cone.castShadow = true;
  cone.userData.basePos = cone.position.clone();
  cone.userData.explodeOffset = new THREE.Vector3(0, 2.4, 0);
  group.add(cone);

  // 4 Titanium Grid Fins
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    addBox(group, 0.65, 0.08, 0.42, Math.cos(a) * 1.0, 3.2, Math.sin(a) * 1.0, darkCarbon, [Math.cos(a) * 0.7, 0.1, Math.sin(a) * 0.7]);
  }
  // 4 Landing Legs
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    addBox(group, 0.24, 1.9, 0.42, Math.cos(a) * 0.92, -1.1, Math.sin(a) * 0.92, darkCarbon, [Math.cos(a) * 0.85, -0.6, Math.sin(a) * 0.85]);
  }
  // Clustered Methane Engine Nozzles
  for (let i = 0; i < 5; i++) {
    const rx = i === 0 ? 0 : Math.cos((i * Math.PI) / 2) * 0.36;
    const rz = i === 0 ? 0 : Math.sin((i * Math.PI) / 2) * 0.36;
    addCyl(group, 0.16, 0.22, 0.55, 16, rx, -2.25, rz, makeMat('#334155', 0.3, 0.85), [0, 0, 0], [0, -1.6, 0]);
    addCyl(group, 0.14, 0.08, 0.16, 12, rx, -2.55, rz, glowBlue, [0, 0, 0], [0, -1.9, 0]);
  }
  group.position.set(0, -1.4, 0);
  group.scale.setScalar(0.68);
  return group;
}

function buildSpaceHabitat() {
  const group = new THREE.Group();
  const titanium = makeMat('#cbd5e1', 0.35, 0.72);
  const goldFoil = makeMat('#d97706', 0.28, 0.86);
  const regolith = makeMat('#475569', 0.95, 0.0);
  const domeGlass = new THREE.MeshPhysicalMaterial({ color: '#bae6fd', roughness: 0.08, metalness: 0.1, transmission: 0.65, transparent: true, opacity: 0.7 });
  const solarBlue = makeMat('#0f172a', 0.2, 0.85, { emissive: '#0284c7', emissiveIntensity: 0.22 });

  // Lunar Regolith Ground Pad
  addCyl(group, 5.2, 5.4, 0.28, 36, 0, -0.14, 0, regolith, [0, 0, 0], [0, -0.5, 0]);
  // Central Geodesic Dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeGlass);
  dome.position.set(0, 0.45, 0);
  dome.userData.basePos = dome.position.clone();
  dome.userData.explodeOffset = new THREE.Vector3(0, 1.8, 0);
  group.add(dome);
  addCyl(group, 2.0, 2.1, 0.5, 24, 0, 0.25, 0, titanium, [0, 0, 0], [0, 0.2, 0]);
  // Interior Green Hydroponic Core
  addCyl(group, 1.15, 1.15, 0.35, 16, 0, 0.55, 0, makeMat('#16a34a', 0.8), [0, 0, 0], [0, 0.8, 0]);

  // Pressurized Cylindrical Airlock Modules
  addCyl(group, 0.58, 0.58, 3.0, 18, 2.9, 0.6, 0, titanium, [0, 0, Math.PI / 2], [1.2, 0.2, 0]);
  addCyl(group, 0.62, 0.62, 1.1, 18, 3.1, 0.6, 0, goldFoil, [0, 0, Math.PI / 2], [1.4, 0.2, 0]);
  addCyl(group, 0.58, 0.58, 2.8, 18, 0, 0.6, 2.8, titanium, [Math.PI / 2, 0, 0], [0, 0.2, 1.2]);
  // Solar Wing Arrays
  [-3.2, 3.2].forEach((sx) => {
    addBox(group, 2.2, 0.08, 1.1, sx, 0.85, -2.5, solarBlue, [sx > 0 ? 0.8 : -0.8, 0.6, -0.5]);
    addCyl(group, 0.08, 0.08, 0.85, 8, sx, 0.42, -2.5, titanium, [0, 0, 0], [sx > 0 ? 0.8 : -0.8, 0.2, -0.5]);
  });
  group.position.y = -0.35;
  return group;
}

function buildElectricEngine() {
  const group = new THREE.Group();
  const housingMat = makeMat('#64748b', 0.3, 0.82);
  const copperMat = makeMat('#b45309', 0.26, 0.9);
  const bladeMat = makeMat('#1e293b', 0.35, 0.65);
  const fieldMat = makeMat('#22d3ee', 0.1, 0, { emissive: '#06b6d4', emissiveIntensity: 2.2 });

  // Outer Ducted Shroud (open ring)
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.6, 4.4, 32, 1, true), housingMat);
  duct.rotation.z = Math.PI / 2;
  duct.material.side = THREE.DoubleSide;
  duct.userData.basePos = duct.position.clone();
  duct.userData.explodeOffset = new THREE.Vector3(0, 1.4, 0);
  group.add(duct);

  // Inner Titanium Shaft
  addCyl(group, 0.36, 0.36, 4.8, 20, 0, 0, 0, makeMat('#cbd5e1', 0.2, 0.92), [0, 0, Math.PI / 2], [0, -0.4, 0]);
  // Carbon Fan Blades
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.28, 0.32), bladeMat);
    blade.position.set(-1.5, Math.sin(a) * 0.9, Math.cos(a) * 0.9);
    blade.rotation.x = a;
    blade.rotation.y = 0.42;
    blade.userData.basePos = blade.position.clone();
    blade.userData.explodeOffset = new THREE.Vector3(-1.3, Math.sin(a) * 0.35, Math.cos(a) * 0.35);
    group.add(blade);
  }
  // Electromagnetic Copper Stator Coils
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    addBox(group, 1.45, 0.38, 0.34, 0.25, Math.sin(a) * 1.15, Math.cos(a) * 1.15, copperMat, [0.2, Math.sin(a) * 0.55, Math.cos(a) * 0.55]);
  }
  // Glowing Magnetic Flux Ring
  const flux = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 12, 36), fieldMat);
  flux.rotation.y = Math.PI / 2;
  flux.position.set(0.25, 0, 0);
  flux.userData.basePos = flux.position.clone();
  flux.userData.explodeOffset = new THREE.Vector3(0.8, 0, 0);
  group.add(flux);
  return group;
}

function buildFusionTokamak() {
  const group = new THREE.Group();
  const steelMat = makeMat('#94a3b8', 0.3, 0.85);
  const magnetMat = makeMat('#b45309', 0.28, 0.88);
  const plasmaMat = makeMat('#e879f9', 0.1, 0, { emissive: '#c026d3', emissiveIntensity: 2.0, transparent: true, opacity: 0.88 });

  // Central Solenoid Column
  addCyl(group, 0.65, 0.65, 3.6, 20, 0, 0, 0, steelMat, [0, 0, 0], [0, 1.5, 0]);
  // Base Pedestal
  addCyl(group, 3.4, 3.6, 0.35, 32, 0, -1.75, 0, makeMat('#1e293b', 0.6, 0.4), [0, 0, 0], [0, -0.7, 0]);
  // Glowing Ionized Plasma Ring
  const plasma = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.46, 20, 48), plasmaMat);
  plasma.rotation.x = Math.PI / 2;
  plasma.userData.basePos = plasma.position.clone();
  plasma.userData.explodeOffset = new THREE.Vector3(0, 0.65, 0);
  group.add(plasma);
  // Toroidal Field Superconducting Coils (10 radial D-coils)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.14, 12, 24), magnetMat);
    coil.position.set(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9);
    coil.rotation.y = -a;
    coil.userData.basePos = coil.position.clone();
    coil.userData.explodeOffset = new THREE.Vector3(Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15);
    group.add(coil);
  }
  return group;
}

function buildWaterRO() {
  const group = new THREE.Group();
  const steelMat = makeMat('#94a3b8', 0.25, 0.88);
  const darkFrame = makeMat('#1e293b', 0.5, 0.45);
  const waterGlow = makeMat('#22d3ee', 0.12, 0.2, { emissive: '#06b6d4', emissiveIntensity: 1.4, transparent: true, opacity: 0.85 });
  const solarMat = makeMat('#0f172a', 0.2, 0.85, { emissive: '#0284c7', emissiveIntensity: 0.2 });

  // Industrial Steel Frame
  addBox(group, 4.4, 0.22, 2.6, 0, -0.9, 0, darkFrame, [0, -0.6, 0]);
  addBox(group, 0.22, 2.4, 2.5, -2.05, 0.35, 0, steelMat, [-0.8, 0, 0]);
  addBox(group, 0.22, 2.4, 2.5, 2.05, 0.35, 0, steelMat, [0.8, 0, 0]);
  // Tilted Solar Canopy Top
  const solar = addBox(group, 4.6, 0.14, 2.8, 0, 1.72, 0, solarMat, [0, 1.3, 0]);
  solar.rotation.x = 0.2;
  // Twin RO Pressure Vessels
  addCyl(group, 0.38, 0.38, 2.0, 20, -1.0, 0.65, -0.25, steelMat, [0, 0, Math.PI / 2], [-0.4, 0.4, -0.4]);
  addCyl(group, 0.38, 0.38, 2.0, 20, -1.0, -0.2, -0.25, steelMat, [0, 0, Math.PI / 2], [-0.4, -0.2, -0.4]);
  // Glowing Cyan UV Purification Chamber
  addCyl(group, 0.44, 0.44, 1.85, 24, 0.35, 0.25, 0.35, waterGlow, [0, 0, 0], [0, 0.2, 0.9]);
  // Carbon Pre-Filter Column
  addCyl(group, 0.3, 0.3, 1.7, 18, 1.35, 0.2, -0.1, steelMat, [0, 0, 0], [0.6, 0.1, 0]);
  return group;
}

function buildSkyMinarTower() {
  const group = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', metalness: 0.35, roughness: 0.1, transmission: 0.5, transparent: true, opacity: 0.8 });
  const slabMat = makeMat('#cbd5e1', 0.45, 0.25);
  const gardenMat = makeMat('#16a34a', 0.85, 0.0);
  const spireMat = makeMat('#e2e8f0', 0.2, 0.9);

  // Podium Base Plaza
  addBox(group, 5.2, 0.55, 5.2, 0, -2.0, 0, makeMat('#1e293b', 0.7, 0.2), [0, -0.8, 0]);
  // 7 Twisted Eco-Tower Tiers with Sky Gardens
  for (let i = 0; i < 7; i++) {
    const scale = 1 - i * 0.085;
    const y = -1.3 + i * 0.68;
    const tier = addBox(group, 2.8 * scale, 0.54, 2.8 * scale, 0, y, 0, glassMat, [0, i * 0.28, 0]);
    tier.rotation.y = i * 0.18;
    const ring = addBox(group, 3.05 * scale, 0.1, 3.05 * scale, 0, y + 0.3, 0, slabMat, [0, i * 0.28 + 0.15, 0]);
    ring.rotation.y = i * 0.18;
    if (i % 2 === 1) {
      const green = addBox(group, 3.15 * scale, 0.08, 3.15 * scale, 0, y + 0.35, 0, gardenMat, [0, i * 0.28 + 0.2, 0]);
      green.rotation.y = i * 0.18;
    }
  }
  // Gleaming Eco-Minar Spire
  addCyl(group, 0.04, 0.22, 1.9, 12, 0, 4.1, 0, spireMat, [0, 0, 0], [0, 2.4, 0]);
  addCyl(group, 0.14, 0.14, 0.14, 12, 0, 5.05, 0, makeMat('#22d3ee', 0.1, 0, { emissive: '#06b6d4', emissiveIntensity: 2.2 }), [0, 0, 0], [0, 2.6, 0]);
  group.position.y = -0.5;
  group.scale.setScalar(0.8);
  return group;
}

function buildCivicRobot() {
  const group = new THREE.Group();
  const pearl = makeMat('#e2e8f0', 0.25, 0.3);
  const joint = makeMat('#1e293b', 0.4, 0.72);
  const visor = makeMat('#22d3ee', 0.1, 0, { emissive: '#06b6d4', emissiveIntensity: 2.1 });

  // Torso Chassis
  addBox(group, 1.6, 1.85, 0.95, 0, 0.55, 0, pearl, [0, 0.3, 0]);
  addBox(group, 0.85, 0.65, 0.12, 0, 0.75, 0.48, joint, [0, 0.3, 0.4]);
  addCyl(group, 0.16, 0.16, 0.1, 20, 0, 0.75, 0.54, visor, [Math.PI / 2, 0, 0], [0, 0.3, 0.65]);
  // Head & Optical Visor
  addBox(group, 0.92, 0.78, 0.82, 0, 2.02, 0, pearl, [0, 1.25, 0]);
  addBox(group, 0.78, 0.26, 0.1, 0, 2.04, 0.42, visor, [0, 1.25, 0.35]);
  // Shoulders & Articulated Arms
  [-1.12, 1.12].forEach((ax) => {
    const dir = ax > 0 ? 1 : -1;
    addCyl(group, 0.28, 0.28, 0.36, 16, ax, 1.2, 0, joint, [0, 0, Math.PI / 2], [dir * 0.7, 0.5, 0]);
    addBox(group, 0.36, 1.55, 0.38, ax + dir * 0.08, 0.35, 0, pearl, [dir * 0.9, 0.2, 0]);
  });
  // Hip & Legs
  addBox(group, 1.35, 0.4, 0.8, 0, -0.58, 0, joint, [0, -0.25, 0]);
  [-0.46, 0.46].forEach((lx) => {
    addBox(group, 0.46, 1.65, 0.52, lx, -1.62, 0, pearl, [lx > 0 ? 0.25 : -0.25, -0.85, 0]);
    addBox(group, 0.52, 0.24, 0.82, lx, -2.52, 0.15, joint, [lx > 0 ? 0.25 : -0.25, -1.15, 0]);
  });
  group.position.y = 0.25;
  group.scale.setScalar(0.85);
  return group;
}

function buildHydrogenHub() {
  const group = new THREE.Group();
  const darkMetal = makeMat('#1e293b', 0.45, 0.6);
  const tankMat = makeMat('#cbd5e1', 0.22, 0.9);
  const emeraldGlow = makeMat('#34d399', 0.15, 0, { emissive: '#10b981', emissiveIntensity: 1.8 });
  const solarMat = makeMat('#0f172a', 0.2, 0.85, { emissive: '#0284c7', emissiveIntensity: 0.2 });

  // Station Base Pad
  addBox(group, 6.8, 0.24, 4.4, 0, -0.85, 0, darkMetal, [0, -0.5, 0]);
  // 3 Pressurized Hydrogen Storage Cylinders
  [-1.8, -0.7, 0.4].forEach((tx) => {
    addCyl(group, 0.44, 0.44, 2.35, 20, tx, 0.42, -0.8, tankMat, [0, 0, 0], [0, 0.4, -0.6]);
    addCyl(group, 0.46, 0.46, 0.1, 20, tx, 1.0, -0.8, emeraldGlow, [0, 0, 0], [0, 0.5, -0.6]);
  });
  // Electrolyzer & EV Battery Swap Kiosk
  addBox(group, 1.9, 2.2, 1.6, 2.05, 0.35, 0.2, darkMetal, [0.9, 0.25, 0]);
  addBox(group, 1.4, 0.14, 0.08, 2.05, 1.05, 1.02, emeraldGlow, [0.9, 0.25, 0.4]);
  // Overhead Solar Canopy
  addBox(group, 7.2, 0.2, 4.8, 0, 2.65, 0, solarMat, [0, 1.6, 0]);
  [-2.8, 2.8].forEach((px) => {
    addBox(group, 0.24, 3.4, 0.24, px, 0.9, 1.5, tankMat, [px > 0 ? 0.5 : -0.5, 0.2, 0.4]);
    addBox(group, 0.24, 3.4, 0.24, px, 0.9, -1.5, tankMat, [px > 0 ? 0.5 : -0.5, 0.2, -0.4]);
  });
  group.position.y = -0.35;
  return group;
}

function buildFloatingEcocity() {
  const group = new THREE.Group();
  const whiteHull = makeMat('#f1f5f9', 0.35, 0.2);
  const waterMat = makeMat('#0284c7', 0.15, 0.2, { emissive: '#06b6d4', emissiveIntensity: 0.22, transparent: true, opacity: 0.85 });
  const solarMat = makeMat('#0f172a', 0.2, 0.88, { emissive: '#0284c7', emissiveIntensity: 0.2 });
  const greenMat = makeMat('#16a34a', 0.82, 0.0);

  // Calm Ocean Ring Base
  addCyl(group, 4.8, 4.8, 0.2, 36, 0, -0.75, 0, waterMat, [0, 0, 0], [0, -0.8, 0]);
  // Buoyant Composite Pontoon Base
  addCyl(group, 3.25, 3.05, 0.45, 36, 0, -0.45, 0, whiteHull, [0, 0, 0], [0, -0.35, 0]);
  // Outer Terraced Habitat Ring
  const terrace1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.42, 16, 36), whiteHull);
  terrace1.rotation.x = Math.PI / 2;
  terrace1.position.y = 0.2;
  terrace1.userData.basePos = terrace1.position.clone();
  terrace1.userData.explodeOffset = new THREE.Vector3(0, 0.3, 0);
  group.add(terrace1);
  // Greenery Belt
  const greenBelt = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.26, 12, 32), greenMat);
  greenBelt.rotation.x = Math.PI / 2;
  greenBelt.position.y = 0.65;
  greenBelt.userData.basePos = greenBelt.position.clone();
  greenBelt.userData.explodeOffset = new THREE.Vector3(0, 0.8, 0);
  group.add(greenBelt);
  // Elevated Solar Canopy Ring
  const solarRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.55, 6, 36), solarMat);
  solarRing.rotation.x = Math.PI / 2;
  solarRing.scale.set(1, 1, 0.16);
  solarRing.position.y = 1.55;
  solarRing.userData.basePos = solarRing.position.clone();
  solarRing.userData.explodeOffset = new THREE.Vector3(0, 1.9, 0);
  group.add(solarRing);
  // Mooring Anchor Buoys
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    addCyl(group, 0.22, 0.22, 0.18, 12, Math.cos(a) * 4.1, -0.62, Math.sin(a) * 4.1, whiteHull, [0, 0, 0], [Math.cos(a) * 0.6, -0.4, Math.sin(a) * 0.6]);
  }
  return group;
}

function buildIonProbe() {
  const group = new THREE.Group();
  const goldFoil = makeMat('#d97706', 0.26, 0.9);
  const alloyMat = makeMat('#cbd5e1', 0.3, 0.82);
  const solarMat = makeMat('#0f172a', 0.2, 0.88, { emissive: '#0284c7', emissiveIntensity: 0.24 });
  const ionGlow = makeMat('#38bdf8', 0.1, 0, { emissive: '#0ea5e9', emissiveIntensity: 2.5, transparent: true, opacity: 0.82 });

  // Octagonal Spacecraft Bus
  addCyl(group, 1.15, 1.15, 2.2, 8, 0, 0, 0, goldFoil, [0, 0, Math.PI / 2], [0, 0, 0]);
  addCyl(group, 1.18, 1.18, 0.28, 8, 0.9, 0, 0, alloyMat, [0, 0, Math.PI / 2], [0.4, 0, 0]);
  // Large High-Gain Gold Comms Dish
  const dish = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.65, 28, 1, true), goldFoil);
  dish.rotation.z = -Math.PI / 2;
  dish.position.set(1.85, 0, 0);
  dish.material.side = THREE.DoubleSide;
  dish.userData.basePos = dish.position.clone();
  dish.userData.explodeOffset = new THREE.Vector3(1.4, 0, 0);
  group.add(dish);
  // Xenon Ion Thruster + Blue Plume
  addCyl(group, 0.42, 0.56, 0.65, 20, -1.45, 0, 0, alloyMat, [0, 0, Math.PI / 2], [-0.9, 0, 0]);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.3, 20), ionGlow);
  plume.rotation.z = Math.PI / 2;
  plume.position.set(-2.8, 0, 0);
  plume.userData.basePos = plume.position.clone();
  plume.userData.explodeOffset = new THREE.Vector3(-1.4, 0, 0);
  group.add(plume);
  // Twin Solar Wing Arrays
  [-3.2, 3.2].forEach((sz) => {
    addBox(group, 1.65, 0.08, 4.1, 0, 0, sz, solarMat, [0, 0, sz > 0 ? 1.2 : -1.2]);
    addBox(group, 0.14, 0.14, 1.2, 0, 0, sz > 0 ? 1.1 : -1.1, alloyMat, [0, 0, sz > 0 ? 0.5 : -0.5]);
  });
  return group;
}

function buildCarbonCapture() {
  const group = new THREE.Group();
  const housing = makeMat('#e2e8f0', 0.35, 0.35);
  const darkFan = makeMat('#1e293b', 0.5, 0.5);
  const emeraldLed = makeMat('#34d399', 0.15, 0, { emissive: '#10b981', emissiveIntensity: 1.8 });

  // Steel Base Frame
  addBox(group, 5.4, 0.3, 2.8, 0, -1.65, 0, darkFan, [0, -0.7, 0]);
  // Honeycomb Array of 6 Hex Fan Collector Modules (3 cols × 2 rows)
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const mx = -1.65 + c * 1.65;
      const my = -0.55 + r * 1.45;
      addCyl(group, 0.72, 0.72, 1.8, 6, mx, my, 0, housing, [Math.PI / 2, 0, 0], [(c - 1) * 0.5, (r - 0.5) * 0.55, 0]);
      addCyl(group, 0.5, 0.5, 0.12, 18, mx, my, 0.9, darkFan, [Math.PI / 2, 0, 0], [(c - 1) * 0.5, (r - 0.5) * 0.55, 0.85]);
      addBox(group, 0.9, 0.06, 0.06, mx, my + 0.65, 0.92, emeraldLed, [(c - 1) * 0.5, (r - 0.5) * 0.55, 0.85]);
    }
  }
  // CO2 Manifold Collector Pipe
  addCyl(group, 0.22, 0.22, 5.6, 16, 0, 1.65, -0.3, makeMat('#94a3b8', 0.25, 0.88), [0, 0, Math.PI / 2], [0, 1.3, -0.3]);
  return group;
}

export function buildEngineeringModel(engine, colors = {}) {
  if (engine.startsWith('house_')) return buildHouse(engine, colors);
  if (engine.startsWith('car_')) return buildCar(engine, colors);
  if (engine === 'rocket_orbital') return buildRocket(colors);
  if (engine === 'space_habitat') return buildSpaceHabitat();
  if (engine === 'engine_turbine') return buildElectricEngine();
  if (engine === 'fusion_tokamak') return buildFusionTokamak();
  if (engine === 'water_ro') return buildWaterRO();
  if (engine === 'tower_minar') return buildSkyMinarTower();
  if (engine === 'robot_civic') return buildCivicRobot();
  if (engine === 'hydrogen_hub') return buildHydrogenHub();
  if (engine === 'floating_ecocity') return buildFloatingEcocity();
  if (engine === 'ion_probe') return buildIonProbe();
  if (engine === 'carbon_capture') return buildCarbonCapture();
  return buildPCB(engine, colors);
}

export function applyBlueprintMode(group, enabled) {
  group.traverse((child) => {
    if (!child.isMesh) return;
    if (enabled) {
      if (!child.userData.origMaterial) {
        child.userData.origMaterial = child.material;
      }
      child.material = new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        wireframe: true,
        transparent: true,
        opacity: 0.68
      });
    } else if (child.userData.origMaterial) {
      child.material = child.userData.origMaterial;
    }
  });
}

export function setExplodeFactor(group, factor) {
  group.traverse((child) => {
    if (child.userData?.basePos && child.userData?.explodeOffset) {
      child.position.copy(child.userData.basePos).addScaledVector(child.userData.explodeOffset, factor);
    }
  });
}
