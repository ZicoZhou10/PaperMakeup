#!/usr/bin/env node
/**
 * Deterministic High-Craft Diagram Renderer & Visual QA Harness
 * Zero-dependency Node.js (v22+) + Headless Chrome/Edge via native CDP WebSocket.
 *
 * Capabilities:
 * - Renders HTML or standalone SVG diagrams offline with local/system fonts & native MathML/KaTeX
 * - Auto-measures exact content bounding box (with configurable padding) OR respects explicit artboard WxH
 * - Exports razor-sharp high-DPI PNG (default 3x scale factor), optional vector PDF, and clean standalone SVG
 * - Runs automated layout & visual QA: console/JS/network errors, font resolution, clipped/overflowing text
 *   (HTML, foreignObject, and SVG text-in-box overflow), colliding text labels, out-of-bounds checks,
 *   and pixel-level ink coverage & margin balance verification.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

const USAGE = `Usage: node render_diagram.mjs --input <file.html|file.svg> [options]

Required:
  --input, --target <path>   Input HTML or standalone SVG diagram file

Output Options:
  --out <path>               Output PNG path (default: <stem>.png next to input, or in --out-dir)
  --out-dir <dir>            Output directory for auto-named PNG/PDF/SVG/report artifacts
  --pdf [path]               Export exact-size vector PDF (optional path, or auto <stem>.pdf)
  --svg [path]               Export clean standalone SVG with inlined styles (optional path, or auto <stem>.svg)
  --report <path>            Explicit path for JSON QA report (default: <out-stem>.qa.json)
  --no-report                Do not write .qa.json to disk (still prints JSON summary to stdout)

Artboard & Rendering Options:
  --scale <n>                Device scale factor for high-DPI PNG (default: 3)
  --width <px>               Explicit artboard/viewport width in CSS px (auto-measured if omitted)
  --height <px>              Explicit artboard/viewport height in CSS px (auto-measured if omitted)
  --selector <css>           CSS selector for diagram root element (auto-detected if omitted)
  --crop <mode>              Crop mode: auto | root | content | viewport (default: auto)
  --pad <px>                 Outer margin padding around captured box in CSS px
  --bg <color>               Background color override (e.g. "#ffffff", "#faf9f6", "transparent")
  --transparent              Transparent PNG background
  --wait-ms <ms>             Additional settle delay after load & fonts.ready (default: 300)

QA & Verification Options:
  --strict-offline           Fail QA if any external http(s) network request occurs
  --strict-qa                Fail QA on warnings too (margin imbalance, edge touch, external reqs)
  --min-width-px <px>        Warn if final PNG width is below threshold (default: 1200)
  --serve-dir <dir>          Root directory for local HTTP server (default: parent of input)
  --no-sandbox               Pass --no-sandbox to Chromium (auto-enabled only in CI or root)
  -h, --help                 Show this help message and exit`;

function parseArgs(argv) {
  const opts = {
    input: null,
    out: null,
    outDir: null,
    pdf: false,
    pdfPath: null,
    svg: false,
    svgPath: null,
    reportPath: null,
    writeReport: true,
    scale: 3,
    width: null,
    height: null,
    selector: null,
    crop: 'auto',
    pad: null,
    bg: null,
    transparent: false,
    waitMs: 300,
    strictOffline: false,
    strictQa: false,
    minWidthPx: 1200,
    serveDir: null,
    noSandbox: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    const nextIsVal = () => i + 1 < argv.length && !argv[i + 1].startsWith('--');
    if (a === '-h' || a === '--help') {
      console.log(USAGE);
      process.exit(0);
    } else if (a === '--input' || a === '--target') {
      opts.input = argv[++i];
    } else if (a === '--out') {
      opts.out = argv[++i];
    } else if (a === '--out-dir') {
      opts.outDir = argv[++i];
    } else if (a === '--pdf') {
      opts.pdf = true;
      if (nextIsVal()) opts.pdfPath = argv[++i];
    } else if (a === '--svg') {
      opts.svg = true;
      if (nextIsVal()) opts.svgPath = argv[++i];
    } else if (a === '--report') {
      opts.reportPath = argv[++i];
    } else if (a === '--no-report') {
      opts.writeReport = false;
    } else if (a === '--scale') {
      opts.scale = Number(argv[++i]);
    } else if (a === '--width') {
      opts.width = Number(argv[++i]);
    } else if (a === '--height') {
      opts.height = Number(argv[++i]);
    } else if (a === '--selector') {
      opts.selector = argv[++i];
    } else if (a === '--crop') {
      opts.crop = argv[++i];
    } else if (a === '--pad') {
      opts.pad = Number(argv[++i]);
    } else if (a === '--bg') {
      opts.bg = argv[++i];
      if (opts.bg.toLowerCase() === 'transparent') opts.transparent = true;
    } else if (a === '--transparent') {
      opts.transparent = true;
      opts.bg = 'transparent';
    } else if (a === '--wait-ms') {
      opts.waitMs = Number(argv[++i]);
    } else if (a === '--strict-offline') {
      opts.strictOffline = true;
    } else if (a === '--strict-qa') {
      opts.strictQa = true;
    } else if (a === '--min-width-px') {
      opts.minWidthPx = Number(argv[++i]);
    } else if (a === '--serve-dir') {
      opts.serveDir = argv[++i];
    } else if (a === '--no-sandbox') {
      opts.noSandbox = true;
    } else if (!a.startsWith('-') && !opts.input) {
      opts.input = a;
    } else {
      console.error(`Unknown argument: ${a}\n\n${USAGE}`);
      process.exit(2);
    }
  }

  if (!opts.input) {
    console.error(`Missing required --input <file.html|file.svg>.\n\n${USAGE}`);
    process.exit(2);
  }
  if (!['auto', 'root', 'content', 'viewport'].includes(opts.crop)) {
    console.error(`Invalid --crop "${opts.crop}". Expected: auto | root | content | viewport.`);
    process.exit(2);
  }
  if (!Number.isFinite(opts.scale) || opts.scale <= 0 || opts.scale > 8) {
    console.error(`Invalid --scale "${opts.scale}". Expected number between 0.5 and 8.`);
    process.exit(2);
  }
  return opts;
}

function assertNode22() {
  const major = Number(process.versions.node.split('.')[0]);
  if (!Number.isFinite(major) || major < 22 || typeof globalThis.WebSocket !== 'function') {
    throw new Error(`render_diagram.mjs requires Node.js >= 22 (native WebSocket + fetch). Detected: v${process.versions.node}`);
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
    try {
      await fs.access(p);
      return p;
    } catch {}
  }
  throw new Error(`Could not locate Chrome/Chromium/Edge executable on ${process.platform}. Set CHROME_PATH environment variable.`);
}

function buildSvgWrapperHtml(rawSvg, { explicitWidth, explicitHeight, bg }) {
  const cleaned = rawSvg
    .replace(/^\uFEFF/, '')
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .trim();

  // Extract intrinsic viewBox if width/height are missing on root <svg>
  const svgOpenMatch = cleaned.match(/<svg\b[^>]*>/i);
  let fallbackW = explicitWidth || null;
  let fallbackH = explicitHeight || null;
  if (svgOpenMatch) {
    const tag = svgOpenMatch[0];
    const hasW = /\bwidth\s*=\s*["']\s*[\d.]+/i.test(tag);
    const hasH = /\bheight\s*=\s*["']\s*[\d.]+/i.test(tag);
    const vbMatch = tag.match(/\bviewBox\s*=\s*["']\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*["']/i);
    if (vbMatch) {
      const vbW = Number(vbMatch[3]);
      const vbH = Number(vbMatch[4]);
      if (!hasW && !fallbackW && vbW > 0) fallbackW = vbW;
      if (!hasH && !fallbackH && vbH > 0) {
        fallbackH = fallbackW && vbW > 0 ? Math.round((vbH * fallbackW) / vbW) : vbH;
      }
    }
  }

  const sizeRules = [];
  if (fallbackW) sizeRules.push(`width: ${fallbackW}px;`);
  if (fallbackH) sizeRules.push(`height: ${fallbackH}px;`);
  const bgRule = bg && bg !== 'transparent' ? bg : 'transparent';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>SVG Diagram Render</title>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      background: ${bgRule};
      overflow: visible;
    }
    #__svg_host__ {
      display: inline-block;
      line-height: 0;
      ${sizeRules.join('\n      ')}
    }
    #__svg_host__ > svg {
      display: block;
      width: 100%;
      height: auto;
    }
  </style>
</head>
<body>
  <div id="__svg_host__" data-diagram-wrapper="svg">${cleaned}</div>
</body>
</html>`;
}

async function startStaticServer(rootDir, virtualRoutes = {}) {
  const server = http.createServer(async (req, res) => {
    try {
      const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      if (cleanUrl === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      if (Object.prototype.hasOwnProperty.call(virtualRoutes, cleanUrl)) {
        const { contentType, body } = virtualRoutes[cleanUrl];
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(body);
        return;
      }
      const relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      let filePath = path.resolve(rootDir, relPath);
      const normRoot = path.resolve(rootDir);
      if (!filePath.startsWith(normRoot)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
      const data = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        const cbs = this.listeners.get(msg.method) || [];
        for (const cb of cbs) cb(msg.params);
      }
    });
  }
  on(method, cb) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(cb);
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try {
      this.ws.close();
    } catch {}
  }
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
    '--disable-component-update',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--enable-unsafe-swiftshader',
    'about:blank',
  ];
  const proc = spawn(chromePath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Chrome DevTools startup timeout:\n' + stderr)), 20000);
    proc.stderr.on('data', (buf) => {
      stderr += buf.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}):\n${stderr}`));
    });
  });
  const port = Number(new URL(wsUrl).port);
  return { proc, port };
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function raceTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(resolve, ms);
    timer.unref?.();
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function readPngDimensions(buf) {
  // PNG signature is 8 bytes, followed by IHDR chunk: 4B len, 4B 'IHDR', 4B width, 4B height
  if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) {
    return { width: null, height: null };
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

/**
 * Browser-side script: settles fonts/images, detects diagram root, measures tight content & root
 * bounding boxes, and runs geometry/typography/collision QA checks.
 */
