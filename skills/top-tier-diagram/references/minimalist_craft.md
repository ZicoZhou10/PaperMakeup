# Minimalist AI Diagram Craft Reference (Tier S & Tier M)

> **Empirical Baseline**: Distilled from 24 deduplicated, visually verified late-2026 ultra-clean frontier AI figures (12 high-popularity alphaXiv papers + 12 frontier lab tech-HTML blogs across Modal, Runway Research, Anthropic Engineering/Research/Alignment, Thinking Machines Lab, Black Forest Labs, Cursor, Prime Intellect, AllenAI, UC Berkeley, MIT, Stanford, Georgia Tech/Harvard, Oxford) plus 6 production raw inline `<svg>` + scoped `.css` reverse-engineered extractions (`3.0 KB`–`11.1 KB`). Strictly 1:1 locked to the existing 54 `--diag-*` tokens and Chrome 158 Windows offline font stack.

---

## 1. The Zero-Hiding Principle: Why Simple Diagrams Are Harder

In a 30-node flagship architecture, structural density hides average spacing or an extra accent hue. In a **3–9 element** minimalist figure, **every single pixel is exposed**: 1px too much border weight, one gratuitous hue, a 2px alignment wobble, or generic empty boxes immediately read as a cheap PowerPoint or default TikZ flowchart.

### Quantitative Contrast: Tier S vs. Tier M vs. Tier L

| Dimension | **Tier S: Minimalist / Concept** | **Tier M: Clean Balanced** | **Tier L: Dense Flagship** |
| :--- | :--- | :--- | :--- |
| **Primary Elements** | **`3–9`** *(or 2–6 invariant frames × 2–4 glyphs)* | **`8–14`** | **`15+`** *(14–18 blocks/panel)* |
| **Open Canvas** | **`55%–85%`** *(up to `95%` for zero-box geometry)* | **`40%–55%`** | **`25%–40%`** |
| **Semantic Hues** | **Strict `1–2` hues** *(80%+ neutral surface)* | **`2–3` hues** | **`<= 4` hues** *(+ 4 dash channels)* |
| **Word Budget** | **`5–35` words** *(`<= 65` for numbered storyboards)* | **`35–90` words** | **`80–200+` words** |
| **Comprehension Time** | **`1.5–3s` instant "Aha!"** *(legible at thumbnail)* | **`5–10s`** | **`10–30s` layered study** |
| **Connectors** | Delete arrows where alignment/numbering/color suffices (`1–4` crisp wires max) | Lean orthogonal / S-curves | Full Manhattan bus + halos/hops + T-dots |
| **Zoom Cones / Footers** | **Strictly `0` zoom cones, `0` fake telemetry footers, `<= 1` nesting layer** | `<= 1` light dashed inset | `1–2` zoom cones + `×N` stacks + legends |
| **Visual QA Threshold** | **Minimalist Rubric: `>= 94` S-tier / `< 86` FAIL** | Hybrid check (`>= 92`) | **Flagship Rubric: `>= 92` S-tier / `< 85` FAIL** |

### Complexity Router Guardrails (Step 0)
1. **Hard Tier S Lock**: Prompts containing *simple, minimal, clean, concept, paradigm comparison, intuition, Fig. 1, blog illustration, 3-second clarity*, or `<= 6` core entities **MUST route to Tier S**—never pad with zoom cones or telemetry bars.
2. **Earn Complexity Upward**: Escalate to Tier M or Tier L *only* when the prompt explicitly specifies `>= 10` simultaneous operators, multi-precision backward graphs, or macro+micro internals.
3. **Downward Hygiene Inheritance**: Tier M figures inherit Tier S borderless washes, `<= 3` hue restraint, and zero redundant outer frames.

