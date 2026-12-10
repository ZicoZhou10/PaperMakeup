# PaperMakeup: Single-Prompt Dual-Skill Workflow

Use these copy-ready prompts with any coding agent that supports `SKILL.md` (**Antigravity, Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot**, and 75+ others via `npx skills add`).

---

## 1. Zero-CLI Install Prompt ("For Agents")

If you do not want to run shell install commands manually, paste this into your coding agent:

```text
Install both skills from https://github.com/ZicoZhou10/PaperMakeup (`skills/top-tier-project-page` and `skills/top-tier-diagram`) into my agent's skills directory using `npx skills add ZicoZhou10/PaperMakeup` (or `gh skill install ZicoZhou10/PaperMakeup --pin v1.0.0`), then confirm both SKILL.md files are active.
```

---

## 2. One-Folder Material Drop -> Complete Project Page + Deterministic Figures

Put your raw materials into a single folder `./materials/`:
```text
./materials/
├── paper.pdf          # or paper.tex / milestone-notes.md
├── results.csv        # or tables.json (metrics + confidence intervals)
├── refs.bib           # BibTeX entry
└── demos/             # optional self-hosted MP4 clips + WebP poster frames
```

Then run this single prompt in your coding agent:

```text
Using both `top-tier-project-page` and `top-tier-diagram`, build a standalone GitHub-Pages-ready project website in `./docs/` from everything in `./materials/`:

1. Ingest `./materials/` first: extract the core <= 12-word claim, 1-sentence thesis, 3–4 verified headline KPIs (never invent numbers), Assertion-Evidence H2 outline, structured benchmark JSON, and BibTeX.
2. Pick the best matching archetype & canonical theme (`editorial-parchment`, `obsidian-systems-dark`, `precision-circuit`, or `academic-crisp`) and copy `project-page-core.css` + `project-page-components.js` into `./docs/assets/` (rewriting `../assets/` -> `./assets/` so `./docs/` deploys cleanly with zero 404s).
3. Author our figures using `top-tier-diagram` in the exact same canonical theme:
   - Use **Tier S Minimalist** (`S1`–`S4`, 55–85% open canvas, 1–2 hues) for the Hero / intuition concept figure.
   - Use **Tier M/L Flagship** (`A1`–`A6`) for the main Method architecture diagram.
   - Render each figure with `render_diagram.mjs --svg --transparent --strict-offline`, verify `status: "PASS"`, inspect the 3x PNG visually, and embed cleanly inside `<figure class="figure-stage breakout-wide">` (clearing `[data-diag-backdrop]`, host `<figcaption>` owns `FIGURE N:`).
4. Populate OpenGraph + Twitter Card `<meta>` tags pointing to `./og-card.png` and wire interactive benchmark tabs, wipe comparison sliders (if pairs exist), collapsible trace/ablation drawers, and one-click BibTeX copy.
5. Run `page_qa_gate.mjs --file ./docs/index.html --strict-soft --og-out ./docs/og-card.png --out-dir ./qa_out`, confirm 20/20 PASS (exit 0), visually inspect desktop (`1440x900`), mid-scroll, mobile (`390x844`), and `og-card.png` (`1200x630`), fix any visual blemish, and report exact paths.
```

---

## 3. Standalone Figure-Only Prompt (`top-tier-diagram`)

```text
Using `top-tier-diagram`, create a clean <Tier S minimalist concept | Tier L flagship architecture> figure for <describe mechanism> in the `editorial-parchment` (or `academic-crisp` / `obsidian-systems-dark` / `precision-circuit`) theme. Render via `render_diagram.mjs --scale 3 --pdf --svg --transparent --strict-offline`, visually inspect the 3x PNG, and iterate until it passes the rubric cleanly.
```