function buildInspectExpression(opts) {
  return `(async () => {
    const cfg = ${JSON.stringify({
      selector: opts.selector,
      crop: opts.crop,
      width: opts.width,
      height: opts.height,
      pad: opts.pad,
      bg: opts.bg,
      transparent: opts.transparent,
    })};

    if (cfg.bg && cfg.bg !== 'transparent') {
      document.documentElement.style.background = cfg.bg;
      if (document.body) document.body.style.background = cfg.bg;
    } else if (cfg.transparent) {
      document.documentElement.style.background = 'transparent';
      if (document.body) document.body.style.background = 'transparent';
      for (const bd of document.querySelectorAll('[data-diag-backdrop]')) {
        bd.setAttribute('fill', 'none');
        bd.style.opacity = '0';
      }
    }

    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch {}
    }
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(imgs.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    const isVisible = (el) => {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest('defs, clipPath, mask, marker, pattern, symbol, script, style, title, desc, template')) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      return true;
    };

    const rectObj = (r) => ({
      x: r.left + window.scrollX,
      y: r.top + window.scrollY,
      width: r.width,
      height: r.height,
      left: r.left + window.scrollX,
      top: r.top + window.scrollY,
      right: r.right + window.scrollX,
      bottom: r.bottom + window.scrollY,
    });

    // 1. Locate root element
    let rootEl = null;
    let rootStrategy = 'body';
    if (cfg.selector) {
      rootEl = document.querySelector(cfg.selector);
      rootStrategy = 'selector:' + cfg.selector;
      if (!rootEl) {
        return { error: 'Selector not found: ' + cfg.selector };
      }
    } else if (document.querySelector('#__svg_host__ > svg')) {
      rootEl = document.querySelector('#__svg_host__ > svg');
      rootStrategy = 'wrapped-svg';
    } else {
      const explicitCandidates = [
        '[data-diagram-root]',
        '.diagram-root',
        '#diagram',
        '.diagram',
        '.artboard',
        '.figure-canvas',
      ];
      for (const sel of explicitCandidates) {
        const el = document.querySelector(sel);
        if (el && isVisible(el)) {
          rootEl = el;
          rootStrategy = 'auto:' + sel;
          break;
        }
      }
      if (!rootEl && document.body) {
        const directChildren = Array.from(document.body.children).filter(
          (c) => !['SCRIPT', 'STYLE', 'LINK', 'META', 'NOSCRIPT'].includes(c.tagName) && isVisible(c)
        );
        if (directChildren.length === 1) {
          rootEl = directChildren[0];
          rootStrategy = 'single-child:' + rootEl.tagName.toLowerCase();
        } else {
          rootEl = document.body;
          rootStrategy = 'body';
        }
      }
    }

    if (cfg.transparent && rootEl && rootEl instanceof HTMLElement) {
      rootEl.style.background = 'transparent';
      for (const child of rootEl.querySelectorAll('.artboard, .canvas, .stage, .outer-mat')) {
        if (child instanceof HTMLElement) child.style.background = 'transparent';
      }
    }

    const rootRect = rectObj(rootEl.getBoundingClientRect());

    // 2. Measure tight visual content bounding box inside rootEl
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const expandBox = (x1, y1, x2, y2) => {
      if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2)) return;
      if (x2 - x1 <= 0 && y2 - y1 <= 0) return;
      if (x1 < minX) minX = x1;
      if (y1 < minY) minY = y1;
      if (x2 > maxX) maxX = x2;
      if (y2 > maxY) maxY = y2;
    };

    const SVG_GRAPHIC_TAGS = new Set([
      'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'image', 'foreignObject', 'use'
    ]);

    const allEls = [rootEl, ...Array.from(rootEl.querySelectorAll('*'))];
    for (const el of allEls) {
      if (!isVisible(el)) continue;
      const isSvg = el instanceof SVGElement;
      const tag = el.tagName.toLowerCase();

      if (isSvg) {
        if (!SVG_GRAPHIC_TAGS.has(tag)) continue;
        const r = rectObj(el.getBoundingClientRect());
        if (r.width === 0 && r.height === 0) continue;
        const cs = getComputedStyle(el);
        const sw = parseFloat(cs.strokeWidth) || 0;
        const hasStroke = cs.stroke && cs.stroke !== 'none' && sw > 0;
        const hasMarker =
          (cs.markerEnd && cs.markerEnd !== 'none') ||
          (cs.markerStart && cs.markerStart !== 'none') ||
          el.hasAttribute('marker-end') ||
          el.hasAttribute('marker-start');
        const extra = (hasStroke ? sw * 0.6 : 0) + (hasMarker ? Math.max(sw * 2.5, 5) : 0);
        expandBox(r.left - extra, r.top - extra, r.right + extra, r.bottom + extra);
      } else {
        if (el === document.body || el === document.documentElement) continue;
        const cs = getComputedStyle(el);
        const hasBg = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
        const hasBgImg = cs.backgroundImage && cs.backgroundImage !== 'none';
        const hasBorder =
          (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') ||
          (parseFloat(cs.borderRightWidth) > 0 && cs.borderRightStyle !== 'none') ||
          (parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none') ||
          (parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none');
        const isMedia = ['img', 'canvas', 'video', 'hr'].includes(tag);
        const hasDirectText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
        if (hasBg || hasBgImg || hasBorder || isMedia || hasDirectText) {
          const r = rectObj(el.getBoundingClientRect());
          if (r.width > 0 || r.height > 0) {
            expandBox(r.left, r.top, r.right, r.bottom);
          }
        }
      }
    }

    const contentRect = Number.isFinite(minX)
      ? { x: minX, y: minY, left: minX, top: minY, right: maxX, bottom: maxY, width: maxX - minX, height: maxY - minY }
      : { ...rootRect };

    // 3. Determine base capture rect before optional outer pad shift
    let baseRect;
    let effectiveCrop = cfg.crop;
    if (cfg.crop === 'viewport' || (cfg.crop === 'auto' && cfg.width && cfg.height)) {
      effectiveCrop = 'viewport';
      const w = cfg.width || Math.ceil(rootRect.width);
      const h = cfg.height || Math.ceil(rootRect.height);
      baseRect = { x: 0, y: 0, left: 0, top: 0, right: w, bottom: h, width: w, height: h };
    } else if (cfg.crop === 'content') {
      baseRect = { ...contentRect };
    } else if (cfg.crop === 'root') {
      baseRect = { ...rootRect };
    } else {
      // auto mode
      if (rootEl !== document.body && rootRect.width > 10 && rootRect.height > 10) {
        effectiveCrop = 'root';
        baseRect = { ...rootRect };
      } else {
        effectiveCrop = 'content';
        baseRect = { ...contentRect };
      }
    }

    const defaultPad = effectiveCrop === 'content' ? 20 : 0;
    const pad = cfg.pad !== null && cfg.pad !== undefined ? cfg.pad : defaultPad;

    return {
      title: document.title,
      rootStrategy,
      rootTag: rootEl.tagName.toLowerCase(),
      rootRect,
      contentRect,
      baseRect,
      effectiveCrop,
      pad,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
    };
  })()`;
}

