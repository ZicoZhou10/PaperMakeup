<!--
STOP: Want to build your own paper website?
Install PaperMakeup into YOUR repository (`npx skills add ZicoZhou10/PaperMakeup`) —
do NOT submit your personal paper website as a PR to this repository!
-->

## Summary

<!-- What problem does this PR solve or what improvement does it make? -->

## Type of Change

- [ ] Cross-platform / bug fix (`scripts/`, `assets/`, `templates/`)
- [ ] Documentation / playbook / bilingual README sync
- [ ] Accessibility / visual polish / QA gate improvement
- [ ] CI / packaging / manifest update

## Verification Checklist (Required)

- [ ] Ran `node tests/pre_publish_audit.mjs` — **PASS (exit 0)**
- [ ] Ran `page_qa_gate.mjs --strict-soft` on affected templates/showcase pages — **PASS (exit 0)**
- [ ] Ran `render_diagram.mjs --strict-offline` on affected diagram templates (if applicable) — **PASS (exit 0)**
- [ ] Zero new `npm`/Python/Conda/Playwright dependencies or external CDN links introduced
- [ ] Zero third-party screenshots, personal paths, or temporary QA outputs committed
- [ ] Visually inspected `1440x900` (light & dark) and `390x844` mobile screenshots (attach below if UI/CSS/SVG changed)
