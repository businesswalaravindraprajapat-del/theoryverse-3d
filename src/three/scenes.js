import * as THREE from 'three';

function createTextSprite(text, color = '#e2e8f0', bg = 'rgba(7,11,20,0.72)') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(16, 16, 224, 64, 24);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = '700 34px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 49);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.15, 0.43, 1);
  return sprite;
}

function createGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(34,211,238,0.45)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, mid);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function createStarfield(count = 220, radius = 16, color = '#94a3b8') {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * (0.45 + Math.random() * 0.55);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color,
    size: 0.06,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  return new THREE.Points(geo, mat);
}

function setupBaseLighting(scene, primaryHex, accentHex) {
  scene.add(new THREE.AmbientLight('#b8d4ff', 0.65));
  const keyLight = new THREE.DirectionalLight('#ffffff', 1.25);
  keyLight.position.set(5, 6, 7);
  scene.add(keyLight);

  const rimA = new THREE.PointLight(primaryHex, 2.2, 22);
  rimA.position.set(-5, 3, 4);
  scene.add(rimA);

  const rimB = new THREE.PointLight(accentHex, 2.0, 22);
  rimB.position.set(5, -3, -4);
  scene.add(rimB);
}

function buildEntanglement(scene, config) {
  const c1 = config.primaryColor || '#22d3ee';
  const c2 = config.accentColor || '#a78bfa';
  const root = new THREE.Group();
  scene.add(root);

  const glowTex = createGlowTexture('#ffffff', c1);
  const glowTex2 = createGlowTexture('#ffffff', c2);

  // Source crystal at origin
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      emissive: c1,
      emissiveIntensity: 0.8,
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.88
    })
  );
  root.add(crystal);

  const crystalHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending })
  );
  crystalHalo.scale.set(2.1, 2.1, 1);
  root.add(crystalHalo);

  // Particle A & B
  const makeParticle = (color, tex, labelText) => {
    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 32, 32),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.4
      })
    );
    group.add(core);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.025, 16, 64),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
    );
    ring1.rotation.x = Math.PI / 2.2;
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.015, 12, 64),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4 })
    );
    ring2.rotation.y = Math.PI / 3;
    group.add(ring2);

    const spinArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, -0.55, 0),
      1.75,
      new THREE.Color(color).getHex(),
      0.34,
      0.22
    );
    group.add(spinArrow);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending })
    );
    halo.scale.set(2.4, 2.4, 1);
    group.add(halo);

    const label = createTextSprite(labelText, color);
    label.position.set(0, 1.48, 0);
    group.add(label);

    return { group, core, ring1, ring2, spinArrow, halo };
  };

  const pA = makeParticle(c1, glowTex, 'Qubit A');
  const pB = makeParticle(c2, glowTex2, 'Qubit B');
  root.add(pA.group, pB.group);

  // Wave bridge between A and B (2 sinusoidal strands)
  const segments = 96;
  const makeStrand = (color) => {
    const positions = new Float32Array((segments + 1) * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 });
    return new THREE.Line(geo, mat);
  };
  const strand1 = makeStrand(c1);
  const strand2 = makeStrand(c2);
  root.add(strand1, strand2);

  // Flowing photons along bridge
  const photonCount = 36;
  const photonPos = new Float32Array(photonCount * 3);
  const photonGeo = new THREE.BufferGeometry();
  photonGeo.setAttribute('position', new THREE.BufferAttribute(photonPos, 3));
  const photons = new THREE.Points(
    photonGeo,
    new THREE.PointsMaterial({
      color: '#ffffff',
      size: 0.14,
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  root.add(photons);

  // Shockwave pulse mesh for measurements
  const shockA = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.56, 48),
    new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  const shockB = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.56, 48),
    new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  pA.group.add(shockA);
  pB.group.add(shockB);

  let measuredSpin = 1; // +1 means A=UP, B=DOWN; -1 means A=DOWN, B=UP
  let shockTimer = 0;

  return {
    cameraPos: [0, 1.8, 7.6],
    triggerAction: (action) => {
      if (action === 'measure' || action === 'pulse') {
        measuredSpin = Math.random() > 0.5 ? 1 : -1;
        shockTimer = 1.0;
        return {
          measuredSpin,
          readout: measuredSpin === 1 ? 'A: ↑ SPIN UP  |  B: ↓ SPIN DOWN (Instant!)' : 'A: ↓ SPIN DOWN  |  B: ↑ SPIN UP (Instant!)'
        };
      }
      return null;
    },
    update: (t, params) => {
      const speed = params.speed ?? 1;
      const dist = 1.7 + (params.paramA ?? 0.65) * 2.05;
      pA.group.position.x = -dist;
      pB.group.position.x = dist;

      crystal.rotation.y = t * 0.9 * speed;
      crystal.rotation.x = t * 0.4 * speed;
      const pulse = 1 + Math.sin(t * 3.0) * 0.08;
      crystal.scale.setScalar(pulse);

      pA.ring1.rotation.z = t * 1.4 * speed;
      pA.ring2.rotation.x = -t * 1.1 * speed;
      pB.ring1.rotation.z = -t * 1.4 * speed;
      pB.ring2.rotation.x = t * 1.1 * speed;

      const targetDirA = measuredSpin === 1 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, -1, 0);
      const targetDirB = measuredSpin === 1 ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 1, 0);
      pA.spinArrow.setDirection(targetDirA);
      pB.spinArrow.setDirection(targetDirB);
      pA.spinArrow.position.y = measuredSpin === 1 ? -0.55 : 0.55;
      pB.spinArrow.position.y = measuredSpin === 1 ? 0.55 : -0.55;

      const s1 = strand1.geometry.attributes.position.array;
      const s2 = strand2.geometry.attributes.position.array;
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const x = -dist + u * (dist * 2);
        const env = Math.sin(u * Math.PI);
        const wave = Math.sin(u * 14 - t * 3.6 * speed) * 0.55 * env;
        const waveZ = Math.cos(u * 14 - t * 3.6 * speed) * 0.45 * env;
        s1[i * 3] = x;
        s1[i * 3 + 1] = wave;
        s1[i * 3 + 2] = waveZ;
        s2[i * 3] = x;
        s2[i * 3 + 1] = -wave;
        s2[i * 3 + 2] = -waveZ;
      }
      strand1.geometry.attributes.position.needsUpdate = true;
      strand2.geometry.attributes.position.needsUpdate = true;

      const pp = photonGeo.attributes.position.array;
      for (let i = 0; i < photonCount; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        let u = ((i / photonCount) + t * 0.25 * speed * dir) % 1;
        if (u < 0) u += 1;
        const x = -dist + u * (dist * 2);
        const env = Math.sin(u * Math.PI);
        pp[i * 3] = x;
        pp[i * 3 + 1] = Math.sin(u * 12 + t * 3 * dir) * 0.4 * env;
        pp[i * 3 + 2] = Math.cos(u * 12 + t * 3 * dir) * 0.4 * env;
      }
      photonGeo.attributes.position.needsUpdate = true;

      if (shockTimer > 0) {
        shockTimer = Math.max(0, shockTimer - 0.022);
        const scale = 1 + (1 - shockTimer) * 3.2;
        shockA.scale.setScalar(scale);
        shockB.scale.setScalar(scale);
        shockA.material.opacity = shockTimer * 0.9;
        shockB.material.opacity = shockTimer * 0.9;
      } else {
        shockA.material.opacity = 0;
        shockB.material.opacity = 0;
      }

      root.rotation.y = Math.sin(t * 0.25) * 0.14;
    }
  };
}

