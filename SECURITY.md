# Security Policy & Executable Script Disclosure

`PaperMakeup` ships two executable Node.js 22+ scripts inside its skills (`skills/top-tier-project-page/scripts/page_qa_gate.mjs` and `skills/top-tier-diagram/scripts/render_diagram.mjs`) plus one repository-level CI hygiene checker (`tests/pre_publish_audit.mjs`). Because automated skill registries and security scanners (such as `NVIDIA SkillSpector` and `davila7/claude-code-templates` manual `triage:human` review) inspect scripts that launch local browsers or evaluate DOM queries, this document explicitly details their exact security boundary.

## Security Guarantees

1. **Zero Network Egress**:
   - Neither `page_qa_gate.mjs` nor `render_diagram.mjs` makes any outbound network requests, telemetry pings, analytics calls, or external LLM/image API calls.
   - Under `--strict-offline` (the default CI mode and recommended workflow), any external `http(s)` request triggered by an audited HTML/SVG page causes an immediate hard failure.
2. **Strictly `127.0.0.1` Ephemeral Localhost**:
   - Local HTML/SVG files are served exclusively via Node's built-in `http.createServer` bound to `127.0.0.1` on an OS-assigned ephemeral port (`port: 0`), shut down cleanly in a `finally` block before process exit.
   - Chrome DevTools Protocol (`--remote-debugging-port=0`) listens only on loopback (`127.0.0.1`) with an isolated temporary `--user-data-dir` deleted immediately on teardown.
3. **No Remote `eval`, No Dynamic Code Fetch, Zero External Dependencies**:
   - Both scripts use **only** Node.js 22+ standard library modules (`node:child_process`, `node:fs/promises`, `node:http`, `node:os`, `node:path`, `node:url`) and native `fetch`/`WebSocket`. Zero `npm` packages, zero `postinstall` hooks, zero obfuscated blobs.
   - CDP `Runtime.evaluate` runs only fixed, static, read-only DOM/computed-style inspection probes bundled inline in the script source against the user's own local HTML/SVG file (never executing remote or unreviewed payloads).
   - `child_process.spawn` is invoked **without `shell: true`** using an explicit array of fixed flags against a verified local Chrome/Edge/Chromium binary path (`CHROME_PATH` or standard OS install directories).
4. **Browser Sandbox Discipline (`--no-sandbox` Strictly Opt-In / CI-Root-Only)**:
   - On normal developer workstations (Windows, macOS, non-root Linux), Chrome runs **with its full native OS sandbox enabled**.
   - `--no-sandbox` is appended **only** when explicitly requested via `--no-sandbox` OR when running inside an automated CI/container root environment (`process.env.CI === 'true' || (typeof process.getuid === 'function' && process.getuid() === 0)`).
5. **Zero Secrets on Disk**:
   - `PaperMakeup` requires no API keys, tokens, or credentials. `tests/pre_publish_audit.mjs` runs on every commit in CI to enforce zero leaked tokens, secrets, or local home paths.

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `1.0.x` | Yes |

## Reporting a Vulnerability

If you discover a security issue (for example, path traversal in the ephemeral static server, unsafe argument handling, or XSS in `project-page-components.js`), please report it privately via GitHub Security Advisories on this repository rather than opening a public issue. We aim to acknowledge reports within 72 hours.
