# Production SVG & HTML+CSS Diagram Primitives

Copy-ready primitives reverse-engineered directly from late-2026 frontier lab SVGs & technical reports (Thinking Machines Lab, Anthropic, Transformer Circuits, Modal, Cursor, DeepSeek-V4.1-Flash, Moonshot Kimi K3, MiniMax MSA2, NVIDIA SANA-Video 2.5 / Foundation4D).

---

## 1. Web-Embedding `--diag-*` Token & Font Contract (Chrome 158 Verified)

Every diagram declares `data-theme="<id>" data-theme-polarity="light|dark"` on `[data-diagram-root]`, uses standardized `--diag-*` custom properties so host project pages (`ai-project-page-craft`, blogs, slides) can match polarity or theme cleanly, keeps responsive `viewBox="0 0 W H"` on the primary `<svg>`, and keeps formal paper captions (`"Figure 1: ..."`) outside `<svg>`:

```css
:root {
  --diag-bg: #FFFFFF;
  --diag-surface: #FAF9F5;
  --diag-ink: #1C1C1E;
  --diag-ink-muted: #6E6E73;
  --diag-border: #C4C4C8;
  --diag-font-sans: "Helvetica Neue", "SF Pro Display", "Segoe UI Variable Text", "Segoe UI", "Liberation Sans", "Noto Sans", "Ubuntu", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  --diag-font-display: "SF Pro Display", "Helvetica Neue", "DIN Next LT Pro", "Liberation Sans", "Noto Sans", "Ubuntu", "PingFang SC", "Noto Sans SC", sans-serif;
  --diag-font-serif: "Sitka Display", "Georgia", "Cambria", "Noto Serif", "Liberation Serif", "Noto Serif SC", serif;
  --diag-font-mono: "Cascadia Code", "Cascadia Mono", "Ubuntu Mono", "DejaVu Sans Mono", "Liberation Mono", "Consolas", monospace;
  --diag-font-math: "Cambria Math", "STIX Two Math", "Cambria", math, serif;
}
```
> **CJK Weight Pitfall**: Use `"PingFang SC"` and `"Source Han Sans CN"` (base family names), NEVER `"PingFang SC Bold"` or `"Source Han Sans CN Normal"`. `"Noto Sans SC"` supports full distinct `400 / 500 / 600 / 700` weights natively.

---

## 2. Arrowhead Markers (`<defs>`)

Always set `markerUnits="userSpaceOnUse"` on scaled solid arrows so arrowhead size stays crisp and uniform regardless of wire `stroke-width`.

```xml
<defs>
  <!-- A. Compact Solid Triangle (Thinking Machines / DeepSeek style, 8x8 userSpaceOnUse) -->
  <marker id="arr-ink" viewBox="0 0 8 8" refX="7" refY="4"
          markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
    <path d="M0,1 L7.5,4 L0,7 z" fill="#404040" />
  </marker>

  <!-- B. Open Rounded Chevron (Modal / Transformer Circuits / Anthropic style) -->
  <marker id="chev-cyan" viewBox="0 0 8 8" refX="6.5" refY="4"
          markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
    <path d="M1.2,1.2 L6.6,4 L1.2,6.8" fill="none" stroke="#40C6ED"
          stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
  </marker>

  <!-- C. Soft Elevation Shadow (Light/Parchment cards only; avoid heavy blur) -->
  <filter id="card-shadow" x="-4%" y="-6%" width="108%" height="118%">
    <feDropShadow dx="0" dy="1.2" stdDeviation="2" flood-color="#141413" flood-opacity="0.05" />
  </filter>
</defs>
```

---

## 3. Connector & Crossing Grammar (Zero Ambiguity)

### A. Inverted Stroke Hierarchy
- **Container / box stroke**: `0.8px – 1.0px` low-contrast neutral (`#C9C9C9`, `#D4D3CE`, `#3B4539` in dark mode).
- **Active signal / data wire**: `1.4px – 1.8px` semantic accent or soft charcoal (`#404040`, `#282828`, `#E3E5E1`).

### B. Rounded Orthogonal Manhattan Elbow (`r = 8..10px`)
```xml
<!-- Right -> Down -> Right with 10px quadratic Q-elbows -->
<path d="M 160,80 L 210,80 Q 220,80 220,90 L 220,170 Q 220,180 230,180 L 280,180"
      fill="none" stroke="#404040" stroke-width="1.5" stroke-linejoin="round" marker-end="url(#arr-ink)" />
```

