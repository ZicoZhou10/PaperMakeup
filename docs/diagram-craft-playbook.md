# PaperMakeup Diagram Craft Playbook (`top-tier-diagram v2`)

> **Why Deterministic HTML5 + Inline SVG + MathML?**
> Forensic GitHub Issue audits of diffusion-based paper-figure pipelines (`PaperBanana`, `AutoFigure-Edit`) expose recurring pain points: paid image-API outages/503s, burned tokens before mid-pipeline crashes, blurry pseudo-glyphs, VLM Critic aesthetic degradation across rounds, and opaque white-box PNGs that clash on warm-paper or dark-mode project pages.
> `top-tier-diagram v2` solves this with **deterministic, code-authored HTML5 + inline SVG + offline native MathML**, rendered to `3x sRGB PNG`, exact-artboard `vector PDF` (LaTeX-ready), and transparent responsive `standalone SVG` via zero-dependency local Chrome CDP (`scripts/render_diagram.mjs`).

---

## 1. Mandatory Step 0: Complexity Tier Router (Default Low)

Never inflate a 4-node conceptual idea into a dense flagship schematic. Select the simplest tier before writing a single coordinate:

| Tier | Elements | Open Canvas | Hues | Words | Archetypes & Starter Scaffolds |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Tier S: Minimalist / Concept** | `3–9` | `55%–85%` | `1–2` | `5–35` | `S1`–`S4` · [`minimal_paradigm_matrix.html`](../skills/top-tier-diagram/templates/minimal_paradigm_matrix.html), [`minimal_editorial_loop.html`](../skills/top-tier-diagram/templates/minimal_editorial_loop.html), [`minimal_geometric_envelope.html`](../skills/top-tier-diagram/templates/minimal_geometric_envelope.html) |
| **Tier M: Clean Balanced** | `8–14` | `40%–55%` | `2–3` | `35–90` | Extended `S1`–`S4` or lean `A2`/`A4`; `<= 1` light inset; borderless tinted washes |
| **Tier L: Dense Flagship** | `15+` | `25%–40%` | `<= 4` | `80–200+` | `A1`–`A6` · [`academic_crisp_zoom.html`](../skills/top-tier-diagram/templates/academic_crisp_zoom.html), [`editorial_parchment_pipeline.html`](../skills/top-tier-diagram/templates/editorial_parchment_pipeline.html), [`obsidian_systems_dark.html`](../skills/top-tier-diagram/templates/obsidian_systems_dark.html), [`precision_circuit_bus.html`](../skills/top-tier-diagram/templates/precision_circuit_bus.html) |

- **Tier S (`S1`–`S4`)**: `S1` Small-Multiple / Row-Paradigm Contrast · `S2` Clean Single-Loop / 3–7 Node Editorial Flow · `S3` Zero-Box Geometric / Concentric Envelope · `S4` Minimal Temporal / Block Progression. **Hard bans**: zero zoom cones, zero fake telemetry footers, zero outer boxes around already aligned rows.
- **Tier L (`A1`–`A6`)**: `A1` Macro+Micro Trapezoid Zoom · `A2` Multi-Stage Pipeline / Gantt / Bento · `A3` Two-Tower + Spanning Attention Bridge · `A4` Pedagogical Baseline vs. Method Contrast · `A5` Precision Signal-Bus Circuit · `A6` Agentic Harness / Trust-Boundary Loop.

---

## 2. Core Craft Rules (Distilled from 35 Late-2026 Frontier Diagrams)

1. **Inverted Stroke Hierarchy**: Keep neutral container boxes whisper-light (`0.8–1.0px`) and give active data-flow wires confident weight (`1.5–1.8px`) so the reader tracks information flow before boxes.
2. **Zero `#000000` Ink & `10%–15%` Tint Fills**: Use the 54 locked `--diag-*` tokens in [`docs/token-contract-v1.md`](./token-contract-v1.md) across `academic-crisp`, `editorial-parchment`, `obsidian-systems-dark`, and `precision-circuit`. Derive pastel fills via `color-mix(in srgb, var(--tone) 12%, var(--diag-surface))`.
3. **Zero Ambiguous Wire Crossings**: Route on explicit integer grids (`100/162/184/208px` pitch, `>= 40px` gutters) with `8–10px` quadratic `Q`-elbows or horizontal-tangent S-curves. Disambiguate every crossing with either a **`4.6px` background knockout halo** or a **semicircular `A6,6` hop bridge**, and mark intentional forks with `r="2.6"` T-dots.
4. **Redundant Dual Encoding**: Pair semantic hues with `stroke-dasharray` (`solid`, `8 4`, `0.5 4.5` round dots, `12 4 2 4`) or shape differences so diagrams remain colorblind- and grayscale-safe.
5. **Concrete Micro-Anchor**: Every diagram includes at least one grounded micro-artifact (real token strip, byte-offset diff laser, compact matrix readout, or quantitative spec pill) rather than hollow `"Input → Model → Output"` boxes.
6. **Offline Native MathML**: Write equations in standard HTML `<math>` (zero LaTeX/KaTeX/MathJax runtime required), adding `stretchy="false"` on subscripted parentheses.

---

## 3. Deterministic Rendering & Automated QA CLI (`render_diagram.mjs`)

`skills/top-tier-diagram/scripts/render_diagram.mjs` automatically verifies **zero JS/console errors, zero external requests (`--strict-offline`), zero text clipping inside SVG containers, zero pairwise label collisions, and non-blank pixel variance** before exiting `0`:

```bash
# macOS / Linux / Git Bash — 3x PNG + exact-artboard LaTeX PDF + transparent web SVG
node skills/top-tier-diagram/scripts/render_diagram.mjs \
  --input ./my_diagram.html \
  --out-dir ./dist \
  --scale 3 --pdf --svg --transparent --strict-offline
```

```powershell
# Windows PowerShell 5.1
node skills\top-tier-diagram\scripts\render_diagram.mjs `
  --input .\my_diagram.html `
  --out-dir .\dist `
  --scale 3 --pdf --svg --transparent --strict-offline
```

Full minimalist guidelines live in [`skills/top-tier-diagram/references/minimalist_craft.md`](../skills/top-tier-diagram/references/minimalist_craft.md); full SVG `<defs>` primitives live in [`skills/top-tier-diagram/references/svg_primitives.md`](../skills/top-tier-diagram/references/svg_primitives.md).
