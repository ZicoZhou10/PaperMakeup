# Contributing to PaperMakeup

> **STOP — Want to build your own paper website?**
> **Install the skill into YOUR repo — do NOT submit your paper as a PR here.**
> PaperMakeup is a reusable agent-skill kit and design system. To create your own project page, install `PaperMakeup` via `npx skills add ZicoZhou10/PaperMakeup` (or copy the starter template into your own GitHub Pages repository). Pull requests containing individual research paper sites will be closed automatically.

Thank you for helping improve `PaperMakeup`! We welcome bug fixes, cross-platform Chrome/font compatibility improvements, accessibility fixes, and lean interactive component refinements that preserve our **zero-dependency core** (Node 22+ built-ins + local Chrome/Edge only — no Python, no Conda, no Playwright, no paid image APIs, no npm build step).

## Before Opening a Pull Request

1. **Keep the Core Zero-Dependency**:
   - Do not add `package.json` runtime dependencies, CDN script/font lock-ins, or custom multi-agent installer CLIs.
   - All templates and showcase pages must work cleanly offline over both local HTTP and `file://`.
2. **Preserve the Locked 54-Token `--diag-*` Contract**:
   - Any CSS or SVG change must keep 1:1 parity across all 4 canonical themes (`editorial-parchment`, `obsidian-systems-dark`, `precision-circuit`, `academic-crisp`) and both polarities (`light` / `dark`) as defined in [`docs/token-contract-v1.md`](./docs/token-contract-v1.md).
3. **Zero Third-Party Screenshots or Private Paths**:
   - Never commit screenshots of third-party websites, third-party paper PDFs, personal home directory paths, or API keys.
   - All showcase visuals must be 100% original or rendered from public CC-BY open papers with attribution.
4. **Run the Full Local QA Suite Before Submitting**:
   ```bash
   # 1. Hygiene, link, manifest & 54-token contract gate
   node tests/pre_publish_audit.mjs

   # 2. 20-gate Chrome CDP check on any edited template or showcase page
   node skills/top-tier-project-page/scripts/page_qa_gate.mjs \
     --file skills/top-tier-project-page/templates/editorial-tech-report.html \
     --strict-soft --out-dir /tmp/papermakeup-qa

   # 3. Offline diagram renderer check on any edited diagram template
   node skills/top-tier-diagram/scripts/render_diagram.mjs \
     --input skills/top-tier-diagram/templates/minimal_paradigm_matrix.html \
     --out-dir /tmp/papermakeup-diag --svg --transparent --strict-offline
   ```
   ```powershell
   # Windows PowerShell 5.1 equivalent
   node tests\pre_publish_audit.mjs
   node skills\top-tier-project-page\scripts\page_qa_gate.mjs --file skills\top-tier-project-page\templates\editorial-tech-report.html --strict-soft --out-dir "$env:TEMP\papermakeup-qa"
   node skills\top-tier-diagram\scripts\render_diagram.mjs --input skills\top-tier-diagram\templates\minimal_paradigm_matrix.html --out-dir "$env:TEMP\papermakeup-diag" --svg --transparent --strict-offline
   ```
5. **Visual Inspection Required for UI/CSS/SVG Changes**:
   - Inspect rendered `1440x900` (light + dark toggled) and `390x844` mobile PNGs and attach before/after screenshots to your PR description. Never commit temporary QA screenshots inside the repository tree.

## Looking for a Makeover or Want to Share Your Site?

- Open a [**Makeover / Showcase Request**](.github/ISSUE_TEMPLATE/makeover-request.md) issue instead of a PR (public CC-BY open papers only).
