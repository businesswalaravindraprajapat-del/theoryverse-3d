import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCw, Layers, Grid3X3, Download, Eye, Maximize2 } from 'lucide-react';
import { buildEngineeringModel, applyBlueprintMode, setExplodeFactor } from '../three/engineeringScenes.js';
import { downloadObjModel } from '../utils/downloads.js';

export default function Engineering3DViewer({ model, lang = 'en', compact = false, allowDownload = false, onToast }) {
  const mountRef = useRef(null);
  const modelGroupRef = useRef(null);
  const controlsRef = useRef(null);
  const [blueprintMode, setBlueprintMode] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [explodeVal, setExplodeVal] = useState(0);

  const isHi = lang === 'hi';

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || (compact ? 320 : 440);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(blueprintMode ? '#041427' : '#090f1d');
    scene.fog = new THREE.Fog(blueprintMode ? '#041427' : '#090f1d', 14, 34);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const isHouse = model.category === 'house';
    camera.position.set(isHouse ? 10.5 : 7.8, isHouse ? 5.8 : 4.2, isHouse ? 10.8 : 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#bae6fd', '#0f172a', 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffffff', 2.1);
    key.position.set(9, 13, 8);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    scene.add(key);

    const rim = new THREE.DirectionalLight(model.colors?.primary || '#22d3ee', 1.25);
    rim.position.set(-8, 6, -9);
    scene.add(rim);

    // Technical Floor Grid
    const grid = new THREE.GridHelper(22, 22, '#0284c7', '#1e293b');
    grid.position.y = -0.82;
    scene.add(grid);

    // Build Procedural 3D Model
    const group = buildEngineeringModel(model.modelEngine, model.colors || {});
    scene.add(group);
    modelGroupRef.current = group;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    controls.minDistance = 3.2;
    controls.maxDistance = 22;
    controls.target.set(0, isHouse ? 1.0 : 0.15, 0);
    controls.update();
    controlsRef.current = controls;

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || (compact ? 320 : 440);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, [model.modelEngine, model.slug, compact]);

  // Sync Blueprint Wireframe Mode
  useEffect(() => {
    if (modelGroupRef.current) {
      applyBlueprintMode(modelGroupRef.current, blueprintMode);
    }
  }, [blueprintMode]);

  // Sync Auto Rotate
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Sync Exploded View Factor
  useEffect(() => {
    if (modelGroupRef.current) {
      setExplodeFactor(modelGroupRef.current, explodeVal);
    }
  }, [explodeVal]);

  const toggleExplode = () => {
    const next = !exploded;
    setExploded(next);
    setExplodeVal(next ? 1 : 0);
  };

  const handleDownloadObj = () => {
    downloadObjModel(model);
    onToast?.(isHi ? `${model.titleHi} (.OBJ) डाउनलोड शुरू!` : `Downloaded ${model.slug}.obj`);
  };

  return (
    <div className={`eng-viewer-wrap ${blueprintMode ? 'is-blueprint' : ''} ${compact ? 'is-compact' : ''}`}>
      <div className="eng-viewer-stage">
        <div className="eng-viewer-canvas" ref={mountRef} />

        {/* Top HUD Status Badge */}
        <div className="eng-viewer-hud-top">
          <span className="hud-pill">
            <span className="pulse-dot" />
            {blueprintMode ? 'BLUEPRINT WIREFRAME' : 'LIVE 3D WEBGL'} • {model.version}
          </span>
          <span className="hud-pill muted">
            <Maximize2 size={11} /> {isHi ? 'ड्रैग करें • ज़ूम करें' : 'Drag to Orbit • Scroll Zoom'}
          </span>
        </div>

        {/* Bottom Interactive Control Bar */}
        <div className="eng-viewer-controls">
          <button
            type="button"
            className={`viewer-btn ${!blueprintMode ? 'active' : ''}`}
            onClick={() => setBlueprintMode(false)}
            title="Realistic 3D Studio View"
          >
            <Eye size={14} /> {isHi ? 'रियलिस्टिक' : 'Realistic'}
          </button>
          <button
            type="button"
            className={`viewer-btn ${blueprintMode ? 'active blueprint' : ''}`}
            onClick={() => setBlueprintMode(true)}
            title="Blueprint Wireframe Mode"
          >
            <Grid3X3 size={14} /> {isHi ? 'ब्लूप्रिंट' : 'Blueprint'}
          </button>
          <button
            type="button"
            className={`viewer-btn ${exploded ? 'active amber' : ''}`}
            onClick={toggleExplode}
            title="Exploded Assembly View"
          >
            <Layers size={14} /> {isHi ? 'एक्सप्लोड' : 'Exploded'}
          </button>
          <button
            type="button"
            className={`viewer-btn ${autoRotate ? 'active' : ''}`}
            onClick={() => setAutoRotate((r) => !r)}
            title="Toggle Auto Rotate"
          >
            <RotateCw size={14} />
          </button>

          {allowDownload && (
            <button type="button" className="viewer-btn export" onClick={handleDownloadObj} title="Export live 3D .OBJ mesh">
              <Download size={14} /> .OBJ
            </button>
          )}
        </div>
      </div>

      {!compact && (
        <div className="eng-explode-slider">
          <span>{isHi ? 'एक्सप्लोड स्तर' : 'Assembly Explode'}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={explodeVal}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              setExplodeVal(v);
              setExploded(v > 0.1);
            }}
          />
          <strong>{Math.round(explodeVal * 100)}%</strong>
        </div>
      )}
    </div>
  );
}
