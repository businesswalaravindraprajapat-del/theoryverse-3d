import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { buildEngineeringModel } from '../three/engineeringScenes.js';
import { buildBlueprintSvg } from './blueprintSvg.js';

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function downloadObjModel(model) {
  const group = buildEngineeringModel(model.modelEngine, model.colors || {});
  const exporter = new OBJExporter();
  const objText = exporter.parse(group);
  triggerDownload(objText, `${model.slug}.obj`, 'text/plain;charset=utf-8');
}

export function downloadBlueprintSvg(model) {
  const svg = buildBlueprintSvg(model);
  triggerDownload(svg, `${model.slug}-blueprint.svg`, 'image/svg+xml;charset=utf-8');
}

export function downloadSpecPackJson(model) {
  const payload = {
    brand: 'TheoryVerse 3D',
    sku: model.sku,
    titleEn: model.titleEn,
    titleHi: model.titleHi,
    version: model.version,
    tier: model.tier,
    category: model.category,
    dimensions: model.dimensions,
    specs: model.specs,
    bom: model.bom,
    blueprintMeta: model.blueprintMeta,
    deliverables: model.deliverables,
    changelog: model.changelog,
    license: model.tier === 'free' ? 'Free Personal & Educational Use' : 'Commercial License (Verify Purchase via UPI)',
    exportedAt: new Date().toISOString()
  };
  triggerDownload(JSON.stringify(payload, null, 2), `${model.slug}-specs-bom.json`, 'application/json;charset=utf-8');
}

export function downloadFreeStarterBundle(model) {
  downloadObjModel(model);
  setTimeout(() => downloadBlueprintSvg(model), 300);
  setTimeout(() => downloadSpecPackJson(model), 600);
}
