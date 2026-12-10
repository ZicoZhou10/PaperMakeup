# 20-Gate Anti-Slop & Visual QA Standard (`page_qa_gate.mjs`)

> Every gate below is enforced programmatically by [../scripts/page_qa_gate.mjs](../scripts/page_qa_gate.mjs) over Headless Chrome/Chromium CDP (`1440×900` desktop + `1440×900` mid-scroll + `390×844` mobile + optional `1200×630` `--og-out` social card) on Windows, macOS, and Linux, followed by direct visual inspection (`Read`, `read_file`, or `view_image`) of captured screenshots.
> **Release Rule**: Zero `[HARD]` failures permitted (`exit 0`). Resolve `[SOFT]` warnings (`C3`, `E3`) before shipping external milestones.

---

## 1. Quick Spot-Check: Frontier Lab Craft vs. Lazy Nerfies vs. Generic AI Slop

| Dimension | 2026 Tier-S Lab Craft (N=24 Measured) | Lazy Nerfies / Bulma Clone | Generic AI-Generated Slop |
| :--- | :--- | :--- | :--- |
| **Above-the-Fold (0–900px)** | Sharp `<= 12`-word claim + live visual/data proof (video, slider, canvas, console, KPI rail) at `opacity: 1` | Centered full paper title + 20-author wall + `#363636` grey pills + 18-line text Abstract | Neon purple/cyan gradient card wrapping H1 + giant drop shadows + `opacity: 0` scroll-reveal ghosting |
| **Typography & Tracking** | Desktop H1 `30–84px`, tight leading `1.00–1.18`, negative tracking (`-0.02em` to `-0.055em`), mobile H1 `25–44px`; body `16–18px` / `1.50–1.75` | Default `Google Sans`/`Roboto Slab`, `letter-spacing: 0`, unscaled `48px` mobile H1 | Rainbow `background-clip: text` H1 + glowing `text-shadow` + arbitrary weight mixing |
| **Color & Surface** | Warm archival paper (`#FAF9F5`), crisp white (`#FFFFFF`), or stepped obsidian (`#10120F → #151A15`); **0/24 pure `#000000` body ink**; single surgical accent | Stark `#FFFFFF` + default Bulma blue `#3273DC` + heavy grey `#363636` buttons | Blurred purple/cyan glow blobs (`blur >= 40px`) + multi-color rainbow card borders |
| **Prose & Breakout** | Narrow prose `620–760px` + wide media/figure breakout `1100–1425px` (`1.64×` median) | Over-wide `960px` prose (`~125` chars/line) or trapped narrow charts | 3-column generic "Feature Cards" stuffed with oversized decorative icons |
| **Media & Academic UX** | Self-hosted `<video>` w/ `poster` + offscreen `preload="none"` + Assertion-Evidence H2 + `Limitations` + BibTeX Copy + OG card | 27 eager `autoplay` videos (`0%` poster, `0%` lazy) or broken YouTube hero iframe; no BibTeX Copy | 3-second splash preloader logo screen; greyed-out `"Coming soon"` buttons |

---

## 2. Binary 20-Gate Checklist (A1–F2)

### A. First-3-Seconds Hero & Occlusion
- **A1 `[HARD]` Hero Visual/Data Anchor**: Above-the-fold (`y < 900`) contains at least one substantive visual/data anchor (`>= 12,000 px²` visible area: canvas, video, SVG, comparison slider, benchmark console, KPI rail) AND zero `>= 130`-word wall-of-text Abstract paragraphs above the fold.
- **A2 `[HARD]` Zero Hero `opacity: 0` Trap**: Hero H1 (`opacity >= 0.9`) and all major hero blocks in `y < 860` render visibly on initial load without requiring scroll triggers.
- **A3 `[HARD]` Zero Splash Preloader**: No full-screen `position: fixed` overlay (`>= 75%` viewport) blocking content after load.
- **A4 `[HARD]` Zero YouTube/Vimeo Hero Iframe**: Hero footage must be self-hosted `<video>` or live interactive Canvas (never external YouTube/Vimeo `<iframe>` that breaks offline/regionally).
- **A5 `[HARD]` Zero Modal Occlusion & Zero Hero Clipping**: Hit-testing hero H1 center resolves cleanly to H1 (no cookie/popup overlay), and H1 bounds stay inside viewport on both `1440×900` and `390×844`.