### C. Smooth Horizontal-Tangent Cubic S-Curve (Modal Fan-Out/In)
```xml
<!-- Control points stay on horizontal tangents (y1, y2) with ~45% dx pull -->
<path d="M 230,264 C 275,264 282,114 330,114"
      fill="none" stroke="#A8ABA6" stroke-width="1.3" stroke-linecap="round" marker-end="url(#chev-slate)" />
```

### D. Semicircular Hop Bridge (Thinking Machines `A6,6` Over-Jump)
Use when a vertical/horizontal precision wire crosses a perpendicular bus:
```xml
<!-- Vertical wire at x=770 jumping right around horizontal bus at y=64 (from y=58 to y=70) -->
<path d="M 770,20 L 770,58 A 6,6 0 0 1 770,70 L 770,122"
      fill="none" stroke="#0387E7" stroke-width="1.7" stroke-dasharray="0.5 4.5" stroke-linecap="round" />
```

### E. White / Background Knockout Halo Crossing (Kimi K3 AttnRes Bus)
Draw a wider background-colored under-path (`stroke-width: wire + 3.2px`) immediately before the crossing foreground wire:
```xml
<!-- Step 1: Under-stroke knockout halo matching canvas background (#FFFFFF or #FAF9F5 or #10120F) -->
<path d="M 860,320 L 940,320 Q 950,320 950,310 L 950,80"
      fill="none" stroke="#FAF9F5" stroke-width="4.6" stroke-linecap="butt" />
<!-- Step 2: Crisp foreground bus wire -->
<path d="M 860,320 L 940,320 Q 950,320 950,310 L 950,80"
      fill="none" stroke="#824B50" stroke-width="1.35" stroke-linejoin="round" marker-end="url(#arr-burgundy)" />
```

### F. Redundant 4-Channel Precision / Transport Wire Coding (Color + Dasharray)
```css
.wire-bf16  { stroke: #0E9972; stroke-width: 1.7; fill: none; }                                       /* Solid emerald */
.wire-fp32  { stroke: #0155BF; stroke-width: 1.7; stroke-dasharray: 8 4; fill: none; }                /* Dashed cobalt */
.wire-nvfp4 { stroke: #0387E7; stroke-width: 1.7; stroke-dasharray: 0.5 4.5; stroke-linecap: round; fill: none; } /* Dotted azure */
.wire-mxfp8 { stroke: #EF402C; stroke-width: 1.7; stroke-dasharray: 12 4 2 4; fill: none; }           /* Dash-dot vermilion */
```

---

## 4. Framing, Enclosures & Macro-to-Micro Zoom

### A. Dotted Trapezoid Zoom Cone (Kimi K3 / MiniMax MSA2)
Connects a compact block `(x1, y1, h1)` on the macro backbone to a detailed zoomed panel `(x2, y2, h2)`:
```xml
<!-- Subtle translucent cone fill + crisp dotted projection edges -->
<polygon points="248,176 340,32 340,388 248,214" fill="#6366F1" fill-opacity="0.04" />
<line x1="248" y1="176" x2="340" y2="32" stroke="#6E6E73" stroke-width="1.1" stroke-dasharray="3 3" />
<line x1="248" y1="214" x2="340" y2="388" stroke="#6E6E73" stroke-width="1.1" stroke-dasharray="3 3" />
```

### B. Nested Dotted Repeat Envelope (`×N` — DeepSeek-V4.1-Flash)
```xml
<rect x="64" y="96" width="212" height="168" rx="12"
      fill="none" stroke="#7F7F7F" stroke-width="1" stroke-dasharray="2.5 2.5" />
<text x="286" y="185" font-family="var(--diag-font-sans)" font-size="12" font-weight="600" fill="#404040">×3</text>
```

### C. Cursor Header-Band Service Card (`rx="4"` + Status Dot)
```xml
<g transform="translate(40, 60)">
  <rect width="240" height="128" rx="6" fill="#F2F1ED" stroke="#D8D6CE" stroke-width="1" />
  <path d="M 0,28 L 0,6 Q 0,0 6,0 L 234,0 Q 240,0 240,6 L 240,28 Z" fill="#EAE8E1" />
  <line x1="0" y1="28" x2="240" y2="28" stroke="#D8D6CE" stroke-width="1" />
  <circle cx="15" cy="14" r="4.5" fill="#019F52" />
  <text x="28" y="18" font-family="var(--diag-font-mono)" font-size="10.5" font-weight="700" fill="#26251E">KV-ROUTER</text>
  <text x="228" y="18" text-anchor="end" font-family="var(--diag-font-mono)" font-size="9" fill="#73726C">prefix-hit</text>
</g>
```

