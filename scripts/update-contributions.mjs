// Fetches the last 12 months of GitHub contributions and renders two flat SVG
// heatmaps (dark + light) in the profile's ink / paper / signal-orange style.
//
// Run locally:   node scripts/update-contributions.mjs
// Needs a GitHub token with access to your contributions. It reads GITHUB_TOKEN
// or GH_TOKEN, and otherwise asks git's credential helper for github.com.
//
// Optional env: GH_LOGIN (defaults to kaitran225)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const LOGIN = process.env.GH_LOGIN || 'kaitran225';

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const MONO =
  '"SFMono-Regular", Menlo, Consolas, "Liberation Mono", "Courier New", monospace';

const themes = {
  dark: {
    bg: '#0B0B0C',
    panel: '#111113',
    border: '#2B2B30',
    ink: '#F4F2EC',
    muted: '#9C978E',
    accent: '#FF6B35',
    levels: ['#1A1A1E', '#5A2B18', '#8E3F1F', '#C75224', '#FF6B35'],
  },
  light: {
    bg: '#FFFFFF',
    panel: '#FFFFFF',
    border: '#DDD6C8',
    ink: '#141414',
    muted: '#6D675C',
    accent: '#C2410C',
    levels: ['#EFEAE0', '#F7D2BC', '#F0A47E', '#E16C3A', '#C2410C'],
  },
};

function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    const cred = execFileSync('git', ['credential', 'fill'], {
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
    });
    const m = /^password=(.+)$/m.exec(cred);
    if (m) return m[1].trim();
  } catch {
    /* fall through */
  }
  throw new Error('No GitHub token. Set GITHUB_TOKEN or GH_TOKEN, or sign in to git for github.com.');
}