function buildBloch(scene, config) {
  const c1 = config.primaryColor || '#a78bfa';
  const c2 = config.accentColor || '#22d3ee';
  const root = new THREE.Group();
  scene.add(root);

  const R = 2.05;
  // Glass sphere shell
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(R, 40, 40),
    new THREE.MeshPhysicalMaterial({
      color: '#1e293b',
      emissive: c1,
      emissiveIntensity: 0.12,
      roughness: 0.15,
      metalness: 0.05,
      transparent: true,
      opacity: 0.18,
      depthWrite: false
    })
  );
  root.add(sphere);

  // Equator & meridian rings
  const ringMat = new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.45 });
  const eq = new THREE.Mesh(new THREE.TorusGeometry(R, 0.018, 12, 96), ringMat);
  eq.rotation.x = Math.PI / 2;
  root.add(eq);

  const mer1 = new THREE.Mesh(new THREE.TorusGeometry(R, 0.014, 12, 96), new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.35 }));
  root.add(mer1);

  const mer2 = new THREE.Mesh(new THREE.TorusGeometry(R, 0.014, 12, 96), new THREE.MeshBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.28 }));
  mer2.rotation.y = Math.PI / 2;
  root.add(mer2);

  // Axes
  const axisMat = new THREE.LineBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.55 });
  const makeAxis = (a, b) => {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
    return new THREE.Line(geo, axisMat);
  };
  root.add(makeAxis([0, -2.5, 0], [0, 2.5, 0]));
  root.add(makeAxis([-2.5, 0, 0], [2.5, 0, 0]));
  root.add(makeAxis([0, 0, -2.5], [0, 0, 2.5]));

  // State labels
  const lbl0 = createTextSprite('|0⟩', '#22d3ee'); lbl0.position.set(0, 2.65, 0);
  const lbl1 = createTextSprite('|1⟩', '#fb7185'); lbl1.position.set(0, -2.65, 0);
  const lblPlus = createTextSprite('|+⟩', '#34d399'); lblPlus.position.set(2.65, 0, 0);
  const lblMinus = createTextSprite('|-⟩', '#fbbf24'); lblMinus.position.set(-2.65, 0, 0);
  root.add(lbl0, lbl1, lblPlus, lblMinus);

  // State vector arrow
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), R, new THREE.Color('#fbbf24').getHex(), 0.34, 0.2);
  root.add(arrow);

  const tipGlow = createGlowTexture('#ffffff', '#fbbf24');
  const tipOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#fef08a' })
  );
  const tipHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tipGlow, transparent: true, blending: THREE.AdditiveBlending }));
  tipHalo.scale.set(1.1, 1.1, 1);
  tipOrb.add(tipHalo);
  root.add(tipOrb);

  // Projection line to equator
  const projGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0)]);
  const projLine = new THREE.Line(projGeo, new THREE.LineDashedMaterial({ color: '#22d3ee', dashSize: 0.12, gapSize: 0.08 }));
  root.add(projLine);

  let targetTheta = Math.PI / 2;
  let targetPhi = Math.PI / 4;
  let curTheta = targetTheta;
  let curPhi = targetPhi;

  return {
    cameraPos: [3.2, 2.2, 5.2],
    triggerAction: (action) => {
      if (action === 'gateH') {
        targetTheta = Math.PI / 2;
        targetPhi = 0;
        return { readout: 'Gate H Applied → Superposition |+⟩ (50% |0⟩, 50% |1⟩)' };
      }
      if (action === 'gateX') {
        targetTheta = Math.PI - targetTheta;
        return { readout: 'Gate X (Bit Flip) Applied!' };
      }
      if (action === 'gateZ') {
        targetPhi = (targetPhi + Math.PI) % (Math.PI * 2);
        return { readout: 'Gate Z (Phase Flip) Applied!' };
      }
      if (action === 'measure') {
        const p0 = Math.cos(targetTheta / 2) ** 2;
        const collapsed = Math.random() < p0 ? 0 : 1;
        targetTheta = collapsed === 0 ? 0.02 : Math.PI - 0.02;
        return { readout: `Collapsed → |${collapsed}⟩  (was P(|0⟩)=${Math.round(p0 * 100)}%)` };
      }
      return null;
    },
    update: (t, params) => {
      if (typeof params.paramA === 'number' && params.paramLocked) {
        targetTheta = Math.max(0.02, Math.min(Math.PI - 0.02, params.paramA * Math.PI));
      }
      if (typeof params.paramB === 'number' && params.paramLocked) {
        targetPhi = params.paramB * Math.PI * 2;
      } else {
        targetPhi += 0.008 * (params.speed ?? 1);
      }

      curTheta += (targetTheta - curTheta) * 0.1;
      curPhi += (targetPhi - curPhi) * 0.1;

      const x = Math.sin(curTheta) * Math.cos(curPhi);
      const y = Math.cos(curTheta);
      const z = Math.sin(curTheta) * Math.sin(curPhi);

      arrow.setDirection(new THREE.Vector3(x, y, z).normalize());
      tipOrb.position.set(x * R, y * R, z * R);

      const posAttr = projLine.geometry.attributes.position;
      posAttr.setXYZ(0, x * R, y * R, z * R);
      posAttr.setXYZ(1, x * R, 0, z * R);
      posAttr.needsUpdate = true;
      projLine.computeLineDistances();

      const glow = 0.9 + Math.sin(t * 4) * 0.15;
      tipHalo.scale.set(glow, glow, 1);
    }
  };
}