### 1:1 Lock to the 54 Existing `--diag-*` Tokens
Minimalist mode introduces **zero conflicting token prefixes** and reuses the 4 locked themes verbatim:
- **`academic-crisp` (`light`)** (`S1`, `S3`, `S4`): `--diag-bg: #FFFFFF`, `--diag-surface: #FAF9F5`, `--diag-ink: #1C1C1E`, `--diag-ink-muted: #6E6E73`, `--diag-border: #CBD5E1`; single spotlight `--diag-accent-blue` (`#3A6FB2` / `#CBE0F7`), `--diag-accent-mint` (`#4A8548`), or `--diag-accent-violet` (`#6654C2`).
- **`editorial-parchment` (`light`)** (`S2`, `S1`): `--diag-mat: #E8E6DC` linen mat + `--diag-bg: #FAFAF8` alabaster card + `--diag-surface: #F0EFEA`; spotlight `--diag-accent-terracotta` (`#D97757` / `#FBECE6`), optional secondary `--diag-accent-blue` (`#2A78D6` / `#E8F1FC`).
- **`obsidian-systems-dark` (`dark`)** (`S3`, `S4`, `S1`): `--diag-bg: #10120F` *(must carry `[data-diag-backdrop]` for `--transparent`)*, `--diag-surface-2: #1A1C19`, `--diag-border: #3B4539`, `--diag-ink: #E3E5E1`, `--diag-ink-muted: #A8ABA6`, `--diag-ink-faint: #787D76`; single luminous spotlight `--diag-accent-green` (`#7FEE64`) or `--diag-accent-violet` (`#C29BFC`).
- **`precision-circuit` (`light`)** (`S4`): `--diag-bg: #FAFAFA`, `--diag-paper: #F2F1ED`, `--diag-ink: #282828`; monochrome cobalt family `--diag-accent-fp32` (`#0155BF`) + `--diag-accent-nvfp4` (`#0387E7`) + single warm bottleneck spotlight.

---

## 2. Four Minimalist Archetypes (`S1`–`S4`)

Pick **one** archetype before placing a single coordinate:

| ID | Archetype | Typical `1x viewBox` | Elements | Open Canvas | Primary Themes | Frontier Exemplars |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **`S1`** | **Small-Multiple / Row-Paradigm Contrast** | `1040×400`–`1400×440` (`2.6:1`–`3.2:1`) | `3–6` invariant frames or `3` rows | **`65%–82%`** | `academic-crisp`, `obsidian-systems-dark` | Runway GWM Worlds 2, Energy-Based ML Fig. 3, VISTA Fig. 1, Anthropic GRAFT 3×3, Slow SVReg |
| **`S2`** | **Clean Single-Loop / 3–7 Node Editorial Flow** | `1000×410`–`1200×620` (`2.4:1`–`2:1`) | `3–7` core nodes + `0–1` shared rail | **`55%–79%`** | `editorial-parchment`, `academic-crisp` | SuperMimic Fig. 2, Anthropic Scion 7-Node, Looped Models II, AllenAI DR-Anything, Correction Training |
| **`S3`** | **Zero-Box Geometric / Concentric Envelope / Vector Intuition** | `900×468`–`1160×580` (`1.9:1`–`2:1`) | `3–6` shapes/vectors, `0–2` boxes | **`65%–95%`** | `obsidian-systems-dark`, `academic-crisp` | Modal Request·Burst·Limit, MechInterp Superposition Fig. 5, Platonic Reasoning Fig. 3, QF3 Trust Cone |
| **`S4`** | **Minimal Temporal / Block / Wave Progression** | `1000×300`–`1200×460` (`3.3:1`–`2.6:1`) | `3–7` swimlanes / sliding windows | **`55%–70%`** | `precision-circuit`, `obsidian-systems-dark`, `academic-crisp` | Modal Rubin Kernel Overlap, Thinking Machines Expert Waves, Runway Praxis-1, Next-Concept Modeling, Cursor Walgit |