/**
 * Browser-side QA analyzer run at final capture geometry.
 */
function buildQaExpression(captureRect, selector, transparent = false) {
  return `(async () => {
    const clip = ${JSON.stringify(captureRect)};
    const customSelector = ${JSON.stringify(selector)};
    const isTransparent = ${Boolean(transparent)};

    const isVisible = (el) => {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest('defs, clipPath, mask, marker, pattern, symbol, script, style, title, desc, template')) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      return true;
    };

    const rectObj = (r) => ({
      left: r.left + window.scrollX,
      top: r.top + window.scrollY,
      right: r.right + window.scrollX,
      bottom: r.bottom + window.scrollY,
      width: r.width,
      height: r.height,
    });

    let rootEl = document.body;
    if (customSelector) rootEl = document.querySelector(customSelector) || document.body;
    else if (document.querySelector('#__svg_host__ > svg')) rootEl = document.querySelector('#__svg_host__ > svg');
    else {
      for (const sel of ['[data-diagram-root]', '.diagram-root', '#diagram', '.diagram', '.artboard', '.figure-canvas']) {
        const c = document.querySelector(sel);
        if (c && isVisible(c)) { rootEl = c; break; }
      }
    }

    if (isTransparent && rootEl && rootEl instanceof HTMLElement) {
      rootEl.style.background = 'transparent';
      for (const child of rootEl.querySelectorAll('.artboard, .canvas, .stage, .outer-mat')) {
        if (child instanceof HTMLElement) child.style.background = 'transparent';
      }
    }

    const rootRect = rectObj(rootEl.getBoundingClientRect());
    const artboard = {
      left: clip.x,
      top: clip.y,
      right: clip.x + clip.width,
      bottom: clip.y + clip.height,
      width: clip.width,
      height: clip.height,
    };

    // 1. Font audit
    const usedFonts = new Map();
    const recordFont = (el) => {
      const ff = getComputedStyle(el).fontFamily;
      usedFonts.set(ff, (usedFonts.get(ff) || 0) + 1);
    };
    const loadedFaces = [];
    const failedFaces = [];
    if (document.fonts) {
      for (const f of document.fonts) {
        const entry = { family: f.family, weight: f.weight, style: f.style, status: f.status };
        if (f.status === 'error') failedFaces.push(entry);
        else if (f.status === 'loaded') loadedFaces.push(entry);
      }
    }

    // 2. Collect text boxes & detect clipping/overflow
    const textItems = [];
    const clippedTexts = [];
    const outOfBounds = [];

    // 2a. SVG <text> items
    const svgTexts = Array.from(rootEl.querySelectorAll('svg text, text')).filter((el, idx, arr) => {
      return arr.indexOf(el) === idx && (el instanceof SVGElement) && isVisible(el);
    });

    // Pre-collect candidate SVG node container shapes per <svg>
    const svgBoxes = [];
    for (const boxEl of rootEl.querySelectorAll('rect, polygon, ellipse, circle')) {
      if (!(boxEl instanceof SVGElement) || !isVisible(boxEl)) continue;
      const r = rectObj(boxEl.getBoundingClientRect());
      if (r.width < 20 || r.height < 12) continue;
      // Exclude full-canvas background rects (> 88% width AND > 88% height)
      if (r.width > artboard.width * 0.88 && r.height > artboard.height * 0.88) continue;
      // Only consider shapes with visible fill or stroke
      const cs = getComputedStyle(boxEl);
      const hasFill = cs.fill && cs.fill !== 'none' && cs.fill !== 'transparent' && cs.fillOpacity !== '0';
      const hasStroke = cs.stroke && cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0;
      if (!hasFill && !hasStroke) continue;
      svgBoxes.push({ el: boxEl, rect: r, parent: boxEl.parentElement });
    }

    for (const el of svgTexts) {
      const txt = (el.textContent || '').replace(/\\s+/g, ' ').trim();
      if (!txt) continue;
      recordFont(el);
      const r = rectObj(el.getBoundingClientRect());
      if (r.width <= 0 || r.height <= 0) continue;

      textItems.push({ kind: 'svg-text', text: txt.slice(0, 80), rect: r, el });

      // Check against artboard bounds
      const tol = 2.0;
      if (
        r.left < artboard.left - tol ||
        r.top < artboard.top - tol ||
        r.right > artboard.right + tol ||
        r.bottom > artboard.bottom + tol
      ) {
        clippedTexts.push({
          kind: 'svg_text_outside_artboard',
          text: txt.slice(0, 80),
          rect: r,
          artboard,
        });
      }

      // Check if SVG <text> overflows its enclosing container box inside the same <g>
      const cx = (r.left + r.right) / 2;
      const cy = (r.top + r.bottom) / 2;
      const parentG = el.parentElement;
      if (parentG) {
        // Find tightest sibling shape in same <g> whose box contains the text center
        let bestBox = null;
        let bestArea = Infinity;
        for (const b of svgBoxes) {
          if (b.parent !== parentG) continue;
          // Skip tiny badge/swatch icons (e.g. legend swatch next to text)
          if (cx >= b.rect.left && cx <= b.rect.right && cy >= b.rect.top && cy <= b.rect.bottom) {
            const area = b.rect.width * b.rect.height;
            if (area < bestArea) {
              bestArea = area;
              bestBox = b;
            }
          }
        }
        if (bestBox) {
          const br = bestBox.rect;
          const overL = br.left - r.left;
          const overR = r.right - br.right;
          const overT = br.top - r.top;
          const overB = r.bottom - br.bottom;
          if (overL > 2.5 || overR > 2.5 || overT > 2.5 || overB > 2.5) {
            clippedTexts.push({
              kind: 'svg_text_box_overflow',
              text: txt.slice(0, 80),
              overflowPx: {
                left: Number(Math.max(0, overL).toFixed(1)),
                right: Number(Math.max(0, overR).toFixed(1)),
                top: Number(Math.max(0, overT).toFixed(1)),
                bottom: Number(Math.max(0, overB).toFixed(1)),
              },
              textRect: r,
              boxRect: br,
            });
          }
        }
      }
    }

    // 2b. HTML text elements (including inside SVG foreignObject)
    const INLINE_TAGS = new Set([
      'span', 'b', 'strong', 'i', 'em', 'u', 'small', 'mark', 'code', 'sub', 'sup', 'a', 'abbr', 'kbd', 'var',
      'math', 'mi', 'mo', 'mn', 'mtext', 'mrow', 'mfrac', 'msup', 'msub', 'msubsup', 'msqrt', 'mroot', 'mover', 'munder', 'mtable', 'mtr', 'mtd'
    ]);

    const htmlTextContainers = new Set();
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.textContent || !node.textContent.trim()) continue;
      let parent = node.parentElement;
      if (!parent || (parent instanceof SVGElement)) continue;
      if (!isVisible(parent)) continue;
      recordFont(parent);
      // Treat <math> as a single atomic text unit so internal MathML tokens never collide
      const mathRoot = parent.closest('math');
      if (mathRoot && rootEl.contains(mathRoot)) {
        htmlTextContainers.add(mathRoot);
        continue;
      }
      // Ascend past pure inline formatting tags to the owning text block/chip/cell
      while (
        parent.parentElement &&
        parent !== rootEl &&
        !(parent.parentElement instanceof SVGElement) &&
        INLINE_TAGS.has(parent.tagName.toLowerCase()) &&
        getComputedStyle(parent).display === 'inline'
      ) {
        parent = parent.parentElement;
      }
      htmlTextContainers.add(parent);
    }

    for (const el of htmlTextContainers) {
      if (!isVisible(el)) continue;
      const txt = (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim();
      if (!txt) continue;

      // Measure tight bounding box of actual text nodes inside this container
      const range = document.createRange();
      range.selectNodeContents(el);
      const rr = rectObj(range.getBoundingClientRect());
      const er = rectObj(el.getBoundingClientRect());
      const box = rr.width > 0 && rr.height > 0 ? rr : er;
      if (box.width > 0 && box.height > 0) {
        textItems.push({ kind: 'html-text', text: txt.slice(0, 80), rect: box, el });
      }

      // Check element scroll overflow (clipped box)
      const cs = getComputedStyle(el);
      const clipsX = ['hidden', 'clip', 'scroll', 'auto'].includes(cs.overflowX) || cs.textOverflow === 'ellipsis';
      const clipsY = ['hidden', 'clip', 'scroll', 'auto'].includes(cs.overflowY);
      if (clipsX && el.scrollWidth > el.clientWidth + 2) {
        clippedTexts.push({
          kind: 'html_horizontal_overflow',
          text: txt.slice(0, 80),
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          rect: er,
        });
      }
      if (clipsY && el.scrollHeight > el.clientHeight + 2) {
        clippedTexts.push({
          kind: 'html_vertical_overflow',
          text: txt.slice(0, 80),
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          rect: er,
        });
      }
      // Check against nearest clipping ancestor
      let anc = el.parentElement;
      while (anc && anc !== document.documentElement) {
        const acs = getComputedStyle(anc);
        if (['hidden', 'clip'].includes(acs.overflowX) || ['hidden', 'clip'].includes(acs.overflowY)) {
          const ar = rectObj(anc.getBoundingClientRect());
          if (
            (['hidden', 'clip'].includes(acs.overflowX) && (box.left < ar.left - 2 || box.right > ar.right + 2)) ||
            (['hidden', 'clip'].includes(acs.overflowY) && (box.top < ar.top - 2 || box.bottom > ar.bottom + 2))
          ) {
            clippedTexts.push({
              kind: 'html_clipped_by_ancestor',
              text: txt.slice(0, 80),
              textRect: box,
              ancestorRect: ar,
              ancestorTag: anc.tagName.toLowerCase(),
            });
            break;
          }
        }
        anc = anc.parentElement;
      }

      // Check against artboard bounds
      if (
        box.left < artboard.left - 2 ||
        box.top < artboard.top - 2 ||
        box.right > artboard.right + 2 ||
        box.bottom > artboard.bottom + 2
      ) {
        clippedTexts.push({
          kind: 'html_text_outside_artboard',
          text: txt.slice(0, 80),
          rect: box,
          artboard,
        });
      }
    }

    // Check SVG <foreignObject> overflow explicitly
    for (const fo of rootEl.querySelectorAll('foreignObject')) {
      if (!isVisible(fo)) continue;
      const foRect = rectObj(fo.getBoundingClientRect());
      for (const child of fo.children) {
        if (child.scrollWidth > foRect.width + 2 || child.scrollHeight > foRect.height + 2) {
          clippedTexts.push({
            kind: 'foreignObject_overflow',
            text: (child.innerText || child.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 80),
            scrollWidth: child.scrollWidth,
            scrollHeight: child.scrollHeight,
            boxWidth: Number(foRect.width.toFixed(1)),
            boxHeight: Number(foRect.height.toFixed(1)),
          });
        }
      }
    }

    // 3. Pairwise colliding text label detector
    const collidingLabels = [];
    for (let i = 0; i < textItems.length; i++) {
      for (let j = i + 1; j < textItems.length; j++) {
        const a = textItems[i];
        const b = textItems[j];
        // Skip ancestor-descendant pairs
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;

        const ix1 = Math.max(a.rect.left, b.rect.left);
        const iy1 = Math.max(a.rect.top, b.rect.top);
        const ix2 = Math.min(a.rect.right, b.rect.right);
        const iy2 = Math.min(a.rect.bottom, b.rect.bottom);
        const iw = ix2 - ix1;
        const ih = iy2 - iy1;
        if (iw <= 2.5 || ih <= 2.5) continue;

        const areaA = Math.max(1, a.rect.width * a.rect.height);
        const areaB = Math.max(1, b.rect.width * b.rect.height);
        const overlapRatio = (iw * ih) / Math.min(areaA, areaB);
        if (overlapRatio > 0.04) {
          collidingLabels.push({
            a: a.text,
            b: b.text,
            overlapPx: { width: Number(iw.toFixed(1)), height: Number(ih.toFixed(1)) },
            overlapRatio: Number(overlapRatio.toFixed(3)),
          });
        }
      }
    }

    // 4. Graphic elements protruding outside artboard
    const SVG_SHAPE_TAGS = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'image']);
    for (const el of rootEl.querySelectorAll('*')) {
      if (!isVisible(el)) continue;
      if (!(el instanceof SVGElement)) continue;
      if (!SVG_SHAPE_TAGS.has(el.tagName.toLowerCase())) continue;
      const r = rectObj(el.getBoundingClientRect());
      if (r.width === 0 && r.height === 0) continue;
      const tol = 3.5;
      if (
        r.left < artboard.left - tol ||
        r.top < artboard.top - tol ||
        r.right > artboard.right + tol ||
        r.bottom > artboard.bottom + tol
      ) {
        outOfBounds.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          rect: r,
        });
      }
    }

    return {
      textElementCount: textItems.length,
      fonts: {
        usedFamilies: Array.from(usedFonts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([family, count]) => ({ family, count })),
        loadedFacesCount: loadedFaces.length,
        failedFaces,
      },
      clippedTexts,
      collidingLabels,
      outOfBoundsCount: outOfBounds.length,
      outOfBoundsSample: outOfBounds.slice(0, 10),
    };
  })()`;
}

