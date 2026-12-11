# PaperMakeup v1.0.0 Launch Kit

> All metrics below are verified verbatim against [`docs/audit-2026-summary.json`](https://github.com/ZicoZhou10/PaperMakeup/blob/v1.0.0/docs/audit-2026-summary.json) (`2026-12-09`, 24 late-2026 Tier-S AI project pages + 3 baseline controls measured via Headless Chrome 158 CDP), live [`showcase/audit-2026.html`](https://zicozhou10.github.io/PaperMakeup/audit-2026.html), commit `45ab2a3` / tag `v1.0.0`, and 3-OS CI run [`48504574077`](https://github.com/ZicoZhou10/PaperMakeup/actions/runs/48504574077) (`ubuntu-latest`, `macos-latest`, `windows-latest` 3/3 PASS).

---

## 1. Show HN Titles

1. `Show HN: PaperMakeup – Agent skills for post-Nerfies AI pages & SVG diagrams` *(76 chars — recommended)*
2. `Show HN: Auditing 24 late-2026 AI project pages (0/24 Nerfies) + CDP QA kit` *(75 chars)*
3. `Show HN: PaperMakeup – Zero-dep 54-token HTML/SVG skills for research pages` *(75 chars)*

---

## 2. Show HN Author First Comment

> Hi HN — I built PaperMakeup after watching another conference cycle where strong AI papers still shipped with 2020 Nerfies/Bulma gray-button templates and blurry white-box figures pasted out of PDFs or diffusion generators.
>
> Existing tools force an awkward tradeoff. Static Nerfies forks carry 2020 layouts (4/5 popular academic project-page templates we audited had no license file). Python/Conda/Playwright paper-to-web pipelines frequently break across environments and still crop raster figures from PDFs. Diffusion diagram tools require paid image APIs, garble technical labels/subscripts, and drop opaque white rectangles onto dark or warm-paper pages.
>
> Rather than guessing aesthetics, we measured current frontier pages first and turned those measurements into two zero-dependency coding-agent skills backed by executable browser QA:
>
> **1. Empirical 2026-H2 baseline (24 frontier AI project pages + 3 controls)**
> We ran a Chrome 158 CDP auditor (`1440x900` + `390x844`) across 24 visually verified H2-2026 Tier-S AI project pages (23/24 Sep–Dec 2026 across World Labs, NVIDIA, Apple ML, Anthropic, Thinking Machines Lab, DeepMind, Runway, MIT, UC Berkeley, Mistral, Modal, etc.) plus 3 baseline controls (`Nerfies 2021`, `OPD Generalization`, `Memory Tax`):
> - `0/24` use Bulma/Nerfies; `14/24` (`58%`) ship pure Static HTML + Vanilla JS.
> - `0/24` use pure `#000000` body ink; median WCAG text contrast is `12.71:1`.
> - `83%` break media wider than prose (`1.64x` median breakout: `760px` prose vs. `1405px` wide media).
> - Across `190` `<video>` tags, `85.8%` (`163/190`) are lazy-loaded and `81.6%` (`155/190`) set an explicit `poster`.
>
> **2. Two token-locked skills + 20-gate Chrome CDP QA (zero npm, zero Conda, zero API keys)**
> - **`top-tier-project-page`**: 4 starter archetypes (`editorial-parchment`, `obsidian-systems-dark`, `precision-circuit`, `academic-crisp`) + 7 Vanilla JS components (wipe slider, sortable Table/Pareto/Bars console, lazy scenario tabs, trace drawers, BibTeX/CLI copy, dual-polarity toggle, lightbox). `page_qa_gate.mjs --strict-soft --og-out` checks 20 binary desktop/mobile gates (zero overflow, hero H1 `opacity >= 0.9` on load, WCAG `>= 4.5`, zero `#000000` ink, zero image distortion, zero `overflow-x: hidden` clipping, zero raw `$...$`/`<mjx-merror>` leaks, SVG sync) and exports a `1200x630` `og:image`.
> - **`top-tier-diagram` v2**: Routes simple concepts to Tier S (`3–9` elements, `55%–85%` open canvas) and dense systems to Tier M/L (`7` templates total), authored as deterministic HTML5 + SVG + offline MathML. Both skills lock `54` `--diag-*` tokens across all 4 themes so one transparent SVG re-skins natively between light and dark pages (`render_diagram.mjs --svg --transparent --scale 3 --pdf --strict-offline`).
> - Needs only Node.js 22+ and local Chrome/Chromium/Edge; 3-OS CI (`ubuntu-latest`, `macos-latest`, `windows-latest`) passes 3/3.
>
> **Honest limitations:**
> - Automated rendering and QA require Node.js 22+ plus local Chrome, Chromium, or Edge (browser-less hosts can reuse templates but lose CDP gates).
> - Intentionally static HTML + Vanilla JS — no React/Next.js bundler, video transcoder, or 3DGS/NeRF viewer bundling.
> - HTML/SVG/MathML excels at crisp architecture/concept figures and formulas, not photorealistic illustrations or 3D renders.
> - The 24-page audit is a late-2026 frontier-lab snapshot, not a random arXiv crawl.
>
> **Specific questions for HN:**
> 1. On static technical sites, which layout/accessibility bugs reliably slip past binary DOM/computed-style checks (overflow, contrast, aspect distortion, hidden clipping)?
> 2. We chose native browser MathML under `--strict-offline` over bundling KaTeX/MathJax fonts — which cross-OS MathML font-metric quirks on Linux/macOS/Windows deserve regression checks?
> 3. For cross-agent skills (`SKILL.md` + `plugin.json` + pinned `gh skill install`), what minimal sandboxing or audit guarantees earn trust from skeptical teams?
>
> Repo (MIT): https://github.com/ZicoZhou10/PaperMakeup | 24-Page Audit: https://zicozhou10.github.io/PaperMakeup/audit-2026.html | Interactive Makeover: https://zicozhou10.github.io/PaperMakeup/

---

## 3. Reddit Posts

### 3A. `r/ClaudeCode`

**Title:** `I audited 24 late-2026 frontier AI project pages and built two zero-dep Claude Code skills (Post-Nerfies pages + deterministic SVG diagrams + 20-gate Chrome CDP QA)`

**Body:**

Asking a coding agent to turn a `./materials/` folder (`paper.pdf`, `results.csv`, `demos/`, `refs.bib`) into a research project page usually fails two ways: either it outputs a 2020 Nerfies/Bulma gray-button template with mobile layout bugs, or it shells out to fragile Python/Conda/Playwright scripts and paid diffusion APIs that garble labels and drop white-box rasters onto dark pages.

I built **PaperMakeup** (`v1.0.0`, MIT) for Claude Code (and 79+ agents via `skills.sh`): two token-locked skills (`top-tier-project-page` + `top-tier-diagram` v2) backed by local Headless Chrome CDP QA.

| Approach | Runtime Deps | Extra API | Diagrams | Theme Sync | Automated QA |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Nerfies / Astro forks | Static or Astro | `$0` | Manual | None | None |
| Paper2All / `paper2anything` | Conda + Playwright + Poppler | Paid VLM / `$0` | PDF rasters | White boxes | VLM or basic check |
| PaperBanana / diffusion | Python + SAM + image API | Paid keys | Stochastic rasters | Breaks dark | VLM critic |
| **PaperMakeup** | **Node 22+ & Chrome/Edge** | **`$0`** | **HTML5+SVG+MathML** | **54 `--diag-*` tokens** | **20-gate Chrome CDP** |

The 4 archetypes (`editorial-parchment`, `obsidian-systems-dark`, `precision-circuit`, `academic-crisp`) and 20 gates come from a Chrome 158 CDP audit of 24 H2-2026 Tier-S AI pages (`0/24` Nerfies, `0/24` `#000000` ink, `12.71:1` median contrast, `1.64x` breakout, `85.8%` lazy videos, `58%` pure Static HTML + Vanilla JS).

**Three takeaways specifically for Claude Code / coding-agent workflows:**

1. **Binary CDP gates beat vague style re-prompting.** `page_qa_gate.mjs --strict-soft --og-out` catches mobile overflow, `opacity: 0` hero traps, image distortion, `overflow-x: hidden` clipping, and raw `$...$` math leaks before returning HTML, and exports a `1200x630` `og:image`.
2. **Complexity routing stops diagram bloat.** `top-tier-diagram` v2 locks simple concepts to Tier S (`3–9` elements, `55%–85%` open canvas) and dense pipelines to Tier L across 7 templates sharing `54` `--diag-*` tokens so one transparent SVG adapts natively to light and dark pages.
3. **Zero environment friction.** Zero `npm`, zero Conda, zero Playwright, zero network calls under `--strict-offline`; Ubuntu/macOS/Windows CI passes 3/3.

Install via `/plugin marketplace add ZicoZhou10/PaperMakeup`, `npx skills add ZicoZhou10/PaperMakeup`, or `gh skill install ZicoZhou10/PaperMakeup --pin v1.0.0`.

Repo: https://github.com/ZicoZhou10/PaperMakeup | Live Showcase: https://zicozhou10.github.io/PaperMakeup/

---

### 3B. `r/MachineLearning`

**Title:** `[P] We audited 24 late-2026 frontier AI project pages via Chrome CDP (0/24 use Nerfies, 0/24 use #000000 ink) and open-sourced a zero-dep dual-skill toolkit + 20-gate QA`

**Body:**

Before updating our paper project-page workflow, we ran a quantitative DOM and computed-style audit across **24 late-2026 Tier-S AI project pages** (`23/24` Sep–Dec 2026 across World Labs, NVIDIA, Apple ML, Anthropic, Thinking Machines Lab, DeepMind, Runway, MIT, UC Berkeley, Mistral, Modal, Terminal-Bench, ARC Prize) plus **3 baseline controls** (`Nerfies 2021`, `OPD Generalization`, `Memory Tax`) via Headless Chrome 158 CDP (`1440x900` and `390x844`).

Key empirical findings (interactive filterable dataset: https://zicozhou10.github.io/PaperMakeup/audit-2026.html):

- **Nerfies/Bulma is gone at the frontier (`0/24`)**, yet `14/24` (`58%`) still ship pure **Static HTML + Vanilla JS** rather than React/Next.js SPAs.
- **Zero `#000000` body copy (`0/24`)**: Labs pair parchment, off-white, or obsidian surfaces with tinted ink (`12.71:1` median WCAG contrast).
- **Narrow prose + wide media breakout (`83%`)**: `760px` median prose column vs. `1405px` median wide media (`1.64x` median breakout).
- **Video hygiene**: Across `190` `<video>` tags, `85.8%` (`163/190`) lazy-load and `81.6%` (`155/190`) set explicit `poster` frames; zero desktop/mobile overflow across all 24 pages.

We distilled these measurements into **PaperMakeup** (`v1.0.0`, MIT): two token-locked coding-agent skills (`top-tier-project-page` + `top-tier-diagram` v2) sharing `54` `--diag-*` tokens across `4` archetypes and `7` deterministic HTML5+SVG+offline MathML diagram templates, verified by a 20-gate Chrome CDP QA suite (zero Conda/Playwright/image APIs; 3-OS CI green).

Scope note: late-2026 curated frontier-lab sample (not a uniform arXiv crawl); targets static HTML/SVG/MathML rather than 3DGS viewers or photorealistic renders.

- 24-Page Empirical Audit: https://zicozhou10.github.io/PaperMakeup/audit-2026.html
- Before/After Makeover: https://zicozhou10.github.io/PaperMakeup/
- Repo & Dataset (MIT): https://github.com/ZicoZhou10/PaperMakeup

---

## 4. X (Twitter) 4-Tweet Launch Thread

### Tweet 1/4
*(Attach `showcase/media/hero-makeover-split.png`)*

We audited 24 late-2026 frontier AI project pages via Chrome CDP: 0/24 still use Nerfies or Bulma.

So we open-sourced PaperMakeup: 2 zero-dep agent skills for post-Nerfies pages + deterministic SVG diagrams, verified by 20 Chrome CDP QA gates.

What we found 🧵👇

### Tweet 2/4
*(Attach `showcase/media/diagram-dual-theme-split.png`)*

1/ Diagrams (top-tier-diagram v2): deterministic HTML5 + SVG + offline MathML instead of blurry diffusion rasters.

• Tier S minimalist (3-9 nodes, 55-85% open canvas) + Tier L flagship (7 templates)
• 54 locked --diag-* tokens: light↔dark, 0 white boxes
• 0 image API keys

### Tweet 3/4
*(Attach `showcase/media/archetypes-strip.png`)*

2/ Pages (top-tier-project-page): 4 archetypes calibrated to our 24-page Chrome 158 audit + 20-gate CDP QA:

• 0/24 pure #000000 body ink (12.71:1 median contrast)
• 1.64x media breakout (760px prose → 1405px wide)
• 85.8% lazy videos, 81.6% posters
• 3-OS CI green

### Tweet 4/4

Biggest surprise: 14/24 (58%) top AI pages are plain static HTML + Vanilla JS—zero Conda, Playwright, or extra API keys needed.

npx skills add ZicoZhou10/PaperMakeup

Repo: https://github.com/ZicoZhou10/PaperMakeup
Live demo: https://zicozhou10.github.io/PaperMakeup/

---

## 5. 中文社区发布包

### 5.1 V2EX「分享创造」帖

**标题：** `开源了 PaperMakeup：实测 24 个 2026 一线 AI 项目页后，做的零依赖双 Agent 技能（Post-Nerfies 页面 + 确定性矢量架构图 + 20 项 Chrome CDP 质检）`

**正文：**

平时发论文或做研发里程碑汇报，最让人难受的两件事一直没变：一是项目页动不动还在套 2020 年的 Nerfies/Bulma 灰按钮模板，移动端排版和视频加载体验很差；二是架构图要么直接从 PDF 抠糊图，要么用扩散模型生图——不仅要配付费生图 API Key，文字和数学下标还经常糊字，贴到暖色或暗黑页面里就是一个突兀的白底补丁。

市面上其实有不少 paper-to-web 或 paper-to-diagram 项目，但实际用下来各有硬伤：老模板仓库多年不更新（我们查了前 5 个热门学术项目页模板，有 4 个甚至没有开源协议）；基于 Python + Conda + Playwright + MinerU 的自动化流水线环境极脆，最后贴进网页的依然是 PDF 抠出来的低清光栅图；走 VLM + 扩散生图路线的工具则存在随机幻觉，多轮 Critic 改稿还容易越改越乱。

所以我们没有拍脑袋写 Prompt，而是先用本机 Chrome 158 原生 CDP（`1440x900` + `390x844`）全量实测了 24 个 2026 下半年一线实验室的 Tier-S AI 项目页（覆盖 World Labs、NVIDIA、Apple ML、Anthropic、Thinking Machines Lab、DeepMind、Runway、MIT、UC Berkeley 等）以及 3 个基线对照样本，拿到一组很反直觉的数据：

- `0/24` 还在用 Bulma/Nerfies，但有 `14/24`（`58%`）竟然就是纯静态 HTML + Vanilla JS，根本不需要重型前端框架；
- `0/24` 使用纯 `#000000` 正文黑字，WCAG 正文对比度中位数为 `12.71:1`；
- `83%` 采用「窄正文 + 宽媒体破栏」结构，破栏比中位数 `1.64x`（正文 `760px` → 媒体 `1405px`）；
- `190` 个 `<video>` 标签里，`85.8%`（`163/190`）做了懒加载，`81.6%`（`155/190`）带首帧 `poster`，双端零水平溢出。

基于这些实测规律，我把这套工作流开源成了 **PaperMakeup**（MIT 协议，v1.0.0），打包成两套 1:1 锁死设计 Token 的 Coding Agent 技能，仅需 Node.js 22+ 与本机 Chrome/Edge（零 `npm` 依赖、零 Python/Conda、零 Playwright、零额外 API Key，Ubuntu/macOS/Windows 三端 CI 首跑全绿）：

1. **`top-tier-project-page`**：内置 4 套 Post-Nerfies 起步原型（暖纸编辑报告、黑曜石影院画廊、交互基准控制台、现代学术里程碑）和 7 个零依赖 Vanilla JS 交互组件（对比滑杆、可排序 Table/Pareto/Bars 榜单、懒加载视频网格、折叠 Trace、BibTeX 复制、双极性换肤、大图灯箱），配套 `page_qa_gate.mjs --strict-soft --og-out` 自动执行 20 项二进制桌面/移动端防 Slop 门控并导出 `1200x630` 社交分享卡。
2. **`top-tier-diagram` v2**：按复杂度分层路由——简单概念图强制走 Tier S 极简层（`3–9` 元素、`55%–85%` 留白），复杂架构走 Tier M/L 旗舰层（共 7 套模板），全部用确定性 HTML5 + SVG + 离线原生 MathML 编写。两套技能共享 54 个锁定 `--diag-*` Token，一张透明 SVG 在亮/暗色页面间原生换肤、零白底补丁，支持 `--strict-offline` 导出透明 SVG、3x PNG 和可选中文本的矢量 PDF。

坦诚说一下目前的边界与局限：
- 自动化质检和离线出图依赖本机 Node.js 22+ 与 Chrome/Chromium/Edge，无浏览器服务器只能复用静态模板；
- 刻意定位在静态 HTML + Vanilla JS，不内置视频转码或 3DGS/NeRF 交互渲染器打包；
- HTML/SVG/MathML 擅长清晰架构图、概念图与公式，不适合写实插画或 3D 渲染；
- 24 页实测是 2026 下半年头部实验室样本快照，不代表全量 arXiv 分布。

一行命令即可装进 Claude Code / Codex / Cursor / Antigravity 等 79+ Agent：`npx skills add ZicoZhou10/PaperMakeup`（或 `gh skill install ZicoZhou10/PaperMakeup --pin v1.0.0`）。

欢迎 V 友拍砖，也想听听大家在静态技术文档自动化视觉质检、或者跨平台离线 MathML 渲染上踩过哪些坑。

- GitHub（含简体中文 README）：https://github.com/ZicoZhou10/PaperMakeup
- 在线交互展厅 & 同论文改造对比：https://zicozhou10.github.io/PaperMakeup/
- 24 页实测交互报告：https://zicozhou10.github.io/PaperMakeup/audit-2026.html

---

### 5.2 掘金 / 知乎技术短文提纲与开篇

**标题：** `实测 24 个 2026 一线 AI 项目页后，我们做了一套零依赖双技能方案：告别 Nerfies 模板与糊字白底架构图`

**开篇正文（直接可用）：**

2026 年做 AI 论文项目页或内部技术里程碑汇报时，一个很割裂的现象是：头部实验室的发布页早已进入「暖纸编辑排版 + 宽幅破栏媒体 + 交互式帕累托榜单 + 原生矢量图」阶段，但大量论文依然在复用 2020 年的 Nerfies/Bulma 灰按钮模板，架构图也还在从 PDF 硬抠光栅图，或者用扩散生图模型硬凑——字迹糊、公式歪、换到暖色或暗黑页面里直接多出一块白底补丁。

与其凭感觉给 Coding Agent 堆叠“高级感”提示词，我们直接用本机 Chrome 158 原生 CDP 对 24 个 2026 下半年一线 AI 项目页和 3 个基线样本做了一轮定量 DOM/CSS 审计（覆盖 World Labs、NVIDIA、Apple ML、Anthropic、DeepMind、MIT 等），再把测出来的硬规律沉淀成开源双技能套件 **PaperMakeup**（MIT，零 npm、零 Conda、零 Playwright、零额外生图 API Key）。下面拆解这组反直觉的实测数据和背后的确定性工程闭环。

**5 节文章提纲与配图指引：**

1. **为什么现有三条路线都别扭：静态老模板 vs. 重型 Python 管线 vs. 扩散生图**
   - 对比 2020 Nerfies/Astro 分叉、Conda+Playwright+MinerU 流水线、付费扩散生图+VLM Critic 的真实故障模式（环境脆、抠糊图、白底补丁、多轮 Critic 退化）。
   - *配图：`showcase/media/hero-makeover-split.png`（同一篇原创论文 `SparseRoute` 改造前后对比）*。
2. **24 个 2026 下半年一线 AI 项目页的一手 DOM/CSS 实测规律**
   - 核心硬数据：`0/24` 用 Nerfies/Bulma、`14/24`（`58%`）纯静态 HTML+Vanilla JS、`0/24` 用 `#000000` 正文黑（中位对比度 `12.71:1`）、`83%` 媒体破栏（中位 `1.64x`，`760px` → `1405px`）、`85.8%` 视频懒加载 / `81.6%` 首帧 `poster`、双端零溢出。
   - *配图与外链：嵌入 `https://zicozhou10.github.io/PaperMakeup/audit-2026.html` 实测总表截图与脱敏数据集 `docs/audit-2026-summary.json`*。
3. **双技能协同的核心：54 个锁定 `--diag-*` Token 与复杂度分层路由**
   - 讲透 `top-tier-diagram` v2 为什么先过 Step 0 复杂度路由（Tier S 极简 `3–9` 元素、`55%–85%` 留白 vs. Tier M/L 旗舰，共 7 套模板），以及 HTML5+SVG+离线原生 MathML 如何通过 `54` 个 `--diag-*` 变量与 `[data-diag-backdrop]` 实现同一张 SVG 在亮/暗页面间原生换肤、零白补丁、零双标题。
   - *配图：`showcase/media/diagram-dual-theme-split.png` 与 `showcase/media/architecture-pipeline.svg`*。
4. **用 20 项 Chrome CDP 二进制门控替代「玄学调样式」**
   - 拆解 4 套 Post-Nerfies 起步原型（`editorial-parchment`、`obsidian-systems-dark`、`precision-circuit`、`academic-crisp`）与 7 个 Vanilla JS 组件，展示 `page_qa_gate.mjs --strict-soft --og-out` 如何自动抓出移动端溢出、首屏隐形动画陷阱、图片畸变、`overflow-x: hidden` 裁切和未渲染 `$...$` 公式，并顺手产出 `1200x630` 分享卡（3-OS CI 实测全绿）。
   - *配图：`showcase/media/archetypes-strip.png`*。
5. **10 秒一键上手、适用边界与科研团队落地建议**
   - 展示 `./materials/` 一文件夹输入与 `npx skills add ZicoZhou10/PaperMakeup` / `gh skill install ZicoZhou10/PaperMakeup --pin v1.0.0` 安装路径；明确列出边界（需本机 Node 22+ 与 Chrome/Edge、不做 3DGS 打包/写实插画、静态网页定位）与项目页/论文投稿配合建议。

---

### 5.3 即刻 / 朋友圈短动态

> 用 Chrome CDP 实测 24 个 2026 一线 AI 项目页并开源了 PaperMakeup（MIT）：0/24 用 Nerfies，14/24 是纯静态 HTML+JS，0/24 用纯黑正文（中位对比度 12.71:1），媒体破栏 1.64x。双 Agent 技能打通 4 套原型 + 确定性 SVG/MathML 图（54 Token 亮暗同步）与 20 项 CDP 质检，零 Conda/Playwright/生图 Key。
> 展厅：https://zicozhou10.github.io/PaperMakeup/ | 源码：https://github.com/ZicoZhou10/PaperMakeup
