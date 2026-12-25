import fs from 'node:fs';
import path from 'node:path';
import {
  generateSpotColorEngraving,
  buildCmykInkscapeSvg
} from '../../web/engraving_core.js';

/**
 * Physically inspired vector rasterizer for Spot-Color pen plots.
 * Supports translucent subtractive overprint (spot_subtractive) and semi-opaque alpha overprint (spot_partition).
 */
function rasterizeSpotPreview(res, outW, outH, channelFilter = null) {
  const { layers, canvasWidthMm, canvasHeightMm, nibMm, spotMode } = res;
  const n = outW * outH;
  const bufR = new Float32Array(n).fill(248 / 255);
  const bufG = new Float32Array(n).fill(244 / 255);
  const bufB = new Float32Array(n).fill(236 / 255);

  const sx = outW / canvasWidthMm;
  const sy = outH / canvasHeightMm;
  const strokeRadPx = Math.max(0.55, (nibMm * sx) * 0.55);
  const isPartition = spotMode === 'spot_partition';

  function stampLayer(layer) {
    const cov = new Float32Array(n);
    const halfR = strokeRadPx;

    for (let p = 0; p < layer.pathsMm.length; p++) {
      const poly = layer.pathsMm[p];
      for (let k = 1; k < poly.length; k++) {
        const x0 = poly[k - 1][0] * sx;
        const y0 = poly[k - 1][1] * sy;
        const x1 = poly[k][0] * sx;
        const y1 = poly[k][1] * sy;
        const minX = Math.max(0, Math.floor(Math.min(x0, x1) - halfR - 1));
        const maxX = Math.min(outW - 1, Math.ceil(Math.max(x0, x1) + halfR + 1));
        const minY = Math.max(0, Math.floor(Math.min(y0, y1) - halfR - 1));
        const maxY = Math.min(outH - 1, Math.ceil(Math.max(y0, y1) + halfR + 1));
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len2 = dx * dx + dy * dy;

        for (let y = minY; y <= maxY; y++) {
          const py = y + 0.5;
          const row = y * outW;
          for (let x = minX; x <= maxX; x++) {
            const px = x + 0.5;
            let t = len2 > 1e-8 ? ((px - x0) * dx + (py - y0) * dy) / len2 : 0;
            if (t < 0) t = 0; else if (t > 1) t = 1;
            const dist = Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
            if (dist < halfR + 0.7) {
              const a = Math.max(0, Math.min(1, halfR + 0.5 - dist));
              const idx = row + x;
              cov[idx] = 1 - (1 - cov[idx]) * (1 - a * 0.90);
            }
          }
        }
      }
    }

    const ir = layer.rgb[0] / 255;
    const ig = layer.rgb[1] / 255;
    const ib = layer.rgb[2] / 255;
    const luma = 0.2126 * ir + 0.7152 * ig + 0.0722 * ib;
    const opacity = luma < 0.2 ? 0.93 : 0.87;

    if (isPartition && !channelFilter) {
      // Semi-opaque pigment pen blend (60% subtractive + 40% opaque cover)
      for (let i = 0; i < n; i++) {
        const a = cov[i] * opacity;
        if (a <= 0) continue;
        const mR = bufR[i] * (1 - a + a * ir);
        const mG = bufG[i] * (1 - a + a * ig);
        const mB = bufB[i] * (1 - a + a * ib);
        const oR = bufR[i] * (1 - a) + ir * a;
        const oG = bufG[i] * (1 - a) + ig * a;
        const oB = bufB[i] * (1 - a) + ib * a;
        bufR[i] = 0.6 * mR + 0.4 * oR;
        bufG[i] = 0.6 * mG + 0.4 * oG;
        bufB[i] = 0.6 * mB + 0.4 * oB;
      }
    } else {
      // Translucent multiplicative subtractive overprint
      for (let i = 0; i < n; i++) {
        const a = cov[i] * opacity;
        if (a <= 0) continue;
        bufR[i] *= (1 - a + a * ir);
        bufG[i] *= (1 - a + a * ig);
        bufB[i] *= (1 - a + a * ib);
      }
    }
  }

  for (const layer of layers) {
    if (channelFilter && layer.key !== channelFilter) continue;
    stampLayer(layer);
  }

  const out = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) {
    out[i * 3]     = Math.max(0, Math.min(255, Math.round(bufR[i] * 255)));
    out[i * 3 + 1] = Math.max(0, Math.min(255, Math.round(bufG[i] * 255)));
    out[i * 3 + 2] = Math.max(0, Math.min(255, Math.round(bufB[i] * 255)));
  }
  return out;
}

// CLI: node spot_cli.mjs <rawRgbPath> <w> <h> <outDir> <jobName> <outW> <outH> <configJson>
const [, , rawRgbPath, wStr, hStr, outDir, jobName, outWStr, outHStr, cfgJson] = process.argv;
const w = parseInt(wStr, 10);
const h = parseInt(hStr, 10);
const outW = parseInt(outWStr, 10);
const outH = parseInt(outHStr, 10);
const rawRgb = fs.readFileSync(rawRgbPath);
const cfg = JSON.parse(cfgJson);

const res = generateSpotColorEngraving(rawRgb, w, h, { ...cfg, channelsPerPixel: 3 });

// Always output ONE merged multi-layer Inkscape SVG (Layer 1..N, Lightest -> Darkest, zero alignment needed!)
const combinedSvg = buildCmykInkscapeSvg(res, { includeRegistration: false });
fs.writeFileSync(path.join(outDir, `${jobName}_combined.svg`), combinedSvg, 'utf8');

// Optional per-plate raster previews for breakdown inspection
if (cfg.exportPlatePreviews) {
  for (const l of res.layers) {
    const plateRgb = rasterizeSpotPreview(res, outW, outH, l.key);
    fs.writeFileSync(path.join(outDir, `${jobName}_plate_${l.key}.rgb`), plateRgb);
  }
}

const previewRgb = rasterizeSpotPreview(res, outW, outH, null);
fs.writeFileSync(path.join(outDir, `${jobName}_preview.rgb`), previewRgb);

const summary = {
  jobName,
  spotMode: res.spotMode,
  palette: res.palette,
  canvasMm: `${res.canvasWidthMm}x${res.canvasHeightMm}`,
  subjectMm: `${res.subjectWidthMm}x${res.subjectHeightMm}`,
  totalPaths: res.stats.totalPaths,
  penDownMeters: res.stats.penDownMeters,
  penUpMeters: res.stats.penUpMeters,
  channels: res.layers.map(l => ({
    key: l.key,
    hex: l.hex,
    label: l.label,
    angleDeg: l.angleDeg,
    paths: l.pathsMm.length,
    penDownMeters: l.stats.penDownMeters
  }))
};
console.log(JSON.stringify(summary));
