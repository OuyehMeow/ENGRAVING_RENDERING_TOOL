import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const WEB_DIR = path.resolve(REPO_ROOT, 'web');
const APP_VERSION = '0.3.1';

// Zero-dependency .env loader (does not overwrite existing environment variables)
function loadDotEnv(envPath) {
  try {
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch (_) {}
}

loadDotEnv(path.join(REPO_ROOT, '.env'));

const PORT = parseInt(process.env.PORT || '8000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const rawDataDir =
  process.env.ENGRAVING_DATA_DIR ||
  process.env.DATA_ROOT ||
  process.env.HOST_DATA_DIR ||
  path.join(os.homedir(), 'pen_ink_references');
const DATA_ROOT = path.resolve(REPO_ROOT, rawDataDir);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 50 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, {
      status: 'ok',
      app: 'engraving-plotter-studio',
      version: APP_VERSION,
      data_root: DATA_ROOT,
      workflows: 4,
      color_modes: ['mono', 'cmyk', 'spot']
    });
  }

  if (req.method === 'GET' && urlPath === '/api/exports') {
    try {
      const exportDir = path.join(DATA_ROOT, 'exports');
      if (!fs.existsSync(exportDir)) {
        return sendJson(res, 200, { export_dir: exportDir, files: [] });
      }
      const files = fs.readdirSync(exportDir)
        .filter((f) => f.toLowerCase().endsWith('.svg'))
        .map((f) => {
          const st = fs.statSync(path.join(exportDir, f));
          return { filename: f, bytes: st.size, modified: st.mtime.toISOString() };
        })
        .sort((a, b) => b.modified.localeCompare(a.modified));
      return sendJson(res, 200, { export_dir: exportDir, files });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || 'Failed to list exports' });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/save-export') {
    try {
      const body = await readJsonBody(req);
      const rawName = String(body.filename || 'engraving.svg');
      const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]+/g, '_');
      const finalName = safeName.endsWith('.svg') ? safeName : `${safeName}.svg`;
      const svgText = String(body.svg || '');
      if (!svgText.includes('<svg')) {
        return sendJson(res, 400, { error: 'Invalid SVG content' });
      }
      const exportDir = path.join(DATA_ROOT, 'exports');
      fs.mkdirSync(exportDir, { recursive: true });
      const targetPath = path.join(exportDir, finalName);
      fs.writeFileSync(targetPath, svgText, 'utf8');
      return sendJson(res, 200, {
        status: 'saved',
        filename: finalName,
        saved_path: targetPath,
        bytes: Buffer.byteLength(svgText, 'utf8')
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || 'Failed to save SVG' });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end('Method Not Allowed');
  }

  // Static file serving from web/
  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const resolved = path.resolve(WEB_DIR, relPath);
  if (!resolved.startsWith(WEB_DIR + path.sep) && resolved !== WEB_DIR) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(resolved, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(resolved).pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  const displayHost = HOST === '0.0.0.0' ? 'localhost' : HOST;
  console.log(`Engraving Plotter Studio v${APP_VERSION} ready!`);
  console.log(`  Local URL:  http://${displayHost}:${PORT}`);
  console.log(`  Bind Addr:  http://${HOST}:${PORT}`);
  console.log(`  DATA_ROOT:  ${DATA_ROOT}`);
});
