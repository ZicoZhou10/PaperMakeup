# AI Research & Systems Diagram Craft Playbook

> **Empirical Baseline**: Distilled from 35 deduplicated, visually verified late-2026 frontier AI method & architecture diagrams (Anthropic, Thinking Machines Lab, DeepSeek, Moonshot Kimi, NVIDIA, Modal, Cursor, Google DeepMind, MiniMax, ByteDance Seed, Alibaba Qwen, Meta FAIR, Stanford/MIT/UC Berkeley), 15+ primary production SVG/CSS and PDF vector drawing-tree extractions, and local Windows Chrome 158 deterministic font/rendering audits.

---

## 1. Six Core Layout Archetypes & Topology Rules

Choose **one** deliberate archetype before writing a single coordinate.

| ID | Archetype | Best For | Aspect & 1x Artboard | Primary Reading Flow |
| :--- | :--- | :--- | :--- | :--- |
| **A1** | **Macro+Micro Callout / Trapezoid Zoom** (`macro_micro_callout`) | Deep model backbone + 1–2 zoomed internal operators (MoE, sparse attention, SSM) | `16:9`–`4:3` (`1240×680`–`1200×900`) | Macro spine (32–40% width) → dotted trapezoid cone or `[b][c]` badges → micro inset (60–68%) |
| **A2** | **Multi-Stage Pipeline / Gantt / Bento** (`multi_stage_pipeline`) | 4–6 stage spatial/training pipelines, multi-GPU async schedules, full-model spec sheets | `2.2:1` (`1360×600`) or Bento `5:4` (`1200×960`) | Unboxed L→R rhythmic columns, horizontal GPU swimlanes + `now` playhead, or 3-row Bento w/ bottom token strips |
| **A3** | **Two-Tower Vertical + Cross-Layer Bus** (`two_tower_cross_bus`) | Encoder-decoder, multimodal towers, looped/recurrent stacks w/ cross-layer memory | `16:9` (`1240×680`) or `4:3` (`1200×900`) | Bottom→top towers linked by a **spanning shared-attention pill** (never spaghetti wires) + peripheral bus corridor (`>= 48px`) + nested dotted `×N` envelopes |
| **A4** | **Pedagogical Contrast w/ Concrete Anchoring** (`pedagogical_contrast_anchor`) | Baseline vs. method comparisons (RLVR/OPD/VOPD, TF vs. AR), mechanism explainers | `2.2:1` (`1320×600`) or `3:2` (`1200×800`) | Shared concrete top prompt/task → asymmetric contrast (35% baselines vs. 65% method, or 35%-opacity faded siblings vs. 100% focal rollout) → bottom equation/legend |
| **A5** | **Precision Signal-Bus Circuit** (`precision_signal_circuit`) | Quantized autograd/GEMM graphs, distributed protocols, hardware datapaths | `2.3:1` (`1240×520`) | Strict integer grid (`node=160px`, `pitch=208px`, `gutter=48px`); top rail L→R (forward), bottom rail R→L (backward), center persistent state spine |
| **A6** | **Agentic Harness / Trust-Boundary Loop** (`agentic_harness_trust_loop`) | Agent orchestrators, sandboxed verification, memory hierarchies, security boundaries | `16:9`–`2:1` (`1200×660`) | Left ingress/policy → explicit trust firewall or stepped abstraction pyramid / `N×M` sandbox grid → right verifier/telemetry/memory sink |

### Key Topology Discipline
- **Spatial Bridging Over Wire Spaghetti**: When 2–3 vertical towers share attention, span **one floating horizontal pill** across all lanes instead of drawing crossing diagonal edges.
- **Collapse Deep Repetition**: Replace 4+ identical stacked layers with nested `0.8–1.0px` dotted `×N` envelopes, SVG curly braces, or 3D offset card decks (`dx=+5, dy=-4`).
- **Temporal Asynchrony Requires Swimlanes**: Express zero-bubble multi-GPU overlap or streaming latency with horizontal hardware rows, staggered diagonal handoffs, a vertical `now` cursor, and quantitative timing callouts (`wait 0.00 s`).

---

## 2. Color, Surface Elevation & Standardized `--diag-*` Token Contract

