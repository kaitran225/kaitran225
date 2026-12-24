// Builds every SVG asset used by the profile README.
// Flat, ink-on-paper editorial system: black, warm white, one signal orange.
// No gradients, no blur, no glow.
// Run from the repo root: node scripts/generate-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const work = path.join(assets, 'work');
fs.mkdirSync(work, { recursive: true });

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const MONO =
  '"SFMono-Regular", Menlo, Consolas, "Liberation Mono", "Courier New", monospace';

const themes = {
  dark: {
    bg: '#0B0B0C',
    panel: '#111113',
    plate: '#111114',
    border: '#2B2B30',
    borderStrong: '#3B3B42',
    dot: '#1B1B1F',
    ink: '#F4F2EC',
    muted: '#9C978E',
    line: '#3A3A41',
    accent: '#FF6B35',
    chipBg: '#17171A',
    chipBorder: '#2E2E34',
    chipText: '#C9C4BB',
    glyphBg: '#161619',
    dotOpacity: '0.9',
  },
  light: {
    bg: '#FFFFFF',
    panel: '#FFFFFF',
    plate: '#F5F2EA',
    border: '#DDD6C8',
    borderStrong: '#C8C0AF',
    dot: '#E7E1D4',
    ink: '#141414',
    muted: '#6D675C',
    line: '#D3CBBC',
    accent: '#C2410C',
    chipBg: '#F5F2EA',
    chipBorder: '#DBD4C5',
    chipText: '#575247',
    glyphBg: '#F3F0E8',
    dotOpacity: '0.9',
  },
};

/* ------------------------------------------------------------------ */
/* contour helpers (flat line art, no gradients)                       */
/* ------------------------------------------------------------------ */

function smoothClosed(pts) {
  const n = pts.length;
  const f = (v) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}

function contourPath(cx, cy, radius, seed, steps = 84, wobble = 0.06) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r =
      radius *
      (1 +
        wobble * Math.sin(3 * a + seed * 1.7) +
        wobble * 0.55 * Math.sin(5 * a - seed * 2.3 + 1.1) +
        wobble * 0.32 * Math.sin(2 * a + seed * 0.9 + 2.2));
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return smoothClosed(pts);
}

function contourCluster({ cx, cy, radii, seed, stroke, width = 1.2, accent = -1, accentStroke, accentWidth = 2.4, wobble = 0.06 }) {
  return radii
    .map((r, i) => {
      const ox = Math.sin(i * 0.7 + seed) * 3;
      const oy = Math.cos(i * 0.9 + seed) * 2.5;
      const d = contourPath(cx + ox, cy + oy, r, seed + i * 0.42, 84, wobble);
      const isAccent = i === accent;
      return `<path d="${d}" fill="none" stroke="${isAccent ? accentStroke : stroke}" stroke-width="${isAccent ? accentWidth : width}"/>`;
    })
    .join('\n      ');
}

const ringRadii = (count, start, step) =>
  Array.from({ length: count }, (_, i) => start + i * step);

/* ------------------------------------------------------------------ */
/* hero                                                                */
/* ------------------------------------------------------------------ */