function buildDNA(scene, config) {
  const c1 = config.primaryColor || '#34d399';
  const c2 = config.accentColor || '#fb7185';
  const root = new THREE.Group();
  scene.add(root);

  const pairs = 26;
  const height = 6.2;
  const baseRadius = 1.25;

  const backboneNodesA = [];
  const backboneNodesB = [];
  const rungs = [];

  const matA = new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.5 });
  const matB = new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.5 });

  const baseColors = [
    ['#22d3ee', '#fbbf24'], // A-T
    ['#34d399', '#fb7185']  // G-C
  ];

  const sphGeo = new THREE.SphereGeometry(0.14, 18, 18);
  const bondGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 12);

  for (let i = 0; i < pairs; i++) {
    const nA = new THREE.Mesh(sphGeo, matA);
    const nB = new THREE.Mesh(sphGeo, matB);
    root.add(nA, nB);
    backboneNodesA.push(nA);
    backboneNodesB.push(nB);

    const pairPalette = baseColors[i % 2];
    const flip = (i * 7) % 3 === 0 ? 1 : 0;
    const matLeft = new THREE.MeshStandardMaterial({ color: pairPalette[flip], emissive: pairPalette[flip], emissiveIntensity: 0.35, roughness: 0.3 });
    const matRight = new THREE.MeshStandardMaterial({ color: pairPalette[1 - flip], emissive: pairPalette[1 - flip], emissiveIntensity: 0.35, roughness: 0.3 });

    const leftBar = new THREE.Mesh(bondGeo, matLeft);
    const rightBar = new THREE.Mesh(bondGeo, matRight);
    root.add(leftBar, rightBar);
    rungs.push({ leftBar, rightBar, baseLeftColor: pairPalette[flip], baseRightColor: pairPalette[1 - flip], idx: i });
  }

  // Backbone connecting tubes (updated via BufferGeometry)
  const lineGeoA = new THREE.BufferGeometry();
  const lineGeoB = new THREE.BufferGeometry();
  lineGeoA.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pairs * 3), 3));
  lineGeoB.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pairs * 3), 3));
  root.add(new THREE.Line(lineGeoA, new THREE.LineBasicMaterial({ color: c1 })));
  root.add(new THREE.Line(lineGeoB, new THREE.LineBasicMaterial({ color: c2 })));

  let mutateIdx = -1;
  let mutateTimer = 0;

  return {
    cameraPos: [0, 0.6, 8.2],
    triggerAction: (action) => {
      if (action === 'mutate') {
        mutateIdx = Math.floor(pairs * 0.3 + Math.random() * pairs * 0.4);
        mutateTimer = 1.0;
        return { readout: `Mutation highlighted at Base Pair #${mutateIdx + 1}` };
      }
      return null;
    },
    update: (t, params) => {
      const speed = params.speed ?? 1;
      const unzip = params.paramA ?? 0.0; // 0 = tightly wound, 1 = unzipped at bottom/top

      root.rotation.y = t * 0.45 * speed;

      const arrA = lineGeoA.attributes.position.array;
      const arrB = lineGeoB.attributes.position.array;

      for (let i = 0; i < pairs; i++) {
        const u = i / (pairs - 1);
        const y = (u - 0.5) * height;
        const twist = u * Math.PI * 3.4;

        // Progressive unzip separation from top downward
        const openAmt = Math.max(0, unzip * 1.4 - (1 - u) * 0.55);
        const r = baseRadius + openAmt * 1.15;

        const pA = new THREE.Vector3(Math.cos(twist) * r, y, Math.sin(twist) * r);
        const pB = new THREE.Vector3(-Math.cos(twist) * r, y, -Math.sin(twist) * r);

        backboneNodesA[i].position.copy(pA);
        backboneNodesB[i].position.copy(pB);
        arrA[i * 3] = pA.x; arrA[i * 3 + 1] = pA.y; arrA[i * 3 + 2] = pA.z;
        arrB[i * 3] = pB.x; arrB[i * 3 + 1] = pB.y; arrB[i * 3 + 2] = pB.z;

        const dir = new THREE.Vector3().subVectors(pB, pA);
        const dist = dir.length();
        const halfLen = Math.max(0.28, (baseRadius * 0.94) - openAmt * 0.15);
        const midA = pA.clone().addScaledVector(dir.clone().normalize(), halfLen * 0.5);
        const midB = pB.clone().addScaledVector(dir.clone().normalize(), -halfLen * 0.5);

        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        const rung = rungs[i];
        rung.leftBar.position.copy(midA);
        rung.leftBar.quaternion.copy(quat);
        rung.leftBar.scale.set(1, halfLen, 1);
        rung.rightBar.position.copy(midB);
        rung.rightBar.quaternion.copy(quat);
        rung.rightBar.scale.set(1, halfLen, 1);

        // Mutation flash
        if (i === mutateIdx && mutateTimer > 0) {
          const glowCol = new THREE.Color('#ff2e63');
          rung.leftBar.material.color.copy(glowCol);
          rung.leftBar.material.emissive.copy(glowCol);
          rung.leftBar.material.emissiveIntensity = 1.6;
          rung.rightBar.material.emissiveIntensity = 1.6;
        } else {
          rung.leftBar.material.color.set(rung.baseLeftColor);
          rung.leftBar.material.emissive.set(rung.baseLeftColor);
          rung.leftBar.material.emissiveIntensity = openAmt > 0.25 ? 0.6 : 0.35;
          rung.rightBar.material.emissiveIntensity = openAmt > 0.25 ? 0.6 : 0.35;
        }

        if (dist > 0.1 && i === mutateIdx && mutateTimer > 0) {
          mutateTimer = Math.max(0, mutateTimer - 0.004);
        }
      }

      lineGeoA.attributes.position.needsUpdate = true;
      lineGeoB.attributes.position.needsUpdate = true;
    }
  };
}