### Non-Negotiable Color Rules
1. **Ban `#000000` ink and saturated raw RGB fills (`#FF0000`/`#0000FF`/`#00FF00`)**: Always use soft charcoal ink (`#1C1C1E`, `#26251E`, `#282828`, `#3A3935`) and subtle tinted canvases.
2. **Programmatic `10%–15%` Tint Derivation**: Compute semantic node fills via `color-mix(in srgb, var(--tone) 12%, var(--diag-surface))` (light) or `16%` (dark); keep borders at `10%–20%` ink opacity.
3. **Decouple Hue vs. Luminance**:
   - **Hue** = Modality / subsystem / precision / trust boundary (max **1–4 hues** per figure; keep 70–85% neutral).
   - **Luminance** = Compute cost / active state / focal weight (pale tint = cheap linear or background; deep fill w/ white text = expensive softmax or active spotlight; monochrome ramp for homogeneous ensembles `k=1..K`).
4. **WCAG AA & Colorblind Redundancy**: Maintain `>= 4.5:1` contrast on text (never put white text on pale `12%` tint fills!). Never differentiate critical signal lines by hue alone—always pair hue with `stroke-dasharray` or shape.
5. **Elevation Without Mud**: Build depth via 2–4% surface luminance steps + `1px` hairlines. Avoid heavy drop shadows and neon glows.

### Four Production Theme Palettes (Web-Embedding `--diag-*` Standard)

Every diagram declares `data-theme="<id>" data-theme-polarity="light|dark"` on `[data-diagram-root]`.

#### Theme 1: `academic-crisp` (`polarity: light`) — Papers, Model Architectures, Multimodal/4D
```css
:root {
  --diag-bg: #FFFFFF;           --diag-surface: #FAF9F5;       --diag-surface-cool: #F4F7FA;
  --diag-ink: #1C1C1E;          --diag-ink-sub: #475569;       --diag-ink-muted: #6E6E73;
  --diag-border: #CBD5E1;       --diag-border-strong: #94A3B8;
  --diag-accent-blue: #3A6FB2;  --diag-accent-blue-soft: #CBE0F7;
  --diag-accent-mint: #4A8548;  --diag-accent-mint-soft: #D6EED3;
  --diag-accent-violet: #6654C2;--diag-accent-violet-soft: #E6E1FB;
  --diag-accent-butter: #AD8624;--diag-accent-butter-soft: #FDF3C5;
  --diag-accent-coral: #B95D54; --diag-accent-coral-soft: #F7D5CF;
  --diag-accent-bus: #824B50;
}
```

#### Theme 2: `editorial-parchment` (`polarity: light`) — Technical Blogs, Agent Loops, Narrative Pipelines
```css
:root {
  --diag-mat: #E8E6DC;          --diag-bg: #FAFAF8;            --diag-surface: #F0EFEA;
  --diag-ink: #141413;          --diag-ink-body: #3A3935;      --diag-ink-muted: #73726C;
  --diag-border: #C2C0B6;       --diag-border-soft: #DCDAD0;
  --diag-accent-terracotta: #D97757; --diag-accent-terracotta-soft: #FBECE6;
  --diag-accent-ochre: #B98449;      --diag-accent-ochre-soft: #FDF4E3;
  --diag-accent-blue: #2A78D6;       --diag-accent-blue-soft: #E8F1FC;
  --diag-accent-violet: #6250D6;     --diag-accent-violet-soft: #EEEBFC;
  --diag-accent-green: #138E65;      --diag-accent-crimson: #B93535;
}
```

#### Theme 3: `obsidian-systems-dark` (`polarity: dark`) — Distributed Inference, Sandboxes, Dark Slides
```css
:root {
  --diag-bg: #10120F;           --diag-surface: #151A15;       --diag-surface-2: #1A1C19;
  --diag-surface-3: #252B25;    --diag-pill-green: #263727;    --diag-pill-cyan: #182529;
  --diag-border: #3B4539;       --diag-border-subtle: #2C342B;
  --diag-ink: #E3E5E1;          --diag-ink-muted: #A8ABA6;     --diag-ink-faint: #787D76;
  --diag-accent-green: #7FEE64; --diag-accent-cyan: #40C6ED;
  --diag-accent-violet: #C29BFC;--diag-accent-amber: #F5A623;
}
```

