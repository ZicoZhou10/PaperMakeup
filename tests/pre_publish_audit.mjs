#!/usr/bin/env node
/**
 * pre_publish_audit.mjs — Zero-dependency Node 22+ hygiene, copyright, manifest,
 * 54-token contract, cross-platform, and link integrity gate for PaperMakeup.
 * Exits 0 on 100% PASS, non-zero on ANY failure.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TEXT_EXTS = new Set([
  '.md', '.txt', '.json', '.js', '.mjs', '.cjs', '.css', '.html', '.htm',
  '.svg', '.yml', '.yaml', '.cff', '.sh', '.ps1', '.gitignore',
]);
const IMAGE_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.ico', '.bmp', '.svg',
]);

// Locked v1.0 54-token (--diag-*) canonical contract across 4 themes (49 color/surface + 5 fonts)
const LOCKED_THEMES = {
  'academic-crisp': {
    '--diag-bg': '#ffffff',
    '--diag-surface': '#faf9f5',
    '--diag-surface-cool': '#f4f7fa',
    '--diag-ink': '#1c1c1e',
    '--diag-ink-sub': '#475569',
    '--diag-ink-muted': '#6e6e73',
    '--diag-border': '#cbd5e1',
    '--diag-border-strong': '#94a3b8',
    '--diag-accent-blue': '#3a6fb2',
    '--diag-accent-blue-soft': '#cbe0f7',
    '--diag-accent-mint': '#4a8548',
    '--diag-accent-mint-soft': '#d6eed3',
    '--diag-accent-violet': '#6654c2',
    '--diag-accent-violet-soft': '#e6e1fb',
    '--diag-accent-butter': '#ad8624',
    '--diag-accent-butter-soft': '#fdf3c5',
    '--diag-accent-coral': '#b95d54',
    '--diag-accent-coral-soft': '#f7d5cf',
    '--diag-accent-bus': '#824b50',
  },
  'editorial-parchment': {
    '--diag-mat': '#e8e6dc',
    '--diag-bg': '#fafaf8',
    '--diag-surface': '#f0efea',
    '--diag-ink': '#141413',
    '--diag-ink-body': '#3a3935',
    '--diag-ink-muted': '#73726c',
    '--diag-border': '#c2c0b6',
    '--diag-border-soft': '#dcdad0',
    '--diag-accent-terracotta': '#d97757',
    '--diag-accent-terracotta-soft': '#fbece6',
    '--diag-accent-ochre': '#b98449',
    '--diag-accent-ochre-soft': '#fdf4e3',
    '--diag-accent-blue': '#2a78d6',
    '--diag-accent-blue-soft': '#e8f1fc',
    '--diag-accent-violet': '#6250d6',
    '--diag-accent-violet-soft': '#eeebfc',
    '--diag-accent-green': '#138e65',
    '--diag-accent-crimson': '#b93535',
  },
  'obsidian-systems-dark': {
    '--diag-bg': '#10120f',
    '--diag-surface': '#151a15',
    '--diag-surface-2': '#1a1c19',
    '--diag-surface-3': '#252b25',
    '--diag-pill-green': '#263727',
    '--diag-pill-cyan': '#182529',
    '--diag-border': '#3b4539',
    '--diag-border-subtle': '#2c342b',
    '--diag-ink': '#e3e5e1',
    '--diag-ink-muted': '#a8aba6',
    '--diag-ink-faint': '#787d76',
    '--diag-accent-green': '#7fee64',
    '--diag-accent-cyan': '#40c6ed',
    '--diag-accent-violet': '#c29bfc',
    '--diag-accent-amber': '#f5a623',
  },
  'precision-circuit': {
    '--diag-bg': '#fafafa',
    '--diag-surface': '#ffffff',
    '--diag-paper': '#f2f1ed',
    '--diag-ink': '#282828',
    '--diag-ink-muted': '#504945',
    '--diag-border': '#c9c9c9',
    '--diag-border-group': '#d8d8d8',
    '--diag-accent-bf16': '#0e9972',
    '--diag-accent-bf16-soft': '#e2f3ee',
    '--diag-accent-nvfp4': '#0387e7',
    '--diag-accent-nvfp4-soft': '#d9edfb',
    '--diag-accent-fp32': '#0155bf',
    '--diag-accent-fp32-soft': '#e0ebf7',
    '--diag-accent-mxfp8': '#ef402c',
    '--diag-accent-mxfp8-soft': '#fde6e4',
    '--diag-trust-untrusted': '#dcf1ff',
    '--diag-trust-verified': '#fdffac',
    '--diag-trust-output': '#daf9d3',
  },
};

const LOCKED_FONT_TOKENS = [
  '--diag-font-sans',
  '--diag-font-display',
  '--diag-font-serif',
  '--diag-font-mono',
  '--diag-font-math',
];

const failures = [];
const checks = [];

function record(name, pass, detail) {
  checks.push({ name, pass, detail });
  if (!pass) failures.push(`[FAIL] ${name}: ${detail}`);
}

function walkFiles(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function relPosix(absPath) {
  return path.relative(ROOT, absPath).replace(/\\/g, '/');
}

function isTextFile(absPath) {
  const base = path.basename(absPath).toLowerCase();
  if (base === 'license' || base === '.gitignore') return true;
  return TEXT_EXTS.has(path.extname(absPath).toLowerCase());
}

const allFiles = walkFiles(ROOT);
const textFiles = allFiles.filter(isTextFile);

// 1. Zero personal / absolute home paths & file:/// URIs
{
  const pathHits = [];
  const winHomeRe = /[A-Z]:[\\/]+Users[\\/]+[A-Za-z0-9._-]+/gi;
  const macHomeRe = /\/Users\/[A-Za-z0-9._-]+\//g;
  const linHomeRe = /\/home\/[A-Za-z0-9._-]+\//g;
  const fileUriRe = /file:\/\/\/[A-Za-z]:/gi;

  for (const f of textFiles) {
    const rel = relPosix(f);
    if (rel === 'tests/pre_publish_audit.mjs') continue;
    const content = fs.readFileSync(f, 'utf8');
    // Allow generic macOS /Applications/ and documented non-personal examples like $HOME or <user>
    for (const [label, re] of [
      ['win-home', winHomeRe],
      ['mac-home', macHomeRe],
      ['linux-home', linHomeRe],
      ['file-uri', fileUriRe],
    ]) {
      const m = content.match(re);
      if (m) pathHits.push(`${rel} (${label}: ${m[0]})`);
    }
  }
  record('1. Zero personal/absolute home paths', pathHits.length === 0, pathHits.length ? pathHits.join('; ') : `${textFiles.length} files clean`);
}

// 2. Zero internal conversation UUIDs
{
  const uuidHits = [];
  const uuidRe = /\b[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/gi;
  for (const f of textFiles) {
    const rel = relPosix(f);
    const content = fs.readFileSync(f, 'utf8');
    const m = content.match(uuidRe);
    if (m) uuidHits.push(`${rel} (${m[0]})`);
  }
  record('2. Zero internal conversation UUIDs', uuidHits.length === 0, uuidHits.length ? uuidHits.join('; ') : `${textFiles.length} files clean`);
}

// 3. Zero secrets / API keys / tokens
{
  const secretHits = [];
  const secretPatterns = [
    ['github-token', /\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g],
    ['openai-key', /\bsk-[A-Za-z0-9]{20,}\b/g],
    ['google-api-key', /\bAIza[0-9A-Za-z\-_]{35}\b/g],
    ['aws-key', /\bAKIA[0-9A-Z]{16}\b/g],
    ['slack-token', /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g],
    ['private-key', /-----BEGIN (RSA|EC|OPENSSH|DSA|PGP|PRIVATE) KEY-----/g],
  ];
  for (const f of textFiles) {
    const rel = relPosix(f);
    if (rel === 'tests/pre_publish_audit.mjs') continue;
    const content = fs.readFileSync(f, 'utf8');
    for (const [label, re] of secretPatterns) {
      if (re.test(content)) secretHits.push(`${rel} (${label})`);
    }
  }
  record('3. Zero secrets / API keys / tokens', secretHits.length === 0, secretHits.length ? secretHits.join('; ') : `${textFiles.length} files clean`);
}

// 4. Zero unauthorized image files outside showcase/media/
{
  const badImages = [];
  for (const f of allFiles) {
    const ext = path.extname(f).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) continue;
    const rel = relPosix(f);
    if (!rel.startsWith('showcase/media/')) {
      badImages.push(rel);
    }
  }
  record(
    '4. Zero unauthorized image files outside showcase/media/',
    badImages.length === 0,
    badImages.length ? badImages.join('; ') : 'all image assets scoped to showcase/media/'
  );
}

// 5. Valid JSON on manifests & audit-2026-summary.json
{
  const jsonTargets = [
    'plugin.json',
    '.claude-plugin/marketplace.json',
    '.agents/plugins/marketplace.json',
    'docs/audit-2026-summary.json',
  ];
  const jsonErrs = [];
  for (const rel of jsonTargets) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      jsonErrs.push(`missing ${rel}`);
      continue;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
      if (rel === 'docs/audit-2026-summary.json') {
        const str = JSON.stringify(parsed);
        if (/screenshot/i.test(str) && /\\screenshots\\/i.test(str)) {
          jsonErrs.push(`${rel} contains local screenshot paths`);
        }
        if (!Array.isArray(parsed.pages) || parsed.pages.length !== 27) {
          jsonErrs.push(`${rel} expected 27 pages, got ${parsed.pages?.length}`);
        }
      }
    } catch (e) {
      jsonErrs.push(`${rel}: ${e.message}`);
    }
  }
  record('5. Valid JSON manifests & public audit summary', jsonErrs.length === 0, jsonErrs.length ? jsonErrs.join('; ') : '4/4 JSON files valid');
}

// 6. Valid agentskills.io 6-field YAML frontmatter on both SKILL.md files
{
  const fmErrs = [];
  for (const skillName of ['top-tier-project-page', 'top-tier-diagram']) {
    const rel = `skills/${skillName}/SKILL.md`;
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      fmErrs.push(`missing ${rel}`);
      continue;
    }
    const raw = fs.readFileSync(full, 'utf8');
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fmMatch) {
      fmErrs.push(`${rel}: missing YAML frontmatter`);
      continue;
    }
    const fm = fmMatch[1];
    const nameM = fm.match(/^name:\s*["']?([^"'\r\n]+)["']?/m);
    if (!nameM || nameM[1].trim() !== skillName) {
      fmErrs.push(`${rel}: name mismatch (${nameM?.[1]})`);
    }
    if (!/^description:/m.test(fm)) fmErrs.push(`${rel}: missing description`);
    else {
      // Extract description length (handles folded >-/| or single line)
      const descBlock = fm.match(/^description:\s*(?:[>|]-?\r?\n((?:[ \t]+.*\r?\n?)+)|(.+))/m);
      const descText = (descBlock?.[1] || descBlock?.[2] || '').replace(/\s+/g, ' ').trim();
      if (!descText) fmErrs.push(`${rel}: empty description`);
      else if (descText.length > 1024) fmErrs.push(`${rel}: description exceeds 1024 chars (${descText.length})`);
    }
    if (!/^license:\s*MIT\b/m.test(fm)) fmErrs.push(`${rel}: missing license: MIT`);
    if (!/^compatibility:/m.test(fm)) fmErrs.push(`${rel}: missing compatibility`);
    if (!/^metadata:/m.test(fm) || !/^\s+version:\s*["']?\d+\.\d+\.\d+["']?/m.test(fm)) {
      fmErrs.push(`${rel}: missing metadata.version`);
    }
  }
  record('6. Valid agentskills.io 6-field SKILL.md frontmatter', fmErrs.length === 0, fmErrs.length ? fmErrs.join('; ') : '2/2 SKILL.md valid');
}

// 7. 54/54 locked --diag-* token parity check
{
  const tokenErrs = [];
  const coreCssPath = path.join(ROOT, 'skills/top-tier-project-page/assets/project-page-core.css');
  const diagPlaybookPath = path.join(ROOT, 'skills/top-tier-diagram/references/craft_playbook.md');
  if (!fs.existsSync(coreCssPath)) tokenErrs.push('missing project-page-core.css');
  if (!fs.existsSync(diagPlaybookPath)) tokenErrs.push('missing craft_playbook.md');

  if (tokenErrs.length === 0) {
    const coreCss = fs.readFileSync(coreCssPath, 'utf8');
    const diagPlaybook = fs.readFileSync(diagPlaybookPath, 'utf8');
    const uniqueVerified = new Set();

    // Check theme blocks inside project-page-core.css and hex definitions inside craft_playbook.md
    for (const [themeId, tokens] of Object.entries(LOCKED_THEMES)) {
      // Extract CSS block(s) matching [data-theme="..."] in project-page-core.css
      const blockRe = new RegExp(`\\[data-theme=["']${themeId}["']\\][^{]*\\{([\\s\\S]*?)\\}`, 'g');
      let themeCss = '';
      for (const m of coreCss.matchAll(blockRe)) themeCss += '\n' + m[1];
      if (!themeCss) {
        tokenErrs.push(`project-page-core.css missing [data-theme="${themeId}"] block`);
        continue;
      }
      for (const [tok, hex] of Object.entries(tokens)) {
        uniqueVerified.add(tok);
        const tokRe = new RegExp(`${tok}\\s*:\\s*${hex}\\b`, 'i');
        if (!tokRe.test(themeCss)) {
          tokenErrs.push(`project-page-core.css [${themeId}] missing/mismatched ${tok}: ${hex}`);
        }
        if (!tokRe.test(diagPlaybook)) {
          tokenErrs.push(`craft_playbook.md missing/mismatched ${tok}: ${hex}`);
        }
      }
    }
    for (const fTok of LOCKED_FONT_TOKENS) {
      uniqueVerified.add(fTok);
      const fRe = new RegExp(`${fTok}\\s*:`, 'i');
      if (!fRe.test(coreCss)) tokenErrs.push(`project-page-core.css missing ${fTok}`);
    }
    if (uniqueVerified.size !== 54) {
      tokenErrs.push(`expected 54 unique --diag-* tokens, audited ${uniqueVerified.size}`);
    }
  }
  record(
    '7. 54/54 locked --diag-* token parity',
    tokenErrs.length === 0,
    tokenErrs.length ? tokenErrs.slice(0, 8).join('; ') + (tokenErrs.length > 8 ? ` (+${tokenErrs.length - 8} more)` : '') : '54/54 unique tokens & 70/70 theme hex pairs verified'
  );
}

// 8. Zero broken relative Markdown links (and HTML img/a links inside Markdown)
{
  const mdFiles = allFiles.filter((f) => path.extname(f).toLowerCase() === '.md');
  const broken = [];
  let checked = 0;

  for (const f of mdFiles) {
    const raw = fs.readFileSync(f, 'utf8');
    // Strip fenced code blocks so example paths inside ```...``` aren't falsely flagged
    const cleaned = raw.replace(/```[\s\S]*?```/g, '');
    const dir = path.dirname(f);

    const targets = [];
    for (const m of cleaned.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) targets.push(m[1]);
    for (const m of cleaned.matchAll(/(?:src|href)=["']([^"']+)["']/g)) targets.push(m[1]);

    for (const rawTarget of targets) {
      if (/^(https?:|mailto:|data:|#|javascript:)/i.test(rawTarget)) continue;
      if (rawTarget.includes('<')) continue;
      const cleanPath = decodeURIComponent(rawTarget.split('#')[0].split('?')[0]);
      if (!cleanPath) continue;
      checked++;
      const resolved = path.resolve(dir, cleanPath);
      if (!fs.existsSync(resolved)) {
        broken.push(`${relPosix(f)} -> ${rawTarget}`);
      }
    }
  }
  record('8. Zero broken relative Markdown links', broken.length === 0, broken.length ? broken.join('; ') : `${checked} links valid across ${mdFiles.length} md files`);
}

// 9. Zero unrewritten ../assets/ links & broken relative refs inside showcase/
{
  const showcaseDir = path.join(ROOT, 'showcase');
  const showcaseErrs = [];
  let checkedHtml = 0;
  if (!fs.existsSync(showcaseDir)) {
    showcaseErrs.push('missing showcase/ directory');
  } else {
    const showcaseHtmls = walkFiles(showcaseDir).filter((f) => /\.html?$/i.test(f));
    checkedHtml = showcaseHtmls.length;
    for (const f of showcaseHtmls) {
      const rel = relPosix(f);
      const html = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
      // Check every src / href resolves inside showcase/ (never escaping above showcase/ root)
      for (const m of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) {
        const rawTarget = m[1];
        if (/^(https?:|mailto:|data:|#|javascript:)/i.test(rawTarget)) continue;
        const cleanPath = decodeURIComponent(rawTarget.split('#')[0].split('?')[0]);
        if (!cleanPath) continue;
        const resolved = path.resolve(path.dirname(f), cleanPath);
        const relFromShowcase = path.relative(showcaseDir, resolved);
        if (relFromShowcase.startsWith('..')) {
          showcaseErrs.push(`${rel} escapes showcase/ root via "${rawTarget}"`);
        } else if (!fs.existsSync(resolved)) {
          showcaseErrs.push(`${rel} broken link "${rawTarget}"`);
        }
      }
      // Flag raw ../assets/ specifically in showcase root files (where it escapes showcase/)
      if (path.dirname(f) === showcaseDir && /["']\.\.\/assets\//.test(html)) {
        showcaseErrs.push(`${rel} has unrewritten ../assets/ link`);
      }
    }
  }
  record(
    '9. Showcase standalone integrity (zero escaped/broken assets)',
    showcaseErrs.length === 0,
    showcaseErrs.length ? showcaseErrs.join('; ') : `${checkedHtml} showcase HTML files standalone-clean`
  );
}

// 10. Cross-platform findBrowser() & agent-agnostic SKILL.md check
{
  const cpErrs = [];
  for (const rel of [
    'skills/top-tier-project-page/scripts/page_qa_gate.mjs',
    'skills/top-tier-diagram/scripts/render_diagram.mjs',
  ]) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      cpErrs.push(`missing ${rel}`);
      continue;
    }
    const src = fs.readFileSync(full, 'utf8');
    const hasWin = /chrome\.exe|win32/i.test(src);
    const hasMac = /Google Chrome\.app|darwin/i.test(src);
    const hasLinux = /google-chrome|chromium|linux/i.test(src);
    const hasNodeCheck = /versions\.node|Node\.?js\s*>=\s*22|Node\s*22/i.test(src);
    const hasSandboxGate = /--no-sandbox/.test(src) && (/process\.env\.CI|getuid/.test(src));
    if (!hasWin) cpErrs.push(`${rel}: missing Windows browser detection`);
    if (!hasMac) cpErrs.push(`${rel}: missing macOS browser detection`);
    if (!hasLinux) cpErrs.push(`${rel}: missing Linux browser detection`);
    if (!hasNodeCheck) cpErrs.push(`${rel}: missing Node >= 22 version guard`);
    if (!hasSandboxGate) cpErrs.push(`${rel}: missing CI/root-gated --no-sandbox`);
  }

  for (const rel of [
    'skills/top-tier-project-page/SKILL.md',
    'skills/top-tier-diagram/SKILL.md',
  ]) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const raw = fs.readFileSync(full, 'utf8');
    if (/Verified Local Windows Offline Fonts/i.test(raw)) {
      cpErrs.push(`${rel}: still contains Windows-only font heading`);
    }
    // Check for bare `read_file` occurrences that aren't accompanied by cross-agent Read / view_image
    for (const line of raw.split(/\r?\n/)) {
      if (/`read_file`/.test(line) && !/(Read\s*\/|view_image|image-viewing|Read tool)/i.test(line)) {
        cpErrs.push(`${rel}: bare Antigravity-only read_file reference -> "${line.trim().slice(0, 80)}"`);
      }
    }
  }
  record('10. Cross-platform CDP scripts & agent-agnostic SKILL.md', cpErrs.length === 0, cpErrs.length ? cpErrs.join('; ') : 'Win/macOS/Linux CDP + agent-agnostic SKILL.md verified');
}

// 11. Zero unreplaced owner placeholders across the entire repo
{
  const placeholderHits = [];
  const placeholderRe = new RegExp('<o' + 'wner>|&lt;o' + 'wner&gt;', 'gi');
  for (const f of textFiles) {
    const rel = relPosix(f);
    const content = fs.readFileSync(f, 'utf8');
    const m = content.match(placeholderRe);
    if (m) placeholderHits.push(`${rel} (${m.length}x ${m[0]})`);
  }
  record(
    '11. Zero unreplaced owner placeholders',
    placeholderHits.length === 0,
    placeholderHits.length ? placeholderHits.join('; ') : `${textFiles.length} files clean`
  );
}

// Summary Output
console.log('=== PaperMakeup Pre-Publish Hygiene & Contract Audit ===');
for (const c of checks) {
  console.log(`  [${c.pass ? 'PASS' : 'FAIL'}] ${c.name} — ${c.detail}`);
}
if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length}/${checks.length} checks failed).`);
  process.exit(1);
} else {
  console.log(`\nALL ${checks.length}/${checks.length} CHECKS PASSED.`);
}
