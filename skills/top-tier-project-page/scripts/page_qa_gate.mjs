#!/usr/bin/env node
/**
 * page_qa_gate.mjs — Zero-dependency Headless Chrome (CDP) 20-Gate Anti-Slop & Visual QA Gate
 * Built for `top-tier-project-page` (v1.0). Requires Node 22+ (native WebSocket/fetch) + Chrome/Edge.
 *
 * Enforces all 20 binary PASS/FAIL gates (A1–F2) from references/anti_slop_20_gates.md:
 *   A1–A5: First-3-Seconds Hero (anchor, opacity>=0.9, no splash preloader, no YT hero, no occlusion/clip)
 *   B1–B4: Typography & Contrast (fluid desktop/mobile H1, tight rhythm, zero #000000 body, offline safe fonts)
 *   C1–C3: Anti-Slop Aesthetics (zero AI-slop gradients/blobs, single-accent restraint, clean hero actions)
 *   D1–D3: Layout & Responsive (zero desktop/mobile overflow, narrow prose + wide breakout, nav + zero Nerfies)
 *   E1–E3: Media & Interactivity (video poster/lazy, zero errors/broken imgs/dead buttons, tabular-nums + BibTeX copy)
 *   F1–F2: Diagram Integration v1.0 (transparent viewBox SVG, zero white patch, no baked "Figure N:", mobile scroll/zoom)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const USAGE = `Usage: node page_qa_gate.mjs [options]

Targets (specify one or more):
  --url <http(s)://...>   Live or localhost URL to audit (repeatable)
  --file <path.html>      Local HTML file to audit (repeatable; served via ephemeral localhost)
  --root <dir>            Optional static root directory for --file targets (auto-inferred if omitted)
  --file-protocol         Load --file directly via file:// instead of ephemeral localhost HTTP

Options:
  --out-dir <dir>         Output directory for JSON + screenshots (default: ./qa_out)
  --out-json <file>       Custom JSON report path (default: <out-dir>/qa_gate_report.json)
  --og-out <file.png>     Capture a 1200x630 OpenGraph social card PNG via Chrome CDP clip
  --wait-ms <ms>          Post-load settle wait in ms (default: 1200)
  --timeout-ms <ms>       Navigation timeout in ms (default: 20000)
  --no-screenshots        Skip saving 1440x900, mid-page, and 390x844 PNG screenshots
  --no-interact           Skip interactive smoke-test clicks (Copy, Benchmark tabs, Theme toggle)
  --no-sandbox            Pass --no-sandbox to Chromium (auto-enabled only in CI or root)
  --strict-soft           Exit non-zero on SOFT gate failures too (default: HARD gates only)
  -h, --help              Show help`;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
};

function parseArgs(argv) {
  const opts = {
    urls: [],
    files: [],
    root: null,
    fileProtocol: false,
    outDir: path.resolve('qa_out'),
    outJson: null,
    ogOut: null,
    waitMs: 1200,
    timeoutMs: 20000,
    noScreenshots: false,
    noInteract: false,
    noSandbox: false,
    strictSoft: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') { console.log(USAGE); process.exit(0); }
    else if (a === '--url') opts.urls.push(argv[++i]);
    else if (a === '--file') opts.files.push(path.resolve(argv[++i]));
    else if (a === '--root') opts.root = path.resolve(argv[++i]);
    else if (a === '--file-protocol') opts.fileProtocol = true;
    else if (a === '--out-dir') opts.outDir = path.resolve(argv[++i]);
    else if (a === '--out-json') opts.outJson = path.resolve(argv[++i]);
    else if (a === '--og-out') opts.ogOut = path.resolve(argv[++i]);
    else if (a === '--wait-ms') opts.waitMs = Number(argv[++i]);
    else if (a === '--timeout-ms') opts.timeoutMs = Number(argv[++i]);
    else if (a === '--no-screenshots') opts.noScreenshots = true;
    else if (a === '--no-interact') opts.noInteract = true;
    else if (a === '--no-sandbox') opts.noSandbox = true;
    else if (a === '--strict-soft') opts.strictSoft = true;
    else if (/^https?:\/\//i.test(a)) opts.urls.push(a);
    else if (a.toLowerCase().endsWith('.html') || a.toLowerCase().endsWith('.htm')) opts.files.push(path.resolve(a));
    else { console.error(`Unknown argument: ${a}\n\n${USAGE}`); process.exit(2); }
  }
  if (!opts.outJson) opts.outJson = path.join(opts.outDir, 'qa_gate_report.json');
  return opts;
}

function slugify(str) {
  return String(str)
    .replace(/^https?:\/\//i, '')
    .replace(/\.html?$/i, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
    .slice(0, 60) || 'page';
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function assertNode22() {
  const major = Number(process.versions.node.split('.')[0]);
  if (!Number.isFinite(major) || major < 22 || typeof globalThis.WebSocket !== 'function') {
    throw new Error(`page_qa_gate.mjs requires Node.js >= 22 (native WebSocket + fetch). Detected: v${process.versions.node}`);
  }
}

async function findBrowser() {
  const envCands = [process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
  let platformCands = [];
  if (process.platform === 'darwin') {
    platformCands = [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    ];
  } else if (process.platform === 'linux') {
    platformCands = [
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      '/usr/bin/microsoft-edge',
    ];
  } else {
    // win32 and other platforms
    platformCands = [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
      path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
      'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      path.join(process.env.LOCALAPPDATA || '', 'Microsoft/Edge/Application/msedge.exe'),
    ];
  }
  for (const p of [...envCands, ...platformCands].filter(Boolean)) {
    try { await fs.access(p); return p; } catch {}
  }
  throw new Error(`Chrome/Chromium/Edge executable not found on ${process.platform}. Set CHROME_PATH.`);
}

function commonAncestorDir(filePaths) {
  if (!filePaths.length) return process.cwd();
  const partsList = filePaths.map((fp) => path.dirname(path.resolve(fp)).split(path.sep));
  const minLen = Math.min(...partsList.map((p) => p.length));
  const shared = [];
  for (let i = 0; i < minLen; i++) {
    const seg = partsList[0][i];
    if (partsList.every((p) => p[i].toLowerCase() === seg.toLowerCase())) shared.push(seg);
    else break;
  }
  let base = shared.join(path.sep) || path.parse(filePaths[0]).root;
  // Walk up one level if all files sit inside a `templates` or `gallery` subfolder so `../assets` resolves
  const leaf = path.basename(base).toLowerCase();
  if (leaf === 'templates' || leaf === 'gallery' || leaf === 'examples') {
    const parent = path.dirname(base);
    if (parent && parent !== base) base = parent;
  }
  return base;
}

async function startStaticServer(rootDir) {
  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url, 'http://127.0.0.1');
      const rel = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
      const full = path.resolve(rootDir, rel);
      const normRoot = path.resolve(rootDir) + path.sep;
      if (full !== path.resolve(rootDir) && !full.toLowerCase().startsWith(normRoot.toLowerCase())) {
        res.writeHead(403); res.end('Forbidden'); return;
      }
      let target = full;
      const st = await fs.stat(target);
      if (st.isDirectory()) target = path.join(target, 'index.html');
      const data = await fs.readFile(target);
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end('Not found');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.closed = false;
  }
  async connect(timeoutMs = 12000) {
    await new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('CDP WebSocket timeout')), timeoutMs);
      this.ws.addEventListener('open', () => { clearTimeout(t); resolve(); }, { once: true });
      this.ws.addEventListener('error', () => { clearTimeout(t); reject(new Error('CDP WebSocket error')); }, { once: true });
    });
    this.ws.addEventListener('close', () => {
      this.closed = true;
      for (const { reject } of this.pending.values()) reject(new Error('CDP closed'));
      this.pending.clear();
    });
    this.ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        for (const cb of this.listeners.get(msg.method) || []) cb(msg.params);
      }
    });
  }
  on(method, cb) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(cb);
  }
  send(method, params = {}, timeoutMs = 20000) {
    if (this.closed) return Promise.reject(new Error('CDP closed'));
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method}`));
        }
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (v) => { clearTimeout(timer); resolve(v); },
        reject: (e) => { clearTimeout(timer); reject(e); },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

async function launchChrome(chromePath, userDataDir, opts = {}) {
  const isCiOrRoot = process.env.CI === 'true' || (typeof process.getuid === 'function' && process.getuid() === 0);
  const args = [
    ...(opts.noSandbox || isCiOrRoot ? ['--no-sandbox', '--disable-setuid-sandbox'] : []),
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--enable-unsafe-swiftshader',
    '--autoplay-policy=no-user-gesture-required',
    '--disable-dev-shm-usage',
    '--lang=en-US',
    'about:blank',
  ];
  const proc = spawn(chromePath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Chrome startup timeout:\n' + stderr)), 25000);
    proc.stderr.on('data', (buf) => {
      stderr += buf.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Chrome exited (${code}):\n${stderr}`)); });
  });
  return { proc, port: Number(new URL(wsUrl).port) };
}

/**
 * Desktop 1440x900 Comprehensive Gate Probe
 */
