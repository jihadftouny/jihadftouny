// Draws the profile README's theme shapes (no text in any image).
// Night = Coldfire Indigo, day = Daylight Indigo, values from
// portfolio/site/src/styles/tokens.css. Cut corners by night, rounded by day.
// Run: node tools/shapes.mjs   (writes assets/*.svg, logs every step)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const t0 = Date.now();
const log = (msg) => console.log(`[shapes +${Date.now() - t0}ms] ${msg}`);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');

const THEMES = {
  night: { bg: '#080A1C', surface: '#121638', track: '#1E2452', accent: '#7B86FF',
    logo: 'M2 2H48L58 12H2ZM2 12H16.5V20H30V38A8 8 0 0 1 22 46H2ZM38 20H62V26H38ZM38 34H62V62H2V54H22A16 16 0 0 0 38 38Z',
    gridOpacity: 0.55, glow: true },
  day: { bg: '#F4F6FB', surface: '#FCFDFF', track: '#E1E5F1', accent: '#4048BE',
    logo: 'M2 12A10 10 0 0 1 12 2H52A10 10 0 0 1 62 12ZM2 12H16.5V20H30V38A8 8 0 0 1 22 46H2ZM38 20H62V26H38ZM38 34H62V52A10 10 0 0 1 52 62H12A10 10 0 0 1 2.2 54H22A16 16 0 0 0 38 38Z',
    gridOpacity: 0.35, glow: false },
};

const W = 1200;

// The panel outline: top-right corner cut by night, all corners rounded by day.
function panelPath(mode, w, h, cut, r) {
  if (mode === 'night') return `M1 1H${w - cut}L${w - 1} ${cut}V${h - 1}H1Z`;
  return `M${1 + r} 1H${w - 1 - r}A${r} ${r} 0 0 1 ${w - 1} ${1 + r}V${h - 1 - r}A${r} ${r} 0 0 1 ${w - 1 - r} ${h - 1}H${1 + r}A${r} ${r} 0 0 1 1 ${h - 1 - r}V${1 + r}A${r} ${r} 0 0 1 ${1 + r} 1Z`;
}

// Perspective grid floor: lines fan out from a vanishing point above the strip.
function gridFloor(h, color) {
  const vx = W * 0.62, horizon = h * 0.28, lines = [];
  for (let i = -22; i <= 22; i++) {
    const x = vx + i * 70;
    lines.push(`<line x1="${vx.toFixed(1)}" y1="${horizon.toFixed(1)}" x2="${x.toFixed(1)}" y2="${h}"/>`);
  }
  for (let k = 1; k <= 7; k++) {
    const y = horizon + (h - horizon) * Math.pow(k / 7, 1.9);
    lines.push(`<line x1="0" y1="${y.toFixed(1)}" x2="${W}" y2="${y.toFixed(1)}"/>`);
  }
  return `<g stroke="${color}" stroke-width="1" fill="none">${lines.join('')}</g>`;
}

function header(mode) {
  const c = THEMES[mode], h = 180, cut = 24, r = 14;
  const outline = panelPath(mode, W, h, cut, r);
  const L = 100, lx = 48, ly = (h - L) / 2; // logo size and place
  const brackets = mode === 'night'
    ? `<path d="M14 34V14H34M${W - 14} ${h - 34}V${h - 14}H${W - 34}" stroke="${c.accent}" stroke-width="2" fill="none" opacity=".8"/>`
    : `<path d="M14 40V26A12 12 0 0 1 26 14H40M${W - 14} ${h - 40}V${h - 26}A12 12 0 0 1 ${W - 26} ${h - 14}H${W - 40}" stroke="${c.accent}" stroke-width="2" fill="none" opacity=".8"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-hidden="true">
<defs>
  <clipPath id="p"><path d="${outline}"/></clipPath>
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="1"/>
  </linearGradient>
  <linearGradient id="side" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity=".15"/><stop offset=".35" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/>
  </linearGradient>
  <mask id="m"><rect width="${W}" height="${h}" fill="url(#fade)"/></mask>
  <mask id="ms"><rect width="${W}" height="${h}" fill="url(#side)"/></mask>
  <radialGradient id="g" cx=".62" cy=".2" r=".55"><stop offset="0" stop-color="${c.accent}" stop-opacity="${c.glow ? 0.28 : 0.12}"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#p)">
  <rect width="${W}" height="${h}" fill="${c.bg}"/>
  <rect width="${W}" height="${h}" fill="url(#g)"/>
  <g mask="url(#ms)"><g mask="url(#m)" opacity="${c.gridOpacity}">${gridFloor(h, c.accent)}</g></g>
</g>
<path d="${outline}" fill="none" stroke="${c.track}" stroke-width="2"/>
${brackets}
<g transform="translate(${lx} ${ly}) scale(${L / 64})"><path d="${c.logo}" fill="${c.accent}"/></g>
<rect x="${lx + L + 28}" y="${h / 2 - 1}" width="120" height="2" fill="${c.accent}"/>
<rect x="${lx + L + 148}" y="${h / 2 - 0.5}" width="${W * 0.62 - (lx + L + 148) - 40}" height="1" fill="${c.track}"/>
</svg>
`;
}

// Section divider: a track with a bright start segment and a cut (or round) tick.
function divider(mode) {
  const c = THEMES[mode], h = 12;
  const tick = mode === 'night'
    ? `<path d="M0 2H14L20 8V10H0Z" fill="${c.accent}"/>`
    : `<rect x="0" y="2" width="20" height="8" rx="4" fill="${c.accent}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-hidden="true">
${tick}
<rect x="28" y="5" width="140" height="2" fill="${c.accent}"/>
<rect x="176" y="5.5" width="${W - 176}" height="1" fill="${c.track}"/>
</svg>
`;
}

mkdirSync(out, { recursive: true });
log(`output folder ${out}`);
for (const mode of Object.keys(THEMES)) {
  for (const [name, fn] of [['header', header], ['divider', divider]]) {
    const s = Date.now(), svg = fn(mode), file = join(out, `${name}-${mode}.svg`);
    if (/<text|font-family/.test(svg)) throw new Error(`${name}-${mode}: text found, shapes only`);
    writeFileSync(file, svg);
    log(`wrote ${name}-${mode}.svg (${svg.length} bytes, ${Date.now() - s}ms)`);
  }
}
log('done');