/**
 * Pixel-level visual analysis using offscreen <canvas> inside Chromium on the captured PNG.
 * Computes ink coverage, background color, and true rendered margins (including shadows/markers).
 */
function buildPixelAnalysisExpression(pngBase64, scale, transparent) {
  return `(async () => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + ${JSON.stringify(pngBase64)};
    await img.decode();

    const maxDim = 1200;
    const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * ratio));
    const h = Math.max(1, Math.round(img.height * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    const pxAt = (x, y) => {
      const idx = (y * w + x) * 4;
      return [data[idx], data[idx + 1], data[idx + 2], data[idx + 3]];
    };

    // Sample 4 corners to infer canvas background
    const corners = [pxAt(0, 0), pxAt(w - 1, 0), pxAt(0, h - 1), pxAt(w - 1, h - 1)];
    const bg = ${transparent ? 'true' : 'false'}
      ? [0, 0, 0, 0]
      : [
          Math.round(corners.reduce((s, c) => s + c[0], 0) / 4),
          Math.round(corners.reduce((s, c) => s + c[1], 0) / 4),
          Math.round(corners.reduce((s, c) => s + c[2], 0) / 4),
          Math.round(corners.reduce((s, c) => s + c[3], 0) / 4),
        ];

    const isTransparentBg = bg[3] < 12;
    let inkPixels = 0;
    let minX = w, minY = h, maxX = -1, maxY = -1;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
        const isInk = isTransparentBg
          ? a > 12
          : Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) + Math.abs(a - bg[3]) > 20;
        if (isInk) {
          inkPixels++;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    const total = w * h;
    const inkRatio = inkPixels / total;
    const toCssPx = (v) => Number((v / ratio / ${scale}).toFixed(1));

    if (maxX < 0) {
      return {
        pngWidth: img.width,
        pngHeight: img.height,
        backgroundRgba: bg,
        inkRatio: 0,
        blankRender: true,
        marginsCssPx: null,
        marginsPct: null,
      };
    }

    const leftPx = toCssPx(minX);
    const topPx = toCssPx(minY);
    const rightPx = toCssPx(w - 1 - maxX);
    const bottomPx = toCssPx(h - 1 - maxY);

    const leftPct = Number(((minX / w) * 100).toFixed(2));
    const rightPct = Number((((w - 1 - maxX) / w) * 100).toFixed(2));
    const topPct = Number(((minY / h) * 100).toFixed(2));
    const bottomPct = Number((((h - 1 - maxY) / h) * 100).toFixed(2));

    return {
      pngWidth: img.width,
      pngHeight: img.height,
      backgroundRgba: bg,
      inkRatio: Number(inkRatio.toFixed(4)),
      blankRender: inkRatio < 0.003,
      marginsCssPx: { top: topPx, right: rightPx, bottom: bottomPx, left: leftPx },
      marginsPct: { top: topPct, right: rightPct, bottom: bottomPct, left: leftPct },
      horizontalAsymmetryPct: Number(Math.abs(leftPct - rightPct).toFixed(2)),
      verticalAsymmetryPct: Number(Math.abs(topPct - bottomPct).toFixed(2)),
    };
  })()`;
}