### B. Typography & Contrast
- **B1 `[HARD]` Fluid Desktop & Mobile H1 Scale**: Desktop H1 in `30–88px`; Mobile (`390×844`) H1 in `24–44px` and `<=` desktop size.
- **B2 `[HARD]` Tight Display Rhythm & Legible Body**: For desktop H1 `>= 36px`, `line-height` in `0.95–1.22` AND negative `letter-spacing` (`< -0.2px`); body `<p>` `15.5–20.5px` with `line-height` `1.45–1.80`.
- **B3 `[HARD]` Zero `#000000` Body Ink + WCAG AA Contrast**: Body paragraph computed color is never `#000000` AND contrast ratio against effective background is `>= 4.5:1` (target `9:1–17:1`).
- **B4 `[HARD]` Cross-Platform Offline-Safe Font Stack**: Computed `font-family` explicitly includes safe local fonts across Windows, macOS, and Linux (`Helvetica Neue`, `SF Pro Display`, `Segoe UI Variable`, `Liberation Sans`, `Noto Sans`, `Ubuntu`, `PingFang SC`, `Noto Sans SC`, `Sitka`, `Georgia`, `Cambria`, `Cascadia Code`, `DejaVu Sans Mono`, `Consolas`).

### C. Color Restraint & Anti-Slop Aesthetics
- **C1 `[HARD]` Zero AI-Slop 3-Piece Kit**: Zero gradient-clipped rainbow H1 text, zero purple/magenta neon gradient hero wrappers, zero large blurred decorative glow blobs (`blur >= 40px`).
- **C2 `[HARD]` Neutral Dominance & Accent Restraint**: Background canvas remains low-saturation (`sat < 0.25`) and UI interactive buttons stay restrained (`<= 3` high-saturation hue buckets).
- **C3 `[SOFT]` Restrained Hero Action Bar**: `1–5` action buttons (sweet spot `2–4`) above the fold, zero system color emojis inside action buttons (use monochrome inline SVG icons).

### D. Layout, Breakout & Responsiveness
- **D1 `[HARD]` Zero Horizontal Overflow**: `scrollWidth <= innerWidth + 2` on both `1440×900` desktop and `390×844` mobile (including topbar child right-edge checks).
- **D2 `[HARD]` Narrow Prose / Wide Media Breakout**: Desktop median prose paragraph width `520–820px` (sweet spot `620–760px`), widest media/diagram/console `>= 960px`, and `breakoutRatio >= 1.30×` (target `>= 1.35×`).
- **D3 `[HARD]` Navigation Hygiene & Zero Nerfies**: Zero Nerfies/Bulma template classes (`.publication-title`, `.publication-links`, `.hero-body`); pages taller than `4000px` provide a sticky left TOC or compact sticky topbar.

### E. Media Performance, Render Integrity & Interactivity
- **E1 `[HARD]` Video Poster & Offscreen Lazy-Loading**: 100% of `<video>` elements set `poster`, and 100% of offscreen `<video>` (`y > 950`) set `preload="none"` or `data-src` with `IntersectionObserver` playback control.
- **E2 `[HARD]` Zero Errors, Broken/Distorted Images, Hidden Clipping, Raw Math, or Dead Buttons**:
  - `0` uncaught JS exceptions, `0` console errors, `0` failed asset requests, `0` broken images (`complete && naturalWidth > 0`, excluding closed `<dialog>`), `0` `"Coming soon"` dead controls;
  - `0` image aspect-ratio distortions (`> 2%` stretch on non-`object-fit: cover/contain` `<img>`);
  - `0` hidden text clippings inside `overflow-x: hidden` containers;
  - `0` unrendered raw LaTeX delimiters (`$$...$$`, `\[...\]`, `$\alpha_i$`) or `<mjx-merror>` / `.katex-error` math failures.
- **E3 `[SOFT]` Academic Polish (`tabular-nums` + BibTeX Copy)**: Visible tables enforce `font-variant-numeric: tabular-nums`; any BibTeX block ships a working one-click Copy button verified by interactive click test.

### F. Sibling `top-tier-diagram v2` Integration Hygiene
- **F1 `[HARD]` Zero White Patch, Responsive `viewBox`, Zero Duplicate Caption**: Every `.figure-stage svg` declares `viewBox`, renders without an opaque `#FFFFFF` patch on parchment/dark hosts, has zero `<text>` clipping outside `viewBox` (computed in transformed root SVG coordinates), and contains zero baked-in outer `"Figure N:"` captions (host `<figcaption>` exclusively owns captions).
- **F2 `[HARD]` Mobile Wide-Diagram Readability**: Diagrams with aspect ratio `> 1.8:1` enable horizontal scrolling (`overflow-x: auto` + `min-width >= 500px`) or provide a `.figure-zoom-btn` full-resolution lightbox on `390×844` mobile.