### D. Handcrafted Curly Brace (Transformer Circuits)
```xml
<!-- Left-facing vertical curly brace spanning y=60..180 around x=120 -->
<path d="M 128,60 Q 120,60 120,68 V 112 Q 120,120 112,120 Q 120,120 120,128 V 172 Q 120,180 128,180"
      fill="none" stroke="#A3A199" stroke-width="1.2" />
```

---

## 5. Domain Micro-Primitives (Replace Abstract Text Boxes)

### A. Coral-Tipped RoPE Token Bars & Ghosted KV Blocks (MiniMax MSA2)
```xml
<!-- Active KV block (4 coral-tipped RoPE token bars inside crisp border) -->
<g transform="translate(0,0)">
  <rect x="0" y="0" width="44" height="36" rx="5" fill="#FFFFFF" stroke="#6366F1" stroke-width="1.2" />
  <g transform="translate(5,5)">
    <rect x="0" y="0" width="6" height="26" rx="1.5" fill="#F1F5F9" stroke="#94A3B8" stroke-width="0.7" />
    <rect x="0" y="0" width="6" height="7" rx="1.5" fill="#E57373" />
    <rect x="9" y="0" width="6" height="26" rx="1.5" fill="#F1F5F9" stroke="#94A3B8" stroke-width="0.7" />
    <rect x="9" y="0" width="6" height="7" rx="1.5" fill="#E57373" />
    <rect x="18" y="0" width="6" height="26" rx="1.5" fill="#F1F5F9" stroke="#94A3B8" stroke-width="0.7" />
    <rect x="18" y="0" width="6" height="7" rx="1.5" fill="#E57373" />
    <rect x="27" y="0" width="6" height="26" rx="1.5" fill="#F1F5F9" stroke="#94A3B8" stroke-width="0.7" />
    <rect x="27" y="0" width="6" height="7" rx="1.5" fill="#E57373" />
  </g>
</g>
<!-- Pruned / Ghosted KV block (dashed + 35% opacity) -->
<g transform="translate(54,0)" opacity="0.35">
  <rect x="0" y="0" width="44" height="36" rx="5" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1" stroke-dasharray="3 2.5" />
  <rect x="5" y="5" width="6" height="26" rx="1.5" fill="#E2E8F0" />
  <rect x="14" y="5" width="6" height="26" rx="1.5" fill="#E2E8F0" />
  <rect x="23" y="5" width="6" height="26" rx="1.5" fill="#E2E8F0" />
  <rect x="32" y="5" width="6" height="26" rx="1.5" fill="#E2E8F0" />
</g>
```

### B. Linear Projection Trapezoids & Math Operator Circles (Kimi K3)
```xml
<!-- Down-projection trapezoid (wide bottom -> narrow top) -->
<polygon points="10,24 110,24 94,0 26,0" fill="#F6D3CE" stroke="#1C1C1E" stroke-width="0.9" stroke-linejoin="round" />
<!-- Up-projection trapezoid (narrow bottom -> wide top) -->
<polygon points="26,24 94,24 110,0 10,0" fill="#F6D3CE" stroke="#1C1C1E" stroke-width="0.9" stroke-linejoin="round" />
<!-- Residual Add / Hadamard Mul Circle -->
<g transform="translate(60, 44)">
  <circle r="10" fill="#FFFFFF" stroke="#1C1C1E" stroke-width="1" />
  <path d="M -4.5,0 L 4.5,0 M 0,-4.5 L 0,4.5" stroke="#1C1C1E" stroke-width="1.2" stroke-linecap="round" />
</g>
```

### C. 3D Stacked Tensor / Parallel Instance Cards (DeepSeek / RCI)
```xml
<!-- Draw back-to-front with (+5, -4) offsets -->
<rect x="10" y="0" width="144" height="36" rx="7" fill="#F3F2EE" stroke="#BFBFBF" stroke-width="0.9" />
<rect x="5"  y="4" width="144" height="36" rx="7" fill="#F8F7F4" stroke="#BFBFBF" stroke-width="0.9" />
<rect x="0"  y="8" width="144" height="36" rx="7" fill="#FFFFFF" stroke="#A1A1AA" stroke-width="1" />
```

