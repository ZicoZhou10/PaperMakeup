---
name: top-tier-project-page
description: >-
  Design, build, and visually verify frontier-lab quality AI research project pages,
  milestone progress showcases, interactive benchmark consoles, and technical HTML reports
  using zero-dependency HTML/CSS/Vanilla JS calibrated to late-2026 Tier-S pages and locked
  1:1 to sibling `top-tier-diagram` `--diag-*` tokens. Use whenever creating a dedicated AI
  paper website, model release page, interactive demo showcase, evaluation dashboard, or
  research progress report HTML. Do not use for authoring standalone single architecture
  figures (use `top-tier-diagram`), Confluence pages, or bare GitHub READMEs.
license: MIT
compatibility: >-
  Requires Node.js >= 22 and local Chrome, Chromium, or Edge on Windows, macOS, or Linux.
  Zero npm dependencies, zero Python/Playwright, zero external CDN lock-in.
metadata:
  author: PaperMakeup
  version: "1.0.0"
---

# Top-Tier AI Project Page & Tech HTML Skill

Build publication-grade AI project pages and technical HTML reports calibrated to 24 visually verified late-2026 Tier-S benchmarks (Anthropic, Thinking Machines Lab, NVIDIA, Apple ML, World Labs, Runway, DeepMind, Transformer Circuits, Modal, Mistral, Reflection, Terminal-Bench, MIT, UC Berkeley, POSTECH, KAIST) with zero Nerfies/Bulma bloat, zero AI-slop aesthetics, and mandatory 20-gate automated + visual QA.

## Progressive Disclosure References & Reusable Kit
- **4-Theme Tokens, `--diag-*` Bridge, `top-tier-diagram v2` Pairing & Grid**: [references/design_system_and_tokens.md](./references/design_system_and_tokens.md)
- **20-Gate Binary Anti-Slop Standard (A1–F2 + Render Checks)**: [references/anti_slop_20_gates.md](./references/anti_slop_20_gates.md)
- **Zero-Dependency Core Assets**:
  - [assets/project-page-core.css](./assets/project-page-core.css) — 4 locked theme packs + `--diag-*` bridge + cross-platform offline font stacks + 3-track breakout grid + sticky TOC + component styles
  - [assets/project-page-components.js](./assets/project-page-components.js) — wipe comparison slider, sortable Table/Pareto/Bars benchmark switcher, scenario tabs, collapsible trace drawers, TOC scroll-spy, BibTeX/CLI copy, dual-polarity theme toggle, figure lightbox
- **4 Drop-In Starter Templates**:
  - [templates/editorial-tech-report.html](./templates/editorial-tech-report.html) (`A1` · `editorial-parchment` — deep technical report / architecture write-up)
  - [templates/cinema-visual-showcase.html](./templates/cinema-visual-showcase.html) (`A2` · `obsidian-systems-dark` — video / 3D / world-model / robotics cinema demo)
  - [templates/interactive-benchmark-console.html](./templates/interactive-benchmark-console.html) (`A3` · `precision-circuit` — benchmark leaderboard / agent trace console)
  - [templates/modern-academic-milestone.html](./templates/modern-academic-milestone.html) (`A4` · `academic-crisp` — fast post-Nerfies academic paper / milestone showcase)
- **Automated 20-Gate Chrome CDP QA & OG-Card CLI**: [scripts/page_qa_gate.mjs](./scripts/page_qa_gate.mjs)

---

## Step 0: Single-Folder Material Ingestion Protocol (Paper / Notes / Media -> Spec)

When the user drops raw assets into a folder (e.g., `./materials/` containing `paper.pdf` or `.tex`, `notes.md`, `results.csv`/`.json`, `demos/*.mp4`, `refs.bib`), extract a clean content blueprint **before** writing HTML:
1. **Claim & Thesis**: Distill a `<= 12`-word main claim H1 + 1-sentence value thesis + `3–4` headline KPI numbers (never fabricate metrics; keep exact reported numbers and CI bounds).
2. **Assertion-Evidence Outline**: Convert generic headings (`Method`, `Experiments`) into claim-driven H2 headings stating the finding + measured delta.
3. **Structured Data & Citation**: Convert CSV/table numbers into inline `[data-benchmark]` JSON (including `ci` error bars when reported) and extract clean `refs.bib` BibTeX.
4. **Media Plan**: Map videos/images to above-the-fold hero proof, wipe comparison sliders, or lazy-loaded `[data-scenario-group]` grids (`preload="none"` + lightweight `poster` thumbnails). Identify which conceptual/architecture figures should be generated with sibling `top-tier-diagram`.