const DESKTOP_GATE_PROBE = `(async () => {
  if (document.fonts?.ready) {
    try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]); } catch {}
  }

  const cCanvas = document.createElement('canvas');
  cCanvas.width = 1; cCanvas.height = 1;
  const cCtx = cCanvas.getContext('2d', { willReadFrequently: true });
  function parseColor(str) {
    if (!str || str === 'transparent' || str === 'none') return null;
    try {
      cCtx.clearRect(0, 0, 1, 1);
      cCtx.fillStyle = str;
      cCtx.fillRect(0, 0, 1, 1);
      const d = cCtx.getImageData(0, 0, 1, 1).data;
      return { r: d[0], g: d[1], b: d[2], a: Number((d[3] / 255).toFixed(3)) };
    } catch { return null; }
  }
  function rgbHex(c) {
    if (!c) return null;
    const h = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    return '#' + h(c.r) + h(c.g) + h(c.b);
  }
  function lum(c) {
    if (!c) return null;
    const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function contrast(c1, c2) {
    if (!c1 || !c2) return null;
    const l1 = lum(c1), l2 = lum(c2);
    return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  }
  function sat(c) {
    if (!c) return 0;
    const mx = Math.max(c.r, c.g, c.b) / 255, mn = Math.min(c.r, c.g, c.b) / 255;
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function effBg(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseColor(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0.25) return c;
      cur = cur.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }
  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }
  function cleanText(el) { return (el?.innerText || el?.textContent || '').replace(/\\s+/g, ' ').trim(); }
  function median(arr) {
    if (!arr.length) return null;
    const s = [...arr].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : Number(((s[m - 1] + s[m]) / 2).toFixed(1));
  }

  const vpW = window.innerWidth, vpH = window.innerHeight;
  const scrollWidth = document.documentElement.scrollWidth;
  const scrollHeight = document.documentElement.scrollHeight;

  // Hero H1
  const h1s = Array.from(document.querySelectorAll('h1')).filter(el => {
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cleanText(el).length > 0;
  });
  const h1 = h1s[0] || null;
  const h1Cs = h1 ? getComputedStyle(h1) : null;
  const h1Rect = h1 ? h1.getBoundingClientRect() : null;
  const h1Fs = h1Cs ? parseFloat(h1Cs.fontSize) : null;
  const h1Lh = h1Cs ? (h1Cs.lineHeight === 'normal' ? h1Fs * 1.2 : parseFloat(h1Cs.lineHeight)) : null;
  const h1Ls = h1Cs ? (h1Cs.letterSpacing === 'normal' ? 0 : parseFloat(h1Cs.letterSpacing)) : 0;
  const h1Opacity = h1Cs ? Number(h1Cs.opacity) : 0;

  // Hit-test hero H1 center for modal occlusion
  let h1Occluded = false;
  if (h1 && h1Rect && h1Rect.top >= 0 && h1Rect.bottom <= vpH) {
    const hit = document.elementFromPoint(h1Rect.left + h1Rect.width / 2, h1Rect.top + Math.min(20, h1Rect.height / 2));
    if (hit && !h1.contains(hit) && !hit.contains(h1)) {
      const hitCs = getComputedStyle(hit);
      if (['fixed', 'absolute'].includes(hitCs.position) && parseColor(hitCs.backgroundColor)?.a > 0.4) {
        h1Occluded = true;
      }
    }
  }
  const h1Clipped = h1Rect ? (h1Rect.top < -2 || h1Rect.left < -2 || h1Rect.right > vpW + 2) : true;

  // A1: Above-the-fold visual/data anchors & abstract wall check
  const anchorSelectors = 'canvas, video, svg, img, table, .compare-widget, .bench-panel, .findings-rail, .kpi-grid, .spec-card, .hero-canvas-card, .micro-pipeline';
  let maxAnchorArea = 0;
  let totalAnchorArea = 0;
  const anchorTypes = new Set();
  for (const el of Array.from(document.querySelectorAll(anchorSelectors))) {
    if (!isVisible(el) || el.closest('header.site-topbar, nav.topbar-nav')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 60) continue;
    const visH = Math.max(0, Math.min(vpH, r.bottom) - Math.max(0, r.top));
    const visW = Math.max(0, Math.min(vpW, r.right) - Math.max(0, r.left));
    const area = visH * visW;
    if (area >= 12000) {
      maxAnchorArea = Math.max(maxAnchorArea, area);
      totalAnchorArea += area;
      anchorTypes.add(el.tagName.toLowerCase());
    }
  }
  const heroLongParagraphs = Array.from(document.querySelectorAll('p')).filter(p => {
    if (!isVisible(p) || p.closest('header.site-topbar')) return false;
    const r = p.getBoundingClientRect();
    return r.top < vpH && cleanText(p).split(/\\s+/).length >= 130;
  }).length;

  // A2: Hidden/ghosted hero elements (opacity < 0.85 while occupying visible hero geometry)
  const ghostHeroEls = [];
  for (const el of Array.from(document.querySelectorAll('section, h1, h2, p, figure, canvas, aside, .kpi-grid, .bench-panel, .findings-rail'))) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.top >= 0 && r.top < vpH - 40 && r.height >= 30 && r.width >= 100) {
      const op = Number(cs.opacity);
      if (op < 0.85) ghostHeroEls.push({ tag: el.tagName, opacity: op, text: cleanText(el).slice(0, 40) });
    }
  }

  // A3: Full-screen splash preloader overlay
  let splashDetected = false;
  for (const el of Array.from(document.querySelectorAll('div, section, aside'))) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' || cs.display === 'none' || Number(cs.opacity) < 0.1) continue;
    if (el.tagName === 'DIALOG' && !el.open) continue;
    const r = el.getBoundingClientRect();
    if (r.width >= vpW * 0.75 && r.height >= vpH * 0.75) {
      splashDetected = true;
      break;
    }
  }

  // A4: YouTube/Vimeo iframe in hero (top 1200px)
  const badHeroIframes = Array.from(document.querySelectorAll('iframe')).filter(f => {
    const src = (f.getAttribute('src') || '').toLowerCase();
    const y = f.getBoundingClientRect().top + window.scrollY;
    return y < 1200 && /youtube\\.com|youtu\\.be|vimeo\\.com/.test(src);
  }).length;

  // B2/B3/B4: Body paragraph typography, contrast, pure #000000 check, offline font stack
  const EXCL_PROSE = 'header.site-topbar, footer, nav, aside.spec-card, aside.findings-rail, .tldr-card, details, .trace-body, figcaption';
  const strictMainPs = Array.from(document.querySelectorAll('main p, article p')).filter(p =>
    isVisible(p) && !p.closest(EXCL_PROSE) && cleanText(p).length >= 70
  );
  const mainPs = strictMainPs.length ? strictMainPs : Array.from(document.querySelectorAll('section p, p')).filter(p =>
    isVisible(p) && !p.closest(EXCL_PROSE) && cleanText(p).length >= 70
  );
  const repP = mainPs[0] || Array.from(document.querySelectorAll('p')).find(p => isVisible(p) && cleanText(p).length >= 40) || document.body;
  const pCs = getComputedStyle(repP);
  const pFs = parseFloat(pCs.fontSize);
  const pLh = pCs.lineHeight === 'normal' ? pFs * 1.2 : parseFloat(pCs.lineHeight);
  const pCol = parseColor(pCs.color);
  const pBg = effBg(repP);
  const bodyHex = rgbHex(pCol);
  const bodyContrast = contrast(pCol, pBg);

  const SAFE_LOCAL_FONTS = /Helvetica Neue|SF Pro Display|Segoe UI Variable|Segoe UI|PingFang SC|Noto Sans SC|Noto Serif SC|Noto Sans|Noto Serif|Liberation Sans|Liberation Serif|Liberation Mono|Ubuntu|DejaVu Sans|DejaVu Sans Mono|Sitka|Georgia|Cambria|STIX Two Math|Cascadia Code|Cascadia Mono|Consolas|DIN Next LT Pro|Ubuntu Mono/i;
  const hasSafeFontStack = SAFE_LOCAL_FONTS.test(pCs.fontFamily) && (!h1Cs || SAFE_LOCAL_FONTS.test(h1Cs.fontFamily));

  // C1: AI Slop 3-Piece Kit
  const h1ClipText = h1Cs ? (/text/i.test(h1Cs.webkitBackgroundClip || h1Cs.backgroundClip || '') && /gradient/i.test(h1Cs.backgroundImage || '')) : false;
  let neonHeroGradient = false;
  const heroContainer = h1?.closest('section, header, div');
  if (heroContainer) {
    const bgImg = getComputedStyle(heroContainer).backgroundImage || '';
    if (/gradient/i.test(bgImg) && /(purple|magenta|fuchsia|rgb\\(1[2-9]\\d,\\s*\\d{1,2},\\s*2|#[7-9a-f][0-4][0-9a-f]{2}[c-f])/i.test(bgImg)) {
      neonHeroGradient = true;
    }
  }
  let glowBlobs = 0;
  for (const el of Array.from(document.querySelectorAll('div, span')).slice(0, 400)) {
    const cs = getComputedStyle(el);
    const m = (cs.filter || '').match(/blur\\((\\d+(?:\\.\\d+)?)px\\)/i);
    if (m && Number(m[1]) >= 40) {
      const r = el.getBoundingClientRect();
      if (r.width >= 150 && r.height >= 150) glowBlobs++;
    }
  }

  // C2: Neutral Canvas + Single Accent Discipline
  const pageBgCol = effBg(document.body);
  const pageBgSat = sat(pageBgCol);
  const accentHues = new Set();
  for (const el of Array.from(document.querySelectorAll('a.action-btn, button.action-btn, .bench-model-tag, .eyebrow-dot'))) {
    if (!isVisible(el)) continue;
    const c = parseColor(getComputedStyle(el).backgroundColor);
    if (c && c.a > 0.5 && sat(c) > 0.35) {
      // Bucket hue into 30-degree bins
      const r = c.r / 255, g = c.g / 255, b = c.b / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      let h = 0;
      if (d > 0) {
        if (mx === r) h = ((g - b) / d) % 6;
        else if (mx === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h = Math.round(((h * 60) + 360) % 360 / 30);
      }
      accentHues.add(h);
    }
  }

  // C3: Hero Action Bar Count & Emoji Check
  const heroActionBtns = Array.from(document.querySelectorAll('.action-bar a, .action-bar button, .hero-quick-links a, .hero-actions a, .hero-actions button, header.hero a[class*="btn"], section.hero a[class*="btn"]')).filter(el => {
    if (!isVisible(el)) return false;
    return (el.getBoundingClientRect().top + window.scrollY) < 1050;
  });
  const emojiRe = /[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u;
  const heroEmojiBtns = heroActionBtns.filter(b => emojiRe.test(cleanText(b))).length;

  // D2: Prose Median Width & Breakout Ratio
  const proseWidths = mainPs.map(p => Math.round(p.getBoundingClientRect().width)).filter(w => w >= 300 && w <= 1400);
  const proseMedianWidthPx = median(proseWidths);
  const wideMediaEls = Array.from(document.querySelectorAll('.breakout-wide, .breakout-full, figure.figure-stage, .bench-panel, .compare-widget, .cinema-hero, .console-workspace, .hero-canvas-mat, .charts-grid, .cards-grid, .showcase-grid, .gallery-grid'))
    .filter(isVisible)
    .map(el => Math.round(el.getBoundingClientRect().width));
  const maxMediaWidthPx = wideMediaEls.length ? Math.max(...wideMediaEls) : null;
  const breakoutRatio = (proseMedianWidthPx && maxMediaWidthPx) ? Number((maxMediaWidthPx / proseMedianWidthPx).toFixed(2)) : null;

  // D3: Navigation & Zero Nerfies
  const isNerfies = Boolean(document.querySelector('.publication-title, .publication-links, .publication-authors, .interpolation-panel, .hero-body'));
  const hasTopBar = Array.from(document.querySelectorAll('header, nav')).some(el => {
    if (!isVisible(el)) return false;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return ['sticky', 'fixed'].includes(cs.position) && r.height >= 36 && r.height <= 80 && r.width >= vpW * 0.7;
  });
  const hasSideToc = Array.from(document.querySelectorAll('aside.side-toc, [data-toc]')).some(el => {
    if (!isVisible(el)) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 140 && r.width <= 280;
  });

  // E1: Videos
  const videos = Array.from(document.querySelectorAll('video'));
  const videosMissingPoster = videos.filter(v => !v.getAttribute('poster')).length;
  const offscreenUnlazyVideos = videos.filter(v => {
    const y = v.getBoundingClientRect().top + window.scrollY;
    return y > 950 && v.getAttribute('preload') !== 'none' && !v.hasAttribute('data-src');
  }).length;

  // E2: Broken images (ignore lazy/placeholder imgs inside closed <dialog>) & Coming soon buttons
  const imgs = Array.from(document.querySelectorAll('img')).filter(img => !img.closest('dialog:not([open])'));
  const brokenImgs = imgs.filter(img => !img.complete || img.naturalWidth === 0).map(i => i.getAttribute('src'));
  const comingSoonBtns = Array.from(document.querySelectorAll('a, button')).filter(el =>
    isVisible(el) && /coming\\s+soon/i.test(cleanText(el))
  ).length;

  // Render-Check Micro-Gates: (1) Image aspect-ratio distortion <= 0.02, (2) Hidden clipping in overflow-x:hidden, (3) Raw unrendered LaTeX / MathJax errors
  const imgDistortions = [];
  for (const img of imgs) {
    if (!isVisible(img) || !img.complete || img.naturalWidth < 20 || img.naturalHeight < 20) continue;
    const fit = getComputedStyle(img).objectFit || 'fill';
    if (fit === 'cover' || fit === 'contain' || fit === 'scale-down') continue;
    const r = img.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) continue;
    const natAspect = img.naturalWidth / img.naturalHeight;
    const renAspect = r.width / r.height;
    const delta = Math.abs(renAspect - natAspect) / natAspect;
    if (delta > 0.02) {
      imgDistortions.push({ src: (img.getAttribute('src') || '').slice(0, 60), delta: Number(delta.toFixed(3)) });
    }
  }

  const hiddenClippings = [];
  const SKIP_CLIP_SEL = '.compare-stage, .compare-layer, .cinema-hero, .hero-canvas-wrap, .media-tile-stage, .bar-track, .ci-track, .figure-viewport, .bench-table-wrap, pre, code';
  for (const box of Array.from(document.querySelectorAll('div, section, article, aside, p, h1, h2, h3, li, td, th'))) {
    if (!isVisible(box) || box.closest('dialog:not([open]), svg, ' + SKIP_CLIP_SEL)) continue;
    const cs = getComputedStyle(box);
    if (cs.overflowX !== 'hidden') continue;
    if (cs.textOverflow === 'ellipsis') continue;
    // Flag direct text overflow clipped by overflow-x:hidden OR visible text child clipped outside right edge
    if (box.scrollWidth > box.clientWidth + 4 && cleanText(box).length >= 4 && !box.querySelector('.compare-stage, .media-tile-stage, .bench-table-wrap, pre, table, svg, canvas')) {
      hiddenClippings.push(cleanText(box).slice(0, 48));
      continue;
    }
    const br = box.getBoundingClientRect();
    for (const child of Array.from(box.querySelectorAll('h1, h2, h3, p, span, a, button'))) {
      if (!isVisible(child) || child.closest(SKIP_CLIP_SEL)) continue;
      if (getComputedStyle(child).textOverflow === 'ellipsis') continue;
      const cr = child.getBoundingClientRect();
      if (cr.width > 12 && cr.right > br.right + 4 && cleanText(child).length >= 4) {
        hiddenClippings.push(cleanText(child).slice(0, 48));
        break;
      }
    }
    if (hiddenClippings.length >= 6) break;
  }

  const rawMathErrors = [];
  for (const errEl of Array.from(document.querySelectorAll('mjx-merror, .katex-error'))) {
    if (isVisible(errEl)) rawMathErrors.push('math-error-node: ' + cleanText(errEl).slice(0, 40));
  }
  const RAW_DISPLAY_MATH = /(^|[^\\\\])\\$\\$[^$\\n]{2,}\\$\\$|\\\\\\[[^\\]]{2,}\\\\\\]|\\\\begin\\{(?:equation|align|gather|multline)\\*?\\}/;
  const RAW_INLINE_MATH = /(?:^|[\\s(])\\$(?!\\s|\\d[\\d.,]*\\b)[^$\\n]{1,60}?(?:\\\\[a-zA-Z]{2,}|[_^]\\{?[a-zA-Z0-9]+\\}?)[^$\\n]*\\$(?!\\d)/;
  for (const el of Array.from(document.querySelectorAll('p, li, figcaption, td, th, blockquote, h1, h2, h3, dd'))) {
    if (!isVisible(el) || el.closest('code, pre, script, style, svg, math, dialog:not([open])')) continue;
    // Inspect direct text nodes (ignoring nested <code> elements)
    let plain = '';
    for (const n of el.childNodes) {
      if (n.nodeType === 3) plain += n.nodeValue;
      else if (n.nodeType === 1 && !['CODE', 'PRE', 'SCRIPT', 'STYLE', 'SVG', 'MATH'].includes(n.tagName)) {
        plain += ' ' + (n.textContent || '');
      }
    }
    const m = plain.match(RAW_DISPLAY_MATH) || plain.match(RAW_INLINE_MATH);
    if (m) {
      rawMathErrors.push('raw-math: ' + m[0].trim().slice(0, 44));
      if (rawMathErrors.length >= 6) break;
    }
  }

  // E3: Tabular nums & BibTeX copy
  const tables = Array.from(document.querySelectorAll('table')).filter(isVisible);
  const tablesTabular = tables.every(t => /tabular-nums/i.test(getComputedStyle(t).fontVariantNumeric || ''));
  const bodyAllText = cleanText(document.body);
  const hasBibtex = /@(article|inproceedings|misc|techreport)\\s*\\{/i.test(bodyAllText);
  const copyButtons = Array.from(document.querySelectorAll('button')).filter(b => isVisible(b) && /copy/i.test(cleanText(b) + ' ' + (b.getAttribute('aria-label') || '')));

  // F1 & F2: Embedded Diagram SVGs
  const figSvgs = Array.from(document.querySelectorAll('.figure-stage svg'));
  const figIssues = [];
  for (const svg of figSvgs) {
    const vb = svg.getAttribute('viewBox');
    if (!vb) figIssues.push('SVG missing viewBox');
    // Check baked-in outer Figure N: caption
    const bakedCap = Array.from(svg.querySelectorAll('text')).some(t => /^(figure|fig\\.)\\s*\\d+\\s*[:\\-—]/i.test((t.textContent || '').trim()));
    if (bakedCap) figIssues.push('SVG contains baked-in outer "Figure N:" caption');
    // Check white patch on non-white surfaces (warm parchment or dark obsidian)
    const isNonWhiteHost = pageBgCol && (pageBgCol.r < 252 || pageBgCol.g < 252 || pageBgCol.b < 252);
    if (isNonWhiteHost) {
      const backdrop = svg.querySelector('[data-diag-backdrop]');
      if (backdrop) {
        const bf = parseColor(getComputedStyle(backdrop).fill);
        if (bf && bf.a > 0.5 && bf.r >= 253 && bf.g >= 253 && bf.b >= 253) {
          figIssues.push('SVG backdrop renders opaque #FFFFFF white patch on tinted host');
        }
      }
    }
    // Check text clipping outside viewBox (transform local getBBox into root SVG viewBox coordinates)
    if (vb) {
      const [vx, vy, vw, vh] = vb.split(/[\\s,]+/).map(Number);
      const svgCtm = svg.getScreenCTM();
      for (const txt of Array.from(svg.querySelectorAll('text'))) {
        try {
          const bb = txt.getBBox();
          if (bb.width <= 0) continue;
          let minX = bb.x, maxX = bb.x + bb.width, minY = bb.y, maxY = bb.y + bb.height;
          const txtCtm = txt.getScreenCTM();
          if (svgCtm && txtCtm) {
            const m = svgCtm.inverse().multiply(txtCtm);
            const pts = [
              new DOMPoint(bb.x, bb.y).matrixTransform(m),
              new DOMPoint(bb.x + bb.width, bb.y).matrixTransform(m),
              new DOMPoint(bb.x, bb.y + bb.height).matrixTransform(m),
              new DOMPoint(bb.x + bb.width, bb.y + bb.height).matrixTransform(m),
            ];
            minX = Math.min(...pts.map(p => p.x));
            maxX = Math.max(...pts.map(p => p.x));
            minY = Math.min(...pts.map(p => p.y));
            maxY = Math.max(...pts.map(p => p.y));
          }
          if (minX < vx - 6 || maxX > vx + vw + 6 || minY < vy - 6 || maxY > vy + vh + 6) {
            figIssues.push('SVG text clips viewBox: ' + (txt.textContent || '').trim().slice(0, 32));
          }
        } catch {}
      }
    }
  }

  return {
    viewport: { w: vpW, h: vpH, scrollWidth, scrollHeight },
    hero: {
      h1Text: h1 ? cleanText(h1).slice(0, 80) : null,
      h1Fs: h1Fs ? Number(h1Fs.toFixed(2)) : null,
      h1LhRatio: (h1Fs && h1Lh) ? Number((h1Lh / h1Fs).toFixed(2)) : null,
      h1LsPx: Number((h1Ls || 0).toFixed(2)),
      h1Opacity,
      h1Occluded,
      h1Clipped,
      maxAnchorArea: Math.round(maxAnchorArea),
      totalAnchorArea: Math.round(totalAnchorArea),
      anchorTypes: Array.from(anchorTypes),
      heroLongParagraphs,
      ghostHeroEls,
      splashDetected,
      badHeroIframes,
      heroActionBtnCount: heroActionBtns.length,
      heroEmojiBtns,
    },
    typography: {
      bodyFs: Number(pFs.toFixed(2)),
      bodyLhRatio: Number((pLh / pFs).toFixed(2)),
      bodyHex,
      pageBgHex: rgbHex(pageBgCol),
      bodyContrast,
      hasSafeFontStack,
      bodyFontFamily: pCs.fontFamily.slice(0, 120),
    },
    aesthetics: {
      h1ClipText,
      neonHeroGradient,
      glowBlobs,
      pageBgSat: Number(pageBgSat.toFixed(3)),
      accentHueBuckets: accentHues.size,
    },
    layout: {
      horizontalOverflow: scrollWidth > vpW + 2,
      proseMedianWidthPx,
      maxMediaWidthPx,
      breakoutRatio,
      isNerfies,
      hasTopBar,
      hasSideToc,
    },
    media: {
      videoCount: videos.length,
      videosMissingPoster,
      offscreenUnlazyVideos,
      imgCount: imgs.length,
      brokenImgs,
      comingSoonBtns,
      tableCount: tables.length,
      tablesTabular,
      hasBibtex,
      copyButtonCount: copyButtons.length,
    },
    diagrams: {
      figureSvgCount: figSvgs.length,
      figIssues,
    },
    renderChecks: {
      imgDistortions,
      hiddenClippings,
      rawMathErrors,
    },
  };
})()`;