### Archetype Signature Moves
- **`S1` Invariant Frame Diffing**: Hold axes, data clusters, or row scaffolding 100% identical across frames/rows so the eye decodes *only* the single changing mechanism (Runway GWM2: 2 primitives on `110px` pitch; EBM Fig. 3: identical 3 blue basins, only vermilion negatives move; VISTA: neutral + cool-blue rows (a)–(b), single emerald loop in row (c)).
- **`S2` Shared Rail & Single Spotlight**: Anchor 3 stage cards above one full-width neutral bottom rail (`Replay Buffer` / `Verified Pool`) to kill all cross-stage wire spaghetti; route one overhead return arc with a background-colored label mask; spotlight *only* the trainable or novel delta node in 1 accent hue (SuperMimic, Anthropic Scion).
- **`S3` Subtraction Over Boxing**: Replace rectangular cards with nested concentric envelopes (`100/200/300px`), zero-box vector tripods, dashed proximity rings, or whisper-gray (`#ECECEA`) marginal density silhouettes + translucent trust wedges.
- **`S4` Geometric Interlock & Borderless Strips**: Let sloped trapezoids physically interlock to prove GPU overlap in 5 words (Modal Rubin), or use borderless `color-mix()` bars inside a single rounded `<clipPath>` (Thinking Machines Expert Waves), or color-matched left/right manifests with zero cross-panel arrows (Cursor Walgit).

---

## 3. Five Non-Negotiable Minimalist Craft Laws (With Raw SVG/CSS Recipes)

### Law 1: Open Canvas Discipline (`55%–85%` Breathing Room)
- If solid blocks and arrows cover `> 45%` of the artboard, the diagram is no longer Tier S—cut copy in half, merge redundant nodes, and widen gutters (`>= 48–64px` inter-column, `>= 36–48px` outer margin).
- **Four Subtraction Cuts**: (1) replace outer group borders with whitespace gutters; (2) replace inter-card arrows with numbered badges (`01`, `02`, `03`); (3) replace cross-panel wires with matched dot hues; (4) keep container nesting strictly `<= 1` layer.

### Law 2: Strict `1–2` Hue Spotlighting & The Solidity Ladder
- Keep **80%+** of the canvas calm neutral. Reserve **Hue #1** strictly for the novel contribution / active / trainable delta. Unlock **Hue #2** *only* for an irreducible binary split (Control vs. Object plane, Host vs. Device, Good vs. Bad).
- **Encode hierarchy through solidity before adding color**: `Solid fill` -> `7%–14% translucent wash` -> `Dotted outline` -> `25%–30% contrast ghosting` (discarded history). Double concentric borders encode `2×` weight/emphasis without adding a new hue.
```css
/* Modal Obsidian 3-Tier Solidity Ladder (1 luminous hue: --diag-accent-green) */
.tier-core  { fill: var(--diag-accent-green); stroke: none; }
.tier-mid   { fill: var(--diag-accent-green); fill-opacity: 0.07;
              stroke: var(--diag-accent-green); stroke-opacity: 0.48; stroke-width: 1; }
.tier-bound { fill: none; stroke: #5F665C; stroke-width: 1; stroke-dasharray: 2 4; }

/* BFL Borderless 14% oklab Wash + Auto-Darkened WCAG Label */
.pill-wash       { --tone: var(--diag-accent-blue); fill: color-mix(in oklab, var(--tone) 14%, var(--diag-bg)); stroke: none; }
.pill-wash-label { fill: color-mix(in oklab, var(--tone) 75%, var(--diag-ink)); }
```

### Law 3: Primitive Economy (`2–3` Semantic Shapes Max)
Limit primary geometry to **2–3 distinct shapes** whose silhouettes carry domain meaning:
- **Rotated 45° rounded diamond + borderless horizontal pill** (`14×14 rx="1.5" rotate(45)` + `height="28" rx="6"`) = discrete events vs. continuous compute streams (Runway GWM2).
- **Sloped trapezoids** = GPU kernel ramp-up / tail-drain interlocking overlap (Modal Rubin).
- **Concentric bottom-left squares (`100/200/300px`)** = guaranteed / elastic / capped envelopes (Modal Burst).
- **45° diagonal hatched `44×32` tiles** = abstract video frames without photographic texture noise (BFL FLUX 3).
- **Calibrated rounded skeleton bars** = abstract chat/document transcripts without wall-of-text clutter (Anthropic Safety Eval).