#### Theme 4: `precision-circuit` (`polarity: light`) — Quantization, Protocols, Trust-Boundary Graphs
```css
:root {
  --diag-bg: #FAFAFA;           --diag-surface: #FFFFFF;       --diag-paper: #F2F1ED;
  --diag-ink: #282828;          --diag-ink-muted: #504945;
  --diag-border: #C9C9C9;       --diag-border-group: #D8D8D8;
  /* 4 redundant color+dasharray precision channels */
  --diag-accent-bf16: #0E9972;   --diag-accent-bf16-soft: #E2F3EE;  /* solid */
  --diag-accent-nvfp4: #0387E7;  --diag-accent-nvfp4-soft: #D9EDFB; /* dotted 0.5 4.5 round */
  --diag-accent-fp32: #0155BF;   --diag-accent-fp32-soft: #E0EBF7;  /* dashed 8 4 */
  --diag-accent-mxfp8: #EF402C;  --diag-accent-mxfp8-soft: #FDE6E4; /* dash-dot 12 4 2 4 */
  /* Optional binary trust-boundary fills */
  --diag-trust-untrusted: #DCF1FF; --diag-trust-verified: #FDFFAC; --diag-trust-output: #DAF9D3;
}
```

---

## 3. Line Weight, Routing & Zero-Ambiguity Crossing Grammar

### Inverted Stroke Hierarchy (Light Boxes, Confident Wires)
- **Pastel tensor boxes**: `stroke: none` or `0.8px` muted same-hue border.
- **Neutral operator boxes / cards**: `0.8px – 1.0px` low-contrast neutral (`#C9C9C9` / `#C2C0B6` / `#3B4539`).
- **Dashed repeat / group envelopes**: `0.8px – 1.0px`, `stroke-dasharray: 3 3` or `4 3`.
- **Active data-flow wires**: `1.5px – 1.8px` semantic color or charcoal (`#3A3A3F` / `#404040`).
- **Focal spotlight / diff alignment laser**: `1.8px – 2.2px` crimson or accent.

### Routing & Crossings
1. **Orthogonal Manhattan + `8–10px` Q-Elbows** for architectures and circuits; **horizontal-tangent cubic S-curves** (`C x1+0.42dx,y1 x1+0.50dx,y2 x2,y2`) only for 1-to-N fan-out / N-to-1 fan-in. Avoid arbitrary diagonal box-to-box arrows.
2. **Explicit Crossing Disambiguation** (zero bare crosses):
   - **Canvas Knockout Halo**: Paint an under-path (`stroke-width = wire + 3.2px`, color = `--diag-bg` / panel fill) directly beneath the foreground crossing wire.
   - **Semicircular Hop Bridge (`A6,6`)**: Insert an unbroken solid `6px` arc jumping perpendicular wires.
3. **T-Junction Fork Dots**: Place a solid `r="2.6"` circle at every bus branch point to visually distinguish intentional forks from crossings.
4. **Uniform Markers**: Always set `markerUnits="userSpaceOnUse"` on `<marker>` definitions (compact solid `7–8px` triangles for academic/circuit diagrams; rounded `1.35px` open chevrons for editorial/dark-mode diagrams).

---

## 4. Typography, Offline MathML & Micro-Iconography

### Cross-Platform Offline-Safe Font Stack (Windows / macOS / Linux)
Do **not** rely on uninstalled `Inter`, `IBM Plex Sans`, `Roboto`, `JetBrains Mono`, `Fira Code`, or `Computer Modern` under `--strict-offline`. Use:
```css
:root {
  --diag-font-sans: "Helvetica Neue", "SF Pro Display", "Segoe UI Variable Text", "Segoe UI", "Liberation Sans", "Noto Sans", "Ubuntu", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  --diag-font-display: "SF Pro Display", "Helvetica Neue", "DIN Next LT Pro", "Liberation Sans", "Noto Sans", "Ubuntu", "PingFang SC", "Noto Sans SC", sans-serif;
  --diag-font-serif: "Sitka Display", "Georgia", "Cambria", "Noto Serif", "Liberation Serif", "Noto Serif SC", serif;
  --diag-font-mono: "Cascadia Code", "Cascadia Mono", "Ubuntu Mono", "DejaVu Sans Mono", "Liberation Mono", "Consolas", monospace;
  --diag-font-math: "Cambria Math", "STIX Two Math", "Cambria", math, serif;
}
```
> **CJK Trap**: Use `"PingFang SC"` / `"Source Han Sans CN"` (never `"PingFang SC Bold"`). Prefer `"Noto Sans SC"` first when distinct `400/500/600/700` Chinese weights are required.