### D. Dark-Mode Status Rings & Typographic State Pills (Modal / RoboJEPA)
```xml
<!-- Passed (#7FEE64), Failed (#C29BFC), Running (#40C6ED dashed) -->
<circle cx="0" cy="0" r="8.5" fill="#7FEE64" fill-opacity="0.16" stroke="#7FEE64" stroke-width="1.1" />
<path d="M -3.5,0 L -0.8,2.8 L 4,-3" fill="none" stroke="#7FEE64" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />

<circle cx="28" cy="0" r="8.5" fill="#C29BFC" fill-opacity="0.16" stroke="#C29BFC" stroke-width="1.1" />
<path d="M 25,-3 L 31,3 M 31,-3 L 25,3" fill="none" stroke="#C29BFC" stroke-width="1.3" stroke-linecap="round" />

<circle cx="56" cy="0" r="8.5" fill="none" stroke="#40C6ED" stroke-width="1.3" stroke-dasharray="3.2 2.8" />

<!-- Typographic FROZEN / TRAINABLE Pills (Replaces snowflake/flame emoji slop) -->
<rect x="0" y="20" width="58" height="18" rx="9" fill="#2C3C4C" />
<text x="29" y="32" text-anchor="middle" font-family="var(--diag-font-mono)" font-size="8.8" font-weight="600" fill="#FFFFFF">FROZEN</text>
<rect x="66" y="20" width="70" height="18" rx="9" fill="#C0685C" />
<text x="101" y="32" text-anchor="middle" font-family="var(--diag-font-mono)" font-size="8.8" font-weight="600" fill="#FFFFFF">TRAINABLE</text>
```

### E. T-Junction Fork Dot & 6-State Diffusion/Masked Token Dictionary (AW-0 / SWM2 / RoboJEPA)
```xml
<!-- T-junction fork dot (r=2.6, same color as bus; distinguishes intentional branch from crossing) -->
<circle cx="570" cy="208" r="2.6" fill="#40C6ED" />

<!-- 45-degree diagonal hatch pattern for noisy diffusion tokens / null-action mask -->
<pattern id="diag-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="6" height="6" fill="#E8F1FC" />
  <line x1="0" y1="0" x2="0" y2="6" stroke="#2A78D6" stroke-width="1.6" />
</pattern>

<!-- Clean solid, noisy hatched, discrete masked (x), and imagined dashed token squares -->
<rect x="0"  y="0" width="14" height="14" rx="2.5" fill="#2A78D6" />
<rect x="20" y="0" width="14" height="14" rx="2.5" fill="url(#diag-hatch)" stroke="#2A78D6" stroke-width="0.9" />
<g transform="translate(40,0)">
  <rect width="14" height="14" rx="2.5" fill="#EEEBFC" stroke="#6250D6" stroke-width="0.9" />
  <path d="M 4,4 L 10,10 M 10,4 L 4,10" stroke="#6250D6" stroke-width="1.2" stroke-linecap="round" />
</g>
<rect x="60" y="0" width="14" height="14" rx="2.5" fill="#FBECE6" stroke="#D97757" stroke-width="1" stroke-dasharray="2.5 2" />
```

---

## 6. Offline Native MathML Pill (Zero LaTeX / Zero CDN)

Always specify `font-family: "Cambria Math", math;` and put `stretchy="false"` on simple parentheses around subscripted terms so Chrome does not over-stretch them:

```html
<div class="math-pill" style="font-family: 'Cambria Math', math; font-size: 13.5px;">
  <math xmlns="http://www.w3.org/1998/Math/MathML">
    <mrow>
      <msub><mi>h</mi><mi>l</mi></msub>
      <mo>=</mo>
      <munderover><mo>&#x2211;</mo><mrow><mi>i</mi><mo>=</mo><mn>0</mn></mrow><mrow><mi>l</mi><mo>&#x2212;</mo><mn>1</mn></mrow></munderover>
      <msub><mi>&#x03B1;</mi><mrow><mi>i</mi><mo>&#x2192;</mo><mi>l</mi></mrow></msub>
      <mspace width="0.14em"/>
      <mi>f</mi><mo stretchy="false">(</mo><msub><mi>h</mi><mi>i</mi></msub><mo stretchy="false">)</mo>
    </mrow>
  </math>
</div>
```