### Law 4: Sub-Pixel Optical Precision (Copy-Ready SVG Micro-Recipes)

#### A. Exact 45° Corner-Arc Leader Tangency + `1.5px` Dot Knockout Ring + Half-Pixel Snapping (Modal)
For a rounded rectangle `(x, y, w, h)` with corner radius `r`, the exact 45° top-right corner-arc tangent point is:
`cx = x + w - r * (1 - Math.SQRT1_2)` (`x + w - 0.292893 * r`), `cy = y + r * (1 - Math.SQRT1_2)`.
For `r = 8`, offset = **`2.3431px`**. When snapping a `1px` stroked box to `.5` coordinates (`x="64.5" y="228.5" width="199" height="199"`), compute the tangent from its actual stroke centerline corner (`263.5 - 2.3431 = 261.16`, `228.5 + 2.3431 = 230.84`) and wrap every `r="3"` leader dot in a `stroke="var(--diag-bg)" stroke-width="1.5"` knockout ring:
```xml
<rect x="64.5" y="228.5" width="199" height="199" rx="8" fill="var(--diag-accent-green)" fill-opacity="0.07" stroke="var(--diag-accent-green)" stroke-opacity="0.48" stroke-width="1" />
<path d="M 261.16,230.84 H 440" stroke="#2F362D" stroke-width="1" fill="none" />
<circle cx="261.16" cy="230.84" r="3" fill="var(--diag-accent-green)" stroke="var(--diag-bg)" stroke-width="1.5" />
```

#### B. `<clipPath>` Flush Multi-Stage Strips (Thinking Machines)
Set `rx="0" stroke="none"` on adjacent sub-stage rectangles and wrap them in one rounded `<clipPath>` for razor-flush junctions with softly rounded outer ends:
```xml
<defs><clipPath id="stage-run"><rect x="120" y="76" width="480" height="24" rx="5" /></clipPath></defs>
<g clip-path="url(#stage-run)">
  <rect x="120" y="76" width="180" height="24" fill="var(--diag-accent-fp32)" />
  <rect x="300" y="76" width="36"  height="24" fill="#FCDCAC" />
  <rect x="336" y="76" width="104" height="24" fill="color-mix(in srgb, var(--diag-accent-fp32) 22%, var(--diag-bg))" />
</g>
```

#### C. Pure Vector 6-Fold Snowflake & Solid-Cutout Flame Micro-Glyphs (Never Raw Emojis!)
```xml
<!-- True 6-Fold Symmetric Frozen Snowflake (centered at 0,0; stroke muted neutral) -->
<g id="glyph-frozen" stroke="var(--diag-ink-muted)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <g><line x1="0" y1="-6.6" x2="0" y2="6.6" /><path d="M-1.9,-4.7 L0,-3.2 L1.9,-4.7 M-1.9,4.7 L0,3.2 L1.9,4.7" /></g>
  <g transform="rotate(60)"><line x1="0" y1="-6.6" x2="0" y2="6.6" /><path d="M-1.9,-4.7 L0,-3.2 L1.9,-4.7 M-1.9,4.7 L0,3.2 L1.9,4.7" /></g>
  <g transform="rotate(120)"><line x1="0" y1="-6.6" x2="0" y2="6.6" /><path d="M-1.9,-4.7 L0,-3.2 L1.9,-4.7 M-1.9,4.7 L0,3.2 L1.9,4.7" /></g>
</g>
<!-- Solid Spotlight Flame Silhouette + Inner Background Teardrop Cutout -->
<g id="glyph-trainable">
  <path d="M0.4,-6.8 C3.1,-3.8 5.0,-1.3 5.0,1.6 C5.0,4.5 2.8,6.6 0,6.6 C-2.8,6.6 -5.0,4.5 -5.0,1.6 C-5.0,-0.4 -3.8,-2.3 -2.3,-3.5 C-2.5,-2.0 -1.8,-1.0 -0.9,-0.8 C-1.5,-3.1 -0.6,-5.1 0.4,-6.8 Z"
        fill="var(--diag-accent-terracotta)" />
  <path d="M0.1,0.4 C1.4,1.5 2.0,2.6 2.0,3.8 C2.0,5.0 1.1,5.8 0,5.8 C-1.1,5.8 -2.0,5.0 -2.0,3.8 C-2.0,2.5 -1.2,1.5 0.1,0.4 Z"
        fill="var(--diag-bg)" />
</g>
```

