import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, RotateCcw, Sparkles, Maximize2 } from 'lucide-react';
import { createTheoryScene } from '../three/scenes.js';

const MODEL_CONTROLS = {
  entanglement: {
    paramALabelEn: 'Distance',
    paramALabelHi: 'दूरी',
    actions: [
      { id: 'measure', labelEn: 'Measure Spin (Collapse!)', labelHi: 'स्पिन मापें' }
    ]
  },
  bloch: {
    paramALabelEn: 'θ Angle',
    paramALabelHi: 'θ कोण',
    paramBLabelEn: 'φ Phase',
    paramBLabelHi: 'φ फ़ेज़',
    actions: [
      { id: 'gateH', labelEn: 'H Gate', labelHi: 'H गेट' },
      { id: 'gateX', labelEn: 'X Flip', labelHi: 'X फ़्लिप' },
      { id: 'gateZ', labelEn: 'Z Phase', labelHi: 'Z फ़ेज़' },
      { id: 'measure', labelEn: 'Measure', labelHi: 'मापें' }
    ]
  },
  dna: {
    paramALabelEn: 'Unzip / Replicate',
    paramALabelHi: 'अनज़िप करें',
    actions: [
      { id: 'mutate', labelEn: 'Highlight Mutation', labelHi: 'म्यूटेशन दिखाएं' }
    ]
  },
  neuron: {
    paramALabelEn: 'Frequency',
    paramALabelHi: 'फ़्रीक्वेंसी',
    actions: [
      { id: 'fire', labelEn: 'Fire Thought Spark', labelHi: 'सिग्नल फ़ायर करें' }
    ]
  },
  neural: {
    paramALabelEn: 'Attention Focus',
    paramALabelHi: 'अटेंशन फ़ोकस',
    actions: [
      { id: 'forward', labelEn: 'Run Forward Pass', labelHi: 'फ़ॉरवर्ड पास चलाएं' }
    ]
  },
  atom: {
    paramALabelEn: 'Energy Shell (n)',
    paramALabelHi: 'एनर्जी शेल (n)',
    actions: [
      { id: 'photon', labelEn: 'Emit Photon', labelHi: 'फ़ोटॉन छोड़ें' }
    ]
  }
};

