// Builds every SVG asset used by the profile README.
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
    bg: '#080B15',
    panel: '#0D1324',
    border: '#222D4C',
    dot: '#2B3758',
    ink: '#F1F4FC',
    muted: '#8A94AE',
    accent: '#6E7BFF',
    accent2: '#B08CFF',
    amber: '#FFC27D',
    glass: '#0C1326',
    glyphBg: '#131C38',
    chipBg: '#131B31',
    chipBorder: '#253152',
    chipText: '#A6B0CB',
    nameA: '#FFFFFF',
    nameB: '#D5DBFF',
    grid: '#33406B',
    dotOpacity: '0.55',
    floorOpacity: '0.5',
  },
  light: {
    bg: '#F6F7FC',
    panel: '#FFFFFF',
    border: '#D9DFEF',
    dot: '#C3CCE3',
    ink: '#0D1224',
    muted: '#5E6884',
    accent: '#4C59D8',
    accent2: '#7A63E8',
    amber: '#D97A1F',
    glass: '#FFFFFF',
    glyphBg: '#EEF1FF',
    chipBg: '#F4F6FD',
    chipBorder: '#D9DFEF',
    chipText: '#556080',
    nameA: '#0D1224',
    nameB: '#333C7A',
    grid: '#C7D0E7',
    dotOpacity: '0.7',
    floorOpacity: '0.45',
  },
};

/* ------------------------------------------------------------------ */
/* shared defs                                                         */
/* ------------------------------------------------------------------ */

const dotPattern = (t) => `
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.1" fill="${t.dot}"/>
    </pattern>`;

const sparkPath = 'M0 -7 L1.7 -1.7 L7 0 L1.7 1.7 L0 7 L-1.7 1.7 L-7 0 L-1.7 -1.7 Z';
const sparkle = (x, y, size, fill, delay, extra = '') =>
  `<g transform="translate(${x} ${y}) scale(${size})" class="twinkle" style="animation-delay:${delay}s"${extra}>
        <path d="${sparkPath}" fill="${fill}"/>
      </g>`;

/* ------------------------------------------------------------------ */
/* hero                                                                */
/* ------------------------------------------------------------------ */

const floorLines = (t) => {
  const horizontals = [356, 378, 404, 434].map(
    (y) => `<line x1="-40" y1="${y}" x2="1240" y2="${y}"/>`
  );
  const verticals = [];
  for (let x = -900; x <= 2100; x += 150) {
    verticals.push(`<line x1="600" y1="318" x2="${x}" y2="440"/>`);
  }
  return `<g stroke="${t.grid}" stroke-width="1" opacity="${t.floorOpacity}" mask="url(#floorMask)">
      ${horizontals.concat(verticals).join('\n      ')}
    </g>`;
};