const MOBILE_GATE_PROBE = `(() => {
  const vpW = window.innerWidth;
  const scrollWidth = document.documentElement.scrollWidth;
  const topbarMaxRight = Math.max(0, ...Array.from(document.querySelectorAll('header.site-topbar a, header.site-topbar button')).filter(el => {
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && el.getBoundingClientRect().width > 0;
  }).map(el => Math.round(el.getBoundingClientRect().right)));
  const effOverflow = scrollWidth > vpW + 2 || topbarMaxRight > vpW + 2;
  const h1 = Array.from(document.querySelectorAll('h1')).find(el => {
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && el.getBoundingClientRect().height > 1;
  });
  const h1Rect = h1 ? h1.getBoundingClientRect() : null;
  const h1Fs = h1 ? Number(parseFloat(getComputedStyle(h1).fontSize).toFixed(2)) : null;
  const h1Clipped = h1Rect ? (h1Rect.left < -2 || h1Rect.right > vpW + 2) : false;

  // F2: Wide diagram mobile protection (scrollable viewport or zoom button)
  const wideDiagUnprotected = [];
  for (const stage of Array.from(document.querySelectorAll('.figure-stage'))) {
    const svg = stage.querySelector('svg');
    const vp = stage.querySelector('.figure-viewport');
    if (!svg || !vp) continue;
    const vb = (svg.getAttribute('viewBox') || '').split(/[\\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] / Math.max(1, vb[3]) > 1.8) {
      const ovX = getComputedStyle(vp).overflowX;
      const hasZoom = Boolean(stage.querySelector('.figure-zoom-btn'));
      const svgW = svg.getBoundingClientRect().width;
      if (!((ovX === 'auto' || ovX === 'scroll') && svgW >= 500) && !hasZoom) {
        wideDiagUnprotected.push(svg.getAttribute('aria-label') || 'wide-svg');
      }
    }
  }

  return {
    vpW,
    scrollWidth: Math.max(scrollWidth, topbarMaxRight),
    horizontalOverflow: effOverflow,
    h1Fs,
    h1Clipped,
    wideDiagUnprotected,
  };
})()`;