### Four-Tier Type Scale (1x Artboard `1080–1360px` wide)
- **Tier 1 (Title / Panel Heading)**: `18–20px`, weight `700`, tracking `-0.02em`, stacked above subtitle (avoid single-line overflow wraps!).
- **Tier 2 (Section Tag / Tower Header)**: `12.5–14px` weight `600`, or `9.8–10.5px` uppercase mono with `+0.06em` tracking.
- **Tier 3 (Primary Node Label)**: `12–13.5px`, weight `600`, horizontal padding `>= 12–16px` inside node boxes.
- **Tier 4 (Sub-labels, Edge Annotations, Tensor Shapes, Legends)**: `9.5–11.5px`, muted ink (`--diag-ink-muted`), mono for shapes/IDs, italic serif/math for symbols.

### Native Offline MathML Rules
- Set `font-family: "Cambria Math", math;` on `<math>`.
- Add `stretchy="false"` on `<mo stretchy="false">(</mo>` / `<mo stretchy="false">)</mo>` around simple subscripted terms (leave stretchy default `true` around tall `<mfrac>` fractions!).
- Insert `<mspace width="0.16em"/>`–`0.24em` after operators (`arg max`, `log`, `Softmax`).

### Eight High-Leverage Domain Micro-Primitives (see `svg_primitives.md` for copy-ready markup)
1. **3D Stacked Tensor / Instance Decks** (`+5, -4` offsets)
2. **Coral-Tipped RoPE Token Bars & 6-State Token Dictionary** (solid, `×` masked, 45° hatch noisy, dashed ghosted/imagined)
3. **Head × Block Score / Block-Causal Attention Matrices** (compact micro-grids + translucent projection cones)
4. **Nested Dotted `×N` Envelopes & Handcrafted SVG Curly Braces**
5. **Dimension-Change Trapezoids (`W_down`/`W_up`) & Mini Router Bar-Chart Histograms**
6. **Concrete Code / JSON Diff Laser Cards & Mini Radix/WAL Index Tables**
7. **Typographic Status Pills (`FROZEN`/`TRAINABLE`) & Monochrome Thin-Stroke Vector Icons**
8. **Math Operator Circles (`⊕`, `⊗`, `σ`) & 3-State Dark-Mode Status Rings**

---

## 5. Twelve Banned Anti-Patterns ("Instant Amateur Tells")

1. **Pure `#000000` thick borders + saturated Excel rainbow fills** -> use `0.8–1.0px` neutral borders + `10–15%` tint fills.
2. **Colored Unicode Emojis (`🚀🔥❄️`) or mismatched clipart** -> use typographic status pills + uniform `1.4px` vector icons.
3. **Poster-collage overload** (mixing bar charts, GPU photos, and method boxes) -> keep method schematics pure.
4. **Bare wire crossings & diagonal spaghetti** -> use Manhattan routing, spanning bridges, knockout halos, or `A6,6` hops.
5. **Flat equal stroke weights** (`1.5px` boxes + `1.5px` arrows) -> enforce inverted stroke hierarchy.
6. **Generic empty boxes ("Encoder -> Agent -> Memory")** -> embed at least one concrete micro-anchor.
7. **Suffocated text / line-grazing labels / orphan title wraps** -> enforce `>= 12px` padding, stack title+subtitle, clear lines by `>= 6px`.
8. **Hue-only encoding on parallel critical wires** -> bind redundant `stroke-dasharray` + legend.
9. **Offline font drift** (specifying uninstalled web fonts without verified local fallbacks) -> always use verified Windows fonts + `--strict-offline`.
10. **SaaS marketing slop** (sparkle stars, neon gradient banners, muddy heavy drop shadows) -> calm surface elevation only.
11. **Inconsistent radii, markers, or misaligned grids** -> lock uniform `rx`, `markerUnits="userSpaceOnUse"`, `8/10px` grid.
12. **Raw LaTeX leakage (`\alpha`, `x_{1:t}`) or malformed giant MathML parentheses** -> render native MathML (`stretchy="false"` where needed) or clean `<tspan>` subscripts and visually inspect.