#### D. Overhead Return-Arc Knockout Pill & 45° Diagonal Frame Hatch
Break overhead return arcs cleanly behind labels (`"next iteration"`, `"sync θ"`) by drawing a `fill="var(--diag-bg)"` pill `6–8px` wider than the text before rendering the label. For noisy tokens or abstract video frames, fill `rx="3..4"` squares with a `6×6` `patternTransform="rotate(45)"` single-hue hatch pattern.

### Law 5: Zero-Box Alignment Typography, Pitch Grids & One Concrete Anchor
- **Restraint**: Max **1–2 font families** and **2–3 font sizes**; build hierarchy via ink opacity/luminance steps (`100% -> 60% -> 40%`) and letter-spacing (`+0.08em..+0.12em` mono kickers, `-0.015em` titles) instead of bolding everything.
- **Role Split & Subscript Precision**: `--diag-font-sans` for concepts/sub-lines, `--diag-font-mono` exclusively for binaries/specs/code (`scion-daemon`, `k = 8 rollouts`, `D_KL ≤ 0.08`), `--diag-font-math` for variables. Always use `<tspan dy="2.5" font-size="8.2">0</tspan>` subscripts instead of Unicode `₀` (Cascadia Code renders `₀` like a hollow degree ring) and set symmetric `2–3px` connector clearance at both source and target borders.
- **Pitch Grid & Pill Padding**: Lock every row/column to an exact integer pitch (`100px`, `104px`, `110px`, `162px`, `184px`) and enforce **`>= 14px` horizontal padding** inside every labeled pill/card (never let text graze a rounded border!).
- **One Micro-Dose of Grounding**: Embed **exactly 1 concrete detail** inside the `5–35` word budget (a real spec pill, exact verification predicate `check(x, y) → r ∈ {0, 1}`, token pass counts, or a concrete 9-word example) so simplicity proves mechanism instead of staying generic.

---

## 4. Ten Anti-Overengineering Bans (Strictly Forbidden in Tier S / M)

1. **No Forced Zoom Cones**: Never split a 4-node concept into a macro spine + dotted trapezoid zoom cone + micro inset; use `S1` small-multiples or `S4` lanes instead.
2. **No Fake Telemetry Footers**: Never invent bottom KPI strips (`Latency: 12ms | Throughput: 99.4% | HEALTHY`) on conceptual figures; leave open canvas or use 1 domain-relevant inline pill.
3. **No Nested Card-in-Card Soup**: Strictly `<= 1` container nesting layer in Tier S; separate groups with whitespace gutters or whisper divider hairlines.
4. **No `> 2` Hue Rainbow Creep**: Start 100% monochrome and unlock at most `1–2` hues; express tiers with solidity (`solid` / `7–14%` tint / `dotted` / `25%` ghost).
5. **No Verbose Prose Paragraphs**: Keep primary labels `1–4` words and sub-lines `<= 6` words; abstract transcripts with skeleton bars or replace words with silhouettes.
6. **No Compulsive Arrow-itis**: Delete redundant arrows whenever numbered stages, aligned timelines, or matched color dots already encode causality; keep remaining wires `1.0–1.5px` with `6.5–7px` markers.
7. **No Heavy Uniform `#000000` Wireframe Boxes**: Use borderless `color-mix()` washes or `1px` `10%–20%` low-contrast neutral hairlines.
8. **No Baked-In Poster Banners or `"Figure N:"` Captions**: Keep formal figure captions outside `<svg>`; at most include a quiet `11px` mono kicker + single-line thesis when context demands it.
9. **No Generic Empty 4-Box Flowcharts**: Never deliver bare `"Input → Encoder → Decoder → Output"` rectangles with zero domain silhouette or concrete micro-anchor.
10. **No Raw Colored Emojis (`🔥❄️🚀`) or SaaS Glow/Shadow Slop**: Always use uniform `1.2–1.4px` inline SVG vector micro-glyphs and clean flat/luminance elevation.