const INTERACTION_SMOKE_PROBE = `(async () => {
  const checks = {};
  // 1. Copy button test
  const copyBtn = document.querySelector('[data-copy-target], [data-copy-text]');
  if (copyBtn) {
    const before = copyBtn.textContent.trim();
    copyBtn.click();
    await new Promise(r => setTimeout(r, 120));
    checks.copyButtonResponded = copyBtn.textContent.trim() !== before || copyBtn.classList.contains('is-copied');
  }
  // 2. Benchmark Pareto tab test
  const paretoBtn = document.querySelector('[data-view-btn="pareto"]');
  if (paretoBtn) {
    paretoBtn.click();
    await new Promise(r => setTimeout(r, 80));
    const svg = paretoBtn.closest('[data-benchmark]')?.querySelector('.pareto-svg');
    checks.paretoRendered = Boolean(svg && svg.querySelectorAll('.pareto-point').length >= 2);
    // restore Table view
    paretoBtn.closest('[data-benchmark]')?.querySelector('[data-view-btn="table"]')?.click();
  }
  // 3. Theme toggle test
  const themeBtn = document.querySelector('[data-theme-toggle]');
  if (themeBtn) {
    const origTheme = document.documentElement.getAttribute('data-theme');
    themeBtn.click();
    await new Promise(r => setTimeout(r, 80));
    const toggledTheme = document.documentElement.getAttribute('data-theme');
    checks.themeToggled = toggledTheme !== origTheme;
    themeBtn.click(); // restore original
  }
  return checks;
})()`;

