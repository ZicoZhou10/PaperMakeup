<div align="center">

**English** | [简体中文](./README.zh-CN.md)

# PaperMakeup

**Give your paper a frontier-lab glow-up. Stop shipping 2020 Nerfies pages and blurry diffusion diagrams.**

[![License: MIT](https://img.shields.io/badge/License-MIT-138E65?style=flat-square)](./LICENSE)
[![Works with 79+ Coding Agents](https://img.shields.io/badge/Agents-79%2B%20via%20skills.sh-141413?style=flat-square)](#quick-install-10-seconds)
[![3-OS Chrome CDP CI](https://img.shields.io/badge/QA-Win%20%7C%20macOS%20%7C%20Linux%20CDP-2A78D6?style=flat-square)](./.github/workflows/ci.yml)
[![Zero API Keys · Zero Conda](https://img.shields.io/badge/Dependencies-0%20API%20Keys%20%C2%B7%200%20Conda%20%C2%B7%200%20npm-D97757?style=flat-square)](./SECURITY.md)

[**Open Live Interactive Showcase**](https://zicozhou10.github.io/PaperMakeup/) · [**Live Same-Paper Makeover**](https://zicozhou10.github.io/PaperMakeup/makeover/after-papermakeup.html) · [**24-Page 2026 Empirical Audit**](https://zicozhou10.github.io/PaperMakeup/audit-2026.html) · [**54-Token Contract**](./docs/token-contract-v1.md)

<br/>

<img src="./showcase/media/hero-makeover-split.png" alt="Same Paper Makeover: 2020 Nerfies template and blurry diffusion diagram vs. PaperMakeup 2026 Post-Nerfies project page and deterministic SVG" width="100%"/>

<sub><b>Same paper (<i>SparseRoute</i>, 100% synthetic original)</b>: Left — <a href="./showcase/makeover/before-nerfies.html">2020 Nerfies gray-button template + blurry white-box raster figure</a> · Right — <a href="./showcase/makeover/after-papermakeup.html">PaperMakeup Post-Nerfies warm-parchment page + deterministic <code>--diag-*</code> SVG + interactive Pareto console</a>.</sub>

</div>

---

## Quick Install (10 Seconds)

`PaperMakeup` packages **two token-locked coding-agent skills** — [`top-tier-project-page`](./skills/top-tier-project-page/SKILL.md) and [`top-tier-diagram` v2](./skills/top-tier-diagram/SKILL.md) — using zero-CLI multi-agent manifests compatible with **Antigravity, Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot**, and 75+ agents:

```bash
# Option 1: Universal installer (79+ coding agents via skills.sh)
npx skills add ZicoZhou10/PaperMakeup

# Option 2: GitHub CLI (v2.90+) pinned release
gh skill install ZicoZhou10/PaperMakeup --pin v1.0.0

# Option 3: Claude Code plugin marketplace
/plugin marketplace add ZicoZhou10/PaperMakeup
```

<details>
<summary><b>For Agents (Zero-CLI Copy-Paste Self-Install & Workflow Prompt)</b></summary>

Paste this directly into your coding agent (full dual-skill orchestration prompt in [`prompts/paper-to-showcase.md`](./prompts/paper-to-showcase.md)):

```text
Install and use both skills from https://github.com/ZicoZhou10/PaperMakeup
(`skills/top-tier-diagram` and `skills/top-tier-project-page`).
Read my research materials inside `./materials/` (paper PDF, notes, CSV benchmarks, demos, refs.bib).
1. Author transparent, theme-locked SVG+MathML diagrams with `top-tier-diagram` (Tier S minimalist for Hero/Concepts, Tier L flagship for Method) and verify them offline via `render_diagram.mjs --svg --transparent --strict-offline`.
2. Build a standalone GitHub Pages project page in `./docs/` using the best-fit archetype from `top-tier-project-page` (rewriting `../assets/` to `./assets/`), embed the transparent SVGs cleanly under the same `data-theme`, generate a `1200x630` OG card with `--og-out`, and pass `page_qa_gate.mjs --strict-soft` with visual inspection of desktop/mobile PNGs.
```

</details>

### 1-Folder Usage (`./materials/` → Publish-Ready Site + Vector Figures)

Drop your existing research artifacts into one directory — no Conda, no Python, no Playwright, no extra LLM/image API keys:

```text
./materials/
├── paper.pdf        # or draft.md / milestone_notes.md
├── results.csv      # benchmark metrics for interactive TABLE / PARETO / BARS
├── demos/           # optional MP4/WebM clips + thumbnails
└── refs.bib         # BibTeX entry for one-click copy
```

Then ask your coding agent to build the page and figures using [`prompts/paper-to-showcase.md`](./prompts/paper-to-showcase.md). Your agent authors deterministic HTML+SVG+MathML diagrams, builds the project page, rewrites `./assets/` cleanly for GitHub Pages, exports a `1200x630` social card, and verifies every gate in local Headless Chrome before handing it back.

---

## Honest Ecosystem Comparison (`2026-12-10` Verified)

Why another tool? Because existing repos force a false choice between **2020 static Nerfies templates**, **fragile Python/Conda/Playwright pipelines**, or **paid diffusion image generators** that hallucinate labels and break dark mode:

| Dimension | Nerfies / Astro Templates | Paper2All / AutoPage | `paper2anything` | PaperBanana / K-Dense | **`PaperMakeup`** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Runtime Dependencies** | Static HTML or Node/Astro/Poppler build | Conda + Playwright + Poppler + Docling/YOLO | Conda Py3.13 + MinerU + Poppler + LibreOffice + Node + Playwright | Python + paid VLM/image API + SAM/RMBG | **Zero `npm` · Zero Conda · Zero Playwright** (Node 22+ & local Chrome/Edge only) |
| **Extra API Cost** | `$0` (manual edit) | Paid LLM + VLM keys | `$0` (agent-authored) | Paid Gemini / OpenRouter image keys | **`$0`** (reuses your existing coding agent) |
| **Project Page System** | 2020 Bulma/Nerfies aesthetic (`4/5` no license) | Single template / frequent layout drift | Prose style hints only (no shared CSS/JS components) | No Post-Nerfies project page skill | **4 late-2026 empirical archetypes + 7 vanilla JS components (MIT)** |
| **Architecture Diagrams** | None (manual) | Cropped PDF rasters | Cropped PDF rasters | Stochastic raster PNGs / SAM trace (glyph & arrow drift) | **`top-tier-diagram v2` deterministic HTML5+SVG+MathML** (Tier S Minimalist + Tier M/L Flagship; 3x PNG / vector PDF / SVG) |
| **Page ↔ Diagram Theme Sync** | None | White-box raster patches | White-box raster patches | Opaque rasters clash on warm/dark pages | **54 locked `--diag-*` tokens** — native Light ↔ Dark sync, zero white patches, zero dual captions |
| **Automated QA Gate** | None | Paid VLM judge | Technical check (`render_check.py`, no anti-slop/WCAG) | VLM Critic (can degrade aesthetics across rounds) | **Executable 20+ Gate Chrome CDP binary QA** (`page_qa_gate.mjs` + `render_diagram.mjs`) |

<div align="center">
<img src="./showcase/media/diagram-dual-theme-split.png" alt="Blurry white-box raster diagram failure vs. deterministic PaperMakeup --diag-* SVG switching cleanly between warm parchment light and obsidian dark themes" width="100%"/>
<sub><b>Zero white-box patches, zero blurry pseudo-glyphs</b>: One deterministic <code>--diag-*</code> SVG re-skins natively between <code>editorial-parchment</code> (light) and <code>obsidian-systems-dark</code> (dark).</sub>
</div>

---

## Backed by Empirical Data: 24 Late-2026 Frontier AI Project Pages Audited

Instead of guessing aesthetics, we audited **24 visually verified Tier-S AI project pages** from H2 2026 (`23/24` released Sep–Dec 2026 across World Labs, NVIDIA, Apple ML, Anthropic, Thinking Machines Lab, Transformer Circuits, DeepMind, Runway, Black Forest Labs, MIT, UC Berkeley, Mistral, Reflection, Modal, Prime Intellect, Terminal-Bench, ARC Prize) plus **3 empirical baseline/anti-pattern controls** (`Nerfies 2021`, `OPD Generalization`, `Memory Tax`) via live Chrome 158 CDP at `1440x900` and `390x844`:

| **`0 / 24`** | **`0 / 24`** | **`1.64×`** | **`85.8%`** |
| :---: | :---: | :---: | :---: |
| Use Bulma / Nerfies (`14/24` are pure Static HTML + Vanilla JS) | Use pure `#000000` body ink (median WCAG contrast **`12.71 : 1`**) | Median media-to-prose breakout (`760px` prose → `1405px` media; `83%` break out) | Lazy-loaded `<video>` tags (`163/190`) & **`81.6%`** explicit `poster` (`155/190`) |

- Read the interactive dogfooded report: [**`showcase/audit-2026.html`**](./showcase/audit-2026.html) (0 third-party screenshots; full interactive filterable dataset + official external URLs)
- Inspect the sanitized public dataset & methodology docs: [`docs/audit-2026-summary.json`](./docs/audit-2026-summary.json) · [`docs/project-page-playbook.md`](./docs/project-page-playbook.md) · [`docs/diagram-craft-playbook.md`](./docs/diagram-craft-playbook.md) · [`docs/token-contract-v1.md`](./docs/token-contract-v1.md)

### 4 Drop-In Post-Nerfies Archetypes

<div align="center">
<img src="./showcase/media/archetypes-strip.png" alt="4 PaperMakeup Post-Nerfies starter archetypes: Editorial Tech Report, Cinema Visual Showcase, Interactive Benchmark Console, Modern Academic Milestone" width="100%"/>
</div>

| Archetype | Locked Theme (`polarity`) | Best For | Starter Template | Standalone Preview |
| :--- | :--- | :--- | :--- | :--- |
| **A1. Editorial Tech Report** | `editorial-parchment` (`light`) | Technical reports, training recipes, architecture essays | [`editorial-tech-report.html`](./skills/top-tier-project-page/templates/editorial-tech-report.html) | [Preview](./showcase/templates/editorial-tech-report.html) |
| **A2. Cinema Visual Showcase** | `obsidian-systems-dark` (`dark`) | Video/image gen, 3D/4D, world models, robotics | [`cinema-visual-showcase.html`](./skills/top-tier-project-page/templates/cinema-visual-showcase.html) | [Preview](./showcase/templates/cinema-visual-showcase.html) |
| **A3. Interactive Benchmark Console** | `precision-circuit` (`light`) | Agent benchmarks, Pareto leaderboards, trace inspectors | [`interactive-benchmark-console.html`](./skills/top-tier-project-page/templates/interactive-benchmark-console.html) | [Preview](./showcase/templates/interactive-benchmark-console.html) |
| **A4. Modern Academic Milestone** | `academic-crisp` (`light`) | Conference papers, R&D milestone demos (highest ROI) | [`modern-academic-milestone.html`](./skills/top-tier-project-page/templates/modern-academic-milestone.html) | [Preview](./showcase/templates/modern-academic-milestone.html) |

---

## Architecture, 20+ Gate Chrome CDP QA & Community

<div align="center">
<img src="./showcase/media/architecture-pipeline.svg" alt="PaperMakeup dual-skill deterministic pipeline: Materials folder to top-tier-diagram v2 to top-tier-project-page to 20-gate Chrome CDP QA" width="100%"/>
</div>

### Executable 20+ Gate Chrome CDP QA (Zero Network Egress)

Every page and diagram is verified deterministically against our anti-slop gates (zero desktop/mobile overflow, hero H1 `opacity >= 0.9` at load, WCAG contrast `>= 4.5`, zero `#000000` body ink, zero YouTube hero iframes, prose/breakout geometry, zero broken/distorted images, zero hidden `overflow-x: hidden` clipping, zero raw `$...$`/`<mjx-merror>` math errors, BibTeX copy, dual-polarity `--diag-*` SVG sync — see [`SECURITY.md`](./SECURITY.md) for the localhost-only sandbox disclosure):

```bash
# macOS / Linux / Git Bash
node skills/top-tier-project-page/scripts/page_qa_gate.mjs \
  --file ./index.html --strict-soft --og-out ./og-card.png --out-dir /tmp/papermakeup-qa

node skills/top-tier-diagram/scripts/render_diagram.mjs \
  --input ./diagram.html --out-dir ./figures --scale 3 --svg --transparent --pdf --strict-offline
```

```powershell
# Windows PowerShell 5.1
node skills\top-tier-project-page\scripts\page_qa_gate.mjs --file .\index.html --strict-soft --og-out .\og-card.png --out-dir "$env:TEMP\papermakeup-qa"
node skills\top-tier-diagram\scripts\render_diagram.mjs --input .\diagram.html --out-dir .\figures --scale 3 --svg --transparent --pdf --strict-offline
```

### Community Showcase & Citation

- **Built a page or figure with `PaperMakeup`?** Or want to nominate a public **CC-BY** open paper for a conference-cycle makeover? Open a [**Showcase / Makeover Request**](.github/ISSUE_TEMPLATE/makeover-request.md) (please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) first — do not submit individual paper websites as PRs).
- **License**: Released under the [MIT License](./LICENSE).
- **Citation** (see [`CITATION.cff`](./CITATION.cff)):

```bibtex
@software{papermakeup2026,
  title   = {PaperMakeup: Post-Nerfies AI Project Pages and Deterministic SVG/MathML Diagrams for Coding Agents},
  author  = {{PaperMakeup Contributors}},
  year    = {2026},
  version = {1.0.0},
  license = {MIT},
  url     = {https://github.com/ZicoZhou10/PaperMakeup}
}
```
