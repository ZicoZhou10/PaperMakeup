---
name: top-tier-diagram
description: >-
  Author, render, and visually verify frontier-lab quality AI diagrams across BOTH ultra-clean
  minimalist concept figures (Tier S: 3–9 elements, 55–85% open canvas, 1–2 hues) AND dense
  flagship model architectures, system/agent harnesses, multimodal/4D pipelines, and precision
  dataflow schematics (Tier M/L) using deterministic HTML5 + inline SVG + offline native MathML
  rendered via zero-dependency Headless Chrome CDP (3x sRGB PNG + exact-artboard vector PDF +
  standalone SVG). Use whenever a task asks for a technical architecture diagram, conceptual
  explainer, paradigm comparison, paper method figure, system schematic, or technical blog/project-page
  figure. Do not use for quantitative data charts/benchmark plots, interactive 3D/WebGL canvases, or
  photoreal image generation.
license: MIT
compatibility: >-
  Requires Node.js >= 22 and local Chrome, Chromium, or Edge on Windows, macOS, or Linux.
  Zero npm dependencies, zero Python/Playwright, zero external image-generation APIs.
metadata:
  author: PaperMakeup
  version: "1.0.0"
---

# Top-Tier AI Research & Systems Diagram Skill (v2: Complexity-Tiered Craft)

Produce publication-grade technical diagrams calibrated to late-2026 frontier-lab craft (Anthropic, Thinking Machines Lab, Modal, Runway, DeepSeek, Moonshot Kimi, NVIDIA, Cursor, Black Forest Labs, Google DeepMind, Stanford/MIT/UC Berkeley) with **complexity-tiered routing** so simple concepts stay razor-clean and flagship architectures stay crystal-structured.

## Progressive Disclosure References
- **Tier S / M Minimalist Craft, `S1`–`S4` Archetypes, 10 Anti-Bloat Bans & Minimalist Rubric**: [references/minimalist_craft.md](./references/minimalist_craft.md)
- **Tier L Dense Flagship Grammar, 54 Locked `--diag-*` Tokens & Flagship Rubric**: [references/craft_playbook.md](./references/craft_playbook.md)
- **Copy-Ready SVG `<defs>`, Routing, Micro-Primitives & Embedding Contract**: [references/svg_primitives.md](./references/svg_primitives.md)
- **Starter Theme Scaffolds**:
  - *Tier S Minimalist*: [minimal_paradigm_matrix.html](./templates/minimal_paradigm_matrix.html) (`academic-crisp` · `S1` 3-Row Contrast) | [minimal_editorial_loop.html](./templates/minimal_editorial_loop.html) (`editorial-parchment` · `S2` 5-Node Cycle) | [minimal_geometric_envelope.html](./templates/minimal_geometric_envelope.html) (`obsidian-systems-dark` · `S3` Concentric Envelope)
  - *Tier L Flagship*: [academic_crisp_zoom.html](./templates/academic_crisp_zoom.html) (`A1` Zoom) | [editorial_parchment_pipeline.html](./templates/editorial_parchment_pipeline.html) (`A6` Parchment) | [obsidian_systems_dark.html](./templates/obsidian_systems_dark.html) (`A2/A6` Obsidian) | [precision_circuit_bus.html](./templates/precision_circuit_bus.html) (`A5` Circuit)
- **Renderer & Automated QA CLI**: [scripts/render_diagram.mjs](./scripts/render_diagram.mjs)

---

## Mandatory Step 0: Complexity Tier Router (Default to Simplest Tier)

Choose **one** tier before writing any markup. **Default low**: never inflate a simple concept into Tier L to "look impressive."

| Tier | Elements | Open Canvas | Hues | Words | Route & QA Bar |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Tier S: Minimalist / Concept** | `3–9` | `55%–85%` *(to 95%)* | **`1–2`** | `5–35` *(<=65 cards)* | `S1`–`S4` · `minimalist_craft.md` · `templates/minimal_*.html` · **0 zoom cones, 0 fake telemetry footers** · Rubric `>= 94` (`< 86` FAIL) |
| **Tier M: Clean Balanced** | `8–14` | `40%–55%` | `2–3` | `35–90` | Extended `S1`–`S4` or lean `A2/A4` · `<= 1` light inset · inherit minimalist borderless washes · Rubric `>= 92` |
| **Tier L: Dense Flagship** | `15+` | `25%–40%` | `<= 4` | `80–200+` | `A1`–`A6` · `craft_playbook.md` · flagship templates · `1–2` zoom cones + `×N` envelopes + 4-dash bus · Rubric `>= 92` (`< 85` FAIL) |

- **Hard Tier S Lock**: If the prompt says *simple / minimal / clean / concept / paradigm comparison / Fig. 1 / blog figure / 3-second clarity* or names `<= 6` core entities, **lock to Tier S** and read [references/minimalist_craft.md](./references/minimalist_craft.md) first. Upgrade to Tier M/L only when the user explicitly requires `>= 10` simultaneous internal operators, precision buses, or macro+micro zoom internals.

---

## 6-Step Closed-Loop Workflow (Mandatory)

