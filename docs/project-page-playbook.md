# PaperMakeup Project Page Playbook (2026 Empirical Edition)

> **Empirical Foundation**: Distilled from a live Headless Chrome CDP (`1440x900` desktop + `390x844` mobile) DOM & CSS audit of **24 visually verified Tier-S AI project pages** from H2 2026 (`23/24` released Sep–Dec 2026; `21/24` in the strict 3-month window `2026-09-09`–`2026-12-09`) plus **3 empirical baseline/anti-pattern controls** (`Nerfies 2021`, `OPD Generalization`, `Memory Tax`). Complete sanitized public dataset: [`docs/audit-2026-summary.json`](./audit-2026-summary.json).
> **Interactive Web Essay**: Read the dogfooded interactive report at [`showcase/audit-2026.html`](../showcase/audit-2026.html).

---

## 1. Seven Measured Quantitative Laws (Tier-S N=24 vs. Legacy Baselines)

| # | Measured Dimension | 2026 Tier-S (N=24) Live CDP Median / Rate | Legacy Nerfies / Anti-Pattern Baseline | Production Engineering Rule |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Template & Stack** | **0/24** Bulma/Nerfies; **14/24 (58%) Static HTML + Vanilla JS** (Custom CSS `11`, Tailwind `10`, Distill `2`, Bootstrap `1`) | 2/3 Bulma/Nerfies | World-class craft does not require React/Next.js/Astro builds; clean HTML + CSS + vanilla JS reaches top 1%. |
| **2** | **Ink & WCAG Contrast** | **0/24 pure `#000000` body ink**; median WCAG contrast **`12.71 : 1`** (IQR `9.04–16.19`, min `4.83`, 100% WCAG AA) | `#4A4A4A` washed gray or neon gradient cards | Never use harsh `#000000` body text; use calibrated charcoal (`#141413`–`#3A3935`) or soft off-white (`#E3E5E1`) on obsidian. |
| **3** | **Fluid Display Scale** | Desktop H1 median **`50.0px`** (Visual `56px` vs LLM `49px`; editorial `30–38px`); leading **`1.08`**; **`16/23` (70%) negative tracking**; Mobile H1 median **`34.0px`** (`20/22` paired pages strictly shrink, 100% `<= 48px`) | Original Nerfies stays `48px` on mobile (`letter-spacing: 0`) | Apply `clamp()` fluid sizing, tight display leading (`1.00–1.18`), and negative tracking (`-0.02em` to `-0.055em`) for `H1 >= 36px`. |
| **4** | **Body Comfort Zone** | Body `<p>` median **`17.0px` / `1.54` line-height** (IQR `15.0–17.6px` / `1.49–1.61`) | `OPD` shrinks body to `14px` | Lock body text to **`16–18px`** and **`1.55–1.68` line-height** with `tabular-nums` on tables/metrics. |
| **5** | **Narrow Prose / Wide Breakout** | Prose width median **`760px`** (editorial sweet spot **`625–720px`**); **`20/24` (83%) break media wider** to median **`1405px`** (**`1.64x`** breakout ratio); **`14/24` (58%) include a side TOC** (`157–241px`) | Nerfies prose stretches to `960px` (~125 ch/line), no TOC | Constrain reading prose to `~700px`; break diagrams, sliders, leaderboards, and video grids out to `1040–1425px`. |
| **6** | **Overflow & Video Hygiene** | **0/24 desktop & 0/24 mobile overflow**; across 190 `<video>` tags, **`85.8%` lazy-loaded** (163/190) and **`81.6%` have `poster`** (155/190) | Nerfies: 27 videos, `0%` lazy, `0%` poster (28s load; Android crash bug) | Require `preload="none"` + lightweight `poster` + `IntersectionObserver` on all below-fold videos; ban YouTube hero iframes. |
| **7** | **Vector Craft & Academic UX** | **189 custom large SVGs** (`146` LLM + `43` Visual); **`14/16` (87.5%) BibTeX blocks ship one-click Copy** | `0` custom large SVGs; `0/3` BibTeX copy buttons | Pair interactive benchmark switchers and deterministic `--diag-*` inline SVGs with one-click Copy on every BibTeX/CLI block. |

---

## 2. Four Post-Nerfies Archetypes & Milestone Decision Tree

Choose your archetype strictly by your **strongest 3-second proof artifact**:

```mermaid
flowchart TD
    Q["What is your strongest 3-second visual proof?"]
    Q -->|"Cinematic video / 3D-4D / world model / real robot rollout"| A2["A2 Cinema Visual Showcase<br/>cinema-visual-showcase.html<br/>obsidian-systems-dark"]
    Q -->|"Multi-model benchmark / Pareto curve / agent trace inspector"| A3["A3 Interactive Benchmark Console<br/>interactive-benchmark-console.html<br/>precision-circuit"]
    Q -->|"Long-form technical report / training recipe / architecture essay"| A1["A1 Editorial Tech Report<br/>editorial-tech-report.html<br/>editorial-parchment"]
    Q -->|"Conference paper page / fast high-impact R&D milestone"| A4["A4 Modern Academic Milestone<br/>modern-academic-milestone.html<br/>academic-crisp"]
```

