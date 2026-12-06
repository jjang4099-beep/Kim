#!/usr/bin/env node
/**
 * generate-icons.js — 아카이브 PWA 아이콘 생성기 (12-06 새 로고: 파르테논 소형 심볼)
 *
 * index_mobile.html의 #symParthenonSeal과 같은 도형을 외부 패키지 없이 순수 Node.js로 그린다.
 * 픽셀마다 4×4 표본을 찍어 도형 안팎을 세고(안티에일리어싱), zlib으로 PNG를 만든다.
 * 색은 라이트 토큰(종이·잉크·황동·형광펜)으로 고정 — 홈 화면 아이콘은 테마를 따라가지 않는다.
 *
 * 실행: node scripts/generate-icons.js   (npm run gen-icons)
 * 출력: public/icons/icon-192.png · icon-512.png · apple-touch-icon.png(180) · icon.svg
 */
'use strict';

const fs   = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname, '..', 'public', 'icons');
const C = {
  paper:   [0xF3, 0xF5, 0xF2],
  surface: [0xFA, 0xFB, 0xF9],
  ink:     [0x1E, 0x2B, 0x3A],
  brass:   [0x9A, 0x5B, 0x34],
  border:  [0xDC, 0xE1, 0xE3],
  hl:      [0xED, 0xE3, 0x6A],
};
/* 심볼 좌표계(120×120)를 아이콘 160×160 안 가운데에 둔다 — 마스커블 안전 영역(지름 80%) 안에 원이 들어간다 */
const PAD = 20, UNITS = 160;

/* ── 도형 판정(심볼 좌표) ── */
const inRect = (x, y, rx, ry, w, h) => x >= rx && x <= rx + w && y >= ry && y <= ry + h;
const inRing = (x, y, cx, cy, r0, r1) => { const d = Math.hypot(x - cx, y - cy); return d >= r0 && d <= r1; };
const inCircle = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) <= r;
function inTri(x, y, a, b, c) {
  const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const P = [x, y], d1 = s(P, a, b), d2 = s(P, b, c), d3 = s(P, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
function segDist(x, y, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(x - (a[0] + t * vx), y - (a[1] + t * vy));
}
/* 회전한 사각형: 점을 반대로 돌려 원래 사각형에 넣어 본다 */
function inRotRect(x, y, rx, ry, w, h, deg, ox, oy) {
  const t = -deg * Math.PI / 180, dx = x - ox, dy = y - oy;
  return inRect(ox + dx * Math.cos(t) - dy * Math.sin(t), oy + dx * Math.sin(t) + dy * Math.cos(t), rx, ry, w, h);
}

const A = [60, 21], B = [97, 42], Cc = [23, 42];
/* 아래에서 위로 칠하는 순서 — [판정, 색, 불투명도] (#symParthenonSeal과 같은 순서) */
const LAYERS = [
  [(x, y) => inCircle(x, y, 60, 60, 56), C.surface, 1],
  [(x, y) => inRing(x, y, 60, 60, 56 - 1.3, 56 + 1.3), C.brass, 1],
  [(x, y) => inRing(x, y, 60, 60, 50, 51), C.border, 1],
  [(x, y) => inRect(x, y, 81, 47, 15, 39), C.hl, 0.28],
  [(x, y) => inTri(x, y, A, B, Cc), C.brass, 0.2],
  [(x, y) => Math.min(segDist(x, y, A, B), segDist(x, y, B, Cc), segDist(x, y, Cc, A)) <= 1.1, C.ink, 1],
  [(x, y) => inRect(x, y, 24, 42, 72, 5.5), C.ink, 1],
  [(x, y) => [27, 41.5, 56, 70.5].some(cx => inRect(x, y, cx, 48.5, 8.5, 36)), C.ink, 1],
  [(x, y) => inRotRect(x, y, 85.2, 48.5, 8.5, 36, 15, 85.2, 84.5), C.brass, 1],
  [(x, y) => inRect(x, y, 24, 85, 72, 4.2) || inRect(x, y, 19, 90, 82, 4.5), C.ink, 1],
];

function render(size) {
  const px = new Float64Array(size * size * 3);
  for (let i = 0; i < size * size; i++) px.set(C.paper, i * 3);
  const unit = size / UNITS, S = 4;
  for (let py = 0; py < size; py++) {
    for (let pxl = 0; pxl < size; pxl++) {
      const i = (py * size + pxl) * 3;
      for (const [hit, col, alpha] of LAYERS) {
        let n = 0;
        for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
          const x = (pxl + (sx + 0.5) / S) / unit - PAD, y = (py + (sy + 0.5) / S) / unit - PAD;
          if (hit(x, y)) n++;
        }
        if (!n) continue;
        const a = alpha * n / (S * S);
        for (let k = 0; k < 3; k++) px[i + k] = px[i + k] * (1 - a) + col[k] * a;
      }
    }
  }
  return px;
}

/* ── PNG 인코딩 ── */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c; }
  return t;
})();
function crc32(buf) { let c = 0xFFFFFFFF; for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2; // 8비트 RGB
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size * 3; x++) raw[y * (size * 3 + 1) + 1 + x] = Math.round(px[y * size * 3 + x]);
  }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ── 같은 도형의 SVG(매니페스트 'any' 아이콘·파비콘) ── */
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${UNITS} ${UNITS}">
  <rect width="${UNITS}" height="${UNITS}" fill="${hex(C.paper)}"/>
  <g transform="translate(${PAD} ${PAD})">
    <circle cx="60" cy="60" r="56" fill="${hex(C.surface)}" stroke="${hex(C.brass)}" stroke-width="2.6"/>
    <circle cx="60" cy="60" r="50.5" fill="none" stroke="${hex(C.border)}" stroke-width="1"/>
    <rect x="81" y="47" width="15" height="39" rx="3" fill="${hex(C.hl)}" opacity="0.28"/>
    <polygon points="60,21 97,42 23,42" fill="${hex(C.brass)}" fill-opacity="0.2"/>
    <polygon points="60,21 97,42 23,42" fill="none" stroke="${hex(C.ink)}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="24" y="42" width="72" height="5.5" rx="0.8" fill="${hex(C.ink)}"/>
    <g fill="${hex(C.ink)}"><rect x="27" y="48.5" width="8.5" height="36" rx="1"/><rect x="41.5" y="48.5" width="8.5" height="36" rx="1"/><rect x="56" y="48.5" width="8.5" height="36" rx="1"/><rect x="70.5" y="48.5" width="8.5" height="36" rx="1"/></g>
    <rect x="85.2" y="48.5" width="8.5" height="36" rx="1" fill="${hex(C.brass)}" transform="rotate(15 85.2 84.5)"/>
    <rect x="24" y="85" width="72" height="4.2" rx="0.8" fill="${hex(C.ink)}"/>
    <rect x="19" y="90" width="82" height="4.5" rx="0.8" fill="${hex(C.ink)}"/>
  </g>
</svg>
`;

fs.mkdirSync(OUT, { recursive: true });
for (const [file, size] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
  const buf = png(size, render(size));
  fs.writeFileSync(path.join(OUT, file), buf);
  console.log(`✓ ${file} ${size}px ${buf.length}B`);
}
fs.writeFileSync(path.join(OUT, 'icon.svg'), SVG);
console.log('✓ icon.svg');