const buildHero = (t) => {
  const PEAK = { x: 946, y: 210 };
  const mainRings = contourCluster({
    cx: PEAK.x,
    cy: PEAK.y,
    radii: ringRadii(18, 16, 16.5),
    seed: 1.2,
    stroke: t.line,
    accent: 6,
    accentStroke: t.accent,
  });
  const sideA = contourCluster({
    cx: 792,
    cy: 90,
    radii: ringRadii(5, 14, 12),
    seed: 4.6,
    stroke: t.line,
    width: 1,
  });
  const sideB = contourCluster({
    cx: 1108,
    cy: 350,
    radii: ringRadii(4, 12, 12),
    seed: 8.3,
    stroke: t.line,
    width: 1,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 440" width="1200" height="440" role="img" aria-labelledby="heroTitle heroDesc">
  <title id="heroTitle">Trần Nguyên Khánh — software developer</title>
  <desc id="heroDesc">A terminal prompt types a command on the left. On the right, a framed topographic contour plate holds a signal-orange peak.</desc>
  <defs>
    <clipPath id="panel"><rect width="1200" height="440" rx="24"/></clipPath>
    <clipPath id="plate"><rect x="748" y="40" width="396" height="360" rx="16"/></clipPath>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="${t.dot}"/>
    </pattern>
    <mask id="typeMask" maskUnits="userSpaceOnUse" x="86" y="106" width="620" height="48">
      <rect class="type-rect" x="86" y="106" width="620" height="48" fill="#fff"/>
    </mask>
  </defs>

  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
    .spin-slow { animation: spin 70s linear infinite; }
    .stage { animation: arrive 0.9s ease-out both; }
    .copy { animation: rise 0.85s cubic-bezier(.2,.7,.2,1) both; }
    .d1 { animation-delay: 0.1s; }
    .d2 { animation-delay: 0.45s; }
    .type-rect { transform-box: fill-box; transform-origin: left center; animation: type 2.3s steps(39, end) 0.35s both; }
    .caret { animation: blink 1.05s step-end 2.65s infinite; }
    .pulse { opacity: 0; transform-origin: 0 0; animation: pulse 5s ease-out infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes arrive { from { opacity: 0; } to { opacity: 1; } }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes type { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes blink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
    @keyframes pulse { 0% { opacity: 0.7; transform: scale(0.94); } 100% { opacity: 0; transform: scale(1.14); } }
    @media (prefers-reduced-motion: reduce) {
      .spin-slow, .stage, .copy, .type-rect, .caret, .pulse { animation: none !important; }
    }
  </style>

  <g clip-path="url(#panel)">
    <rect width="1200" height="440" fill="${t.bg}"/>
    <rect width="1200" height="440" fill="url(#dots)" opacity="${t.dotOpacity}"/>

    <!-- prompt -->
    <g class="copy">
      <rect x="50" y="102" width="650" height="54" rx="12" fill="${t.panel}" stroke="${t.border}" stroke-width="1.5"/>
      <path d="M64 123 L71 130 L64 137 M77 137 H85" fill="none" stroke="${t.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="98" y="137" class="mono" font-size="25" fill="${t.muted}" mask="url(#typeMask)" textLength="550" lengthAdjust="spacing"><tspan fill="${t.muted}">kaitran225@github ~</tspan> <tspan fill="${t.accent}">%</tspan> <tspan fill="${t.ink}">render --profile</tspan><tspan class="caret" fill="${t.accent}">█</tspan></text>
    </g>

    <!-- name -->
    <g class="copy d1">
      <text x="56" y="242" class="sans" font-size="82" font-weight="800" letter-spacing="-1.5" fill="${t.ink}">TRẦN NGUYÊN</text>
      <text x="56" y="320" class="sans" font-size="82" font-weight="800" letter-spacing="-1.5" fill="${t.ink}">KHÁNH</text>
      <text x="60" y="360" class="mono" font-size="22" fill="${t.muted}"><tspan fill="${t.accent}">//</tspan> software developer</text>
    </g>

    <!-- location -->
    <g class="copy d2">
      <rect x="60" y="390" width="9" height="9" fill="${t.accent}"/>
      <text x="82" y="400" class="mono" font-size="17" letter-spacing="0.4" fill="${t.muted}">Việt Nam · UTC+7</text>
    </g>

    <!-- contour plate -->
    <g class="stage">
      <rect x="748" y="40" width="396" height="360" rx="16" fill="${t.plate}"/>

      <g clip-path="url(#plate)">
        <g opacity="0.95">
          ${sideA}
          ${sideB}
          ${mainRings}
        </g>

        <!-- rotating dashed orbit + peak -->
        <g transform="translate(${PEAK.x} ${PEAK.y})">
          <circle class="spin-slow" r="122" fill="none" stroke="${t.muted}" stroke-width="1.2" stroke-dasharray="2 8" stroke-linecap="round" opacity="0.7"/>
          <circle class="pulse" r="122" fill="none" stroke="${t.accent}" stroke-width="1.8"/>
          <path d="M0 -16 V-7 M0 7 V16 M-16 0 H-7 M7 0 H16" fill="none" stroke="${t.accent}" stroke-width="2" stroke-linecap="round"/>
          <circle r="8" fill="${t.accent}"/>
          <circle r="2.6" fill="${t.plate}"/>
        </g>

        <!-- corner ticks -->
        <g stroke="${t.borderStrong}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8">
          <path d="M764 54 V68 M756 62 H770"/>
          <path d="M1128 54 V68 M1120 62 H1134"/>
          <path d="M764 386 V372 M756 378 H770"/>
          <path d="M1128 386 V372 M1120 378 H1134"/>
        </g>
      </g>

      <rect x="748" y="40" width="396" height="360" rx="16" fill="none" stroke="${t.border}" stroke-width="1.5"/>

      <!-- caption -->
      <rect x="768" y="366" width="8" height="8" fill="${t.accent}"/>
      <text x="784" y="375" class="mono" font-size="12.5" letter-spacing="0.6" fill="${t.muted}">fig. 01 — contour field</text>
    </g>
  </g>

  <rect x="0.5" y="0.5" width="1199" height="439" rx="23.5" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
};

/* ------------------------------------------------------------------ */
/* project cards                                                       */
/* ------------------------------------------------------------------ */

const glyphs = {
  portfolio: (t) => `
        <rect x="-27" y="-27" width="54" height="54" rx="9"/>
        <line x1="-27" y1="-15" x2="27" y2="-15"/>
        <circle cx="-19" cy="-21" r="2" fill="${t.ink}" stroke="none"/>
        <circle cx="-12" cy="-21" r="2" fill="${t.ink}" stroke="none"/>
        <path d="M-4 -7 L15 1 L7 3.5 L4.5 11.5 Z" fill="${t.accent}" stroke="none"/>`,
  graphics: (t) => `
        <circle r="26"/>
        <ellipse rx="26" ry="10"/>
        <ellipse rx="10" ry="26"/>
        <circle cx="18.4" cy="-18.4" r="3.4" fill="${t.accent}" stroke="none"/>`,
  cube: (t) => `
        <path d="M0 -28 L25 -14 L25 14 L0 28 L-25 14 L-25 -14 Z"/>
        <path d="M0 0 L-25 -14 M0 0 L25 -14 M0 0 L0 28"/>
        <circle cx="0" cy="0" r="3" fill="${t.accent}" stroke="none"/>`,
  receipt: (t) => `
        <path d="M-21 -27 H21 V27 L14 21 L7 27 L0 21 L-7 27 L-14 21 L-21 27 Z"/>
        <line x1="-12" y1="-13" x2="12" y2="-13"/>
        <line x1="-12" y1="-4" x2="12" y2="-4"/>
        <line x1="-12" y1="5" x2="3" y2="5" stroke="${t.accent}" stroke-width="2.6"/>`,
  bubble: (t) => `
        <rect x="-27" y="-25" width="54" height="37" rx="11"/>
        <path d="M-14 12 L-17 22 L-5 12"/>
        <polyline points="-19,-6 -11,-6 -7,-13 -2,2 3,-10 7,-6 19,-6" stroke="${t.accent}"/>`,
  network: (t) => `
        <line x1="-22" y1="11" x2="-4" y2="0"/>
        <line x1="-22" y1="-12" x2="-4" y2="0"/>
        <line x1="-4" y1="0" x2="18" y2="-14"/>
        <line x1="-4" y1="0" x2="20" y2="14"/>
        <line x1="-22" y1="-12" x2="18" y2="-14" opacity="0.5"/>
        <circle cx="-22" cy="11" r="4"/>
        <circle cx="-22" cy="-12" r="4"/>
        <circle cx="18" cy="-14" r="4"/>
        <circle cx="20" cy="14" r="4"/>
        <circle cx="-4" cy="0" r="6" fill="${t.accent}" stroke="none"/>`,
};

const projects = [
  {
    slug: 'portfolio',
    category: 'web',
    title: 'Portfolio',
    desc: ['Personal site focused on accessibility,', 'performance, and SEO.'],
    chips: ['React', 'TypeScript', 'SEO'],
    glyph: 'portfolio',
  },
  {
    slug: 'mmkd-render',
    category: 'graphics',
    title: 'mmkd-render',
    desc: ['WebGL2 viewer with a text-to-animation', 'pipeline in TypeScript and HLSL.'],
    chips: ['TypeScript', 'WebGL2', 'HLSL'],
    glyph: 'graphics',
  },
  {
    slug: 'vrm-shader-rust',
    category: 'graphics',
    title: 'vrm-shader-rust',
    desc: ['Sylvia — local WebGL studio for', 'SylToon shading and animation.'],
    chips: ['Rust', 'VRM', 'WebGL'],
    glyph: 'cube',
  },
  {
    slug: 'hienxanhpos',
    category: 'apps',
    title: 'HienXanhPOS',
    desc: ['Coffee shop POS — web app and', 'installable PWA on ASP.NET Core.'],
    chips: ['C#', 'ASP.NET', 'PWA'],
    glyph: 'receipt',
  },
  {
    slug: 'aives',
    category: 'ai',
    title: 'AIVES',
    desc: ['AI-assisted viva examination', 'system built with C#.'],
    chips: ['AI', 'C#'],
    glyph: 'bubble',
  },
  {
    slug: 'local-air-llm',
    category: 'ai',
    title: 'local-air-llm',
    desc: ['AirLLM running locally behind an', 'OpenAI-compatible API.'],
    chips: ['Python', 'LLM', 'AirLLM'],
    glyph: 'network',
  },
];

const buildCard = (t, p) => {
  const chipEls = [];
  let cx = 158;
  for (const label of p.chips) {
    const w = Math.round(label.length * 7.6 + 22);
    chipEls.push(
      `<rect x="${cx}" y="162" width="${w}" height="25" rx="6" fill="${t.chipBg}" stroke="${t.chipBorder}"/>` +
        `<text x="${cx + 11}" y="179" class="mono" font-size="13" fill="${t.chipText}">${label}</text>`
    );
    cx += w + 8;
  }
  const descEls = p.desc
    .map(
      (line, i) =>
        `<text x="158" y="${130 + i * 22}" class="sans" font-size="17" fill="${t.muted}">${line}</text>`
    )
    .join('\n      ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 212" width="620" height="212" role="img" aria-label="${p.title}">
  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
  </style>
  <rect x="8" y="8" width="604" height="196" rx="16" fill="${t.panel}" stroke="${t.border}" stroke-width="1.5"/>

  <rect x="34" y="58" width="96" height="96" rx="18" fill="${t.glyphBg}" stroke="${t.border}" stroke-width="1.5"/>
  <g transform="translate(82 106)" fill="none" stroke="${t.ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${glyphs[p.glyph](t)}
  </g>

  <text x="158" y="57" class="mono" font-size="13.5" letter-spacing="1.2" fill="${t.accent}">${p.category}</text>
  <text x="157" y="99" class="sans" font-size="31" font-weight="700" letter-spacing="-0.6" fill="${t.ink}">${p.title}</text>
  ${descEls}
  ${chipEls.join('\n  ')}

  <path d="M556 58 L574 40 M562 40 H574 V52" fill="none" stroke="${t.accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
};

/* ------------------------------------------------------------------ */
/* footer                                                              */
/* ------------------------------------------------------------------ */

const buildFooter = (t) => {
  const leftCluster = contourCluster({
    cx: 20,
    cy: 230,
    radii: ringRadii(9, 24, 24),
    seed: 2.4,
    stroke: t.line,
    width: 1.1,
  });
  const rightCluster = contourCluster({
    cx: 1180,
    cy: -10,
    radii: ringRadii(9, 24, 24),
    seed: 5.8,
    stroke: t.line,
    width: 1.1,
    accent: 4,
    accentStroke: t.accent,
    accentWidth: 1.8,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 220" width="1200" height="220" role="img" aria-labelledby="footTitle footDesc">
  <title id="footTitle">Let's build something useful.</title>
  <desc id="footDesc">Bring the problem, I'll bring the build.</desc>
  <defs>
    <clipPath id="panel"><rect width="1200" height="220" rx="22"/></clipPath>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="${t.dot}"/>
    </pattern>
  </defs>
  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
    .caret { animation: blink 1.05s step-end infinite; }
    @keyframes blink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .caret { animation: none !important; }
    }
  </style>

  <g clip-path="url(#panel)">
    <rect width="1200" height="220" fill="${t.bg}"/>
    <rect width="1200" height="220" fill="url(#dots)" opacity="${t.dotOpacity}"/>
    <g>
      ${leftCluster}
      ${rightCluster}
    </g>

    <text x="600" y="60" text-anchor="middle" class="mono" font-size="18" fill="${t.muted}"><tspan fill="${t.accent}">$</tspan> open ./conversation<tspan class="caret" fill="${t.accent}">█</tspan></text>
    <text x="600" y="124" text-anchor="middle" class="sans" font-size="48" font-weight="800" letter-spacing="-1.2" fill="${t.ink}">Let's build something useful<tspan fill="${t.accent}">.</tspan></text>
    <text x="600" y="172" text-anchor="middle" class="mono" font-size="17" letter-spacing="0.3" fill="${t.muted}">Bring the problem. I'll bring the build.</text>
  </g>

  <rect x="0.5" y="0.5" width="1199" height="219" rx="21.5" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
};

/* ------------------------------------------------------------------ */
/* write                                                               */
/* ------------------------------------------------------------------ */

for (const [name, t] of Object.entries(themes)) {
  fs.writeFileSync(path.join(assets, `hero-${name}.svg`), buildHero(t));
  fs.writeFileSync(path.join(assets, `footer-${name}.svg`), buildFooter(t));
  for (const p of projects) {
    fs.writeFileSync(path.join(work, `${p.slug}-${name}.svg`), buildCard(t, p));
  }
}

console.log('generated assets:', fs.readdirSync(work).length + 4, 'files');
console.log('gradient elements:', ['hero', 'footer'].map((n) => `${n}:${(() => {
  const s = fs.readFileSync(path.join(assets, `${n}-dark.svg`), 'utf8');
  return /Gradient|filter=/i.test(s);
})()}`).join(' '));