| Archetype | Starter Template | Locked `data-theme` (`polarity`) | Live Frontier Reference Cohort | First-3-Seconds Hero Hook |
| :--- | :--- | :--- | :--- | :--- |
| **A1. Editorial Tech Report** | [`editorial-tech-report.html`](../skills/top-tier-project-page/templates/editorial-tech-report.html) | `editorial-parchment` (`light`) | Anthropic, Thinking Machines, Reflection | Editorial serif H1 + live interactive mechanism canvas + sticky left TOC |
| **A2. Cinema Visual Showcase** | [`cinema-visual-showcase.html`](../skills/top-tier-project-page/templates/cinema-visual-showcase.html) | `obsidian-systems-dark` (`dark`) | NVIDIA Long-WAM, Apple HALO, Runway GWM 2 | Viewfinder HUD hero + synced wipe comparison slider + scenario video grid |
| **A3. Interactive Benchmark Console** | [`interactive-benchmark-console.html`](../skills/top-tier-project-page/templates/interactive-benchmark-console.html) | `precision-circuit` (`light`) | Terminal-Bench 4.1, MIT VISTA, Mistral Large 4 | Instant above-fold `TABLE / PARETO / BARS` leaderboard + sticky Spec Card + trace drawers |
| **A4. Modern Academic Milestone** | [`modern-academic-milestone.html`](../skills/top-tier-project-page/templates/modern-academic-milestone.html) | `academic-crisp` (`light`) | World Labs Atlas, SuperMimic, POSTECH WSP | Subtle drafting grid + accent margin rule + Claim/Pipeline left + 3-KPI right rail |

---

## 3. First-3-Seconds Hero Formula & Assertion-Evidence Rhythm

1. **Short Claim + 1-Line Intuition**: Keep H1 `<= 12` words with tight display leading (`1.02–1.12`) and negative tracking. Never fill the first viewport with a 15-line plain-text Abstract.
2. **Immediate Proof (`opacity: 1` at `DOMContentLoaded`)**: Dedicate `30%–75%` of the initial `1440x900` viewport to live evidence (video, slider, interactive canvas, benchmark table, or key-findings KPI rail). Never hide above-the-fold hero content behind scroll-reveal `opacity: 0` or full-screen splash preloaders.
3. **Metadata & CTA Restraint**: Slim top navbar (`48–56px`, `<= 6` links), `<= 2` author lines, and `2–4` crisp action buttons (1 solid primary + outlined secondary with monochrome SVG icons — zero colorful system emojis).
4. **Assertion-Evidence Six-Stage Arc**:
   - **Hook (Above the Fold)** → **TL;DR & Key Numbers** (full Abstract inside `<details>`) → **Interactive Demo / Core Mechanism** → **Assertion-Evidence H2 Quantitative Comparisons** (write headlines as claims with numbers, e.g., *"4.2x Faster Decoding at 99.1% Recall"*, not dry *"Experiments"*) → **Ablations & Honest Limitations** → **BibTeX with One-Click Copy**.

---

## 4. Dual-Skill Synergy (`top-tier-diagram v2` × `top-tier-project-page`)

Use **both skills together** on the same locked theme ID (see [`docs/token-contract-v1.md`](./token-contract-v1.md)):

- **Hero / Concept / Paradigm Contrast** → Route to `top-tier-diagram v2` **Tier S Minimalist** (`S1`–`S4`: `3–9` elements, `55–85%` open canvas, `1–2` hues, zero zoom cones).
- **Method / System Architecture Deep Dive** → Route to `top-tier-diagram v2` **Tier M Balanced** or **Tier L Flagship** (`A1`–`A6`: macro+micro zoom, `×N` envelopes, `A6,6` crossing hops, offline MathML).
- **Export & Embed**:
  ```bash
  # 1. Export transparent responsive SVG (macOS / Linux / Git Bash)
  node skills/top-tier-diagram/scripts/render_diagram.mjs \
    --input ./diagram.html --out-dir ./figures --svg --transparent --strict-offline

  # 2. Verify full project page across 20+ anti-slop gates + generate 1200x630 OG card
  node skills/top-tier-project-page/scripts/page_qa_gate.mjs \
    --file ./index.html --strict-soft --og-out ./og-card.png --out-dir /tmp/qa_out
  ```
  ```powershell
  # Windows PowerShell 5.1
  node skills\top-tier-diagram\scripts\render_diagram.mjs --input .\diagram.html --out-dir .\figures --svg --transparent --strict-offline
  node skills\top-tier-project-page\scripts\page_qa_gate.mjs --file .\index.html --strict-soft --og-out .\og-card.png --out-dir "$env:TEMP\qa_out"
  ```
- **Standalone Deployment Rule**: When deploying a template to your own GitHub Pages repository, copy `skills/top-tier-project-page/assets/` to `./assets/` and rewrite `../assets/project-page-core.{css,js}` → `./assets/project-page-core.{css,js}` (or inline both files for single-file portability).