---

## 6. Pre-Delivery 100-Point Visual QA Rubric

> **Bar**: **`92–100`** = S-Tier Frontier Release | **`85–91`** = A+ Publication Ready | **`< 85`** = FAIL (mandatory rework before delivery).

| Dimension | Weight | S-Tier Standard | Key Deductions |
| :--- | :---: | :--- | :--- |
| **1. Topology, Grid Rhythm & Reading Flow** | **20** | Right archetype; mechanism readable in 1–3s; crisp integer grid alignment; natural macro→micro flow | Deep box-in-box (-5); unclear flow (-6); jagged alignment (-4) |
| **2. Color Restraint, Surface Hierarchy & Semantics** | **18** | Strict theme adherence (`<= 4` hues); soft `10–15%` tints; hue=role & luminance=cost; WCAG AA contrast | Raw black/rainbow (-6); inconsistent color semantics (-5); poor contrast (-4) |
| **3. Inverted Stroke Weight, Routing & Crossings** | **16** | `0.8–1px` containers vs `1.5–1.8px` wires; clean elbows/S-curves; zero bare crossings (halos/hops); redundant dash coding | Bare cross (-5); heavy box wireframe (-4); diagonal line over text (-5) |
| **4. Typography, MathML & Breathing Room** | **14** | Clear 4-tier hierarchy; verified local fonts; crisp MathML; generous padding; zero orphan wraps or grazing labels | Font fallback drift (-4); raw LaTeX / ugly MathML (-4); cramped text (-3) |
| **5. Concrete Anchoring & Domain Micro-Primitives** | **14** | >= 1 authentic micro-evidence anchor (token bar, diff laser, matrix, index table); harmonious iconography; complete legend | Bare generic boxes (-8); unexplained symbol/wire (-3); emoji/clipart (-5) |
| **6. Information Density & Negative Space Balance** | **10** | `25%–40%` clean negative space; symmetric outer margins; clean repetition folding (`×N`, opacity fade) | Cluttered collage (-5); lopsided margins (-4); verbose prose walls (-3) |
| **7. Deterministic QA Gate & Multi-Format Export** | **8** | `render_diagram.mjs --strict-offline` = `PASS` (0 errors/clipping/collisions); 3x PNG + vector PDF + SVG; verified via `Read` / `read_file` / `view_image` | Skipped QA or `FAIL` (-8 veto); skipped visual inspection (`Read` / `read_file` / `view_image`) (-8 veto) |

---

## 7. Web & Project-Page Embedding Contract

When diagrams are embedded into technical HTML project pages (e.g. sibling `ai-project-page-craft` pages), slides, or papers:
1. **CSS Custom Properties**: Use the `--diag-*` naming prefix (`--diag-bg`, `--diag-surface`, `--diag-ink`, `--diag-ink-muted`, `--diag-border`, `--diag-accent-*`, `--diag-font-*`) and set `data-theme="<theme>" data-theme-polarity="light|dark"` on `[data-diagram-root]` so host pages can match polarity or theme cleanly.
2. **Responsive SVG Root**: Keep `viewBox="0 0 W H"` on the primary `<svg>` so host pages can embed standalone `--svg` exports responsively (`width: 100%; height: auto;`).
3. **External Captions Only**: Keep paper captions (`"Figure 1: ..."`) outside the `<svg>` artboard; HTML wrapper header/footer bars remain cleanly separable from the standalone `<svg>` export.
4. **Transparent / Multi-Target Export**: Support `--svg` (style-inlined standalone SVG), `--transparent` (transparent PNG overlays), and `--pdf` (1-page exact-artboard vector PDF).
