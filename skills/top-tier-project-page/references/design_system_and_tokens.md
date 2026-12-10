# Design System, Locked v1.0 `--diag-*` Bridge & Layout Recipes

> **Empirical Anchor**: Measured via Chrome CDP across **24 visually verified Tier-S AI Project Pages** (`2026-06-09` to `2026-12-09`; 23/24 from Sep–Dec 2026, 21/24 in strict 3m `>= 2026-09-09`) vs. 3 empirical baselines (`Nerfies 2021`, `OPD Generalization`, `Memory Tax`).
> **Sibling Contract**: Locked 1:1 with `top-tier-diagram` v2 (`PaperMakeup`) 54 canonical `--diag-*` tokens and `data-theme` identifiers.

---

## 1. Archetype × Theme Selection Matrix

| Archetype | Starter Template | Canonical `data-theme` (`polarity`) | Recommended `top-tier-diagram v2` Pairing | Best Milestone Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **A1. Frontier Editorial Tech Report** | `templates/editorial-tech-report.html` | `editorial-parchment` (`light`) | Hero/Intro: **Tier S** `S2` Editorial Loop (`minimal_editorial_loop.html`) · Method: **Tier L** `A6` Parchment Pipeline (`editorial_parchment_pipeline.html`) | Deep technical write-ups, training/post-training breakthroughs, architecture analyses, research progress reports |
| **A2. Cinema Visual Showcase** | `templates/cinema-visual-showcase.html` | `obsidian-systems-dark` (`dark`) | Hero/Intro: **Tier S** `S3` Concentric Envelope (`minimal_geometric_envelope.html`) · Method: **Tier L** `A2/A6` Obsidian Systems (`obsidian_systems_dark.html`) | Video/image generation, 3D/4D reconstruction, world models, robotics/VLA uncut footage |
| **A3. Interactive Benchmark Console** | `templates/interactive-benchmark-console.html` | `precision-circuit` (`light`) | Hero/Intro: **Tier S** `S4` Minimal Progression · Method: **Tier L** `A5` Precision Signal Bus (`precision_circuit_bus.html`) | New benchmarks, agent harnesses, evaluation suites, interpretability consoles |
| **A4. Modern Academic Milestone** | `templates/modern-academic-milestone.html` | `academic-crisp` (`light`) | Hero/Intro: **Tier S** `S1` Paradigm Contrast (`minimal_paradigm_matrix.html`) · Method: **Tier L** `A1` Macro+Micro Zoom (`academic_crisp_zoom.html`) | Conference paper websites, rapid internal/external research milestone showcases (highest polish-to-effort ratio) |

---

## 2. Locked v1.0 Four-Theme Palette & `--diag-*` Token Bridge (54 Tokens)

Every starter template declares canonical `data-theme="<id>" data-theme-polarity="light|dark"` on `<html>` and embeds diagrams with matching `data-diagram-root data-theme="<id>" data-theme-polarity="light|dark"`. Toggling themes via `[data-theme-toggle]` automatically updates both `<html>` and all `[data-diagram-root]` SVGs.

| Canonical `data-theme` | Page Surface & Ink (`--page-*`) | Locked Sibling Diagram Tokens (`--diag-*`) | Accent Discipline |
| :--- | :--- | :--- | :--- |
| **`editorial-parchment`** (`light`) | `--page-bg: #FAF9F5`, `--page-mat: #E8E6DC`, `--page-surface: #F0EFEA`, `--page-ink: #141413`, `--page-ink-body: #3A3935`, `--page-ink-muted: #6C6B65`, `--page-border: #DCDAD0` | `--diag-mat: #E8E6DC`, `--diag-bg: #FAFAF8`, `--diag-surface: #F0EFEA`, `--diag-ink: #141413`, `--diag-ink-body: #3A3935`, `--diag-ink-muted: #73726C`, `--diag-border: #C2C0B6`, `--diag-border-soft: #DCDAD0` | Surgical Terracotta `#C05635` (UI) / `#D97757` (`-soft: #FBECE6`), Ochre `#B98449`, Blue `#2A78D6`, Violet `#6250D6`, Green `#138E65`, Crimson `#B93535` |
| **`obsidian-systems-dark`** (`dark`) | `--page-bg: #10120F`, `--page-surface: #151A15`, `--page-surface-alt: #1A1C19`, `--page-ink: #E3E5E1`, `--page-ink-body: #CFD4CE`, `--page-ink-muted: #A8ABA6`, `--page-border: #2C342B` | `--diag-bg: #10120F`, `--diag-surface: #151A15`, `--diag-surface-2: #1A1C19`, `--diag-surface-3: #252B25`, `--diag-pill-green: #263727`, `--diag-pill-cyan: #182529`, `--diag-border: #3B4539`, `--diag-border-subtle: #2C342B`, `--diag-ink: #E3E5E1`, `--diag-ink-muted: #A8ABA6`, `--diag-ink-faint: #787D76` | Signal Lime `#7FEE64`, Telemetry Cyan `#40C6ED`, Violet `#C29BFC`, Amber `#F5A623` (plus dark-mode overrides for all light-theme `--diag-accent-*` vars on theme toggle) |
| **`precision-circuit`** (`light`) | `--page-bg: #FAFAFA`, `--page-surface: #FFFFFF`, `--page-surface-alt: #F2F1ED`, `--page-ink: #1F2024`, `--page-ink-body: #282828`, `--page-ink-muted: #504945`, `--page-border: #D8D8D8` | `--diag-bg: #FAFAFA`, `--diag-surface: #FFFFFF`, `--diag-paper: #F2F1ED`, `--diag-ink: #282828`, `--diag-ink-muted: #504945`, `--diag-border: #C9C9C9`, `--diag-border-group: #D8D8D8` | 4 redundant color+dasharray channels: BF16 `#0E9972` (`#E2F3EE`), NVFP4 `#0387E7` (`#D9EDFB`), FP32 `#0155BF` (`#E0EBF7`), MXFP8 `#EF402C` (`#FDE6E4`); Trust fills `#DCF1FF`/`#FDFFAC`/`#DAF9D3` |
| **`academic-crisp`** (`light`) | `--page-bg: #FFFFFF`, `--page-surface: #FAF9F5`, `--page-surface-alt: #F4F7FA`, `--page-ink: #1C1C1E`, `--page-ink-body: #333B47`, `--page-ink-muted: #5F646D`, `--page-border: #E2E8F0` | `--diag-bg: #FFFFFF`, `--diag-surface: #FAF9F5`, `--diag-surface-cool: #F4F7FA`, `--diag-ink: #1C1C1E`, `--diag-ink-sub: #475569`, `--diag-ink-muted: #6E6E73`, `--diag-border: #CBD5E1`, `--diag-border-strong: #94A3B8` | Blue `#3A6FB2` (`#CBE0F7`), Mint `#4A8548` (`#D6EED3`), Violet `#6654C2` (`#E6E1FB`), Butter `#AD8624` (`#FDF3C5`), Coral `#B95D54` (`#F7D5CF`), Margin/Bus Burgundy `#824B50` |