function evaluate20Gates(d, m, diag, interactions) {
  const g = [];
  const add = (id, hard, pass, detail) => g.push({ id, severity: hard ? 'HARD' : 'SOFT', status: pass ? 'PASS' : 'FAIL', detail });

  // A. First-3-Seconds Hero
  const a1Pass = d.hero.maxAnchorArea >= 12000 && d.hero.heroLongParagraphs === 0;
  add('A1', true, a1Pass, `aboveFoldAnchor=${d.hero.maxAnchorArea}px² (${d.hero.anchorTypes.join(',') || 'none'}), longHeroP=${d.hero.heroLongParagraphs}`);

  const a2Pass = d.hero.h1Opacity >= 0.9 && d.hero.ghostHeroEls.length === 0;
  add('A2', true, a2Pass, `h1Opacity=${d.hero.h1Opacity}, ghostHeroEls=${d.hero.ghostHeroEls.length}`);

  add('A3', true, !d.hero.splashDetected, `splashOverlay=${d.hero.splashDetected}`);
  add('A4', true, d.hero.badHeroIframes === 0, `youtubeOrVimeoHeroIframes=${d.hero.badHeroIframes}`);
  add('A5', true, !d.hero.h1Occluded && !d.hero.h1Clipped && !m.h1Clipped, `h1Occluded=${d.hero.h1Occluded}, deskClip=${d.hero.h1Clipped}, mobClip=${m.h1Clipped}`);

  // B. Typography & Contrast
  const b1Pass = d.hero.h1Fs >= 30 && d.hero.h1Fs <= 88 && m.h1Fs >= 24 && m.h1Fs <= 44 && m.h1Fs <= d.hero.h1Fs + 0.5;
  add('B1', true, b1Pass, `desktopH1=${d.hero.h1Fs}px, mobileH1=${m.h1Fs}px`);

  const h1TightOk = d.hero.h1Fs < 36 || (d.hero.h1LhRatio >= 0.95 && d.hero.h1LhRatio <= 1.22 && d.hero.h1LsPx < -0.2);
  const bodyOk = d.typography.bodyFs >= 15.5 && d.typography.bodyFs <= 20.5 && d.typography.bodyLhRatio >= 1.45 && d.typography.bodyLhRatio <= 1.80;
  add('B2', true, h1TightOk && bodyOk, `h1Lh=${d.hero.h1LhRatio}, h1Ls=${d.hero.h1LsPx}px, body=${d.typography.bodyFs}px/${d.typography.bodyLhRatio}`);

  const b3Pass = d.typography.bodyHex !== '#000000' && (d.typography.bodyContrast ?? 0) >= 4.5;
  add('B3', true, b3Pass, `bodyHex=${d.typography.bodyHex} on ${d.typography.pageBgHex}, CR=${d.typography.bodyContrast}:1`);

  add('B4', true, d.typography.hasSafeFontStack, `safeOfflineFonts=${d.typography.hasSafeFontStack}`);

  // C. Anti-Slop Aesthetics
  const c1Pass = !d.aesthetics.h1ClipText && !d.aesthetics.neonHeroGradient && d.aesthetics.glowBlobs === 0;
  add('C1', true, c1Pass, `gradientH1=${d.aesthetics.h1ClipText}, neonHeroBg=${d.aesthetics.neonHeroGradient}, glowBlobs=${d.aesthetics.glowBlobs}`);

  const c2Pass = d.aesthetics.pageBgSat < 0.25 && d.aesthetics.accentHueBuckets <= 3;
  add('C2', true, c2Pass, `bgSat=${d.aesthetics.pageBgSat}, accentHueBuckets=${d.aesthetics.accentHueBuckets}`);

  const c3Pass = d.hero.heroActionBtnCount >= 1 && d.hero.heroActionBtnCount <= 5 && d.hero.heroEmojiBtns === 0;
  add('C3', false, c3Pass, `heroActionBtns=${d.hero.heroActionBtnCount}, emojiBtns=${d.hero.heroEmojiBtns}`);

  // D. Layout & Responsive
  add('D1', true, !d.layout.horizontalOverflow && !m.horizontalOverflow, `deskOverflow=${d.layout.horizontalOverflow} (${d.viewport.scrollWidth}/${d.viewport.w}), mobOverflow=${m.horizontalOverflow} (${m.scrollWidth}/${m.vpW})`);

  const d2Pass = (!d.layout.proseMedianWidthPx || (d.layout.proseMedianWidthPx >= 520 && d.layout.proseMedianWidthPx <= 820))
    && ((d.layout.maxMediaWidthPx ?? 0) >= 960)
    && (!d.layout.breakoutRatio || d.layout.breakoutRatio >= 1.30);
  add('D2', true, d2Pass, `prose=${d.layout.proseMedianWidthPx}px, maxMedia=${d.layout.maxMediaWidthPx}px, ratio=${d.layout.breakoutRatio}x`);

  const longNeedNav = d.viewport.scrollHeight <= 4000 || d.layout.hasSideToc || d.layout.hasTopBar;
  add('D3', true, !d.layout.isNerfies && longNeedNav, `isNerfies=${d.layout.isNerfies}, height=${d.viewport.scrollHeight}px, topBar=${d.layout.hasTopBar}, sideToc=${d.layout.hasSideToc}`);

  // E. Media & Interactivity
  const e1Pass = d.media.videosMissingPoster === 0 && d.media.offscreenUnlazyVideos === 0;
  add('E1', true, e1Pass, `videos=${d.media.videoCount}, missingPoster=${d.media.videosMissingPoster}, unlazyOffscreen=${d.media.offscreenUnlazyVideos}`);

  const rc = d.renderChecks || { imgDistortions: [], hiddenClippings: [], rawMathErrors: [] };
  const e2Pass = diag.jsExceptions.length === 0
    && diag.consoleErrors.length === 0
    && diag.failedRequests.length === 0
    && d.media.brokenImgs.length === 0
    && d.media.comingSoonBtns === 0
    && rc.imgDistortions.length === 0
    && rc.hiddenClippings.length === 0
    && rc.rawMathErrors.length === 0;
  add('E2', true, e2Pass, `jsErr=${diag.jsExceptions.length}, consoleErr=${diag.consoleErrors.length}, netFail=${diag.failedRequests.length}, brokenImg=${d.media.brokenImgs.length}, deadBtns=${d.media.comingSoonBtns}, imgDistort=${rc.imgDistortions.length}, hiddenClip=${rc.hiddenClippings.length}, rawMath=${rc.rawMathErrors.length}`);

  const bibCopyOk = !d.media.hasBibtex || (d.media.copyButtonCount > 0 && interactions.copyButtonResponded !== false);
  const e3Pass = d.media.tablesTabular && bibCopyOk;
  add('E3', false, e3Pass, `tablesTabular=${d.media.tablesTabular}, hasBibtex=${d.media.hasBibtex}, copyBtns=${d.media.copyButtonCount}, copyClick=${interactions.copyButtonResponded ?? 'n/a'}`);

  // F. Diagram Integration Hygiene
  add('F1', true, d.diagrams.figIssues.length === 0, `figureSvgs=${d.diagrams.figureSvgCount}, issues=${d.diagrams.figIssues.join('; ') || 'none'}`);
  add('F2', true, m.wideDiagUnprotected.length === 0, `unprotectedWideMobileDiagrams=${m.wideDiagUnprotected.length}`);

  return g;
}

