# PaperMakeup Cross-Skill Token & Web-Embedding Contract (`v1.0` Locked)

This contract binds `skills/top-tier-diagram/` (**Micro**: single publication-grade vector diagram) and `skills/top-tier-project-page/` (**Macro**: full Post-Nerfies project page or technical HTML report) with **1:1 semantic parity**, guaranteeing zero white-box patches, zero font jumps, zero dual-caption collisions, and seamless light/dark polarity switching.

---

## 1. Canonical Root Attributes

Every diagram root (`[data-diagram-root]` and standalone exported `<svg>`) and host project page (`<html>`) declares:

- `data-theme="academic-crisp | editorial-parchment | obsidian-systems-dark | precision-circuit"`
- `data-theme-polarity="light | dark"`

When a user toggles the host page theme (`[data-theme-toggle]`), `project-page-components.js` synchronizes both `data-theme` and `data-theme-polarity` onto every embedded `[data-diagram-root]` SVG so diagrams re-skin natively without `filter: invert(1)`.

---

## 2. All 54 Locked `--diag-*` Tokens (4 Themes)

### Theme 1: `academic-crisp` (`polarity: light`) — 19 tokens
Papers, modern academic milestones, multimodal/3D/4D architectures.

```css
--diag-bg: #FFFFFF;             --diag-surface: #FAF9F5;        --diag-surface-cool: #F4F7FA;
--diag-ink: #1C1C1E;            --diag-ink-sub: #475569;        --diag-ink-muted: #6E6E73;
--diag-border: #CBD5E1;         --diag-border-strong: #94A3B8;
--diag-accent-blue: #3A6FB2;    --diag-accent-blue-soft: #CBE0F7;
--diag-accent-mint: #4A8548;    --diag-accent-mint-soft: #D6EED3;
--diag-accent-violet: #6654C2;  --diag-accent-violet-soft: #E6E1FB;
--diag-accent-butter: #AD8624;  --diag-accent-butter-soft: #FDF3C5;
--diag-accent-coral: #B95D54;   --diag-accent-coral-soft: #F7D5CF;
--diag-accent-bus: #824B50;
```

### Theme 2: `editorial-parchment` (`polarity: light`) — 18 tokens
Technical reports, agent loops, narrative architecture essays.

```css
--diag-mat: #E8E6DC;               --diag-bg: #FAFAF8;             --diag-surface: #F0EFEA;
--diag-ink: #141413;               --diag-ink-body: #3A3935;       --diag-ink-muted: #73726C;
--diag-border: #C2C0B6;            --diag-border-soft: #DCDAD0;
--diag-accent-terracotta: #D97757; --diag-accent-terracotta-soft: #FBECE6;
--diag-accent-ochre: #B98449;      --diag-accent-ochre-soft: #FDF4E3;
--diag-accent-blue: #2A78D6;       --diag-accent-blue-soft: #E8F1FC;
--diag-accent-violet: #6250D6;     --diag-accent-violet-soft: #EEEBFC;
--diag-accent-green: #138E65;      --diag-accent-crimson: #B93535;
```

### Theme 3: `obsidian-systems-dark` (`polarity: dark`) — 15 tokens
Cinema visual showcases, distributed inference, RL sandboxes, dark mode.

```css
--diag-bg: #10120F;             --diag-surface: #151A15;        --diag-surface-2: #1A1C19;
--diag-surface-3: #252B25;      --diag-pill-green: #263727;     --diag-pill-cyan: #182529;
--diag-border: #3B4539;         --diag-border-subtle: #2C342B;
--diag-ink: #E3E5E1;            --diag-ink-muted: #A8ABA6;      --diag-ink-faint: #787D76;
--diag-accent-green: #7FEE64;   --diag-accent-cyan: #40C6ED;
--diag-accent-violet: #C29BFC;  --diag-accent-amber: #F5A623;
```

### Theme 4: `precision-circuit` (`polarity: light`) — 18 tokens
Benchmark consoles, quantized autograd circuits, protocols, trust boundaries.

```css
--diag-bg: #FAFAFA;             --diag-surface: #FFFFFF;        --diag-paper: #F2F1ED;
--diag-ink: #282828;            --diag-ink-muted: #504945;
--diag-border: #C9C9C9;         --diag-border-group: #D8D8D8;
--diag-accent-bf16: #0E9972;    --diag-accent-bf16-soft: #E2F3EE;
--diag-accent-nvfp4: #0387E7;   --diag-accent-nvfp4-soft: #D9EDFB;
--diag-accent-fp32: #0155BF;    --diag-accent-fp32-soft: #E0EBF7;
--diag-accent-mxfp8: #EF402C;   --diag-accent-mxfp8-soft: #FDE6E4;
--diag-trust-untrusted: #DCF1FF;
--diag-trust-verified: #FDFFAC;
--diag-trust-output: #DAF9D3;
```

*(Unique token definitions across the 4 palettes plus the 5 shared font variables below constitute the canonical 54-token cross-skill contract enforced by [`tests/pre_publish_audit.mjs`](../tests/pre_publish_audit.mjs).)*

---

## 3. Cross-Platform Offline Font Stack (Windows / macOS / Linux)

Both skills enforce offline-safe font stacks that render sharply on Windows, macOS, and Ubuntu/Linux CI without external font CDNs:

```css
--diag-font-sans:    "Helvetica Neue", "SF Pro Display", "Segoe UI Variable Text", "Segoe UI", "Liberation Sans", "Noto Sans", "Ubuntu", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
--diag-font-display: "SF Pro Display", "Helvetica Neue", "DIN Next LT Pro", "Liberation Sans", "Noto Sans", "PingFang SC", "Noto Sans SC", sans-serif;
--diag-font-serif:   "Sitka Display", "Georgia", "Cambria", "Liberation Serif", "Noto Serif", "Noto Serif SC", serif;
--diag-font-mono:    "Cascadia Code", "Cascadia Mono", "SF Mono", "DejaVu Sans Mono", "Ubuntu Mono", "Consolas", monospace;
--diag-font-math:    "Cambria Math", "STIX Two Math", "Cambria", math, serif;
```

---

## 4. Web-Embedding Rules (`render_diagram.mjs` ↔ `.figure-stage`)

1. **Responsive `viewBox` Required**: Standalone exported `.svg` files MUST preserve `viewBox="0 0 W H"` with `width: 100%; height: auto;` (never fixed pixel dimensions that break responsive scaling).
2. **Backdrop Clearing (Zero White/Dark Patches)**:
   - Dark-theme standalone `.svg` includes a first-child `<rect data-diag-backdrop fill="var(--diag-bg)"/>` so standalone PNG/PDF exports have a proper dark canvas.
   - Under `render_diagram.mjs --svg --transparent` (or when embedded inside a host `.figure-stage`), `.figure-stage [data-diag-backdrop] { fill: none; }` clears the backdrop so the host card surface shows through seamlessly.
3. **Strict Caption Ownership (Zero Dual Captions)**:
   - Diagrams exported by `top-tier-diagram` NEVER bake formal outer `"Figure N: ..."` prose captions inside the `<svg>` (internal `(a)/(b)` sub-panel markers and compact legends are allowed).
   - The host project page's `<figure class="figure-stage"><figcaption>` owns figure numbering, bold headline, explanation text, and native `<dialog>` lightbox zoom.
4. **Dual-Polarity Host Overrides**:
   - `skills/top-tier-project-page/assets/project-page-core.css` defines cross-theme fallback `--diag-*` overrides inside both light and `obsidian-systems-dark` selectors so switching themes on ANY starter template keeps every embedded SVG crisp and high-contrast.
