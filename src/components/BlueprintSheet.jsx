import React, { useMemo, useState } from 'react';
import { Download, ZoomIn, ZoomOut, Lock, FileCode2 } from 'lucide-react';
import { buildBlueprintSvg } from '../utils/blueprintSvg.js';
import { downloadBlueprintSvg } from '../utils/downloads.js';

export default function BlueprintSheet({ model, lang = 'en', canDownload = false, onUnlockClick, onToast }) {
  const [zoomed, setZoomed] = useState(false);
  const isHi = lang === 'hi';

  const svgMarkup = useMemo(() => buildBlueprintSvg(model), [model]);

  const handleDownload = () => {
    if (!canDownload) {
      onUnlockClick?.();
      return;
    }
    downloadBlueprintSvg(model);
    onToast?.(isHi ? 'ब्लूप्रिंट SVG डाउनलोड शुरू!' : `Downloaded ${model.slug}-blueprint.svg`);
  };

  return (
    <div className="blueprint-sheet-card">
      <div className="blueprint-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FileCode2 size={18} style={{ color: '#38bdf8' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#f0f9ff' }}>
              {isHi ? '2D इंजीनियरिंग ब्लूप्रिंट शीट' : '2D Technical Blueprint Sheet'} — {model.blueprintMeta?.sheetCode || model.sku}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              {isHi
                ? `स्केल ${model.blueprintMeta?.scale || '1:50'} • ${model.blueprintMeta?.revision || model.version}`
                : `Scale ${model.blueprintMeta?.scale || '1:50'} • ${model.blueprintMeta?.revision || model.version}`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setZoomed((z) => !z)}>
            {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
            {zoomed ? (isHi ? 'ज़ूम आउट' : 'Fit View') : (isHi ? 'ज़ूम इन' : 'Inspect')}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${canDownload ? 'btn-primary' : 'btn-support'}`}
            onClick={handleDownload}
          >
            {canDownload ? <Download size={14} /> : <Lock size={14} />}
            {canDownload
              ? isHi ? 'ब्लूप्रिंट SVG डाउनलोड' : 'Download Blueprint (.SVG)'
              : isHi ? `₹${model.priceInr} में अनलॉक करें` : `Unlock Pack (₹${model.priceInr})`}
          </button>
        </div>
      </div>

      <div className={`blueprint-canvas ${zoomed ? 'zoomed' : ''}`}>
        <div
          className="blueprint-svg-wrap"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
        {!canDownload && (
          <div className="blueprint-watermark">
            PREVIEW • {model.sku} • THEORYVERSE 3D
          </div>
        )}
      </div>
    </div>
  );
}