const buildHero = (t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 440" width="1200" height="440" role="img" aria-labelledby="heroTitle heroDesc">
  <title id="heroTitle">Trần Nguyên Khánh — software developer</title>
  <desc id="heroDesc">A terminal prompt types a command beside a slowly turning luminous wireframe gyroscope over a perspective grid.</desc>
  <defs>
    <clipPath id="panel"><rect width="1200" height="440" rx="24"/></clipPath>
    ${dotPattern(t)}
    <linearGradient id="fadeX" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0.08"/>
      <stop offset="0.55" stop-color="#fff" stop-opacity="0.65"/>
      <stop offset="1" stop-color="#fff" stop-opacity="1"/>
    </linearGradient>
    <mask id="dotMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="440">
      <rect width="1200" height="440" fill="url(#fadeX)"/>
    </mask>
    <linearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.66" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#fff" stop-opacity="1"/>
    </linearGradient>
    <mask id="floorMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="440">
      <rect width="1200" height="440" fill="url(#fadeY)"/>
    </mask>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="0.34"/>
      <stop offset="0.5" stop-color="${t.accent}" stop-opacity="0.12"/>
      <stop offset="1" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="strokeA" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent}"/>
      <stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>
    <linearGradient id="strokeB" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent2}"/>
      <stop offset="1" stop-color="${t.accent}"/>
    </linearGradient>
    <linearGradient id="nameGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${t.nameA}"/>
      <stop offset="1" stop-color="${t.nameB}"/>
    </linearGradient>
    <mask id="typeMask" maskUnits="userSpaceOnUse" x="86" y="106" width="620" height="48">
      <rect class="type-rect" x="86" y="106" width="620" height="48" fill="#fff"/>
    </mask>
    <filter id="blurSoft" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="18"/>
    </filter>
    <filter id="blurGlow" x="-120%" y="-120%" width="340%" height="340%">
      <feGaussianBlur stdDeviation="10"/>
    </filter>
  </defs>

  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
    .spin { animation: spin 18s linear infinite; }
    .s2 { animation-duration: 24s; animation-direction: reverse; }
    .s3 { animation-duration: 14s; }
    .ring-slow { animation: spin 80s linear infinite reverse; }
    .stage { animation: arrive 1.1s ease-out both; }
    .copy { animation: rise 0.9s cubic-bezier(.2,.7,.2,1) both; }
    .d1 { animation-delay: 0.1s; }
    .d2 { animation-delay: 0.45s; }
    .type-rect { transform-box: fill-box; transform-origin: left center; animation: type 2.3s steps(39, end) 0.35s both; }
    .caret { animation: blink 1.05s step-end 2.65s infinite; }
    .pulse { opacity: 0; transform-origin: 0 0; animation: pulse 4.6s ease-out infinite; }
    .p2 { animation-delay: 2.3s; }
    .twinkle { animation: twinkle 3.4s ease-in-out infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes arrive { from { opacity: 0; } to { opacity: 1; } }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes type { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes blink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
    @keyframes pulse { 0% { opacity: 0.55; transform: scale(0.55); } 100% { opacity: 0; transform: scale(1.8); } }
    @keyframes twinkle { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.95; } }
    @media (prefers-reduced-motion: reduce) {
      .spin, .ring-slow, .stage, .copy, .type-rect, .caret, .pulse, .twinkle { animation: none !important; }
    }
  </style>

  <g clip-path="url(#panel)">
    <rect width="1200" height="440" fill="${t.bg}"/>

    <!-- atmosphere -->
    <ellipse cx="1060" cy="30" rx="300" ry="190" fill="${t.accent2}" opacity="0.2" filter="url(#blurSoft)"/>
    <ellipse cx="190" cy="450" rx="260" ry="140" fill="${t.accent}" opacity="0.12" filter="url(#blurSoft)"/>
    <rect width="1200" height="440" fill="url(#dots)" opacity="${t.dotOpacity}" mask="url(#dotMask)"/>
    ${floorLines(t)}
    <circle cx="935" cy="212" r="330" fill="url(#halo)"/>

    <!-- prompt -->
    <g class="copy">
      <rect x="50" y="102" width="650" height="54" rx="15" fill="${t.glass}" fill-opacity="0.62" stroke="${t.border}"/>
      <path d="M64 123 L71 130 L64 137 M77 137 H85" fill="none" stroke="${t.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
      <text x="98" y="137" class="mono" font-size="25" fill="${t.muted}" mask="url(#typeMask)" textLength="550" lengthAdjust="spacing"><tspan fill="${t.accent}">kaitran225@github</tspan> ~ <tspan fill="${t.ink}">% render --profile</tspan><tspan class="caret" fill="${t.amber}">█</tspan></text>
    </g>

    <!-- name + role -->
    <g class="copy d1">
      <text x="60" y="264" class="sans" font-size="74" font-weight="700" letter-spacing="-1.5" fill="url(#nameGrad)">Trần Nguyên Khánh</text>
      <text x="64" y="314" class="mono" font-size="22" fill="${t.muted}"><tspan fill="${t.accent}">//</tspan> software developer</text>
    </g>

    <!-- location -->
    <g class="copy d2">
      <circle cx="71" cy="386" r="4" fill="${t.amber}"/>
      <text x="86" y="392" class="mono" font-size="17" letter-spacing="0.4" fill="${t.muted}">Việt Nam · UTC+7</text>
    </g>

    <!-- gyroscope -->
    <g class="stage">
      ${sparkle(1082, 82, 1.1, t.amber, -0.7)}
      ${sparkle(792, 76, 0.8, t.accent2, -1.9)}
      ${sparkle(1124, 322, 0.7, t.ink, -2.6)}
      <g transform="translate(935 212)">
        <circle r="46" fill="${t.accent}" opacity="0.42" filter="url(#blurGlow)"/>
        <circle class="pulse" r="48" fill="none" stroke="${t.accent}" stroke-width="1.2"/>
        <circle class="pulse p2" r="48" fill="none" stroke="${t.accent2}" stroke-width="1.2"/>
        <circle class="ring-slow" r="170" fill="none" stroke="${t.border}" stroke-width="1.3" stroke-dasharray="2 10" stroke-linecap="round"/>

        <g class="spin">
          <g transform="rotate(26)">
            <ellipse rx="166" ry="60" fill="none" stroke="url(#strokeA)" stroke-width="2"/>
            <circle cx="166" cy="0" r="9" fill="${t.amber}" opacity="0.22"/>
            <circle cx="166" cy="0" r="5" fill="${t.amber}"/>
          </g>
        </g>
        <g class="spin s2">
          <g transform="rotate(-36)">
            <ellipse rx="152" ry="45" fill="none" stroke="url(#strokeB)" stroke-width="1.7"/>
            <circle cx="-152" cy="0" r="4.2" fill="${t.ink}"/>
          </g>
        </g>
        <g class="spin s3">
          <g transform="rotate(74)">
            <ellipse rx="132" ry="82" fill="none" stroke="url(#strokeA)" stroke-width="1.5" stroke-dasharray="1 7" stroke-linecap="round"/>
            <circle cx="0" cy="-82" r="4.2" fill="${t.accent2}"/>
          </g>
        </g>

        <circle r="9" fill="${t.accent}"/>
        <circle r="3.5" fill="${t.ink}"/>
      </g>
    </g>
  </g>

  <rect x="0.5" y="0.5" width="1199" height="439" rx="23.5" fill="none" stroke="${t.border}"/>
</svg>
`;

/* ------------------------------------------------------------------ */
/* project cards                                                       */
/* ------------------------------------------------------------------ */

const glyphs = {
  portfolio: (t) => `
        <rect x="-27" y="-27" width="54" height="54" rx="9"/>
        <line x1="-27" y1="-15" x2="27" y2="-15"/>
        <circle cx="-19" cy="-21" r="2" fill="${t.accent}" stroke="none"/>
        <circle cx="-12" cy="-21" r="2" fill="${t.accent}" stroke="none"/>
        <path d="M-4 -7 L15 1 L7 3.5 L4.5 11.5 Z" fill="${t.accent}" stroke="none"/>`,
  graphics: (t) => `
        <circle r="26"/>
        <ellipse rx="26" ry="10"/>
        <ellipse rx="10" ry="26"/>
        <circle cx="18.4" cy="-18.4" r="3.2" fill="${t.amber}" stroke="none"/>`,
  cube: (t) => `
        <path d="M0 -28 L25 -14 L25 14 L0 28 L-25 14 L-25 -14 Z"/>
        <path d="M0 0 L-25 -14 M0 0 L25 -14 M0 0 L0 28"/>
        <circle cx="0" cy="0" r="2.6" fill="${t.accent}" stroke="none"/>`,
  receipt: (t) => `
        <path d="M-21 -27 H21 V27 L14 21 L7 27 L0 21 L-7 27 L-14 21 L-21 27 Z"/>
        <line x1="-12" y1="-13" x2="12" y2="-13"/>
        <line x1="-12" y1="-4" x2="12" y2="-4"/>
        <line x1="-12" y1="5" x2="4" y2="5"/>`,
  bubble: (t) => `
        <rect x="-27" y="-25" width="54" height="37" rx="11"/>
        <path d="M-14 12 L-17 22 L-5 12"/>
        <polyline points="-19,-6 -11,-6 -7,-13 -2,2 3,-10 7,-6 19,-6"/>`,
  network: (t) => `
        <line x1="-22" y1="11" x2="-4" y2="0"/>
        <line x1="-22" y1="-12" x2="-4" y2="0"/>
        <line x1="-4" y1="0" x2="18" y2="-14"/>
        <line x1="-4" y1="0" x2="20" y2="14"/>
        <line x1="-22" y1="-12" x2="18" y2="-14" opacity="0.55"/>
        <circle cx="-22" cy="11" r="4"/>
        <circle cx="-22" cy="-12" r="4"/>
        <circle cx="18" cy="-14" r="4"/>
        <circle cx="-4" cy="0" r="5.5" fill="${t.accent}" stroke="none"/>
        <circle cx="20" cy="14" r="4" fill="${t.amber}" stroke="none"/>`,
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
    desc: ['Real-time rendering experiments', 'with TypeScript and HLSL.'],
    chips: ['TypeScript', 'HLSL'],
    glyph: 'graphics',
  },
  {
    slug: 'vrm-shader-rust',
    category: 'graphics',
    title: 'vrm-shader-rust',
    desc: ['VRM rendering and shader', 'experiments in Rust.'],
    chips: ['Rust', 'VRM'],
    glyph: 'cube',
  },
  {
    slug: 'hienxanhpos',
    category: 'apps',
    title: 'HienXanhPOS',
    desc: ['Point-of-sale application', 'built with C#.'],
    chips: ['C#'],
    glyph: 'receipt',
  },
  {
    slug: 'aives',
    category: 'ai',
    title: 'AIVES',
    desc: ['AI-assisted viva examination', 'system.'],
    chips: ['AI'],
    glyph: 'bubble',
  },
  {
    slug: 'local-air-llm',
    category: 'ai',
    title: 'local-air-llm',
    desc: ['Local AI and LLM experiments', 'in Python.'],
    chips: ['Python', 'LLM'],
    glyph: 'network',
  },
];

const buildCard = (t, p) => {
  const chipEls = [];
  let cx = 158;
  for (const label of p.chips) {
    const w = Math.round(label.length * 7.6 + 22);
    chipEls.push(
      `<rect x="${cx}" y="162" width="${w}" height="25" rx="8" fill="${t.chipBg}" stroke="${t.chipBorder}"/>` +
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
  <defs>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="0.12"/>
      <stop offset="0.55" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
  </style>
  <rect x="8" y="8" width="604" height="196" rx="18" fill="${t.panel}" stroke="${t.border}"/>
  <rect x="8" y="8" width="604" height="196" rx="18" fill="url(#sheen)"/>

  <rect x="34" y="58" width="96" height="96" rx="20" fill="${t.glyphBg}" stroke="${t.border}"/>
  <g transform="translate(82 106)" fill="none" stroke="${t.accent}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${glyphs[p.glyph](t)}
  </g>

  <text x="158" y="57" class="mono" font-size="13.5" letter-spacing="1.2" fill="${t.accent}">${p.category}</text>
  <text x="157" y="99" class="sans" font-size="31" font-weight="700" letter-spacing="-0.6" fill="${t.ink}">${p.title}</text>
  ${descEls}
  ${chipEls.join('\n  ')}

  <path d="M556 58 L574 40 M562 40 H574 V52" fill="none" stroke="${t.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
</svg>
`;
};