### Cross-Platform Offline-Safe Font Stacks (Windows + macOS + Linux)
Never depend on uninstalled webfonts (`Inter`, `IBM Plex Sans`, `Roboto`, `JetBrains Mono`) in offline mode:
```css
--font-sans: "Helvetica Neue", "SF Pro Display", "Segoe UI Variable Text", "Segoe UI", "Liberation Sans", "Noto Sans", "Ubuntu", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
--font-display: "SF Pro Display", "Helvetica Neue", "DIN Next LT Pro", "Liberation Sans", "Noto Sans", "Ubuntu", "PingFang SC", "Noto Sans SC", sans-serif;
--font-serif: "Sitka Display", "Georgia", "Cambria", "Noto Serif", "Liberation Serif", "Noto Serif SC", serif;
--font-mono: "Cascadia Code", "Cascadia Mono", "Ubuntu Mono", "DejaVu Sans Mono", "Liberation Mono", "Consolas", monospace;
--font-math: "Cambria Math", "STIX Two Math", "Cambria", math, serif;
```
> **CJK Pitfall**: Always write `"PingFang SC"` / `"Noto Sans SC"` (base family names), never `"PingFang SC Bold"`.

---

## 3. Three Verified First-3-Seconds Hero Skeletons

1. **Skeleton I — Asymmetric Claim + Right Proof Rail** (`modern-academic-milestone.html`):
   - `1.35fr : 0.85fr` grid inside `1360px`; left column has mono eyebrow → tight-tracked H1 (`clamp(2.1rem, 3.8vw, 3.55rem)`) → 1-sentence thesis → compact authors → `2–4` action buttons → 3-step micro-pipeline; right column has hairline-separated `KEY FINDINGS` 3-metric KPI panel (`tabular-nums`).
2. **Skeleton II — Centered Book Editorial + Lower Breakout Canvas** (`editorial-tech-report.html`):
   - Centered `780px` text header capped at `<= 320px` height, immediately followed by a warm-matted `1140px` live interactive Canvas / comparison figure occupying the lower 45%–55% of `1440×900`.
3. **Skeleton III — Full-Bleed Viewfinder HUD Cinema** (`cinema-visual-showcase.html`):
   - `min-height: min(84vh, 760px)` obsidian stage with self-hosted `<video autoplay muted loop playsinline poster="...">` (or procedural 3D Canvas fallback), protective top/bottom dark vignette guaranteeing `>= 12:1` headline contrast, `1px` corner viewfinder reticles, top telemetry pills, and bottom camera controls.

---

## 4. Layout Geometry, Standalone Deployment & Diagram Contract

- **Zero-Overlap Sticky TOC Shell (`.doc-layout`)**: `208px` sticky left TOC + `gap: clamp(28px, 3.8vw, 56px)` + `minmax(0, 1fr)` content rail where `.prose-col` stays locked at `700px` and `.breakout-wide` expands smoothly to `1120px` (`1.60×` breakout) with zero collision against the sticky TOC. Collapses cleanly below `1120px` into `.mobile-toc`.
- **Centered 3-Track Breakout Shell (`.page-shell`)**: Used on non-TOC pages (`A2`, `A3`); default children occupy `700px` prose track, `.breakout-wide` expands to `min(1140px, calc(100% - 40px))`, `.breakout-full` spans `100%`.
- **GitHub Pages Standalone Path Rule**: When exporting a template into a standalone site directory (e.g., `./docs/` or repo root), copy `assets/project-page-core.css` and `assets/project-page-components.js` into `./assets/` and rewrite `../assets/` → `./assets/` in HTML (or inline both files for single-HTML distribution).
- **Diagram Stage Contract (`.figure-stage`)**:
  - `.figure-stage svg [data-diag-backdrop] { fill: none; }` clears standalone SVG backdrops so host container surfaces show through cleanly.
  - Host `<figcaption class="figure-caption">` exclusively owns `<span class="fig-tag">FIGURE N</span> <strong>Short claim.</strong> Explanation.` — embedded SVGs must never bake in outer `"Figure N:"` strings.
  - Wide diagrams (`aspect > 1.8:1`) set `data-wide-diagram="true"` on `.figure-viewport` so mobile `390px` enables smooth horizontal scrolling (`min-width: 620px`) alongside the `Expand ⤢` `<dialog>` Lightbox button.