async function fetchCalendar(token, login) {
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
              weekday
            }
          }
        }
      }
    }
  }`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'kaitran225-profile-readme',
    },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error('GitHub GraphQL failed: ' + JSON.stringify(json.errors || json));
  }
  return json.data.user.contributionsCollection.contributionCalendar;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const fmt = (n) => n.toLocaleString('en-US');

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

function computeStats(weeks) {
  const days = weeks.flatMap((w, wi) =>
    w.contributionDays.map((d) => ({ ...d, wi }))
  );
  const counts = days.map((d) => d.contributionCount).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => counts[Math.min(counts.length - 1, Math.floor(p * (counts.length - 1)))] || 0;
  const thresholds = [q(0.25), q(0.5), q(0.75)];
  const levelOf = (c) => {
    if (c <= 0) return 0;
    if (c <= thresholds[0]) return 1;
    if (c <= thresholds[1]) return 2;
    if (c <= thresholds[2]) return 3;
    return 4;
  };

  let longest = 0;
  let run = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  let current = 0;
  let i = days.length - 1;
  if (days[i] && days[i].contributionCount === 0) i -= 1;
  while (i >= 0 && days[i].contributionCount > 0) {
    current += 1;
    i -= 1;
  }

  const busiest = days.reduce((m, d) => Math.max(m, d.contributionCount), 0);
  const activeDays = days.filter((d) => d.contributionCount > 0).length;

  return {
    days,
    total: days.reduce((s, d) => s + d.contributionCount, 0),
    activeDays,
    longest,
    current,
    busiest,
    levelOf,
    start: days[0]?.date,
    end: days[days.length - 1]?.date,
  };
}

function buildSvg(t, cal, s) {
  const STEP = 18;
  const CELL = 14;
  const GRID_X = 130;
  const GRID_Y = 194;

  const cells = s.days
    .map((d) => {
      const x = GRID_X + d.wi * STEP;
      const y = GRID_Y + d.weekday * STEP;
      return `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="3" fill="${t.levels[s.levelOf(d.contributionCount)]}"/>`;
    })
    .join('\n    ');

  const monthLabels = [];
  let lastMonth = '';
  let lastX = -999;
  for (const d of s.days) {
    const [y, m] = d.date.split('-').map(Number);
    const key = `${y}-${m}`;
    if (key === lastMonth) continue;
    lastMonth = key;
    const x = GRID_X + d.wi * STEP;
    // Skip a partial first month and any label that would crowd the previous one.
    if (d.wi === 0 && Number(d.date.slice(8, 10)) > 15) continue;
    if (x - lastX < 32) continue;
    lastX = x;
    monthLabels.push(
      `<text x="${x}" y="180" class="mono" font-size="12" fill="${t.muted}">${MONTHS[m - 1]}</text>`
    );
  }

  const weekdayLabels = [
    ['Mon', 1],
    ['Wed', 3],
    ['Fri', 5],
  ]
    .map(
      ([label, row]) =>
        `<text x="${GRID_X - 14}" y="${GRID_Y + row * STEP + 11.5}" text-anchor="end" class="mono" font-size="11.5" fill="${t.muted}">${label}</text>`
    )
    .join('\n    ');

  const legendSquares = t.levels
    .map(
      (fill, i) =>
        `<rect x="${1036 + i * 16}" y="337" width="12" height="12" rx="3" fill="${fill}"/>`
    )
    .join('\n    ');

  const stats = [
    ['busiest day', fmt(s.busiest)],
    ['active days', fmt(s.activeDays)],
    ['current streak', `${s.current}d`],
  ]
    .map(
      ([label, value], i) =>
        `<text x="${[868, 1010, 1152][i]}" y="112" text-anchor="end" class="sans" font-size="30" font-weight="700" fill="${t.ink}">${value}</text>` +
        `<text x="${[868, 1010, 1152][i]}" y="136" text-anchor="end" class="mono" font-size="12.5" fill="${t.muted}">${label}</text>`
    )
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 372" width="1200" height="372" role="img" aria-labelledby="ctTitle ctDesc">
  <title id="ctTitle">GitHub contributions — last 12 months</title>
  <desc id="ctDesc">${fmt(s.total)} contributions across ${s.activeDays} active days, with a ${s.longest}-day longest streak.</desc>
  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
  </style>

  <rect x="0.5" y="0.5" width="1199" height="371" rx="22" fill="${t.panel}" stroke="${t.border}" stroke-width="1.5"/>

  <!-- header -->
  <rect x="48" y="47" width="9" height="9" fill="${t.accent}"/>
  <text x="66" y="58" class="mono" font-size="14" fill="${t.muted}">contribution map</text>
  <text x="1152" y="58" text-anchor="end" class="mono" font-size="12.5" fill="${t.muted}">${formatDate(s.start)} — ${formatDate(s.end)}</text>

  <text x="46" y="128" class="sans" font-size="54" font-weight="800" letter-spacing="-1" fill="${t.ink}">${fmt(s.total)}</text>
  <text x="48" y="154" class="mono" font-size="15" fill="${t.muted}">contributions in the last year</text>

  ${stats}

  <!-- calendar -->
  ${monthLabels.join('\n  ')}
  ${weekdayLabels}
  ${cells}

  <!-- legend -->
  <text x="48" y="348" class="mono" font-size="12.5" fill="${t.muted}">updated ${formatDate(s.end)}</text>
  <text x="1026" y="348" text-anchor="end" class="mono" font-size="12.5" fill="${t.muted}">less</text>
  ${legendSquares}
  <text x="1152" y="348" text-anchor="end" class="mono" font-size="12.5" fill="${t.muted}">more</text>
</svg>
`;
}

const token = getToken();
const calendar = await fetchCalendar(token, LOGIN);
const stats = computeStats(calendar.weeks);

for (const [name, t] of Object.entries(themes)) {
  fs.writeFileSync(path.join(assets, `contributions-${name}.svg`), buildSvg(t, calendar, stats));
}

console.log(
  `contributions: ${fmt(stats.total)} total · ${stats.activeDays} active days · longest ${stats.longest}d · current ${stats.current}d · busiest ${stats.busiest}`
);