/* ------------------------------------------------------------------ */
/* footer                                                              */
/* ------------------------------------------------------------------ */

const buildFooter = (t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 220" width="1200" height="220" role="img" aria-labelledby="footTitle footDesc">
  <title id="footTitle">Let's build something useful.</title>
  <desc id="footDesc">Bring the problem, I'll bring the build.</desc>
  <defs>
    <clipPath id="panel"><rect width="1200" height="220" rx="22"/></clipPath>
    ${dotPattern(t)}
    <linearGradient id="fadeX" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0.15"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.15"/>
    </linearGradient>
    <mask id="dotMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="220">
      <rect width="1200" height="220" fill="url(#fadeX)"/>
    </mask>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nameGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${t.nameA}"/>
      <stop offset="1" stop-color="${t.nameB}"/>
    </linearGradient>
    <filter id="blurSoft" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="18"/>
    </filter>
  </defs>
  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
    .caret { animation: blink 1.05s step-end infinite; }
    .twinkle { animation: twinkle 3.4s ease-in-out infinite; }
    @keyframes blink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
    @keyframes twinkle { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.95; } }
    @media (prefers-reduced-motion: reduce) {
      .caret, .twinkle { animation: none !important; }
    }
  </style>

  <g clip-path="url(#panel)">
    <rect width="1200" height="220" fill="${t.bg}"/>
    <ellipse cx="1030" cy="-10" rx="320" ry="150" fill="${t.accent2}" opacity="0.18" filter="url(#blurSoft)"/>
    <ellipse cx="170" cy="230" rx="280" ry="140" fill="${t.accent}" opacity="0.12" filter="url(#blurSoft)"/>
    <rect width="1200" height="220" fill="url(#dots)" opacity="${t.dotOpacity}" mask="url(#dotMask)"/>
    <circle cx="600" cy="110" r="330" fill="url(#halo)"/>

    ${sparkle(348, 118, 1.0, t.amber, -0.5)}
    ${sparkle(858, 86, 0.8, t.accent2, -1.7)}
    ${sparkle(884, 140, 0.55, t.ink, -2.6)}

    <text x="600" y="60" text-anchor="middle" class="mono" font-size="18" fill="${t.muted}"><tspan fill="${t.accent}">$</tspan> open ./conversation<tspan class="caret" fill="${t.amber}">▌</tspan></text>
    <text x="600" y="124" text-anchor="middle" class="sans" font-size="48" font-weight="700" letter-spacing="-1.2" fill="url(#nameGrad)">Let's build something useful.</text>
    <text x="600" y="172" text-anchor="middle" class="mono" font-size="17" letter-spacing="0.3" fill="${t.muted}">Bring the problem. I'll bring the build.</text>
  </g>

  <rect x="0.5" y="0.5" width="1199" height="219" rx="21.5" fill="none" stroke="${t.border}"/>
</svg>
`;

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