---

## 6-Step Closed-Loop Build Workflow (Mandatory)

### 1. Select Archetype, Locked Theme & Standalone Deploy Layout
Pick **one** starter template in `./templates/` matching the milestone's strongest proof:
- **Deep narrative, systems architecture, training/post-training insights** → `editorial-tech-report.html` (`data-theme="editorial-parchment"`, `polarity="light"`).
- **Uncut video footage, world-model rollouts, 3D/4D renders, robot demos** → `cinema-visual-showcase.html` (`data-theme="obsidian-systems-dark"`, `polarity="dark"`).
- **Multi-model leaderboard, cost-accuracy Pareto frontier, agent traces** → `interactive-benchmark-console.html` (`data-theme="precision-circuit"`, `polarity="light"`).
- **Academic paper website or fast post-Nerfies milestone showcase** → `modern-academic-milestone.html` (`data-theme="academic-crisp"`, `polarity="light"`).

**Standalone GitHub Pages Deployment Rule (Zero-404 Guarantee)**:
- Templates inside this skill reference `../assets/project-page-core.{css,js}`. When scaffolding a real site (e.g., `./docs/index.html` or `./index.html`), **always copy `assets/project-page-core.css` and `assets/project-page-components.js` into `./assets/` next to `index.html` and rewrite `../assets/` → `./assets/`** (or inline CSS/JS for single-file portability).
- Populate `<meta property="og:title">`, `<meta property="og:description">`, `<meta property="og:image" content="./og-card.png">`, and `<meta name="twitter:card" content="summary_large_image">` in `<head>`.
- Never use Bulma/Nerfies classes (`.publication-title`, `.publication-links`, `.hero-body`). Always declare exact canonical `data-theme` and `data-theme-polarity="light|dark"` on `<html>`.

### 2. Engineer the First-3-Seconds Hero
Within the `1440×900` initial viewport:
- Deliver a sharp **<= 12-word claim H1** (tight leading `1.02–1.12`, negative tracking `-0.02em` to `-0.04em`, fluid mobile scale `25–44px`) + **1-sentence thesis**, **<= 2–3 author lines**, and **2–4 restrained action buttons** (solid primary + `1px` hairline secondaries, monochrome inline SVG icons, zero emojis).
- Dedicate **30%–75% of the initial viewport** to live visual or quantitative proof (self-hosted `<video autoplay muted loop playsinline poster="...">`, interactive 2D Canvas, before/after comparison slider, live `TABLE/PARETO/BARS` console, or a 3-metric `KEY FINDINGS` rail). Never dump a 15-line Abstract wall above the fold.
- Render all hero content at **`opacity: 1` immediately on load** (zero scroll-reveal traps, zero splash preloaders, zero YouTube/Vimeo hero iframes).

### 3. Structure the Narrow-Prose / Wide-Breakout Narrative Arc
- Lock prose paragraphs to **`620–760px`** (`--prose-max: 700px`), while breaking architecture SVGs, benchmark consoles, comparison sliders, and media grids out to **`1100–1200px`** (breakout ratio `>= 1.35×`, Tier-S median `1.64×`).
- Follow the 6-beat arc: **Hook → TL;DR & Key Numbers → Interactive Demo / Core Mechanism → Quantitative Comparison → Ablation Traces & Honest Limitations → Citation & CLI Copy**.
- For pages longer than ~4.5 viewports, use the zero-overlap sticky left TOC (`.doc-layout` + `.side-toc`, `208px` desktop, collapsing to `.mobile-toc` below `1120px`).