/**
 * Extract clean standalone SVG if diagram has a primary SVG element.
 */
function buildSvgExportExpression(selector) {
  return `(() => {
    let root = document.body;
    const sel = ${JSON.stringify(selector)};
    if (sel) root = document.querySelector(sel) || document.body;
    else if (document.querySelector('#__svg_host__ > svg')) root = document.querySelector('#__svg_host__ > svg');

    let svg = root.tagName && root.tagName.toLowerCase() === 'svg' ? root : null;
    if (!svg) {
      const svgs = Array.from(root.querySelectorAll('svg')).filter((s) => {
        const r = s.getBoundingClientRect();
        return r.width > 100 && r.height > 60;
      });
      if (svgs.length === 1) {
        svg = svgs[0];
      } else if (svgs.length > 1) {
        svgs.sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          return rb.width * rb.height - ra.width * ra.height;
        });
        const rootR = root.getBoundingClientRect();
        const topR = svgs[0].getBoundingClientRect();
        if (topR.width * topR.height >= 0.55 * Math.max(1, rootR.width * rootR.height)) {
          svg = svgs[0];
        }
      }
    }

    if (!svg) {
      return { exported: false, reason: 'No primary <svg> artboard found (pure HTML/CSS diagram); use --pdf for vector output.' };
    }

    const rect = svg.getBoundingClientRect();
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    if (clone.outerHTML.includes('xlink:')) {
      clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    }
    const themeHost = document.querySelector('[data-diagram-root]') || root;
    if (themeHost && themeHost.getAttribute) {
      const th = themeHost.getAttribute('data-theme');
      const pol = themeHost.getAttribute('data-theme-polarity');
      if (th && !clone.getAttribute('data-theme')) clone.setAttribute('data-theme', th);
      if (pol && !clone.getAttribute('data-theme-polarity')) clone.setAttribute('data-theme-polarity', pol);
    }
    if (!clone.getAttribute('viewBox') && rect.width > 0 && rect.height > 0) {
      clone.setAttribute('viewBox', '0 0 ' + Math.round(rect.width) + ' ' + Math.round(rect.height));
    }
    // Keep responsive web-embedding contract: remove fixed pixel dimensions on root <svg> CSS/attrs while preserving viewBox
    clone.removeAttribute('width');
    clone.removeAttribute('height');
    clone.setAttribute('style', 'width: 100%; height: auto; display: block;');

    // Collect relevant document CSS rules (variables + rules matching elements in SVG, stripping fixed px width/height on root svg class)
    const cssChunks = [];
    for (const sheet of Array.from(document.styleSheets)) {
      let rules;
      try { rules = sheet.cssRules; } catch { continue; }
      if (!rules) continue;
      for (const rule of Array.from(rules)) {
        if (rule.type === CSSRule.STYLE_RULE) {
          const st = rule.selectorText || '';
          if (st.includes(':root')) {
            cssChunks.push(rule.cssText);
          } else {
            try {
              if (svg.matches(st)) {
                const cleaned = rule.cssText.replace(/\\b(width|height)\\s*:\\s*[\\d.]+px\\s*;?/gi, '');
                cssChunks.push(cleaned);
              } else if (svg.querySelector(st)) {
                cssChunks.push(rule.cssText);
              }
            } catch {}
          }
        } else if (rule.type === CSSRule.FONT_FACE_RULE) {
          cssChunks.push(rule.cssText);
        }
      }
    }

    if (cssChunks.length > 0) {
      const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
      styleEl.textContent = '\\n' + cssChunks.join('\\n') + '\\n';
      let defs = clone.querySelector('defs');
      if (!defs) {
        defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        clone.insertBefore(defs, clone.firstChild);
      }
      defs.insertBefore(styleEl, defs.firstChild);
    }

    const serialized = new XMLSerializer().serializeToString(clone);
    return {
      exported: true,
      svg: '<?xml version="1.0" encoding="UTF-8"?>\\n' + serialized + '\\n',
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      inlinedRuleCount: cssChunks.length,
    };
  })()`;
}