---

## 5. Dedicated Minimalist 100-Point Visual QA Rubric (Tier S)

> **Pass Bar**: **`94–100`** = S-Tier Minimalist Masterpiece | **`86–93`** = A-Tier (trim & polish recommended) | **`< 86`** = **FAIL (mandatory rework)**.

| Dimension | Wt | S-Tier Minimalist Standard | Key Deductions |
| :--- | :---: | :--- | :--- |
| **1. 3-Second Comprehension & Anti-Bloat** | **22** | Core mechanism instant in `<= 3s` even at thumbnail; clean `S1`–`S4` fit; `3–9` elements; `0` zoom cones, `0` fake telemetry footers, `<= 1` nesting | Forced zoom cone / fake KPI bar (`-10`); slow >5s parse (`-8`); generic empty boxes (`-8`); >1 card nesting (`-5`) |
| **2. Open Canvas Poise (`55%–85%`)** | **18** | `55%–85%` clean open space (`90%+` zero-box geometry); symmetric margins; whitespace & alignment replace unnecessary boxes/arrows | Crowded `< 50%` open (`-8`); redundant boxes/arrows (`-5`); lopsided margins (`-4`) |
| **3. Color Restraint & Solidity Ladder** | **16** | Strictly `1–2` semantic hues, 80%+ neutral surface; crisp solid / `7–14%` wash / dotted / ghost tiers; zero `#000` ink; WCAG AA `>= 4.5:1` | `>= 3` unnecessary hues (`-7`); flat uniform borders (`-5`); poor text contrast (`-5`) |
| **4. Primitive Economy & Concrete Micro-Anchor** | **14** | `2–3` max domain-authentic primitives; `>= 1` concrete micro-anchor; clean inline SVG micro-glyphs, zero raw emojis | `>= 5` cluttered shapes (`-5`); zero concrete anchor (`-6`); raw emoji or neon glow (`-6`) |
| **5. Sub-Pixel Optical Precision & Pitch Grid** | **12** | Locked integer pitch grid; exact 45° tangent leaders + `1.5px` dot knockout rings; crisp `x.5` `1px` hairlines; flush `<clipPath>` strips; zero crossings/grazing | Tangled dot/leader or drifted tangent (`-4`); uneven pitch (`-4`); line grazing text (`-5`) |
| **6. Typographic Restraint & Breathing Room** | **10** | `5–35` words (`<= 65` storyboard); 1–2 families, 2–3 sizes, opacity/tracking hierarchy; **`>= 14px` pill horizontal padding**; verified local Windows fonts | Prose walls inside boxes (`-5`); cramped pill `< 10px` pad (`-4`); orphan wrap / raw LaTeX (`-4`) |
| **7. Deterministic QA Gate & `--diag-*` Contract** | **8** | `render_diagram.mjs --strict-offline` = `PASS` (0 errors/clipping/collisions); preserves 54 `--diag-*` tokens, `data-theme`, `viewBox`, `[data-diag-backdrop]`; 3x PNG + standalone SVG visually checked via `Read` / `read_file` / `view_image` | Skipped QA or `FAIL` (`-8` veto); skipped visual inspection (`Read` / `read_file` / `view_image`) (`-8` veto); broken token contract or baked `"Figure N:"` (`-5`) |