async function auditTarget(port, target, opts, shotsDir) {
  let targetInfo = null;
  let cdp = null;
  const diag = { jsExceptions: [], consoleErrors: [], failedRequests: [] };

  try {
    const tabRes = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
    targetInfo = await tabRes.json();
    cdp = new CDPClient(targetInfo.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    cdp.on('Runtime.exceptionThrown', (p) => {
      const d = p.exceptionDetails || {};
      diag.jsExceptions.push((d.exception?.description || d.text || 'JS exception').slice(0, 180));
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        diag.consoleErrors.push((p.args || []).map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 180));
      }
    });
    cdp.on('Network.loadingFailed', (p) => {
      if (['Stylesheet', 'Script', 'Image', 'Font', 'Document'].includes(p.type)) {
        diag.failedRequests.push(`${p.type}: ${p.errorText || 'failed'}`);
      }
    });

    const loadDone = new Promise((r) => cdp.on('Page.loadEventFired', r));
    const nav = await cdp.send('Page.navigate', { url: target.url }, opts.timeoutMs);
    if (nav?.errorText) throw new Error(`Navigation failed: ${nav.errorText}`);
    await Promise.race([loadDone, sleep(opts.timeoutMs)]);
    await sleep(opts.waitMs);

    const screenshots = { desktop: null, mid: null, mobile: null, og: null };
    if (!opts.noScreenshots) {
      const s1 = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const p1 = path.join(shotsDir, `${target.slug}_1440x900.png`);
      await fs.writeFile(p1, Buffer.from(s1.data, 'base64'));
      screenshots.desktop = p1;
    }

    const deskRes = await cdp.send('Runtime.evaluate', { expression: DESKTOP_GATE_PROBE, returnByValue: true, awaitPromise: true });
    if (deskRes.exceptionDetails) throw new Error(deskRes.exceptionDetails.exception?.description || 'Desktop probe failed');
    const deskData = deskRes.result.value;

    if (opts.ogOut) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
      await cdp.send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
      await sleep(300);
      const sOg = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
      const ogTarget = opts.multiTarget ? opts.ogOut.replace(/\.png$/i, `_${target.slug}.png`) : opts.ogOut;
      await fs.mkdir(path.dirname(ogTarget), { recursive: true });
      await fs.writeFile(ogTarget, Buffer.from(sOg.data, 'base64'));
      screenshots.og = ogTarget;
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      await sleep(200);
    }

    if (!opts.noScreenshots && deskData.viewport.scrollHeight > 1250) {
      await cdp.send('Runtime.evaluate', { expression: 'window.scrollTo(0, 1050)' });
      await sleep(450);
      const sMid = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const pMid = path.join(shotsDir, `${target.slug}_1440x900_mid.png`);
      await fs.writeFile(pMid, Buffer.from(sMid.data, 'base64'));
      screenshots.mid = pMid;
      await cdp.send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
      await sleep(200);
    }

    let interactions = {};
    if (!opts.noInteract) {
      const iRes = await cdp.send('Runtime.evaluate', { expression: INTERACTION_SMOKE_PROBE, returnByValue: true, awaitPromise: true });
      interactions = iRes.result?.value || {};
    }

    // Mobile 390x844
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(500);
    const mobRes = await cdp.send('Runtime.evaluate', { expression: MOBILE_GATE_PROBE, returnByValue: true });
    const mobData = mobRes.result?.value || { vpW: 390, scrollWidth: 390, horizontalOverflow: false, h1Fs: null, h1Clipped: false, wideDiagUnprotected: [] };

    if (!opts.noScreenshots) {
      const sMob = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const pMob = path.join(shotsDir, `${target.slug}_390x844.png`);
      await fs.writeFile(pMob, Buffer.from(sMob.data, 'base64'));
      screenshots.mobile = pMob;
    }

    const gates = evaluate20Gates(deskData, mobData, diag, interactions);
    const hardFails = gates.filter((x) => x.severity === 'HARD' && x.status === 'FAIL');
    const softFails = gates.filter((x) => x.severity === 'SOFT' && x.status === 'FAIL');

    return {
      slug: target.slug,
      label: target.label,
      url: target.url,
      status: hardFails.length === 0 ? (softFails.length === 0 ? 'PASS' : 'PASS_WITH_WARNINGS') : 'FAIL',
      hardPassCount: gates.filter((x) => x.severity === 'HARD' && x.status === 'PASS').length,
      hardTotalCount: gates.filter((x) => x.severity === 'HARD').length,
      softPassCount: gates.filter((x) => x.severity === 'SOFT' && x.status === 'PASS').length,
      softTotalCount: gates.filter((x) => x.severity === 'SOFT').length,
      hardFailures: hardFails,
      softFailures: softFails,
      gates,
      interactions,
      metrics: { desktop: deskData, mobile: mobData, diagnostics: diag },
      screenshots,
    };
  } finally {
    if (cdp) cdp.close();
    if (targetInfo?.id) await fetch(`http://127.0.0.1:${port}/json/close/${targetInfo.id}`).catch(() => {});
  }
}

