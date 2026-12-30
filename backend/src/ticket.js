// Draws a personal ticket as a PNG image (same design as the site's ticket card).
import path from 'node:path';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import { config } from './config.js';

const require = createRequire(import.meta.url);
const font = (pkg, file) => path.join(path.dirname(require.resolve(`${pkg}/package.json`)), file);
const FONTS = [
  font('@expo-google-fonts/montserrat', '800ExtraBold/Montserrat_800ExtraBold.ttf'),
  font('@expo-google-fonts/montserrat', '900Black/Montserrat_900Black.ttf'),
  font('@expo-google-fonts/inter', '600SemiBold/Inter_600SemiBold.ttf'),
  font('@expo-google-fonts/inter', '700Bold/Inter_700Bold.ttf'),
];

const NAVY = '#0a2459', BLUE = '#1565d8', YELLOW = '#ffc83d', GRAY = '#5a6480';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

// split text into lines of about `max` characters, at most `lines` lines
function wrap(text, max, lines) {
  const out = [];
  let cur = '';
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > lines) { out.length = lines; out[lines - 1] = out[lines - 1].slice(0, max - 1) + '…'; }
  return out;
}

// a barcode that is always the same for the same ticket number
function barcode(no, x, y, w, h) {
  let seed = no * 9301 + 49297, bars = '', cx = x;
  while (cx < x + w) {
    seed = (seed * 9301 + 49297) % 233280;
    const bw = 3 + (seed % 4) * 2;
    if (cx + bw > x + w) break;
    bars += `<rect x="${cx}" y="${y}" width="${bw}" height="${h}" fill="${NAVY}"/>`;
    cx += bw + 4 + (seed % 3) * 2;
  }
  return bars;
}

export function ticketSvg({ no, name, team, code }) {
  const number = String(no).padStart(3, '0');
  const nameSize = name.length > 26 ? 30 : name.length > 20 ? 36 : 42;
  const nameLines = wrap(name, name.length > 26 ? 30 : 26, 2);
  const teamLines = team ? wrap(team, 12, 3) : ['Fərdi', 'iştirakçı'];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="780" viewBox="0 0 1280 780">
  <rect width="1280" height="780" fill="${NAVY}"/>
  <defs>
    <filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity="0.35"/></filter>
  </defs>
  <g filter="url(#sh)">
    <path d="M150 90 H820 V690 H150 a50 50 0 0 1 -50 -50 V140 a50 50 0 0 1 50 -50 Z" fill="#fff"/>
    <path d="M820 90 H1130 a50 50 0 0 1 50 50 V640 a50 50 0 0 1 -50 50 H820 Z" fill="${YELLOW}"/>
  </g>
  <line x1="820" y1="130" x2="820" y2="650" stroke="#9aa3b8" stroke-width="5" stroke-dasharray="14 12"/>
  <circle cx="820" cy="90" r="32" fill="${NAVY}"/>
  <circle cx="820" cy="690" r="32" fill="${NAVY}"/>

  <text x="160" y="175" font-family="Montserrat" font-weight="800" font-size="28" letter-spacing="7" fill="${BLUE}">GİRİŞ BİLETİ</text>
  <text font-family="Montserrat" font-weight="900" font-size="62" fill="${NAVY}">
    <tspan x="160" y="255">STEAM</tspan><tspan x="160" y="325">INNOVATION</tspan><tspan x="160" y="395">BOOTCAMP</tspan>
  </text>
  <text x="160" y="455" font-family="Inter" font-weight="700" font-size="22" letter-spacing="4" fill="${GRAY}">İŞTİRAKÇI</text>
  <text font-family="Montserrat" font-weight="800" font-size="${nameSize}" fill="${NAVY}">
    ${nameLines.map((l, i) => `<tspan x="160" y="${500 + i * (nameSize + 8)}">${esc(l)}</tspan>`).join('')}
  </text>
  <text x="160" y="${nameLines.length > 1 ? 600 : 570}" font-family="Inter" font-weight="600" font-size="26" letter-spacing="2" fill="${GRAY}">4 GÜN · 20 KOMANDA · BAKI</text>
  <text x="160" y="650" font-family="Montserrat" font-weight="900" font-size="${nameLines.length > 1 ? 44 : 64}" fill="${BLUE}">${esc(config.eventYear)}</text>

  <text x="870" y="190" font-family="Inter" font-weight="700" font-size="40" fill="${NAVY}">№</text>
  <text x="870" y="290" font-family="Montserrat" font-weight="900" font-size="96" fill="${NAVY}">${number}</text>
  <text x="870" y="375" font-family="Montserrat" font-weight="800" font-size="26" letter-spacing="3" fill="${NAVY}">${team ? 'KOMANDA' : 'QEYDİYYAT'}</text>
  <text font-family="Inter" font-weight="700" font-size="38" fill="${NAVY}">
    ${teamLines.map((l, i) => `<tspan x="870" y="${425 + i * 44}">${esc(l)}</tspan>`).join('')}
  </text>
  ${code ? `<text x="870" y="548" font-family="Inter" font-weight="700" font-size="22" letter-spacing="3" fill="${NAVY}">KOD ${esc(code)}</text>` : ''}
  ${barcode(no, 870, 575, 250, 70)}
</svg>`;
}

export function ticketPng(data) {
  return new Resvg(ticketSvg(data), {
    font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Inter' },
    fitTo: { mode: 'width', value: 1280 },
  }).render().asPng();
}