function buildNeuron(scene, config) {
  const c1 = config.primaryColor || '#34d399';
  const c2 = config.accentColor || '#fbbf24';
  const root = new THREE.Group();
  scene.add(root);

  const glowTex = createGlowTexture('#ffffff', c2);

  // Soma (Cell Body)
  const soma = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 3),
    new THREE.MeshPhysicalMaterial({
      color: c1,
      emissive: c1,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78
    })
  );
  soma.position.set(-2.5, 0, 0);
  root.add(soma);

  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#fef08a' })
  );
  soma.add(nucleus);

  // Branching Dendrites
  const dendriteMat = new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.3 });
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const pts = [
      new THREE.Vector3(-2.5, 0, 0),
      new THREE.Vector3(-3.3, Math.sin(angle) * 0.9, Math.cos(angle) * 0.9),
      new THREE.Vector3(-4.2, Math.sin(angle) * 1.5 + (Math.random() - 0.5) * 0.3, Math.cos(angle) * 1.4)
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.065, 8, false), dendriteMat);
    root.add(tube);
  }

  // Main Axon curve
  const axonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.6, 0, 0),
    new THREE.Vector3(-0.3, 0.22, 0.18),
    new THREE.Vector3(1.1, -0.18, -0.15),
    new THREE.Vector3(2.4, 0.05, 0.08),
    new THREE.Vector3(3.15, 0, 0)
  ]);
  const axonMesh = new THREE.Mesh(
    new THREE.TubeGeometry(axonCurve, 48, 0.09, 12, false),
    new THREE.MeshStandardMaterial({ color: '#64748b', emissive: c1, emissiveIntensity: 0.18 })
  );
  root.add(axonMesh);

  // Myelin sheaths
  const sheaths = [];
  [0.18, 0.37, 0.56, 0.75].forEach((u) => {
    const p = axonCurve.getPoint(u);
    const tan = axonCurve.getTangent(u);
    const s = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 0.52, 8, 16),
      new THREE.MeshPhysicalMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.25, roughness: 0.2, transparent: true, opacity: 0.78 })
    );
    s.position.copy(p);
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    root.add(s);
    sheaths.push({ mesh: s, u });
  });

  // Axon terminals
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.0, 0, 0),
      new THREE.Vector3(3.5, Math.sin(angle) * 0.55, Math.cos(angle) * 0.55),
      new THREE.Vector3(3.85, Math.sin(angle) * 0.85, Math.cos(angle) * 0.85)
    ]);
    const term = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 12, 0.055, 8, false), dendriteMat);
    root.add(term);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.5 }));
    bulb.position.set(3.85, Math.sin(angle) * 0.85, Math.cos(angle) * 0.85);
    root.add(bulb);
  }

  // Action potential pulse sprite
  const pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending }));
  pulse.scale.set(1.25, 1.25, 1);
  root.add(pulse);

  // Neurotransmitters in synaptic cleft
  const ntCount = 65;
  const ntPos = new Float32Array(ntCount * 3);
  const ntBase = [];
  for (let i = 0; i < ntCount; i++) {
    const x = 3.9 + Math.random() * 1.1;
    const y = (Math.random() - 0.5) * 2.0;
    const z = (Math.random() - 0.5) * 2.0;
    ntPos[i * 3] = x; ntPos[i * 3 + 1] = y; ntPos[i * 3 + 2] = z;
    ntBase.push({ x, y, z, phase: Math.random() * Math.PI * 2 });
  }
  const ntGeo = new THREE.BufferGeometry();
  ntGeo.setAttribute('position', new THREE.BufferAttribute(ntPos, 3));
  const ntPoints = new THREE.Points(
    ntGeo,
    new THREE.PointsMaterial({ color: c2, size: 0.14, map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  root.add(ntPoints);

  let signalU = 0;
  let burst = 0;

  return {
    cameraPos: [0.3, 1.5, 8.6],
    triggerAction: (action) => {
      if (action === 'fire' || action === 'pulse') {
        signalU = 0.001;
        return { readout: '⚡ Action Potential Fired! (-70mV → +40mV)' };
      }
      return null;
    },
    update: (t, params) => {
      const speed = params.speed ?? 1;
      signalU += 0.012 * speed;
      if (signalU > 1.25) {
        signalU = 0;
        burst = 1.0;
      }
      const clampedU = Math.min(1, signalU);
      const pt = axonCurve.getPoint(clampedU);
      pulse.position.copy(pt);
      const activeScale = signalU < 1 ? 1.1 + Math.sin(t * 20) * 0.25 : 0.4;
      pulse.scale.set(activeScale, activeScale, 1);

      sheaths.forEach((s) => {
        const hit = Math.abs(clampedU - s.u) < 0.08;
        s.mesh.material.emissiveIntensity = hit ? 1.4 : 0.25;
        s.mesh.material.color.set(hit ? '#fef08a' : '#38bdf8');
      });

      const arr = ntGeo.attributes.position.array;
      if (burst > 0) burst = Math.max(0, burst - 0.018);
      for (let i = 0; i < ntCount; i++) {
        const b = ntBase[i];
        arr[i * 3] = b.x + burst * 0.55 + Math.sin(t * 2 + b.phase) * 0.12;
        arr[i * 3 + 1] = b.y + Math.cos(t * 1.7 + b.phase) * 0.15;
        arr[i * 3 + 2] = b.z + Math.sin(t * 1.3 + b.phase) * 0.15;
      }
      ntGeo.attributes.position.needsUpdate = true;

      root.rotation.y = Math.sin(t * 0.25) * 0.14;
      soma.scale.setScalar(1 + Math.sin(t * 2.5) * 0.03);
    }
  };
}

function buildNeural(scene, config) {
  const c1 = config.primaryColor || '#fbbf24';
  const c2 = config.accentColor || '#818cf8';
  const root = new THREE.Group();
  scene.add(root);

  const layerCounts = [5, 7, 7, 4];
  const layerX = [-3.3, -1.1, 1.1, 3.3];
  const layers = [];
  const edges = [];

  const nodeGeo = new THREE.SphereGeometry(0.24, 24, 24);
  layerCounts.forEach((cnt, li) => {
    const col = li === 0 ? '#22d3ee' : li === 3 ? '#34d399' : li === 1 ? c1 : c2;
    const nodes = [];
    for (let i = 0; i < cnt; i++) {
      const y = (i - (cnt - 1) / 2) * 0.85;
      const z = Math.sin(i * 1.4 + li) * 0.45;
      const m = new THREE.Mesh(
        nodeGeo,
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.5 })
      );
      m.position.set(layerX[li], y, z);
      root.add(m);
      nodes.push(m);
    }
    layers.push(nodes);
  });

  // Connect adjacent layers with curved attention links
  for (let li = 0; li < layers.length - 1; li++) {
    const src = layers[li];
    const dst = layers[li + 1];
    src.forEach((a, ai) => {
      dst.forEach((b, bi) => {
        // Keep density crisp & legible
        const weight = ((ai * 3 + bi * 5 + li) % 10) / 10;
        if (weight < 0.38) return;
        const mid = a.position.clone().lerp(b.position, 0.5);
        mid.z += (ai - bi) * 0.08;
        const curve = new THREE.QuadraticBezierCurve3(a.position, mid, b.position);
        const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(16));
        const mat = new THREE.LineBasicMaterial({ color: li === 1 ? c1 : c2, transparent: true, opacity: 0.25 + weight * 0.35 });
        const line = new THREE.Line(geo, mat);
        root.add(line);
        edges.push({ line, weight, layer: li, curve, srcIdx: ai });
      });
    });
  }

  // Flowing token signal particles
  const glowTex = createGlowTexture('#ffffff', c1);
  const pulseCount = 24;
  const pulses = [];
  for (let i = 0; i < pulseCount; i++) {
    const edge = edges[i % edges.length];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending }));
    sp.scale.set(0.38, 0.38, 1);
    root.add(sp);
    pulses.push({ sp, edge, offset: Math.random() });
  }

  let activeToken = 0;
  let waveProgress = -1;

  return {
    cameraPos: [0, 0.8, 9.2],
    triggerAction: (action) => {
      if (action === 'forward') {
        activeToken = (activeToken + 1) % layerCounts[0];
        waveProgress = 0;
        return { readout: `Forward Pass → Focusing on Token #${activeToken + 1} Attention` };
      }
      return null;
    },
    update: (t, params) => {
      const speed = params.speed ?? 1;
      const focus = params.paramA ?? 0.65;

      if (waveProgress >= 0) {
        waveProgress += 0.025 * speed;
        if (waveProgress > 4) waveProgress = -1;
      }

      edges.forEach((e) => {
        const isHot = e.layer === 0 && e.srcIdx === activeToken;
        const baseOp = e.weight * focus * 0.55;
        e.line.material.opacity = isHot ? 0.92 : Math.max(0.08, baseOp);
        e.line.material.color.set(isHot ? '#fef08a' : e.layer === 1 ? c1 : c2);
      });

      layers.forEach((nodes, li) => {
        const waveHit = waveProgress >= 0 && Math.abs(waveProgress - li) < 0.7;
        nodes.forEach((n, ni) => {
          const hotNode = li === 0 && ni === activeToken;
          n.material.emissiveIntensity = waveHit || hotNode ? 1.5 : 0.45;
          n.scale.setScalar(waveHit || hotNode ? 1.25 : 1 + Math.sin(t * 2 + ni + li) * 0.05);
        });
      });

      pulses.forEach((p) => {
        const u = (t * 0.35 * speed + p.offset) % 1;
        p.sp.position.copy(p.edge.curve.getPoint(u));
      });

      root.rotation.y = Math.sin(t * 0.22) * 0.28;
    }
  };
}

