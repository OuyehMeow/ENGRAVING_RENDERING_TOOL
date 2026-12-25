import assert from 'node:assert/strict';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import {
  generateEngraving,
  buildInkscapeSvg,
  separateRgbToCmyk,
  generateCmykEngraving,
  buildCmykInkscapeSvg,
  extractKMeansPalette,
  prepareSpotPalette,
  generateSpotColorEngraving
} from '../web/engraving_core.js';

// Build synthetic 100x100 color test image (white backdrop + Y, M, B, G, K patches)
const w = 100;
const h = 100;
const rgba = new Uint8Array(w * h * 4);
const gray = new Uint8Array(w * h);

for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let r = 248, g = 248, b = 246;
    if (x > 10 && x < 45 && y > 10 && y < 45) { r = 245; g = 195; b = 15; }
    else if (x >= 55 && x < 90 && y > 10 && y < 45) { r = 215; g = 30; b = 105; }
    else if (x > 10 && x < 45 && y >= 55 && y < 90) { r = 28; g = 90; b = 185; }
    else if (x >= 55 && x < 90 && y >= 55 && y < 90) { r = 38; g = 125; b = 52; }
    else if (x >= 44 && x <= 56 && y >= 44 && y <= 56) { r = 22; g = 20; b = 18; }
    rgba[i * 4] = r;
    rgba[i * 4 + 1] = g;
    rgba[i * 4 + 2] = b;
    rgba[i * 4 + 3] = 255;
    gray[i] = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
  }
}

// 1. Monochrome engraving test
const mono = generateEngraving(gray, w, h, {
  preset: '03_fine_wavy_banknote',
  subjectWidthMm: 70,
  pitchMm: 0.7,
  nibMm: 0.2
});
assert(mono.stats.totalPaths > 20, 'Mono path count too low');
const monoSvg = buildInkscapeSvg(mono);
assert(monoSvg.includes('inkscape:groupmode="layer"'), 'Mono SVG missing Inkscape layers');
console.log(`PASS [1/4] Monochrome engraving (${mono.stats.totalPaths} paths)`);

// 2. Scheme 1 — CMYK 4-plate single merged SVG test
const plates = separateRgbToCmyk(rgba, w, h, { gcr: 0.85, kStart: 0.05 });
assert.equal(plates.Y[0], 255);
assert.equal(plates.K[0], 255);
const cmyk = generateCmykEngraving(rgba, w, h, {
  preset: '03_fine_wavy_banknote',
  cmykMode: 'rosette_dedicated',
  subjectWidthMm: 70,
  pitchMm: 0.7,
  nibMm: 0.2
});
assert.deepEqual(cmyk.layers.map((l) => l.key), ['Y', 'C', 'M', 'K']);
const cmykSvg = buildCmykInkscapeSvg(cmyk, { includeRegistration: false });
const cmykLabels = [...cmykSvg.matchAll(/inkscape:label="([^"]+)"/g)].map((m) => m[1]);
assert.equal(cmykLabels.length, 4, 'CMYK combined SVG should have exactly 4 clean layers');
assert(cmykLabels[0].startsWith('1 - Yellow') && cmykLabels[3].startsWith('4 - Black'));
console.log(`PASS [2/4] Scheme 1 CMYK (${cmyk.stats.totalPaths} paths, 4 clean layers)`);

// 3. Scheme 2 — Spot-Color / Custom Pen Palette (subtractive + partition)
const extracted = extractKMeansPalette(rgba, w, h, 5, { channelsPerPixel: 4 });
assert.equal(extracted.length, 5);
const pens = prepareSpotPalette(extracted);
assert(pens[0].lab[0] >= pens[4].lab[0], 'Spot pens must sort Lightest -> Darkest');
assert.equal(pens[4].angleDeg, 45, 'Darkest spot pen should be assigned 45 deg');

for (const spotMode of ['spot_subtractive', 'spot_partition']) {
  const spot = generateSpotColorEngraving(rgba, w, h, {
    preset: '03_fine_wavy_banknote',
    paletteColors: extracted,
    spotMode,
    subjectWidthMm: 70,
    pitchMm: 0.7,
    nibMm: 0.2
  });
  const spotSvg = buildCmykInkscapeSvg(spot, { includeRegistration: false });
  const labels = [...spotSvg.matchAll(/inkscape:label="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(labels.length, 5, `${spotMode} should emit 5 clean layers`);
  assert(labels[0].startsWith('1 - ') && labels[4].startsWith('5 - '));
}
console.log(`PASS [3/4] Scheme 2 Spot-Color subtractive & partition (5 clean layers)`);

// 4. Local HTTP server /api/health + /api/save-export smoke test
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'engraving-studio-test-'));
const testPort = 18971;
const srv = spawn(process.execPath, ['server/server.mjs'], {
  env: { ...process.env, PORT: String(testPort), HOST: '127.0.0.1', ENGRAVING_DATA_DIR: tmpDir },
  stdio: ['ignore', 'pipe', 'pipe']
});

try {
  await new Promise((resolve) => setTimeout(resolve, 450));
  const healthRes = await fetch(`http://127.0.0.1:${testPort}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.status, 'ok');

  const saveRes = await fetch(`http://127.0.0.1:${testPort}/api/save-export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: 'smoke_test.svg', svg: cmykSvg })
  });
  assert.equal(saveRes.status, 200);
  const saved = await saveRes.json();
  assert(fs.existsSync(saved.saved_path), 'Exported SVG not written to DATA_ROOT/exports');

  const listRes = await fetch(`http://127.0.0.1:${testPort}/api/exports`);
  const listed = await listRes.json();
  assert.equal(listed.files.length, 1);
  console.log(`PASS [4/4] HTTP server v${health.version} (/api/health, /api/save-export, /api/exports)`);
} finally {
  srv.kill();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