### 4. Wire Zero-Dependency Interactive Components
Reuse `./assets/project-page-components.js` via declarative `data-*` attributes (works identically over `http://localhost` and `file://`, zero npm/CDN lock-in):
- `[data-compare-slider]` — pointer + keyboard before/after wipe slider (syncs dual `<video>` timestamps automatically).
- `[data-benchmark]` — inline JSON driving sortable `TABLE` with `±CI` whiskers, interactive SVG `PARETO` frontier with hover tooltips, and `BARS`.
- `[data-scenario-group]` — prompt/domain tabs + `IntersectionObserver` lazy playback for offscreen `<video preload="none" poster="...">`.
- `[data-drawer-group]` — native `<details class="trace-drawer">` logs/prompts/ablations with expand/collapse all.
- `[data-copy-target]` — one-click BibTeX and CLI copy with `"Copied ✓"` feedback and offline fallback.
- `[data-theme-toggle]` & `[data-figure-zoom]` — live polarity switching synced to all embedded `[data-diagram-root]` `--diag-*` SVGs + native `<dialog>` full-res lightbox.

### 5. Embed `top-tier-diagram v2` Figures via Locked Contract v1.0
When combining with sibling skill `top-tier-diagram` (v2):
1. **Tier-Matched Pairing**: Use **Tier S Minimalist (`S1`–`S4`, 55–85% open canvas, 1–2 hues)** for Hero concept explainers, paradigm comparisons, and Fig. 1 intuition; use **Tier M/L Flagship (`A1`–`A6`)** for detailed Method architecture sections.
2. Export via `render_diagram.mjs --svg --transparent` (or `--scale 3 --transparent` PNG fallback for heavy raster composites) using the matching canonical `data-theme` (`editorial-parchment`, `obsidian-systems-dark`, `precision-circuit`, `academic-crisp`).
3. Embed inside `<figure class="figure-stage breakout-wide"><div class="figure-viewport" data-wide-diagram="true">...</div><figcaption class="figure-caption">...</figcaption></figure>`. `.figure-stage svg [data-diag-backdrop] { fill: none; }` clears standalone backdrops, `[data-theme-toggle]` syncs polarity on `[data-diagram-root]`, and `<figcaption>` exclusively owns `FIGURE N:` numbering.
4. Keep cross-platform offline-safe font stacks (Windows / macOS / Linux: `Helvetica Neue`, `SF Pro Display`, `Segoe UI Variable Text`, `Liberation Sans`, `Noto Sans`, `Ubuntu`, `PingFang SC`, `Noto Sans SC`, `Sitka Display`, `Cascadia Code`, `DejaVu Sans Mono`, `Cambria Math`, `STIX Two Math`).

### 6. Run Mandatory 20-Gate Automated QA, OG-Card Export & Visual Inspection
Run the zero-dependency Chrome CDP gate on macOS, Linux, or Windows (pass `--og-out ./og-card.png` to generate the `1200×630` social share card in the same pass):
```bash
# macOS / Linux (Bash / Zsh)
node "<skill-dir>/scripts/page_qa_gate.mjs" --file ./index.html --strict-soft --og-out ./og-card.png --out-dir ./qa_out
```
```powershell
# Windows (PowerShell 5.1+)
node "<skill-dir>\scripts\page_qa_gate.mjs" --file .\index.html --strict-soft --og-out .\og-card.png --out-dir .\qa_out
```
1. Confirm **`status: "PASS"` (exit 0)** across all 18 `[HARD]` gates + 2 `[SOFT]` gates — including zero desktop/mobile overflow, hero `opacity >= 0.9`, zero `#000000` body ink, WCAG CR `>= 4.5`, cross-platform safe font stack, zero AI-slop gradients/blobs, valid breakout geometry, zero console/JS/network errors, zero broken/distorted images (`<= 2%`), zero hidden `overflow-x: hidden` text clipping, zero raw unrendered `$...$`/`<mjx-merror>`, and clean SVG embedding.
2. **Inspect all captured screenshots directly** (`qa_out/screenshots/*_1440x900.png`, `*_1440x900_mid.png`, `*_390x844.png`, and `og-card.png`) using your agent's image reader (`Read`, `read_file`, or `view_image`). Verify first-3-seconds visual authority, light/dark diagram clarity, contrast, and mobile ergonomics before delivery.