async function run() {
  const opts = parseArgs(process.argv);
  const absInput = path.resolve(opts.input);
  await fs.access(absInput);

  const inputExt = path.extname(absInput).toLowerCase();
  const inputStem = path.basename(absInput, inputExt);
  const outBaseDir = opts.outDir
    ? path.resolve(opts.outDir)
    : opts.out
      ? path.dirname(path.resolve(opts.out))
      : path.dirname(absInput);

  await fs.mkdir(outBaseDir, { recursive: true });

  const pngPath = opts.out ? path.resolve(opts.out) : path.join(outBaseDir, `${inputStem}.png`);
  await fs.mkdir(path.dirname(pngPath), { recursive: true });
  const outStem = path.join(path.dirname(pngPath), path.basename(pngPath, path.extname(pngPath)));

  const pdfOutPath = opts.pdf ? path.resolve(opts.pdfPath || `${outStem}.pdf`) : null;
  const svgOutPath = opts.svg ? path.resolve(opts.svgPath || `${outStem}.svg`) : null;
  const reportOutPath = opts.writeReport ? path.resolve(opts.reportPath || `${outStem}.qa.json`) : null;

  assertNode22();
  const chromePath = await findBrowser();
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'papermakeup-diagram-'));

  const serveRoot = opts.serveDir ? path.resolve(opts.serveDir) : path.dirname(absInput);
  const virtualRoutes = {};
  let targetUrl;

  if (inputExt === '.svg') {
    const rawSvg = await fs.readFile(absInput, 'utf8');
    const wrapperHtml = buildSvgWrapperHtml(rawSvg, {
      explicitWidth: opts.width,
      explicitHeight: opts.height,
      bg: opts.bg,
    });
    const relDir = path.relative(serveRoot, path.dirname(absInput)).replaceAll('\\', '/');
    const virtualPath = relDir ? `/${relDir}/__diagram_wrapper__.html` : '/__diagram_wrapper__.html';
    virtualRoutes[virtualPath] = { contentType: 'text/html; charset=utf-8', body: wrapperHtml };
    const srv = await startStaticServer(serveRoot, virtualRoutes);
    targetUrl = `${srv.baseUrl}${virtualPath}`;
    var serverObj = srv;
  } else {
    const srv = await startStaticServer(serveRoot);
    const rel = path.relative(serveRoot, absInput).replaceAll('\\', '/');
    targetUrl = `${srv.baseUrl}/${rel}`;
    var serverObj = srv;
  }

  const { proc, port } = await launchChrome(chromePath, userDataDir, opts);
  const exceptions = [];
  const consoleErrors = [];
  const failedRequests = [];
  const externalRequests = [];

  let cdp = null;
  let targetInfo = null;

  try {
    targetInfo = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    cdp = new CDPClient(targetInfo.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Network.enable');

    const initW = opts.width || 1800;
    const initH = opts.height || 1400;
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: initW,
      height: initH,
      deviceScaleFactor: opts.scale,
      mobile: false,
    });

    if (opts.transparent) {
      await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
        color: { r: 0, g: 0, b: 0, a: 0 },
      });
    }

    cdp.on('Runtime.exceptionThrown', (p) => {
      const d = p.exceptionDetails || {};
      exceptions.push(d.exception?.description || d.text || 'Unknown JS exception');
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        consoleErrors.push((p.args || []).map((a) => a.value ?? a.description ?? '').join(' '));
      }
    });
    cdp.on('Log.entryAdded', (p) => {
      if (p.entry?.level === 'error') consoleErrors.push(p.entry.text);
    });
    cdp.on('Network.requestWillBeSent', (p) => {
      const u = p.request?.url || '';
      if (/^https?:\/\//i.test(u) && !u.startsWith('http://127.0.0.1:') && !u.startsWith('http://localhost:')) {
        externalRequests.push(u);
      }
    });
    cdp.on('Network.loadingFailed', (p) => {
      if (!p.canceled) failedRequests.push({ errorText: p.errorText, type: p.type });
    });
    cdp.on('Network.responseReceived', (p) => {
      const status = p.response?.status || 0;
      const u = p.response?.url || '';
      if (status >= 400 && !u.endsWith('/favicon.ico')) {
        failedRequests.push({ status, url: u });
      }
    });

    const loadDone = new Promise((resolve) => cdp.on('Page.loadEventFired', resolve));
    await cdp.send('Page.navigate', { url: targetUrl });
    await raceTimeout(loadDone, 15000);
    await sleep(opts.waitMs);

    // 1. Measure layout & bounding boxes
    const inspectRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      awaitPromise: true,
      expression: buildInspectExpression(opts),
    });
    if (inspectRes.exceptionDetails) {
      throw new Error('Layout inspection failed: ' + JSON.stringify(inspectRes.exceptionDetails));
    }
    const layout = inspectRes.result?.value;
    if (!layout || layout.error) {
      throw new Error(layout?.error || 'Failed to inspect diagram layout');
    }

    // 2. Apply uniform outer padding cleanly (shifting content if needed when element starts at 0,0)
    const pad = layout.pad;
    let shiftX = 0;
    let shiftY = 0;
    if (pad > 0) {
      if (layout.baseRect.x < pad) shiftX = Math.ceil(pad - layout.baseRect.x);
      if (layout.baseRect.y < pad) shiftY = Math.ceil(pad - layout.baseRect.y);
      if (shiftX > 0 || shiftY > 0) {
        await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          awaitPromise: true,
          expression: `(async () => {
            document.body.style.paddingLeft = (parseFloat(getComputedStyle(document.body).paddingLeft || '0') + ${shiftX}) + 'px';
            document.body.style.paddingTop = (parseFloat(getComputedStyle(document.body).paddingTop || '0') + ${shiftY}) + 'px';
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          })()`,
        });
      }
    }

    const captureRect = {
      x: Math.max(0, Math.floor(layout.baseRect.x + shiftX - pad)),
      y: Math.max(0, Math.floor(layout.baseRect.y + shiftY - pad)),
      width: Math.max(1, Math.ceil(layout.baseRect.width + pad * 2)),
      height: Math.max(1, Math.ceil(layout.baseRect.height + pad * 2)),
    };

    // Expand viewport if content exceeds initial viewport (keep width stable if user pinned --width)
    const finalVpW = opts.width || Math.max(initW, Math.ceil(captureRect.x + captureRect.width + 32));
    const finalVpH = Math.max(initH, Math.ceil(captureRect.y + captureRect.height + 32));
    if (finalVpW !== initW || finalVpH !== initH) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: finalVpW,
        height: finalVpH,
        deviceScaleFactor: opts.scale,
        mobile: false,
      });
      await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        expression: 'new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))',
      });
    }

    // 3. Run DOM/SVG geometry & typography QA checks at final layout
    const qaRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      awaitPromise: true,
      expression: buildQaExpression(captureRect, opts.selector, opts.transparent),
    });
    if (qaRes.exceptionDetails) {
      exceptions.push('QA evaluation failed: ' + (qaRes.exceptionDetails.exception?.description || qaRes.exceptionDetails.text));
    }
    const qa = qaRes.result?.value || {};

    // 4. Capture high-DPI PNG (clip.scale = 1 because deviceScaleFactor already applies opts.scale!)
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: true,
      clip: {
        x: captureRect.x,
        y: captureRect.y,
        width: captureRect.width,
        height: captureRect.height,
        scale: 1,
      },
    });
    const pngBuf = Buffer.from(shot.data, 'base64');
    await fs.writeFile(pngPath, pngBuf);
    const pngDims = readPngDimensions(pngBuf);

    // 5. Pixel-level whitespace, ink coverage, and margin symmetry analysis
    const pxRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      awaitPromise: true,
      expression: buildPixelAnalysisExpression(shot.data, opts.scale, opts.transparent),
    });
    const pixelQa = pxRes.result?.value || {};

    // 6. Optional standalone SVG export
    let svgExport = null;
    if (svgOutPath) {
      const svgRes = await cdp.send('Runtime.evaluate', {
        returnByValue: true,
        expression: buildSvgExportExpression(opts.selector),
      });
      const sv = svgRes.result?.value || { exported: false, reason: 'SVG evaluation failed' };
      if (sv.exported) {
        await fs.mkdir(path.dirname(svgOutPath), { recursive: true });
        await fs.writeFile(svgOutPath, sv.svg, 'utf8');
        svgExport = {
          exported: true,
          path: svgOutPath,
          width: sv.width,
          height: sv.height,
          bytes: Buffer.byteLength(sv.svg, 'utf8'),
          inlinedRuleCount: sv.inlinedRuleCount,
        };
      } else {
        svgExport = { exported: false, reason: sv.reason };
      }
    }

    // 7. Optional exact-artboard vector PDF export
    let pdfExport = null;
    if (pdfOutPath) {
      await cdp.send('Runtime.evaluate', {
        returnByValue: true,
        awaitPromise: true,
        expression: `(async () => {
          const st = document.createElement('style');
          st.textContent = \`
            @page { size: ${captureRect.width}px ${captureRect.height}px; margin: 0; }
            html, body {
              width: ${captureRect.width}px !important;
              height: ${captureRect.height}px !important;
              margin: 0 !important;
              overflow: hidden !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              transform: translate(${-captureRect.x}px, ${-captureRect.y}px);
              transform-origin: top left;
            }
          \`;
          document.head.appendChild(st);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        })()`,
      });

      const pdfRes = await cdp.send('Page.printToPDF', {
        printBackground: true,
        preferCSSPageSize: true,
        paperWidth: captureRect.width / 96,
        paperHeight: captureRect.height / 96,
        marginTop: 0,
        marginBottom: 0,
        marginLeft: 0,
        marginRight: 0,
        pageRanges: '1',
      });
      const pdfBuf = Buffer.from(pdfRes.data, 'base64');
      await fs.mkdir(path.dirname(pdfOutPath), { recursive: true });
      await fs.writeFile(pdfOutPath, pdfBuf);
      pdfExport = {
        exported: true,
        path: pdfOutPath,
        widthPt: Number(((captureRect.width * 72) / 96).toFixed(1)),
        heightPt: Number(((captureRect.height * 72) / 96).toFixed(1)),
        bytes: pdfBuf.length,
      };
    }

    // 8. Evaluate hard checks & soft warnings
    const failures = [];
    const warnings = [];

    if (exceptions.length > 0) failures.push(`Uncaught JS exceptions: ${exceptions.length}`);
    if (consoleErrors.length > 0) failures.push(`Console/Log errors: ${consoleErrors.length}`);
    if (failedRequests.length > 0) failures.push(`Failed resource requests: ${failedRequests.length}`);
    if ((qa.fonts?.failedFaces || []).length > 0) failures.push(`Failed @font-face loads: ${qa.fonts.failedFaces.length}`);
    if ((qa.clippedTexts || []).length > 0) failures.push(`Clipped or overflowing text boxes: ${qa.clippedTexts.length}`);
    if ((qa.collidingLabels || []).length > 0) failures.push(`Colliding text labels: ${qa.collidingLabels.length}`);
    if (pixelQa.blankRender) failures.push('Rendered PNG appears blank (<0.3% non-background pixels)');
    if (opts.strictOffline && externalRequests.length > 0) {
      failures.push(`External network requests blocked by --strict-offline: ${externalRequests.length}`);
    }

    if (!opts.strictOffline && externalRequests.length > 0) {
      warnings.push(`External network requests detected (${externalRequests.length}); consider local/system assets for offline reproducibility.`);
    }
    if ((qa.outOfBoundsCount || 0) > 0) {
      warnings.push(`${qa.outOfBoundsCount} SVG shape(s) extend slightly beyond the artboard clip.`);
    }
    if (pngDims.width && pngDims.width < opts.minWidthPx) {
      warnings.push(`PNG width (${pngDims.width}px) is below --min-width-px (${opts.minWidthPx}px); increase --scale or artboard width.`);
    }
    if (pixelQa.marginsPct && pixelQa.horizontalAsymmetryPct > 12) {
      warnings.push(`Horizontal margin imbalance (${pixelQa.marginsPct.left}% left vs ${pixelQa.marginsPct.right}% right).`);
    }
    if (pixelQa.marginsCssPx) {
      const m = pixelQa.marginsCssPx;
      const minM = Math.min(m.top, m.right, m.bottom, m.left);
      if (minM < 2 && pad > 0) {
        warnings.push(`Visual content touches PNG edge (min margin ${minM}px) despite padding.`);
      }
    }

    const status = failures.length === 0 && (!opts.strictQa || warnings.length === 0) ? 'PASS' : 'FAIL';

    const report = {
      status,
      input: absInput,
      browser: chromePath,
      outputs: {
        png: {
          path: pngPath,
          widthPx: pngDims.width,
          heightPx: pngDims.height,
          cssWidth: captureRect.width,
          cssHeight: captureRect.height,
          scale: opts.scale,
          bytes: pngBuf.length,
        },
        pdf: pdfExport,
        svg: svgExport,
      },
      layout: {
        rootStrategy: layout.rootStrategy,
        cropMode: layout.effectiveCrop,
        padCssPx: pad,
        captureRect,
      },
      qa: {
        failures,
        warnings,
        exceptions,
        consoleErrors,
        failedRequests,
        externalRequests,
        textElementCount: qa.textElementCount ?? 0,
        fonts: qa.fonts || null,
        clippedTexts: qa.clippedTexts || [],
        collidingLabels: qa.collidingLabels || [],
        outOfBoundsCount: qa.outOfBoundsCount ?? 0,
        outOfBoundsSample: qa.outOfBoundsSample || [],
        pixels: pixelQa,
      },
    };

    if (reportOutPath) {
      await fs.mkdir(path.dirname(reportOutPath), { recursive: true });
      await fs.writeFile(reportOutPath, JSON.stringify(report, null, 2), 'utf8');
    }

    console.log(JSON.stringify(report, null, 2));
    if (status !== 'PASS') process.exitCode = 1;
  } finally {
    if (cdp) {
      await raceTimeout(cdp.send('Browser.close').catch(() => {}), 500);
      cdp.close();
    }
    try {
      const exited = new Promise((r) => { proc.once('exit', r); setTimeout(r, 1200); });
      proc.kill();
      await exited;
    } catch {}
    if (serverObj) {
      serverObj.server.closeAllConnections?.();
      await new Promise((r) => serverObj.server.close(r));
    }
    await sleep(100);
    await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }
}

run().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