function buildAtom(scene, config) {
  const c1 = config.primaryColor || '#22d3ee';
  const c2 = config.accentColor || '#fb7185';
  const root = new THREE.Group();
  scene.add(root);

  // Nucleus cluster
  const nucGroup = new THREE.Group();
  const protonMat = new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.45, roughness: 0.25 });
  const neutronMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', emissive: '#64748b', emissiveIntensity: 0.2, roughness: 0.3 });
  for (let i = 0; i < 14; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 14);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), i % 2 === 0 ? protonMat : neutronMat);
    m.position.set(Math.sin(phi) * Math.cos(theta) * 0.34, Math.cos(phi) * 0.34, Math.sin(phi) * Math.sin(theta) * 0.34);
    nucGroup.add(m);
  }
  root.add(nucGroup);

  // Orbital rings + electrons
  const orbits = [
    { rx: 0.35, ry: 0.2, rz: 0, rad: 1.85, color: c1, speed: 1.5 },
    { rx: 1.15, ry: -0.6, rz: 0.5, rad: 2.35, color: '#a78bfa', speed: -1.1 },
    { rx: -0.8, ry: 0.9, rz: 1.1, rad: 2.85, color: '#34d399', speed: 0.85 }
  ];

  const glowTex = createGlowTexture('#ffffff', c1);
  const electronObjects = orbits.map((o) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(o.rx, o.ry, o.rz);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(o.rad, 0.02, 12, 96),
      new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);

    const e = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), new THREE.MeshBasicMaterial({ color: o.color }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending }));
    halo.scale.set(0.95, 0.95, 1);
    e.add(halo);
    pivot.add(e);
    root.add(pivot);
    return { o, pivot, ring, e };
  });

  // Emitted photon wave ring
  const photonRing = new THREE.Mesh(
    new THREE.RingGeometry(0.4, 0.55, 48),
    new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  root.add(photonRing);
  let photonT = 0;

  return {
    cameraPos: [0, 1.8, 7.6],
    triggerAction: (action) => {
      if (action === 'photon' || action === 'pulse') {
        photonT = 1.0;
        return { readout: '✨ Photon Emitted! Electron jumped energy shells' };
      }
      return null;
    },
    update: (t, params) => {
      const speed = params.speed ?? 1;
      const level = 0.8 + (params.paramA ?? 0.4) * 0.45;
      nucGroup.rotation.y = t * 0.45;
      nucGroup.rotation.x = t * 0.25;

      electronObjects.forEach((eo, i) => {
        const r = eo.o.rad * level;
        eo.ring.scale.setScalar(level);
        const angle = t * eo.o.speed * speed + i * 2.1;
        eo.e.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
      });

      if (photonT > 0) {
        photonT = Math.max(0, photonT - 0.018);
        const s = 1 + (1 - photonT) * 7;
        photonRing.scale.setScalar(s);
        photonRing.material.opacity = photonT * 0.85;
      }
    }
  };
}

export function createTheoryScene(scene, modelType, config = {}) {
  const primary = config.primaryColor || '#22d3ee';
  const accent = config.accentColor || '#a78bfa';

  setupBaseLighting(scene, primary, accent);
  scene.add(createStarfield(220, 18, '#94a3b8'));

  switch (modelType) {
    case 'entanglement':
      return buildEntanglement(scene, config);
    case 'bloch':
      return buildBloch(scene, config);
    case 'dna':
      return buildDNA(scene, config);
    case 'neuron':
      return buildNeuron(scene, config);
    case 'neural':
      return buildNeural(scene, config);
    case 'atom':
    default:
      return buildAtom(scene, config);
  }
}
