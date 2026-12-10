<div align="center">

[English](./README.md) | **简体中文**

# PaperMakeup

**给你的论文做一次一线实验室级精装。告别 2020 Nerfies 灰按钮模板，告别糊字白底扩散生图。**

[![License: MIT](https://img.shields.io/badge/License-MIT-138E65?style=flat-square)](./LICENSE)
[![Works with 79+ Coding Agents](https://img.shields.io/badge/Agents-79%2B%20via%20skills.sh-141413?style=flat-square)](#10-秒一键安装)
[![3-OS Chrome CDP CI](https://img.shields.io/badge/QA-Win%20%7C%20macOS%20%7C%20Linux%20CDP-2A78D6?style=flat-square)](./.github/workflows/ci.yml)
[![Zero API Keys · Zero Conda](https://img.shields.io/badge/Dependencies-0%20API%20Keys%20%C2%B7%200%20Conda%20%C2%B7%200%20npm-D97757?style=flat-square)](./SECURITY.md)

[**打开在线交互展厅**](https://zicozhou10.github.io/PaperMakeup/) · [**同论文改造前后对比**](https://zicozhou10.github.io/PaperMakeup/makeover/after-papermakeup.html) · [**24 个顶流页实测报告**](https://zicozhou10.github.io/PaperMakeup/audit-2026.html) · [**54 Token 跨技能契约**](./docs/token-contract-v1.md)

<br/>

<img src="./showcase/media/hero-makeover-split.png" alt="同论文精装对比：2020 Nerfies 模板与糊字扩散图 vs. PaperMakeup 2026 Post-Nerfies 项目页与确定性矢量 SVG" width="100%"/>

<sub><b>同一篇原创示例论文（<i>SparseRoute</i>）</b>：左侧 — <a href="./showcase/makeover/before-nerfies.html">2020 Nerfies 灰按钮模板 + 糊字白底光栅图</a> · 右侧 — <a href="./showcase/makeover/after-papermakeup.html">PaperMakeup 暖羊皮纸 Post-Nerfies 页面 + 确定性 <code>--diag-*</code> 矢量架构图 + 交互式帕累托榜单</a>。</sub>

</div>

---

## 10 秒一键安装

`PaperMakeup` 打包了**两套 1:1 Token 锁定的 Coding Agent 技能**——[`top-tier-project-page`](./skills/top-tier-project-page/SKILL.md) 与 [`top-tier-diagram` v2](./skills/top-tier-diagram/SKILL.md)，通过零 CLI 标准清单原生支持 **Antigravity、Claude Code、Codex、Cursor、Gemini CLI、GitHub Copilot** 等 79+ 主流 Agent：

```bash
# 方式 1：通用安装器（通过 skills.sh 覆盖 79+ Coding Agents）
npx skills add ZicoZhou10/PaperMakeup

# 方式 2：GitHub CLI (v2.90+) 锁定版本安装
gh skill install ZicoZhou10/PaperMakeup --pin v1.0.0

# 方式 3：Claude Code 插件市场
/plugin marketplace add ZicoZhou10/PaperMakeup
```

<details>
<summary><b>给 Agent 直接粘贴（零 CLI 自装与双技能联动提示词）</b></summary>

直接把下面这段话发给你的 Coding Agent（完整双技能编排提示词见 [`prompts/paper-to-showcase.md`](./prompts/paper-to-showcase.md)）：

```text
请安装并使用 https://github.com/ZicoZhou10/PaperMakeup 中的两个技能（skills/top-tier-diagram 与 skills/top-tier-project-page）。
读取我放在 ./materials/ 目录下的论文 PDF、实验笔记、基准 CSV、录屏和 refs.bib：
1. 先用 top-tier-diagram 画出确定性透明 SVG+MathML 图表（首屏/概念图用 Tier S 极简层，方法详解用 Tier L 旗舰层），并通过 render_diagram.mjs --svg --transparent --strict-offline 跑通离线 QA。
2. 再用 top-tier-project-page 选配最合适的 Post-Nerfies 原型在 ./docs/ 生成可直接部署 GitHub Pages 的项目页（将 ../assets/ 改写为 ./assets/），在同一 data-theme 下无缝嵌入透明 SVG，用 --og-out 导出 1200x630 社交分享卡，并跑通 page_qa_gate.mjs --strict-soft 与双端截图目视验收。
```

</details>

### 一文件夹素材直出（`./materials/` → 可上线项目页 + 矢量图谱）

把已有研究素材丢进一个文件夹——**零 Conda、零 Python、零 Playwright、零额外 LLM/生图 API Key**：

```text
./materials/
├── paper.pdf        # 或 draft.md / milestone_notes.md
├── results.csv      # 评测数据，自动驱动交互式 TABLE / PARETO / BARS
├── demos/           # 可选 MP4/WebM 视频与缩略图
└── refs.bib         # BibTeX，自动生成一键复制块
```

随后用 [`prompts/paper-to-showcase.md`](./prompts/paper-to-showcase.md) 驱动你手头的 Coding Agent：自动生成确定性 HTML+SVG+MathML 图谱、产出项目页、改写 `./assets/` 路径适配 GitHub Pages、导出 `1200x630` 社交分享卡，并在本机无头 Chrome 中跑通全部 20+ 门控后交付。

---

## 同类方案硬核对比（`2026-12-10` 实测核验）

为什么需要 `PaperMakeup`？现有方案迫使研究者在**2020 静态 Nerfies 模板**、**脆弱的 Python/Conda/Playwright 管线**、和**容易糊字/破坏暗黑模式的付费扩散生图**之间三选一：

| 对比维度 | Nerfies / Astro 模板 | Paper2All / AutoPage | `paper2anything` | PaperBanana / K-Dense | **`PaperMakeup`** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **运行依赖** | 手改 HTML 或 Node/Astro/Poppler 编译 | Conda + Playwright + Poppler + Docling/YOLO | Conda Py3.13 + MinerU + Poppler + LibreOffice + Node + Playwright | Python + 付费 VLM/生图 API + SAM/RMBG | **零 `npm` · 零 Conda · 零 Playwright**（仅需 Node 22+ 与本机 Chrome/Edge） |
| **额外 API 成本** | `$0`（纯手工） | 需付费 LLM + VLM Key | `$0`（Agent 直写） | 需付费 Gemini / OpenRouter 生图 Key | **`$0`**（直接复用用户已有 Coding Agent） |
| **项目页设计系统** | 2020 Bulma/Nerfies 范式（4/5 无协议） | 单一模板、易破版 | 仅散文风格表，无复用 CSS/JS 组件库 | 无 Post-Nerfies 项目页技能 | **4 套 2026 实证原型 + 7 类零依赖 Vanilla JS 组件（MIT）** |
| **架构图生成方式** | 无（手画） | 抠 PDF 旧光栅图 | 抠 PDF 旧光栅图 | 随机扩散光栅 PNG / SAM 矢量化（易糊字错连线） | **`top-tier-diagram v2` 确定性 HTML5+SVG+MathML**（Tier S 极简 + Tier M/L 旗舰；3x PNG / 矢量 PDF / SVG） |
| **图页暗/亮换肤联动** | 无 | 白底补丁割裂 | 白底补丁割裂 | 不透明光栅图在暖纸/暗黑页突兀 | **54 个锁定 `--diag-*` Token** — 亮↔暗 1:1 原生同步、零白补丁、零双标题 |
| **自动化验收门控** | 无 | 依赖付费 VLM 盲评 | 仅技术报错检测（无反 Slop/WCAG） | VLM Critic（多轮易越改越差） | **可执行 20+ 项 Chrome CDP 二进制 QA**（`page_qa_gate.mjs` + `render_diagram.mjs`） |

<div align="center">
<img src="./showcase/media/diagram-dual-theme-split.png" alt="糊字白底光栅图反例 vs. PaperMakeup 确定性 --diag-* SVG 在暖羊皮纸亮色与黑曜石暗色间无缝切换" width="100%"/>
<sub><b>零白底补丁、零扩散糊字</b>：同一张确定性 <code>--diag-*</code> 透明 SVG 在 <code>editorial-parchment</code>（亮）与 <code>obsidian-systems-dark</code>（暗）间原生换肤。</sub>
</div>

---

## 实证数据底座：Chrome CDP 实测 24 个 2026 下半年顶流 AI 项目页

我们没有凭感觉写规范，而是用本机 Chrome 158 原生 CDP（`1440x900` + `390x844`）全量审计了 **24 个经目视核验的 2026 下半年 Tier-S 前沿项目页**（`23/24` 发布于 2026 年 9–12 月，覆盖 World Labs、NVIDIA、Apple ML、Anthropic、Thinking Machines Lab、Transformer Circuits、DeepMind、Runway、Black Forest Labs、MIT、UC Berkeley、Mistral、Reflection、Modal、Prime Intellect、Terminal-Bench、ARC Prize）及 **3 个基线/反面样本**（`Nerfies 2021`、`OPD Generalization`、`Memory Tax`）：

| **`0 / 24`** | **`0 / 24`** | **`1.64×`** | **`85.8%`** |
| :---: | :---: | :---: | :---: |
| 仍使用 Bulma / Nerfies（**14/24** 为纯静态 HTML + Vanilla JS） | 使用纯 `#000000` 正文（WCAG 对比度中位数 **`12.71 : 1`**） | 媒体对正文破栏比中位数（`760px` 正文 → `1405px` 媒体，**83%** 破栏） | `<video>` 启用懒加载（`163/190`）且 **`81.6%`** 配置首帧 `poster`（`155/190`） |

- 阅读由本项目自举生成的交互式审计长文：[**`showcase/audit-2026.html`**](./showcase/audit-2026.html)（零第三方截图，含可筛选实测总表与官方外链）
- 查阅脱敏公开数据集与方法论手册：[`docs/audit-2026-summary.json`](./docs/audit-2026-summary.json) · [`docs/project-page-playbook.md`](./docs/project-page-playbook.md) · [`docs/diagram-craft-playbook.md`](./docs/diagram-craft-playbook.md) · [`docs/token-contract-v1.md`](./docs/token-contract-v1.md)

### 4 套开箱即用 Post-Nerfies 原型

<div align="center">
<img src="./showcase/media/archetypes-strip.png" alt="PaperMakeup 四大 Post-Nerfies 起步原型：暖纸编辑报告、黑曜石影院画廊、交互基准控制台、现代学术里程碑" width="100%"/>
</div>

| 原型 | 锁定主题 (`polarity`) | 最适用场景 | 技能起步模板 | 独立预览 |
| :--- | :--- | :--- | :--- | :--- |
| **A1. 暖纸编辑深度报告** | `editorial-parchment` (`light`) | 深度技术报告、训练配方、架构演进复盘 | [`editorial-tech-report.html`](./skills/top-tier-project-page/templates/editorial-tech-report.html) | [在线预览](./showcase/templates/editorial-tech-report.html) |
| **A2. 黑曜石影院视觉画廊** | `obsidian-systems-dark` (`dark`) | 视频/图像生成、3D/4D、世界模型、机器人实机 | [`cinema-visual-showcase.html`](./skills/top-tier-project-page/templates/cinema-visual-showcase.html) | [在线预览](./showcase/templates/cinema-visual-showcase.html) |
| **A3. 交互基准控制台** | `precision-circuit` (`light`) | Agent 评测基准、帕累托榜单、执行轨迹排查 | [`interactive-benchmark-console.html`](./skills/top-tier-project-page/templates/interactive-benchmark-console.html) | [在线预览](./showcase/templates/interactive-benchmark-console.html) |
| **A4. 现代学术里程碑** | `academic-crisp` (`light`) | 顶会论文项目页、研发里程碑汇报（ROI 最高） | [`modern-academic-milestone.html`](./skills/top-tier-project-page/templates/modern-academic-milestone.html) | [在线预览](./showcase/templates/modern-academic-milestone.html) |

---

## 双技能架构、20+ 项 Chrome CDP 门控与社区

<div align="center">
<img src="./showcase/media/architecture-pipeline.svg" alt="PaperMakeup 双技能确定性闭环：素材目录 → top-tier-diagram v2 → top-tier-project-page → 20 项 Chrome CDP QA" width="100%"/>
</div>

### 可执行 20+ 项 Chrome CDP 质量门控（零外网出站）

每个页面与每张架构图都经过本地无头 Chrome 的确定性硬校验（双端零水平溢出、首屏 H1 加载即 `opacity >= 0.9`、WCAG 对比度 `>= 4.5`、零 `#000000` 正文、禁用 YouTube 首屏 iframe、窄文宽图破栏、零图片拉伸畸变、零 `overflow-x: hidden` 隐藏裁切、零未渲染 `$...$`/`<mjx-merror>` 残留、BibTeX 一键复制、`--diag-*` 双极性 SVG 同步——本地回环安全边界详见 [`SECURITY.md`](./SECURITY.md)）：

```bash
# macOS / Linux / Git Bash
node skills/top-tier-project-page/scripts/page_qa_gate.mjs \
  --file ./index.html --strict-soft --og-out ./og-card.png --out-dir /tmp/papermakeup-qa

node skills/top-tier-diagram/scripts/render_diagram.mjs \
  --input ./diagram.html --out-dir ./figures --scale 3 --svg --transparent --pdf --strict-offline
```

```powershell
# Windows PowerShell 5.1
node skills\top-tier-project-page\scripts\page_qa_gate.mjs --file .\index.html --strict-soft --og-out .\og-card.png --out-dir "$env:TEMP\papermakeup-qa"
node skills\top-tier-diagram\scripts\render_diagram.mjs --input .\diagram.html --out-dir .\figures --scale 3 --svg --transparent --pdf --strict-offline
```

### 社区案例征集与引用

- **用 `PaperMakeup` 做好了项目页或架构图？** 或想推荐一篇公开 **CC-BY** 开源论文参与顶会周期的免费精装改造？欢迎提交 [**Showcase / Makeover Request**](.github/ISSUE_TEMPLATE/makeover-request.md)（请先阅读 [`CONTRIBUTING.md`](./CONTRIBUTING.md)——**切勿把你的个人论文网页作为 PR 提交到本仓库**）。
- **开源协议**：[MIT License](./LICENSE)。
- **引用**（详见 [`CITATION.cff`](./CITATION.cff)）：

```bibtex
@software{papermakeup2026,
  title   = {PaperMakeup: Post-Nerfies AI Project Pages and Deterministic SVG/MathML Diagrams for Coding Agents},
  author  = {{PaperMakeup Contributors}},
  year    = {2026},
  version = {1.0.0},
  license = {MIT},
  url     = {https://github.com/ZicoZhou10/PaperMakeup}
}
```
