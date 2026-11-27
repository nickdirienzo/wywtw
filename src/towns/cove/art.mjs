// The cove's pictures: sunk things drawn from their own collision masks (so what you see is exactly
// what settles), the crab, fish, boats and bits of furniture. Everything is in the cove's palette and
// drawn in hard pixels with the shared 1-bit kit.
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import { CELL, KINDS, shapeOf } from './economy.mjs';

// The cove: deep teal ink on warm sand paper, coral, sun-gold, lagoon.
export const PAL = { INK: '#173f44', PAPER: '#fcefd6', PINK: '#ef6f5a', MINT: '#f4c04e', THISTLE: '#7fb3a9' };
const { INK, PAPER, PINK, MINT, THISTLE } = PAL;

// How each kind is filled: a solid colour or a pattern from the draw kit, and a few details on top.
function fillFor(k, draw) {
  switch (k) {
    case 'wreck': return draw.stripes(INK, THISTLE, 3);
    case 'bathtub': return PAPER;
    case 'tyres': return INK;
    case 'piano': return draw.dither(10, INK, PINK);
    case 'phonebox': return PINK;
    case 'car': return THISTLE;
    case 'rowboat': return draw.stripes(INK, PAPER, 4);
    case 'shelter': return draw.dither(6, INK, PAPER);
    case 'boiler': return draw.dither(9, INK, THISTLE);
    case 'frame': return null;                       // drawn as spars
    case 'bell': return MINT;
    case 'tram': return MINT;
    case 'lamp': return draw.dither(4, INK, MINT);
    case 'carousel': return draw.stripes(PINK, PAPER, 3);
    case 'hull': return draw.dither(12, INK, PAPER);
    case 'steamer': return draw.dither(13, INK, THISTLE);
    case 'keystone': return draw.dither(7, INK, THISTLE);
    default: return THISTLE;
  }
}
const spriteCache = new Map();
export function objSprite(k, draw) {
  if (spriteCache.has(k)) return spriteCache.get(k);
  const sh = shapeOf(k), w = sh.w * CELL, h = sh.h * CELL;
  const c = Sprites.canvas(w, h), g = c.getContext('2d');
  const has = new Set(sh.cells.map(q => q.dx + ',' + q.dy));
  const at = (dx, dy) => has.has(dx + ',' + dy);
  const X = dx => dx * CELL, Y = dy => (sh.h - 1 - dy) * CELL;
  if (k === 'frame') {
    // spars joining the cells diagonally, bound at every joint
    for (const q of sh.cells) for (const [ex, ey] of [[1, 1], [1, -1]]) if (at(q.dx + ex, q.dy + ey)) {
      const x0 = X(q.dx) + 2, y0 = Y(q.dy) + 2, x1 = X(q.dx + ex) + 2, y1 = Y(q.dy + ey) + 2;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) { g.fillStyle = INK; g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
    }
    for (const q of sh.cells) { g.fillStyle = PINK; g.fillRect(X(q.dx) + 1, Y(q.dy) + 1, 3, 3); g.fillStyle = INK; g.fillRect(X(q.dx) + 2, Y(q.dy) + 2, 1, 1); }
    spriteCache.set(k, c); return c;
  }
  g.fillStyle = fillFor(k, draw);
  for (const q of sh.cells) g.fillRect(X(q.dx), Y(q.dy), CELL, CELL);
  // outline every edge that faces water
  g.fillStyle = INK;
  for (const q of sh.cells) {
    const x = X(q.dx), y = Y(q.dy);
    if (!at(q.dx, q.dy + 1)) g.fillRect(x, y, CELL, 1);
    if (!at(q.dx, q.dy - 1)) g.fillRect(x, y + CELL - 1, CELL, 1);
    if (!at(q.dx - 1, q.dy)) g.fillRect(x, y, 1, CELL);
    if (!at(q.dx + 1, q.dy)) g.fillRect(x + CELL - 1, y, 1, CELL);
  }
  // details
  const px = (x, y, col = INK, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  if (k === 'bathtub') { px(2, 2, INK, w - 4, 1); px(w - 6, 3, MINT, 2, 1); }
  if (k === 'tyres') for (let y = 2; y < h; y += 5) for (let x = 1; x < w - 1; x += 2) px(x, y, THISTLE);
  if (k === 'piano') { px(2, 6, PAPER, w - 4, 2); for (let x = 3; x < w - 2; x += 2) px(x, 6, INK, 1, 2); }
  if (k === 'phonebox') { px(2, 1, PAPER, w - 4, 2); for (let y = 6; y < h - 4; y += 3) px(1, y, INK, w - 2, 1); }
  if (k === 'car') { px(7, 1, PAPER, 6, 3); px(17, 1, PAPER, 6, 3); px(1, 7, MINT, 2, 2); px(w - 3, 7, PINK, 2, 2); }
  if (k === 'shelter') { px(1, 1, PINK, w - 2, 2); }
  if (k === 'boiler') for (let x = 3; x < w - 2; x += 4) { px(x, 2, PAPER); px(x, h - 3, PAPER); }
  if (k === 'bell') { px(w / 2 - 1, 1, INK, 2, 2); px(3, h - 7, INK, w - 6, 1); px(4, 4, PAPER, 1, 4); }
  if (k === 'tram') { px(1, 6, PINK, w - 2, 2); px(1, 12, PINK, w - 2, 1); px(2, 11, INK, w - 4, 1); }
  if (k === 'lamp') { px(w / 2 - 1, 2, PAPER, 2, 2); }
  if (k === 'carousel') { px(w / 2 - 1, 0, MINT, 3, 2); for (let x = 7; x < w - 5; x += 10) px(x, h - 9, MINT, 1, 4); }
  if (k === 'hull') { px(10, 2, PINK, w - 20, 1); }
  if (k === 'steamer') { px(1, 3, PINK, w - 2, 2); for (let x = 7; x < w - 5; x += 15) { px(x, 1, PAPER, 2, 2); } }
  if (k === 'wreck') { px(12, 2, PAPER, 2, 2); px(32, 2, PAPER, 2, 2); }
  if (k === 'keystone') { px(1, 1, PAPER, w - 2, 1); for (let x = 9; x < w - 2; x += 10) px(x, 2, INK, 1, h - 3); px(1, 7, INK, w - 2, 1); }
  spriteCache.set(k, c);
  return c;
}

// The crab: coral, eyes on stalks, claws up for emphasis.
export const CRAB = Sprites.register('the crab', Sprites.pixel(`
  .k.....k.
  .k.....k.
  pp.k.k.pp
  pp.k.k.pp
  .pkpppkp.
  ..ppppp..
  .ppppppp.
  k.k...k.k`, { k: INK, p: PINK }));
export const HARDHAT = Sprites.register('crab-sized hard hat', Sprites.pixel(`
  ..yyy..
  .yyyyy.
  kkkkkkk`, { k: INK, y: MINT }));
export const CLIP = Sprites.register('clipboard', Sprites.pixel(`
  .kk.
  kwwk
  kwkk
  kwwk
  kkkk`, { k: INK, w: PAPER }));
export const FISH = [
  Sprites.register('fish', Sprites.pixel(`
    k.pp.
    kppkp
    k.pp.`, { k: INK, p: MINT })),
  Sprites.register('fish, coral', Sprites.pixel(`
    k.pp.
    kppkp
    k.pp.`, { k: INK, p: PINK })),
  Sprites.register('fish, pale', Sprites.pixel(`
    k.ww.
    kwwkw
    k.ww.`, { k: INK, w: PAPER })),
];
export const FISH_L = FISH.map(f => { const c = Sprites.canvas(f.width, f.height), g = c.getContext('2d'); g.translate(f.width, 0); g.scale(-1, 1); g.drawImage(f, 0, 0); return c; });
export const SNORKELLER = Sprites.register('snorkeller', Sprites.pixel(`
  ...k
  .ppk
  pppk
  .pp.`, { k: INK, p: PINK }));
export const TOURBOAT = Sprites.register('glass-bottom boat', Sprites.pixel(`
  ...yyyyyyyyyyyyyyyy...
  ...k..k..k..k..k..k...
  ...k..k..k..k..k..k...
  kkkkkkkkkkkkkkkkkkkkkk
  .kwwwwwwwwwwwwwwwwwwk.
  ..kwbbbbbbbbbbbbbbwk..
  ...kkkkkkkkkkkkkkkk...`, { k: INK, w: PAPER, y: MINT, b: THISTLE }));
export const DIVEBOAT = Sprites.register('dive boat', Sprites.pixel(`
  .........k.......
  .........kppp....
  .........kpwp....
  .........kppw....
  ....kkk..k.......
  kkkkkkkkkkkkkkkkk
  .kwwwwwwwwwwwwwk.
  ..kkkkkkkkkkkkk..`, { k: INK, w: PAPER, p: PINK }));
export const CREWBARGE = Sprites.register('crew barge', Sprites.pixel(`
  .....k........
  ....kkk.......
  .....k...p....
  .....k..ppp...
  kkkkkkkkkkkkkk
  kttttttttttttk
  .kkkkkkkkkkkk.`, { k: INK, t: THISTLE, p: PINK }));
export const BUOY = Sprites.register('buoy', Sprites.pixel(`
  ..k..
  .ppp.
  kwwwk
  .ppp.
  kkkkk`, { k: INK, p: PINK, w: PAPER }));
export const WHALE = Sprites.register('whale', Sprites.pixel(`
  ...........kkkkkkkkk..............
  ........kkkttttttttttkkk..........
  ......kkttttttttttttttttkkk.....kk
  ....kkttkttttttttttttttttttkk..ktk
  ...ktttttttttttttttttttttttttkkttk
  ..kwwwwtttttttttttttttttttttttttk.
  .kwwwwwwwwwwwtttttttttttttttkkkk..
  kkwwwwwwwwwwwwwwwwwkktttttkk......
  ..kkkkkkkkkkkkkkkkk..kttkk........
  ......................kk..........`, { k: INK, t: THISTLE, w: PAPER }));
export const ALERT_ICON = Sprites.register('cove alert', Sprites.pixel(`
  .......k........
  ......kpk.......
  .....kpppk......
  ....kpppppk.....
  .......k........
  .......k........
  .......k........
  .......k........
  .......k........
  ..kkkkkkkkkkkk..
  .kwwwwwwwwwwwwk.
  kwwkkwwkkwwkkwwk
  kkkkkkkkkkkkkkkk
  ...ww....ww...ww
  .ww....ww...ww..
  ................`, { k: INK, p: PINK, w: THISTLE }));
export const SIGN_ICON = Sprites.register('for sale board', Sprites.pixel(`
  kkkkkkkkkkkkkkkk
  kwwwwwwwwwwwwwwk
  kwwwwwwwwwwwwwwk
  kwwwwwwwwwwwwwwk
  kwwwwwwwwwwwwwwk
  kwwwwwwwwwwwwwwk
  kwwwwwwwwwwwwwwk
  kkkkkkkkkkkkkkkk
  .......kk.......
  .......kk.......
  .......kk.......
  .......kk.......
  .......kk.......
  .......kk.......
  ......kkkk......
  ................`, { k: INK, p: PINK, w: PAPER }));

// A 3×5 pixel font for the little signs (SOLD, SALE).
const GLYPH = { S: '###|#..|###|..#|###', O: '###|#.#|#.#|#.#|###', L: '#..|#..|#..|#..|###', D: '##.|#.#|#.#|#.#|##.', A: '.#.|#.#|###|#.#|#.#', E: '###|#..|##.|#..|###' };
export function word(g, text, x, y, col) {
  g.fillStyle = col;
  [...text].forEach((ch, i) => (GLYPH[ch] || '').split('|').forEach((row, ry) => [...row].forEach((v, rx) => { if (v === '#') g.fillRect(x + i * 4 + rx, y + ry, 1, 1); })));
}