export default function Theory3DViewer({
  modelType = 'entanglement',
  modelConfig = {},
  lang = 'en',
  compact = false,
  externalTrigger = null
}) {
  const mountRef = useRef(null);
  const controllerRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const initialCamRef = useRef([0, 1.8, 7.6]);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [paramA, setParamA] = useState(0.5);
  const [paramB, setParamB] = useState(0.25);
  const [paramLocked, setParamLocked] = useState(false);
  const [readout, setReadout] = useState('');
  const [webglError, setWebglError] = useState(false);

  const paramsRef = useRef({ speed: 1, paramA: 0.5, paramB: 0.25, paramLocked: false });
  const playingRef = useRef(true);

  useEffect(() => {
    paramsRef.current = { speed, paramA, paramB, paramLocked };
  }, [speed, paramA, paramB, paramLocked]);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  // Reset sensible defaults when switching model
  useEffect(() => {
    setParamLocked(false);
    setReadout('');
    if (modelType === 'dna') setParamA(0.0);
    else if (modelType === 'atom') setParamA(0.45);
    else setParamA(0.55);
  }, [modelType]);

  // Trigger from step-by-step walkthrough
  useEffect(() => {
    if (!externalTrigger || !controllerRef.current) return;
    if (typeof externalTrigger.paramA === 'number') {
      setParamA(externalTrigger.paramA);
      setParamLocked(true);
    }
    if (externalTrigger.action) {
      const res = controllerRef.current.triggerAction?.(externalTrigger.action);
      if (res?.readout) setReadout(res.readout);
    }
  }, [externalTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let frameId;
    let disposed = false;

    try {
      const scene = new THREE.Scene();
      const width = container.clientWidth || 640;
      const height = container.clientHeight || 420;

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      cameraRef.current = camera;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.minDistance = 3.2;
      controls.maxDistance = 15;
      controlsRef.current = controls;

      const sceneCtrl = createTheoryScene(scene, modelType, modelConfig);
      controllerRef.current = sceneCtrl;
      initialCamRef.current = sceneCtrl.cameraPos || [0, 1.8, 7.6];
      camera.position.set(...initialCamRef.current);
      controls.update();

      const handleResize = () => {
        if (!container || disposed) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      let elapsed = 0;

      const animate = () => {
        if (disposed) return;
        frameId = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.05);
        if (playingRef.current) elapsed += delta;
        sceneCtrl.update(elapsed, paramsRef.current);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        controls.dispose();
        renderer.dispose();
      };
    } catch (err) {
      console.error('WebGL init error:', err);
      setWebglError(true);
    }
  }, [modelType, modelConfig?.primaryColor, modelConfig?.accentColor]);

  const handleAction = (actionId) => {
    if (!controllerRef.current) return;
    if (actionId === 'gateH' || actionId === 'gateX' || actionId === 'gateZ' || actionId === 'measure') {
      setParamLocked(false);
    }
    const res = controllerRef.current.triggerAction?.(actionId);
    if (res?.readout) setReadout(res.readout);
  };

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...initialCamRef.current);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleFullscreen = () => {
    const el = mountRef.current?.parentElement;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  const meta = MODEL_CONTROLS[modelType] || MODEL_CONTROLS.atom;
  const isHi = lang === 'hi';

  if (webglError) {
    return (
      <div
        style={{
          height: compact ? 340 : 420,
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          padding: 24,
          background: 'rgba(15, 23, 42, 0.9)',
          color: '#94a3b8'
        }}
      >
        <div>
          <Sparkles size={32} style={{ color: '#22d3ee', marginBottom: 10 }} />
          <p style={{ color: '#f1f5f9', fontWeight: 600 }}>
            {isHi ? '3D व्यूअर लोड नहीं हो सका' : 'Interactive 3D Viewer unavailable on this device'}
          </p>
          <p style={{ fontSize: '0.88rem' }}>
            {isHi ? 'आप नीचे दिया गया पूरा लेख और एनालॉजी पढ़ सकते हैं।' : 'WebGL is disabled or unsupported. You can still read the full bilingual guide below.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? '' : 'viewer-card'}>
      <div
        className={compact ? '' : 'viewer-canvas-wrap'}
        style={compact ? { position: 'relative', width: '100%', height: 390 } : undefined}
      >
        <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

        <div className="viewer-hud-top">
          <div className="hud-pill">
            <span className="pulse-dot" />
            <span>{isHi ? 'घुमाने के लिए ड्रैग करें • ज़ूम करें' : 'Drag to Rotate • Scroll / Pinch to Zoom'}</span>
          </div>
          <div style={{ display: 'flex', gap: 6, pointerEvents: 'auto' }}>
            <button
              className="hud-pill"
              style={{ cursor: 'pointer' }}
              onClick={() => setIsPlaying((p) => !p)}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button className="hud-pill" style={{ cursor: 'pointer' }} onClick={resetCamera} title="Reset Camera">
              <RotateCcw size={14} />
            </button>
            {!compact && (
              <button className="hud-pill" style={{ cursor: 'pointer' }} onClick={handleFullscreen} title="Fullscreen">
                <Maximize2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {!compact && (
        <div className="viewer-controls-bar">
          <div className="control-group">
            {meta.actions.map((act) => (
              <button key={act.id} className="btn btn-primary btn-sm" onClick={() => handleAction(act.id)}>
                <Sparkles size={14} />
                {isHi ? act.labelHi : act.labelEn}
              </button>
            ))}
          </div>

          <div className="control-group">
            <label className="slider-control">
              <span>{isHi ? meta.paramALabelHi : meta.paramALabelEn}</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={paramA}
                onChange={(e) => {
                  setParamA(parseFloat(e.target.value));
                  if (modelType === 'bloch') setParamLocked(true);
                }}
              />
            </label>

            {meta.paramBLabelEn && (
              <label className="slider-control">
                <span>{isHi ? meta.paramBLabelHi : meta.paramBLabelEn}</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={paramB}
                  onChange={(e) => {
                    setParamB(parseFloat(e.target.value));
                    setParamLocked(true);
                  }}
                />
              </label>
            )}

            <label className="slider-control">
              <span>{isHi ? 'गति' : 'Speed'}</span>
              <input
                type="range"
                min="0.2"
                max="2"
                step="0.1"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
              />
            </label>
          </div>

          {readout && <div className="live-readout">{readout}</div>}
        </div>
      )}
    </div>
  );
}