1. **Brief & Visual Budget**: State the single mechanism the figure proves and lock the Step 0 Tier budget. Include **at least 1 concrete micro-anchor** (real token states, 9-word sentence, inline spec pill, diff laser, or score grid — never empty `"Input -> Model -> Output"` boxes).
2. **Select Archetype & Theme**:
   - **Tier S (`S1`–`S4`)**: `S1` Small-Multiple / Row-Paradigm Contrast | `S2` Clean Single-Loop / 3–7 Node Editorial Flow | `S3` Zero-Box Geometric / Concentric Envelope / Vector Intuition | `S4` Minimal Temporal / Block / Wave Progression.
   - **Tier L (`A1`–`A6`)**: `A1` Macro+Micro Zoom | `A2` Multi-Stage Pipeline / Gantt / Bento | `A3` Two-Tower + Spanning Bridge | `A4` Pedagogical Contrast | `A5` Precision Signal-Bus Circuit | `A6` Agentic Harness / Trust Loop.
   - **Locked Themes**: `academic-crisp` (`light`), `editorial-parchment` (`light`), `obsidian-systems-dark` (`dark`), `precision-circuit` (`light`). Start from the closest `./templates/` scaffold.
3. **Explicit Coordinate Blueprint**: Lock exact pitch grids (`100/110/162/184/208px`), gutters (`>= 40–64px`), and port/tangent coordinates *before* coding SVG paths.
4. **Author Deterministic Offline HTML+SVG+MathML**:
   - **Tier S Craft**: Favor `55–85%` open canvas, solidity ladder (`solid` / `7–14%` wash / `dotted` / `25%` ghosting), 2–3 semantic primitives, `45°` corner-arc tangent leaders (`cx = x+w-r*(1-√2/2)`) + `1.5px` bg dot knockout rings, `<clipPath>` flush bars, inline SVG snowflake/flame glyphs (never raw emojis), `>= 14px` pill padding, and zero unnecessary arrows or outer boxes.
   - **Tier L Craft**: Inverted stroke hierarchy (`0.8–1.0px` containers vs. `1.5–1.8px` wires), `10–15%` `color-mix()` tints, Manhattan `Q`-elbows / S-curves, `4.6px` knockout halos or `A6,6` hop bridges on every crossing, `r="2.6"` T-dots, redundant color + `stroke-dasharray`.
   - **Cross-Platform Offline-Safe Font Stacks (Windows / macOS / Linux)**: Use `"Helvetica Neue"`, `"SF Pro Display"`, `"Segoe UI Variable Text"`, `"Liberation Sans"`, `"Noto Sans"`, `"Ubuntu"`, `"PingFang SC"` *(base name only, never `Bold`)*, `"Noto Sans SC"`, `"Cascadia Code"`, `"DejaVu Sans Mono"`, `"Cambria Math"`, and `"STIX Two Math"` (avoid relying on uninstalled webfonts under `--strict-offline`). Add `stretchy="false"` on simple subscripted `<math>` parentheses.
5. **Render & Run Automated QA Gate** (macOS/Linux Bash & Windows PowerShell):
   ```bash
   # macOS / Linux (Bash / Zsh)
   node "<skill-dir>/scripts/render_diagram.mjs" --input ./diagram.html --out-dir ./out --scale 3 --pdf --svg --strict-offline
   ```
   ```powershell
   # Windows (PowerShell 5.1+)
   node "<skill-dir>\scripts\render_diagram.mjs" --input .\diagram.html --out-dir .\out --scale 3 --pdf --svg --strict-offline
   ```
   Confirm `status: "PASS"` (`exceptions: 0`, `consoleErrors: 0`, `failedRequests: 0`, `externalRequests: 0`, `clippedTexts: 0`, `collidingLabels: 0`, balanced margins). Pass `--no-sandbox` only if required inside a rootless container (auto-enabled in CI/root).
6. **Mandatory Visual Inspection (`Read / read_file / view_image`) & Polish Loop**:
   - Open the rendered 3x PNG directly with your agent's image inspection tool (`Read`, `read_file`, or `view_image`) and score it against the **Minimalist 100-Pt Rubric** (`>= 94` S-tier, `< 86` FAIL) for Tier S or **Flagship 100-Pt Rubric** (`>= 92` S-tier, `< 85` FAIL) for Tier L.
   - Fix any visual blemish, over-engineering creep, cramped pill padding, or label grazing, re-render, and re-verify visually before delivery.

---

## Web & Project-Page Embedding Contract (Locked 54 `--diag-*` Tokens)

- **Standardized Tokens & Theme Metadata**: Preserve the locked 54 `--diag-*` custom properties (`--diag-bg`, `--diag-surface`, `--diag-ink`, `--diag-ink-muted`, `--diag-border`, `--diag-accent-*`, `--diag-font-*`), set `data-theme="<id>" data-theme-polarity="light|dark"` on `[data-diagram-root]`, and tag any full-canvas SVG background `<rect>` with `data-diag-backdrop` so `--transparent` or host CSS (`fill: none`) clears it cleanly.
- **Responsive `<svg>` & External Captions**: Set explicit `viewBox="0 0 W H"` (`width: 100%; height: auto;`) on the primary `<svg>`; keep formal paper captions (`"Figure 1: ..."`) **outside** `<svg>` so sibling `top-tier-project-page` `<figcaption>` owns numbering natively.
- **Multi-Format Export**: Use `--svg --transparent` for host-embeddable SVG, `--scale 3 --transparent` for overlay PNGs, and `--pdf` for single-page selectable-text LaTeX `\includegraphics{fig.pdf}`.
