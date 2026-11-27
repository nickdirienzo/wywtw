// The 1-bit drawing kit every town draws with: ordered dither, stripes, grids, crisp Bresenham lines,
// hardened text. Each town passes its own palette; the look stays one language.
import * as Sprites from '../../vendor/kit/sprites.mjs';

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function createDraw(ctx) {
  const pats = {};
  function dither(level, color, bg = null) {
    const k = `${level}|${color}|${bg}`;
    if (pats[k]) return pats[k];
    const c = Sprites.canvas(4, 4), g = c.getContext('2d');
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 4, 4); }
    g.fillStyle = color;
    for (let i = 0; i < 16; i++) if (BAYER[i] < level) g.fillRect(i % 4, i >> 2, 1, 1);
    return (pats[k] = ctx.createPattern(c, 'repeat'));
  }
  function stripes(color, bg, gap = 4) {
    const k = `s${color}${bg}${gap}`;
    if (pats[k]) return pats[k];
    const c = Sprites.canvas(gap, gap), g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, gap, gap); g.fillStyle = color;
    for (let i = 0; i < gap; i++) g.fillRect(i, gap - 1 - i, 1, 1);
    return (pats[k] = ctx.createPattern(c, 'repeat'));
  }
  function grid(color, bg, gap = 5) {
    const k = `g${color}${bg}${gap}`;
    if (pats[k]) return pats[k];
    const c = Sprites.canvas(gap, gap), g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, gap, gap); g.fillStyle = color; g.fillRect(0, 0, gap, 1); g.fillRect(0, 0, 1, gap);
    return (pats[k] = ctx.createPattern(c, 'repeat'));
  }
  return { dither, stripes, grid, poly, line, harden, textSprite };
}

export const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
// A crisp 1-pixel line (Bresenham), so nothing gets antialiased.
export function line(g, x0, y0, x1, y1, color, w = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy; g.fillStyle = color;
  for (let n = 0; n < 4000; n++) { g.fillRect(x0 - (w >> 1), y0 - (w >> 1), w, w); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
// Threshold any canvas to hard pixels of one colour (text, curves).
export function harden(c, color) {
  const g = c.getContext('2d'), img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  const [r, gg, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 110) { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; } else d[i + 3] = 0; }
  g.putImageData(img, 0, 0); return c;
}
const textCache = new Map();
export function textSprite(txt, size, color, font = 'Pixelify Sans') {
  const k = `${txt}|${size}|${color}|${font}`;
  if (textCache.has(k)) return textCache.get(k);
  const c = Sprites.canvas(1, 1), g0 = c.getContext('2d');
  g0.font = `700 ${size}px "${font}"`;
  const w = Math.ceil(g0.measureText(txt).width) + 4, h = Math.ceil(size * 1.3);
  const t = Sprites.canvas(w, h), g = t.getContext('2d');
  g.font = `700 ${size}px "${font}"`; g.textBaseline = 'top'; g.fillStyle = color; g.fillText(txt, 2, 1);
  harden(t, color);
  if (textCache.size > 400) textCache.clear();
  textCache.set(k, t);
  return t;
}