async function main() {
  assertNode22();
  const opts = parseArgs(process.argv);
  if (!opts.urls.length && !opts.files.length) {
    console.error('Provide at least one --url or --file.\n\n' + USAGE);
    process.exit(2);
  }
  opts.multiTarget = (opts.urls.length + opts.files.length) > 1;

  await fs.mkdir(opts.outDir, { recursive: true });
  const shotsDir = path.join(opts.outDir, 'screenshots');
  if (!opts.noScreenshots) await fs.mkdir(shotsDir, { recursive: true });

  let staticSrv = null;
  const targets = opts.urls.map((u) => ({ slug: slugify(u), label: u, url: u }));

  if (opts.files.length) {
    if (opts.fileProtocol) {
      for (const fp of opts.files) {
        targets.push({ slug: slugify(path.basename(fp)), label: fp, url: pathToFileURL(fp).href });
      }
    } else {
      const rootDir = opts.root || commonAncestorDir(opts.files);
      staticSrv = await startStaticServer(rootDir);
      for (const fp of opts.files) {
        const rel = path.relative(rootDir, fp).split(path.sep).map(encodeURIComponent).join('/');
        targets.push({ slug: slugify(path.basename(fp)), label: fp, url: `${staticSrv.baseUrl}/${rel}` });
      }
    }
  }

  const chromePath = await findBrowser();
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'papermakeup-qa-'));
  const { proc, port } = await launchChrome(chromePath, userDataDir, opts);

  const results = [];
  try {
    for (const t of targets) {
      const res = await auditTarget(port, t, opts, shotsDir);
      results.push(res);
      console.log(`\n[QA GATE] ${res.status} — ${res.slug} (HARD ${res.hardPassCount}/${res.hardTotalCount}, SOFT ${res.softPassCount}/${res.softTotalCount})`);
      for (const g of res.gates) {
        const mark = g.status === 'PASS' ? 'PASS' : 'FAIL';
        if (g.status === 'FAIL' || opts.urls.length + opts.files.length === 1) {
          console.log(`  [${mark}] ${g.id} (${g.severity}): ${g.detail}`);
        }
      }
      if (res.hardFailures.length === 0 && res.softFailures.length === 0) {
        console.log(`  All 20/20 gates PASSED (H1=${res.metrics.desktop.hero.h1Fs}px -> ${res.metrics.mobile.h1Fs}px, CR=${res.metrics.desktop.typography.bodyContrast}:1, prose=${res.metrics.desktop.layout.proseMedianWidthPx}px -> ${res.metrics.desktop.layout.maxMediaWidthPx}px [${res.metrics.desktop.layout.breakoutRatio}x])`);
      }
    }
  } finally {
    try {
      const exited = new Promise((r) => { proc.once('exit', r); setTimeout(r, 1200); });
      proc.kill();
      await exited;
    } catch {}
    if (staticSrv) {
      try {
        staticSrv.server.closeAllConnections?.();
        await new Promise((r) => staticSrv.server.close(r));
      } catch {}
    }
    await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }

  const report = {
    generatedAt: new Date().toISOString(),
    totalPages: results.length,
    passCount: results.filter((r) => r.status === 'PASS' || (!opts.strictSoft && r.status === 'PASS_WITH_WARNINGS')).length,
    results,
  };
  await fs.writeFile(opts.outJson, JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n[page_qa_gate] Saved report -> ${opts.outJson}`);

  const anyFail = results.some((r) => r.hardFailures.length > 0 || (opts.strictSoft && r.softFailures.length > 0));
  process.exitCode = anyFail ? 1 : 0;
}

main().catch((err) => {
  console.error('[page_qa_gate] Fatal error:', err);
  process.exit(1);
});
