// Wilt Your Way to Wealth's page: Tumble Hill in Lowmarsh, ported from Incremendle's game (its index.html
// script, nearly line for line). The shell (src/app.mjs) owns saving, audio, music playback, the frame
// loop and windows; this module draws the hill, handles scratching, and runs the catalogue.
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import { scale } from '../../../vendor/kit/audio.mjs';
import * as E from './economy.mjs';
import { tipWire, showTip, hideTip, tipOpenFor } from '../../core/ui.mjs';
import { line as words, nth, all as alts } from '../../text/line.mjs';
import { TEXT } from './text.mjs';
const { arrival: A0, playing: P, growing: G, catalogue: C, market: M, events: EV, finale: F0, ending: END, after: AFTER, away: AWAY, interface: UI } = TEXT;

export function createLowmarsh(app) {

const $ = id => document.getElementById(id);
// The town's words in the page (index.html leaves these empty): filled in before anything else reads them.
function fillPage() {
  const sec = document.querySelector('section[data-for="lowmarsh"]');
  sec.querySelector('.bar h2').textContent = words(UI.heading);
  sec.querySelector('.bar .bar-r').innerHTML = words(UI.business);
  $('stage').setAttribute('aria-label', words(UI.stage));
  $('kiteBox').innerHTML = words(UI.status.kite);
  $('gauge').querySelector('span').textContent = words(UI.status.gauge);
  $('queueBox').innerHTML = words(UI.status.queue);
  $('wormBox').innerHTML = words(UI.status.worms);
  $('xwin').querySelector('.mhead b').innerHTML = words(M.name);
  $('meter').querySelector('.lbl span').innerHTML = words(UI.meter);
  $('faceBtn').textContent = words(F0.face);
  const end = $('ending'), p = end.querySelectorAll('.body p');
  end.querySelector('.bar h2').textContent = words(END.title);
  p[0].textContent = words(END.found);
  p[1].textContent = words(END.sail);
  p[2].innerHTML = words(END.club);
  p[3].innerHTML = words(END.coming);
  p[4].textContent = words(END.rhyme);
  p[5].textContent = words(END.waders);
  $('againBtn').textContent = words(END.again); $('endMore').textContent = words(END.more);
  $('cwinTitle').textContent = words(UI.catalogue.title);
  $('cwin').querySelector('.close').setAttribute('aria-label', words(UI.catalogue.close));
  $('bought').querySelector('summary').innerHTML = words(C.shelf.summary);
}
fillPage();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#74569b', PAPER = '#f7ffae', PINK = '#ffb3cb', MINT = '#96fbc7', THISTLE = '#d8bfd8';

// ---------- State: the world's Lowmarsh, saved by the app ----------
const S = app.state;
const save = () => app.save();
const over = () => S.ended && !S.post;    // the finished hill, before "same again next year?"
// ---------- Sound ----------
const A = app.A;
const F = scale('lydian', 65);          // F lydian, F4 root: every effect sits on the music's scale
let scratchN = 0, lastScratchSnd = 0;
const sfx = {
  scratch() { A.noiseHit('shaker', { vol: 0.07, dur: 0.05 }); },
  reveal(i) { A.tone({ type: 'pluck', freq: F(4 + (i % 8)), dur: 0.08, vol: 0.12, cutoff: 2600 }); },
  tear() { A.noiseHit('whoosh', { vol: 0.16, dur: 0.18 }); A.tone({ type: 'triangle', freq: F(-3), glide: 0.7, dur: 0.12, vol: 0.12, cutoff: 900 }); },
  recycle() { [0, 2, 4, 7].forEach((d, i) => A.tone({ type: 'bell', freq: F(7 + d), dur: 0.16, vol: 0.13, at: A.now + i * 0.07, cutoff: 3200 })); },
  wormDone() { [0, 4].forEach((d, i) => A.tone({ type: 'bell', freq: F(9 + d), dur: 0.12, vol: 0.08, at: A.now + i * 0.08, cutoff: 3000 })); },
  sell(n) { A.tone({ type: 'bell', freq: F(11 + (n % 3)), dur: 0.1, vol: 0.14, cutoff: 3400 }); A.tone({ type: 'bell', freq: F(14 + (n % 3)), dur: 0.14, vol: 0.12, at: A.now + 0.07, cutoff: 3400 }); },
  coin() { A.tone({ type: 'bell', freq: F(12), dur: 0.08, vol: 0.07, cutoff: 3000 }); },
  buy() { [0, 2, 4, 6].forEach((d, i) => A.tone({ type: 'keys', freq: F(4 + d), dur: 0.12, vol: 0.12, at: A.now + i * 0.06, cutoff: 2800 })); },
  stalk() { [0, 2, 4, 6, 7, 9].forEach((d, i) => A.tone({ type: 'bell', freq: F(3 + d), dur: 0.22, vol: 0.13, at: A.now + i * 0.09, cutoff: 3200 })); },
  unlock() { A.tone({ type: 'bell', freq: F(10), dur: 0.12, vol: 0.1, cutoff: 3200 }); A.tone({ type: 'bell', freq: F(13), dur: 0.2, vol: 0.09, at: A.now + 0.1, cutoff: 3200 }); },
  alert() { A.tone({ type: 'sine', freq: F(7), dur: 0.12, vol: 0.18 }); A.tone({ type: 'sine', freq: F(3), dur: 0.2, vol: 0.16, at: A.now + 0.14 }); },
  gust() { A.noiseHit('whoosh', { vol: 0.2, dur: 1.2 }); },
  deny() { A.tone({ type: 'triangle', freq: F(-4), dur: 0.08, vol: 0.12 }); },
  finale() {
    [0, 2, 4, 6, 7, 9, 11, 14].forEach((d, i) => A.tone({ type: 'bell', freq: F(d), dur: 0.4, vol: 0.13, at: A.now + i * 0.12, cutoff: 3200 }));
    [0, 4, 7].forEach(d => A.tone({ type: 'pad', freq: F(d - 7), dur: 2.4, vol: 0.05, attack: 0.4, release: 1.6, at: A.now + 1, cutoff: 1400 }));
  },
};


// ---------- Music: the app owns playback; music.mjs arranges the composed pads per phase ----------
const musicKey = () => over() ? 'ending' : S.show ? 'gale' : 'hill' + Math.min(3, S.tier);
const music = { update: () => app.musicUpdate() };
let lastKey = musicKey();
// ---------- Drawing kit: 1-bit, with ordered dither ----------
const W = 400, H = 260;
const stage = $('stage'), ctx = stage.getContext('2d');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const pats = {};
function dither(level, color = INK, bg = null) {
  const k = `${level}|${color}|${bg}`;
  if (pats[k]) return pats[k];
  const c = Sprites.canvas(4, 4), g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 4, 4); }
  g.fillStyle = color;
  for (let i = 0; i < 16; i++) if (BAYER[i] < level) g.fillRect(i % 4, i >> 2, 1, 1);
  return (pats[k] = ctx.createPattern(c, 'repeat'));
}
function stripes(color = INK, bg = PAPER, gap = 4) {
  const k = `s${color}${bg}${gap}`;
  if (pats[k]) return pats[k];
  const c = Sprites.canvas(gap, gap), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, gap, gap); g.fillStyle = color;
  for (let i = 0; i < gap; i++) g.fillRect(i, gap - 1 - i, 1, 1);
  return (pats[k] = ctx.createPattern(c, 'repeat'));
}
function grid(color = INK, bg = PAPER, gap = 5) {
  const k = `g${color}${bg}${gap}`;
  if (pats[k]) return pats[k];
  const c = Sprites.canvas(gap, gap), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, gap, gap); g.fillStyle = color; g.fillRect(0, 0, gap, 1); g.fillRect(0, 0, 1, gap);
  return (pats[k] = ctx.createPattern(c, 'repeat'));
}
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
// A crisp 1-pixel line (Bresenham), so nothing gets antialiased.
function line(g, x0, y0, x1, y1, color = INK, w = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy; g.fillStyle = color;
  for (;;) { g.fillRect(x0 - (w >> 1), y0 - (w >> 1), w, w); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
// Threshold any canvas to hard pixels of one colour (text, curves).
function harden(c, color = INK) {
  const g = c.getContext('2d'), img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  const [r, gg, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 110) { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; } else d[i + 3] = 0; }
  g.putImageData(img, 0, 0); return c;
}
function textSprite(txt, size, color = INK, font = 'Pixelify Sans') {
  const c = Sprites.canvas(1, 1), g0 = c.getContext('2d');
  g0.font = `700 ${size}px "${font}"`;
  const w = Math.ceil(g0.measureText(txt).width) + 4, h = Math.ceil(size * 1.3);
  const t = Sprites.canvas(w, h), g = t.getContext('2d');
  g.font = `700 ${size}px "${font}"`; g.textBaseline = 'top'; g.fillStyle = color; g.fillText(txt, 2, 1);
  return harden(t, color);
}

// ---------- Sprites ----------
// The flower's head: a wilted rose hanging face-down, looking at the kite it's scratching.
const HEAD = Sprites.register('flower head', Sprites.pixel(`
  .....kk.kk.....
  ....kgkkgk.....
  ...kkkggkkk....
  ..kpppkkppppk..
  .kppwppppkpppk.
  .kpwpppkpppppk.
  kppppkpppppwppk
  kpppkpppppppppk
  kppppppkpppkppk
  .kpppppppkpppk.
  .kpkkppppppkpk.
  ..kppkppppkppk.
  ..kpppkkkkpppk.
  ...kpppppppk...
  ....kkkkkkk....`, { k: INK, p: PINK, w: PAPER, g: INK }));
const HEAD2 = Sprites.scaleUp(HEAD, 2);
const LEAF = Sprites.register('leaf', Sprites.pixel(`
  ....kkkk
  ..kkmmmk
  .kmmkmk.
  kmmkmmk.
  kkkkkk..`, { k: INK, m: MINT }));
const LEAF2 = Sprites.scaleUp(LEAF, 2);
const WORM = [
  Sprites.register('worm a', Sprites.pixel(`
    ..kkk.....
    .kpppkkkk.
    kpkpppppppk
    .kk.kkkkk.`, { k: INK, p: PINK })),
  Sprites.register('worm b', Sprites.pixel(`
    ..kkk..kk.
    .kpppkkppk
    kpkpppppk.
    .kk.kkkk..`, { k: INK, p: PINK })),
];
const ALERT_ICON = Sprites.register('alert icon', Sprites.pixel(`
  .......kk.......
  ......kwwk......
  ......kwwk......
  .....kwwwwk.....
  .....kwkkwk.....
  ....kwwkkwwk....
  ....kwwkkwwk....
  ...kwwwkkwwwk...
  ...kwwwkkwwwk...
  ..kwwwwkkwwwwk..
  ..kwwwwwwwwwwk..
  .kwwwwwkkwwwwwk.
  .kwwwwwkkwwwwwk.
  kwwwwwwwwwwwwwwk
  kkkkkkkkkkkkkkkk`, { k: INK, w: PAPER }));
const FIRE_ICON = Sprites.register('fireball icon', Sprites.pixel(`
  ...........kk...
  ..........kppk..
  ........kkppppk.
  ......kkwpppppk.
  ....kkwwwppppk..
  ...kwwwwpppkk...
  ..kwwwwwppk.....
  .kwwkwwpkk......
  .kwkwwwk........
  kwwwkwk.........
  kwkwwk..........
  .kkkk...........`, { k: INK, w: PAPER, p: PINK }));
const BUYER = Sprites.register('kite club kid', Sprites.pixel(`
  ..kkk..
  .kpppk.
  .kpkpk.
  .kpppk.
  ..kkk..
  .kwwwk.
  kwwwwwk
  .kwwwk.
  .k...k.`, { k: INK, p: PINK, w: PAPER }));

// Fetched source shapes (Iconify), recoloured and pixelated to 1-bit ink so they match the hill.
const ICONS = {};
async function loadIcons() {
  const list = { snail: app.base + 'src/towns/lowmarsh/art/mdi--snail.svg', magpie: app.base + 'src/towns/lowmarsh/art/mdi--bird.svg', rooster: app.base + 'src/towns/lowmarsh/art/fluent-emoji-high-contrast--rooster.svg', chair: app.base + 'src/towns/lowmarsh/art/material-symbols--chair.svg' };
  await Promise.all(Object.entries(list).map(async ([k, f]) => {
    try {
      const svg = await (await fetch(f)).text();
      const big = await Sprites.svgToCanvas(Sprites.recolor(svg, INK), 96);
      const px = Sprites.pixelate(big, { snail: 16, magpie: 16, rooster: 14, chair: 10 }[k], [INK]);
      ICONS[k] = Sprites.register(k, k === 'chair' ? px : Sprites.outline(px, PAPER, 1));
    } catch (e) { console.warn('icon', k, e); }
  }));
}

// ---------- Kites: each drawn on its own canvas (the board), with a mask of where the mud goes ----------
const CX = 170, CY = 132;
const KITE_DRAW = {
  diamond(g) {
    const pts = [[CX, CY - 100], [CX + 75, CY - 25], [CX, CY + 100], [CX - 75, CY - 25]];
    poly(g, pts); g.fillStyle = dither(2, INK, PAPER); g.fill();
    poly(g, [[CX, CY - 100], [CX + 75, CY - 25], [CX, CY - 25]]); g.fillStyle = PINK; g.fill();
    poly(g, [[CX, CY + 100], [CX - 75, CY - 25], [CX, CY - 25]]); g.fillStyle = PINK; g.fill();
    pts.forEach((p, i) => { const q = pts[(i + 1) % 4]; line(g, p[0], p[1], q[0], q[1], INK, 2); });
    line(g, CX, CY - 100, CX, CY + 100, INK, 2); line(g, CX - 75, CY - 25, CX + 75, CY - 25, INK, 2);
  },
  delta(g) {
    const pts = [[CX - 115, CY - 60], [CX + 115, CY - 60], [CX, CY + 90]];
    poly(g, pts); g.fillStyle = stripes(PINK, PAPER, 6); g.fill();
    poly(g, [[CX - 40, CY - 60], [CX + 40, CY - 60], [CX, CY + 90]]); g.fillStyle = stripes(INK, PAPER, 6); g.fill();
    pts.forEach((p, i) => { const q = pts[(i + 1) % 3]; line(g, p[0], p[1], q[0], q[1], INK, 2); });
    line(g, CX, CY - 60, CX, CY + 90, INK, 3); line(g, CX - 80, CY - 34, CX + 80, CY - 34, INK, 2);
  },
  box(g) {
    const x = CX - 60, y = CY - 78, w = 120, h = 155;
    g.fillStyle = PAPER; g.fillRect(x, y, w, h);
    g.fillStyle = stripes(PINK, PAPER, 5); g.fillRect(x, y, w, 48); g.fillRect(x, y + h - 48, w, 48);
    g.fillStyle = dither(5, INK, PAPER); g.fillRect(x, y + 48, w, h - 96);
    g.fillStyle = INK; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h);
    for (const yy of [y + 47, y + h - 49]) g.fillRect(x, yy, w, 2);
    for (const xx of [x + 30, x + 60, x + 90]) g.fillRect(xx, y, 2, h);
  },
  stunt(g) {
    const pts = [[CX - 150, CY - 30], [CX, CY - 75], [CX + 150, CY - 30], [CX, CY + 55]];
    poly(g, pts); g.fillStyle = grid(INK, PAPER, 6); g.fill();
    poly(g, [[CX - 150, CY - 30], [CX - 70, CY - 54], [CX - 40, CY + 22]]); g.fillStyle = PINK; g.fill();
    poly(g, [[CX + 150, CY - 30], [CX + 70, CY - 54], [CX + 40, CY + 22]]); g.fillStyle = MINT; g.fill();
    pts.forEach((p, i) => { const q = pts[(i + 1) % 4]; line(g, p[0], p[1], q[0], q[1], INK, 2); });
    line(g, CX, CY - 75, CX, CY + 55, INK, 2); line(g, CX - 112, CY - 20, CX + 112, CY - 20, INK, 2);
  },
  dragon(g) {
    g.beginPath(); g.ellipse(CX, CY, 95, 78, 0, 0, Math.PI * 2); g.fillStyle = dither(4, INK, PINK); g.fill();
    g.beginPath(); g.ellipse(CX, CY, 70, 56, 0, 0, Math.PI * 2); g.fillStyle = PAPER; g.fill();
    // gold thread: a checker band
    g.beginPath(); g.ellipse(CX, CY, 82, 67, 0, 0, Math.PI * 2); g.lineWidth = 6; g.strokeStyle = dither(8, INK, MINT); g.stroke();
    // the face
    g.fillStyle = INK;
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(CX + s * 28, CY - 14, 13, 10, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAPER; g.fillRect(CX + s * 28 - 3, CY - 18, 5, 5); g.fillStyle = INK;
      poly(g, [[CX + s * 40, CY - 50], [CX + s * 62, CY - 92], [CX + s * 58, CY - 44]]); g.fill();
    }
    g.fillRect(CX - 30, CY + 18, 60, 4); for (let i = -26; i <= 22; i += 12) { poly(g, [[CX + i, CY + 22], [CX + i + 4, CY + 30], [CX + i + 8, CY + 22]]); g.fill(); }
    g.fillRect(CX - 8, CY + 2, 4, 6); g.fillRect(CX + 4, CY + 2, 4, 6);
  },
  tremendous(g) {
    const x = 30, y = 46, w = 340, h = 150;
    g.fillStyle = stripes(PINK, PAPER, 8); g.fillRect(x, y, w, h);
    poly(g, [[x, y], [x - 24, y + h / 2], [x, y + h]]); g.fill();
    poly(g, [[x + w, y], [x + w + 24, y + h / 2], [x + w, y + h]]); g.fill();
    g.fillStyle = PAPER; g.fillRect(x + 14, y + 22, w - 28, h - 44);
    g.fillStyle = INK; g.fillRect(x, y, w, 3); g.fillRect(x, y + h - 3, w, 3); g.fillRect(x, y, 3, h); g.fillRect(x + w - 3, y, 3, h);
    g.fillRect(x + 14, y + 22, w - 28, 2); g.fillRect(x + 14, y + h - 24, w - 28, 2);
    const [s1, s2, s3] = alts(F0.sail), t1 = textSprite(s1, 22), t2 = textSprite(s2, 16), t3 = textSprite(s3, 14);
    g.drawImage(t1, Math.round(W / 2 - 30 - t1.width / 2 + 30), y + 34);
    g.drawImage(t2, Math.round(W / 2 - t2.width / 2), y + 70);
    g.drawImage(t3, Math.round(W / 2 - t3.width / 2), y + 98);
  },
};
function tail(g, type) {
  if (type === 'tremendous') return;
  const start = { diamond: [CX, CY + 100], delta: [CX, CY + 90], box: [CX + 60, CY + 77], stunt: [CX, CY + 55], dragon: [CX + 20, CY + 76] }[type];
  let [x, y] = start;
  for (let i = 0; i < 9; i++) {
    const nx = x - 12 + Math.sin(i * 1.3) * 6, ny = y + 8;
    if (ny > H - 4) break;
    line(g, x, y, nx, ny, INK, 1);
    if (i % 2) { g.fillStyle = i % 4 === 1 ? PINK : MINT; poly(g, [[nx - 5, ny - 3], [nx + 5, ny + 3], [nx + 5, ny - 3], [nx - 5, ny + 3]]); g.fill(); line(g, nx - 5, ny - 3, nx + 5, ny + 3); line(g, nx + 5, ny - 3, nx - 5, ny + 3); }
    x = nx; y = ny;
  }
}
const CELL = 2, GW = W / CELL, GH = H / CELL;
let board = null; // { type, kite (canvas), mud (canvas), mask Uint8Array (1 mud, 2 clean), total, cleaned, worms }
function makeBoard(type) {
  const kite = Sprites.canvas(W, H), g = kite.getContext('2d');
  KITE_DRAW[type](g);
  const img = g.getImageData(0, 0, W, H).data;
  const mask = new Uint8Array(GW * GH);
  let total = 0;
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    if (img[((gy * CELL + 1) * W + gx * CELL + 1) * 4 + 3] > 0) { mask[gy * GW + gx] = 1; total++; }
  }
  tail(g, type);
  const mud = Sprites.canvas(W, H), m = mud.getContext('2d');
  // Mud: dense dither with darker clumps and a few stones; 1-bit throughout.
  const seed = Math.random() * 100;
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    if (!mask[gy * GW + gx]) continue;
    const n = Math.sin(gx * 0.21 + seed) + Math.sin(gy * 0.17 - seed * 0.7) + Math.sin((gx + gy) * 0.09 + seed * 1.3);
    const lv = n > 1.2 ? 16 : n > 0.2 ? 13 : 10;
    for (let py = 0; py < CELL; py++) for (let px = 0; px < CELL; px++) {
      const x = gx * CELL + px, y = gy * CELL + py;
      m.fillStyle = BAYER[(y % 4) * 4 + (x % 4)] < lv ? INK : THISTLE;
      m.fillRect(x, y, 1, 1);
    }
  }
  board = { type, kite, mud, mctx: m, mask, total, cleaned: 0, enter: reduced ? 1 : 0, worms: [], tears: [] };
  // restore progress from the save (the cells come back in random order: it's mud)
  const k = S.show || S.cur;
  if (k && k.clean > 0) clearCells(Math.floor(k.clean * total), null, true);
  return board;
}
// Clears muddy cells: within a circle (scratch) or, with no circle, n cells at random (restore).
function clearCell(i) {
  const b = board; if (b.mask[i] !== 1) return false;
  b.mask[i] = 2; b.cleaned++;
  b.mctx.clearRect((i % GW) * CELL, Math.floor(i / GW) * CELL, CELL, CELL);
  return true;
}
function clearCircle(x, y, r) {
  let n = 0; const b = board; if (!b) return 0;
  const gx0 = Math.max(0, Math.floor((x - r) / CELL)), gx1 = Math.min(GW - 1, Math.ceil((x + r) / CELL));
  const gy0 = Math.max(0, Math.floor((y - r) / CELL)), gy1 = Math.min(GH - 1, Math.ceil((y + r) / CELL));
  for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
    const dx = gx * CELL + 1 - x, dy = gy * CELL + 1 - y;
    if (dx * dx + dy * dy <= r * r && clearCell(gy * GW + gx)) n++;
  }
  return n;
}
function clearCells(n) {
  const b = board, left = [];
  for (let i = 0; i < b.mask.length; i++) if (b.mask[i] === 1) left.push(i);
  for (let k = 0; k < n && left.length; k++) { const j = Math.floor(Math.random() * left.length); clearCell(left[j]); left[j] = left[left.length - 1]; left.pop(); }
}
function remud(cx, cy, r) {
  const b = board; let n = 0;
  for (let gy = Math.max(0, Math.floor((cy - r) / CELL)); gy <= Math.min(GH - 1, (cy + r) / CELL); gy++)
    for (let gx = Math.max(0, Math.floor((cx - r) / CELL)); gx <= Math.min(GW - 1, (cx + r) / CELL); gx++) {
      const i = gy * GW + gx, dx = gx * CELL - cx, dy = gy * CELL - cy;
      if (b.mask[i] !== 2 || dx * dx + dy * dy > r * r) continue;
      b.mask[i] = 1; b.cleaned--; n++;
      for (let py = 0; py < CELL; py++) for (let px = 0; px < CELL; px++) {
        const x = gx * CELL + px, y = gy * CELL + py;
        b.mctx.fillStyle = BAYER[(y % 4) * 4 + (x % 4)] < 13 ? INK : THISTLE; b.mctx.fillRect(x, y, 1, 1);
      }
    }
  return n;
}
function drawTear(x, y) {
  // a jagged slit through the sail, with a flap of torn paper beside it
  const g = board.kite.getContext('2d'), a = Math.random() * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
  const top = [], bot = [];
  for (let i = 0; i <= 6; i++) {
    const u = (i - 3) * 3.4, w = (3 - Math.abs(i - 3)) * 0.9 + (i % 2 ? 1.2 : 0);
    top.push([x + ca * u - sa * w, y + sa * u + ca * w]); bot.push([x + ca * u + sa * (w * 0.6), y + sa * u - ca * (w * 0.6)]);
  }
  poly(g, top.concat(bot.reverse())); g.fillStyle = INK; g.fill();
  poly(g, [top[2], top[3], [top[3][0] - sa * 5, top[3][1] + ca * 5]]); g.fillStyle = PAPER; g.fill();
  line(g, top[2][0], top[2][1], top[3][0] - sa * 5, top[3][1] + ca * 5, INK);
}

// ---------- The scene ----------
const STALK_H = [52, 72, 92, 112, 132];
const FX = 345, GROUND = 236;
function hillY(x) { return GROUND - 22 * Math.exp(-(((x - 330) / 120) ** 2)) + 4; }
let skyCache = null;
function sky() {
  if (skyCache) return skyCache;
  const c = Sprites.canvas(W, H), g = c.getContext('2d');
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  // upper sky: a soft dithered band
  for (let y = 0; y < 60; y++) { g.fillStyle = dither(Math.max(0, 4 - Math.floor(y / 15)), THISTLE, null); g.fillRect(0, y, W, 1); }
  // clouds
  for (const [x, y, s] of [[60, 34, 1], [250, 22, 1.3], [330, 60, 0.8]]) {
    g.fillStyle = PAPER; for (const [dx, dy, r] of [[0, 0, 12], [14, -5, 14], [30, 0, 11]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.7, 0, 0, 7); g.fill(); }
    g.fillStyle = INK; g.fillRect(x - 10 * s, y + 7 * s, 50 * s, 1);
  }
  // distant valley line and the hill
  g.fillStyle = dither(3, INK, null);
  g.beginPath(); g.moveTo(0, 214); for (let x = 0; x <= W; x += 4) g.lineTo(x, 214 - 8 * Math.sin(x / 50) - 4 * Math.sin(x / 13)); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  g.fillStyle = dither(7, INK, PAPER);
  g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) g.lineTo(x, hillY(x)); g.lineTo(W, H); g.fill();
  for (let x = 0; x <= W; x++) { g.fillStyle = INK; g.fillRect(x, Math.round(hillY(x)), 1, 2); }
  // tufts
  for (let x = 6; x < W; x += 17) { const y = Math.round(hillY(x)); line(g, x, y, x - 2, y - 4); line(g, x + 2, y, x + 3, y - 5); }
  return (skyCache = c);
}
function drawFlower(g, t, tier, happy) {
  const h = STALK_H[tier], base = [FX, Math.round(hillY(FX))];
  const sway = reduced ? 0 : Math.sin(t * 0.9) * 2;
  // stalk: up, then bowed over to the left (it's wilted), head hanging face-down
  const top = [FX + 4 + sway, base[1] - h], tipx = FX - 22 + sway * 1.5, tipy = base[1] - h + 20;
  let px = base[0], py = base[1];
  for (let i = 1; i <= 24; i++) {
    const u = i / 24;
    const x = (1 - u) ** 2 * base[0] + 2 * (1 - u) * u * top[0] + u * u * tipx;
    const y = (1 - u) ** 2 * base[1] + 2 * (1 - u) * u * (top[1] - 18) + u * u * tipy;
    line(g, px, py, x, y, INK, 3); px = x; py = y;
  }
  for (let i = 0; i < tier + 2; i++) {
    const yy = base[1] - 12 - i * (h - 26) / (tier + 1.5), xx = FX + (i % 2 ? 2 : -7) + sway * (1 - (base[1] - yy) / h * 0.4);
    g.save(); if (i % 2) { g.translate(xx + 18, yy); g.scale(-1, 1); g.drawImage(LEAF2, 0, 0); } else g.drawImage(LEAF2, xx - 12, yy); g.restore();
  }
  const hx = Math.round(px - 16), hy = Math.round(py - 4);
  g.drawImage(HEAD2, hx, hy);
  // face: closed, serene eyes and a guru's smile (bigger at the end)
  g.fillStyle = INK; g.fillRect(hx + 7, hy + 31, 4, 2); g.fillRect(hx + 18, hy + 31, 4, 2);
  g.fillRect(hx + 11, hy + 35 + (happy ? 1 : 0), 7, 2); if (happy) { g.fillRect(hx + 9, hy + 34, 2, 2); g.fillRect(hx + 18, hy + 34, 2, 2); }
  // a headset microphone (it's a seminar)
  line(g, hx + 27, hy + 18, hx + 31, hy + 30, INK, 2); line(g, hx + 31, hy + 30, hx + 22, hy + 37, INK, 2); g.fillRect(hx + 19, hy + 35, 4, 4);
  return { hx, hy };
}
function drawQueue(g, t) {
  const n = Math.min(S.queue, 8);
  for (let i = 0; i < n; i++) {
    const x = 18 + (i % 4) * 22 + (reduced ? 0 : Math.sin(t * 1.4 + i) * 3), y = 18 + Math.floor(i / 4) * 24 + (reduced ? 0 : Math.cos(t * 1.1 + i * 2) * 2);
    poly(g, [[x, y - 8], [x + 6, y - 2], [x, y + 8], [x - 6, y - 2]]); g.fillStyle = i % 2 ? PINK : dither(10, INK, THISTLE); g.fill();
    line(g, x, y - 8, x + 6, y - 2); line(g, x + 6, y - 2, x, y + 8); line(g, x, y + 8, x - 6, y - 2); line(g, x - 6, y - 2, x, y - 8);
    line(g, x, y + 8, x - 3, y + 14); line(g, x - 3, y + 14, x + 1, y + 19);
  }
  if (S.queue > 8) g.drawImage(textSprite(`+${S.queue - 8}`, 11), 104, 38);
}
// Wind lines across the sky: in gusts, during the gale, on the fireball's way in.
function drawWind(g, t, k) {
  for (let i = 0; i < k; i++) {
    const y = 20 + ((i * 47) % 170), x = ((t * 260 + i * 97) % (W + 120)) - 60;
    line(g, x, y, x + 34, y); line(g, x + 34, y, x + 40, y - 3);
  }
}

// ---------- Scratching ----------
const ptr = { on: false, x: -99, y: -99, lx: 0, ly: 0, lt: 0, speed: 0, inside: false, lastTear: 0, touch: false };
function toStage(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
stage.addEventListener('pointerdown', e => {
  e.preventDefault(); stage.setPointerCapture(e.pointerId);
  const [x, y] = toStage(e); Object.assign(ptr, { on: true, x, y, lx: x, ly: y, lt: performance.now(), speed: 0, touch: e.pointerType !== 'mouse' });
  scratchAt(x, y, x, y);
});
stage.addEventListener('pointermove', e => {
  const [x, y] = toStage(e), now = performance.now();
  ptr.inside = true; ptr.touch = e.pointerType !== 'mouse';
  if (ptr.on) {
    const dt = Math.max(1, now - ptr.lt), v = Math.hypot(x - ptr.lx, y - ptr.ly) / dt * 1000;
    ptr.speed = ptr.speed * 0.55 + v * 0.45;
    scratchAt(ptr.lx, ptr.ly, x, y);
    ptr.lx = x; ptr.ly = y; ptr.lt = now;
  }
  ptr.x = x; ptr.y = y;
});
const up = () => { ptr.on = false; };
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('pointerleave', () => { ptr.inside = false; if (!ptr.on) ptr.x = -99; });

// Touch: keep the browser's long-press menu, text selection and scrolling off the scene.
for (const ev of ['touchstart', 'touchmove']) stage.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('selectstart', e => e.preventDefault());
function curKite() { return S.show || S.cur; }
function scratchAt(x0, y0, x1, y1) {
  const k = curKite();
  if (!board || !k || over() || board.enter < 1) return;
  const r = E.radius(S) * (S.show ? 1.15 : 1);
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * 0.5)));
  let n = 0;
  for (let i = 1; i <= steps; i++) n += clearCircle(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, r);
  const now = performance.now();
  // Too fast, and a droopy petal goes straight through the sail.
  const limit = E.tearSpeed(S) * (S.show && gale.gust ? 0.35 : 1);
  if (n > 0 && ptr.speed > limit && now - ptr.lastTear > 320) {
    ptr.lastTear = now;
    if (S.show) { S.show.grade = Math.max(0.3, S.show.grade - E.tearCost(S)); S.show.tears++; S.tears++; } else E.tear(S);
    drawTear(x1, y1); sfx.tear(); $('gauge').classList.remove('rip'); void $('gauge').offsetWidth; $('gauge').classList.add('rip');
    if (S.tears === 1 || Math.random() < 0.15) say(pick(alts(P.tear)), true);
  }
  if (n > 0) {
    scratchN += n;
    if (now - lastScratchSnd > 70) { lastScratchSnd = now; sfx.scratch(); }
    const frac = board.cleaned / board.total;
    const step = Math.floor(frac * 8);
    if (step > (board.note ?? -1)) { board.note = step; if (step > 0) sfx.reveal(step); }
    k.clean = frac;
  }
}

// ---------- Worms: they eat the mud; the page clears real cells at the economy's rate ----------
function wormsWork(dt) {
  // In the gale the worms stay underground, holding on: the Tremendous is all yours.
  const k = curKite(); if (!board || !k || board.enter < 1 || !S.wormN || S.show) return;
  const rate = E.wormRate(S);
  board.wbudget = (board.wbudget || 0) + rate * dt / (CELL * CELL);
  const shown = Math.min(5, S.wormN);
  while (board.worms.length < shown) { const x = CX + (Math.random() - 0.5) * 80, y = CY + (Math.random() - 0.5) * 80; board.worms.push({ x, y, tx: x, ty: y, f: 0, t: 0 }); }
  const per = board.wbudget / shown;
  for (const w of board.worms) {
    // eat nearby mud, then wander toward more
    let ate = 0, r = 3;
    while (ate < per && r < 40) { ate += clearCircle(w.x, w.y, r); if (ate < per) r += 2; }
    board.wbudget -= Math.min(per, ate);
    if (ate < per * 0.5 || Math.hypot(w.tx - w.x, w.ty - w.y) < 3) {
      for (let tries = 0; tries < 30; tries++) { const i = Math.floor(Math.random() * board.mask.length); if (board.mask[i] === 1) { w.tx = (i % GW) * CELL; w.ty = Math.floor(i / GW) * CELL; break; } }
    }
    const d = Math.hypot(w.tx - w.x, w.ty - w.y) || 1, sp = Math.min(d, (20 + per * 2) * dt * 4);
    w.x += (w.tx - w.x) / d * sp; w.y += (w.ty - w.y) / d * sp; w.t += dt; w.dir = w.tx < w.x ? -1 : 1;
  }
  board.wbudget = Math.min(board.wbudget, 4000);
  k.clean = board.cleaned / board.total;
}

// ---------- Log ----------
const logEl = $('log');
let logT = 0;
function say(text, rhyme = false) {
  logEl.textContent = rhyme ? `🥀 “${text}”` : text;
  logEl.classList.toggle('rhyme', rhyme);
  logEl.classList.remove('fresh'); void logEl.offsetWidth; if (!reduced) logEl.classList.add('fresh');
  logT = 0;
}
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- Tooltips: shared (src/core/ui.mjs) ----------
// ---------- Numbers for tooltips ----------
const money = E.money, fmt = E.fmt;
const tierKite = s => E.KITE_IDS[Math.min(4, s.tier)];
const perMin = s => s.wormN ? E.wormRate(s) / E.kiteArea({ type: tierKite(s) }) * 60 : 0;
const pm = x => x < 10 ? x.toFixed(1) : Math.round(x).toString();
const secs = x => x < 10 ? x.toFixed(1) + 's' : Math.round(x) + 's';
const with_ = (patch) => { const s = { ...S, lv: { ...S.lv }, up: { ...S.up }, ev: null }; patch(s); return s; };

const STATUS_TIPS = {
  kiteBox: () => {
    const k = curKite();
    const T = UI.tips.kite, type = S.show ? words(F0.kite) : k ? E.KITES[k.type].name : words(T.none);
    return { id: 'kiteBox', name: S.show ? words(F0.kite.tipName) : words(T.name), desc: words(T.desc, Math.round(E.DONE * 100), Math.round(E.tearCost(S) * 100)),
      foot: `${words(T.foot, type, Math.round((k?.clean || 0) * 100), Math.round((k?.grade ?? 1) * 100))}${k && !S.show ? `\n${words(T.worth, money(E.kiteValue(S, k.type) * k.grade))}` : ''}` };
  },
  gauge: () => { const T = UI.tips.gauge; return { id: 'gauge', name: words(T.name), desc: words(T.desc), foot: `${words(T.tears, E.tearSpeed(S))}${S.show ? ` · ${words(T.inGust)}` : ''}\n${words(T.scraper, Math.round(E.radius(S) * 2))}${S.ev?.id === 'dew' ? ` (${words(T.dew)})` : ''}` }; },
  queueBox: () => { const T = UI.tips.queue; return { id: 'queueBox', name: words(T.name), desc: words(T.desc), foot: words(T.foot, secs(E.arriveEvery(S)), E.queueCap(S)) }; },
  wormBox: () => { const T = UI.tips.worms; return { id: 'wormBox', name: words(T.name), desc: words(T.desc), foot: `${words(T.foot, S.wormN, pm(perMin(S)), E.KITES[tierKite(S)].name)}${S.ev?.id === 'rain' ? ` (${words(T.rain)})` : ''}` }; },
  meter: () => { const T = UI.tips.meter; return { id: 'meter', name: words(T.name), desc: words(T.desc), foot: `${words(T.foot, money(S.earned))}${S.tier < 4 ? `\n${words(T.notTall)}` : ''}` }; },
};
for (const [id, f] of Object.entries(STATUS_TIPS)) tipWire($(id), f, null);

// ---------- The Exchange ----------
const xrows = $('xrows');
const xEls = {};
let sellN = 0, xSig = '';
function sellTip(m) {
  const q = S.inv[m], unit = E.price(S, m), d = E.depth(S, m);
  return { id: 'sell:' + m, group: 'sell', name: words(M.sellTip.name, E.MATS[m].name.toLowerCase()), desc: words(M.sellTip.desc, E.RECOVER),
    foot: words(M.sellTip.foot, fmt(q), E.MATS[m].unit, money(E.quote(S, m)), money(unit), money(E.MATS[m].base), fmt(d * Math.LN2)) };
}
function buildExchange() {
  const mats = E.unlockedMats(S), sig = mats.join('|');
  if (sig === xSig) return;
  xSig = sig; xrows.innerHTML = '';
  for (const m of mats) {
    const row = document.createElement('div'); row.className = 'xrow';
    row.innerHTML = `<div class="nm"><b>${E.MATS[m].name}</b><small></small></div><div class="pr"><span></span><small></small></div><canvas width="50" height="18"></canvas><button type="button" class="sell" aria-describedby="tip"></button>`;
    const btn = row.querySelector('.sell'); btn.textContent = words(M.sell);
    tipWire(btn, () => sellTip(m), () => doSell(m), { onceTouch: true });
    xrows.append(row);
    xEls[m] = { row, held: row.querySelector('.nm small'), pr: row.querySelector('.pr span'), arrow: row.querySelector('.pr small'), spark: row.querySelector('canvas'), btn };
  }
}
function doSell(m) {
  if (S.inv[m] < 0.5 || over()) { sfx.deny(); return; }
  const q = S.inv[m], got = E.sell(S, m);
  sfx.sell(sellN++);
  $('xnote').textContent = words(M.sold, fmt(q), E.MATS[m].unit, E.MATS[m].name.toLowerCase(), money(got));
  if (sellN === 1) say(words(A0.firstSale));
  else if (Math.random() < 0.08) say(pick(alts(M.lkc)));
  save(); renderShop(); hud();
}
function drawSpark(m) {
  const c = xEls[m].spark, g = c.getContext('2d'), h = S.mk[m].hist;
  g.fillStyle = PAPER; g.fillRect(0, 0, 50, 18);
  if (!S.up.ticker) { g.fillStyle = dither(3, INK, null); g.fillRect(0, 0, 50, 18); return; }
  const base = E.MATS[m].base;
  g.fillStyle = dither(4, INK, null); g.fillRect(0, 9, 50, 1);
  if (h.length < 2) return;
  const lo = Math.min(base * 0.4, ...h), hi = Math.max(base * 1.9, ...h);
  let px = 0, py = 0;
  h.forEach((v, i) => { const x = Math.round(i * 49 / 59), y = Math.round(16 - (v - lo) / (hi - lo) * 14); if (i) line(g, px, py, x, y); px = x; py = y; });
}
function renderExchange(full) {
  const show = S.kites > 0 || E.MAT_IDS.some(m => S.inv[m] > 0);
  $('xwin').hidden = !show || over();
  if (!show || over()) return;
  buildExchange();
  $('cash').textContent = money(S.cash);
  for (const m of E.unlockedMats(S)) {
    const el = xEls[m], f = E.fair(S, m), base = E.MATS[m].base;
    el.held.textContent = `${fmt(S.inv[m])} ${E.MATS[m].unit}`;
    el.pr.textContent = money(E.price(S, m));
    el.arrow.textContent = words(M.trend[S.ev?.mat === m ? (S.ev.id === 'rumour' ? 'rumour' : 'glut') : f >= base * 1.08 ? 'high' : f <= base * 0.92 ? 'low' : 'usual']);
    el.row.classList.toggle('rise', S.ev?.mat === m && S.ev.id === 'rumour');
    el.row.classList.toggle('fall', S.ev?.mat === m && S.ev.id === 'glut');
    const can = S.inv[m] >= 0.5;
    el.btn.textContent = can ? words(M.sell.amount, money(E.quote(S, m))) : words(M.sell);
    el.btn.setAttribute('aria-disabled', String(!can));
    if (full) drawSpark(m);
  }
  if (tipOpenFor()?.startsWith('sell:')) { const m = tipOpenFor().slice(5); if (xEls[m]) showTip(xEls[m].btn, sellTip(m)); }
}

// ---------- The shop ----------
const shop = $('shop');
const newUntil = {};
let shopSig = null;
function lineEffect(id, s, s2) {
  if (id === 'scrape') return words(G.scrape.effect, Math.round(E.radius(s) * 2), Math.round(E.radius(s2) * 2));
  if (id === 'steady') return words(G.steady.effect, E.tearSpeed(s), E.tearSpeed(s2));
  if (id === 'advert') return words(G.advert.effect, fmt(E.depth(s, 'paper') * Math.LN2), fmt(E.depth(s2, 'paper') * Math.LN2), (E.depthMult(s2) / E.depthMult(s)).toFixed(1));
  if (id === 'stalk') { const k = E.KITE_IDS[s2.tier]; return words(G.stalk.effect, E.KITES[k].name, money(E.kiteValue(s2, k))); }
  return '';
}
function lineTip(id) {
  const L = E.LINES[id], lv = id === 'stalk' ? S.tier : S.lv[id];
  const s2 = with_(s => { if (id === 'stalk') s.tier++; else s.lv[id]++; });
  const name = id === 'stalk' ? words(G.stalk.name, E.STALK_NAMES[S.tier + 1]) : L.levels[lv];
  const desc = id === 'stalk' ? nth(G.stalk.desc, S.tier) : words(G[id].desc);
  return { id: 'l:' + id, name, desc, foot: `${lineEffect(id, S, s2)}\n${words(G.levelFoot, money(E.lineCostOf(S, id)), lv + 1, L.costs.length)}` };
}
function upEffect(id) {
  const s2 = with_(s => { s.up[id] = 1; });
  const mat = { press: 'paper', splitter: 'bamboo', iron: 'silk', shears: 'ripstop', tweezers: 'gold' }[id];
  if (mat) { const k = E.KITE_IDS.find(k => E.KITES[k].yield[mat] && E.KITES[k].tier <= Math.max(S.tier, E.MATS[mat].tier)) || 'diamond'; const q = E.KITES[k].yield[mat]; return words(C.shared.yieldEffect, E.MATS[mat].unit, mat, E.KITES[k].name, fmt(q * E.yieldMult(S, mat)), fmt(q * E.yieldMult(s2, mat))); }
  if (id === 'worms' || id === 'compost') return words(C.shared.wormEffect, pm(perMin(S)), pm(perMin(s2)));
  if (id === 'patch') return words(C.patch.effect, Math.round(E.tearCost(S) * 100), Math.round(E.tearCost(s2) * 100));
  if (id === 'ticker' || id === 'magpie' || id === 'vane') return words(C[id].effect);
  return '';
}
function upTip(u) {
  let foot = `${money(u.cost)}`;
  if (u.kind === 'odd') foot = words(C.shared.oddFoot, foot);
  const fx = upEffect(u.id);
  return { id: u.id, name: u.name, desc: u.desc, foot: fx ? `${fx}\n${foot}` : foot };
}
const wormTip = () => { const s2 = with_(s => { s.wormN++; }); return { id: 'r:worm', name: words(C.worm.tipName), desc: words(C.worm.desc), foot: words(C.worm.foot, pm(perMin(S)), pm(perMin(s2)), S.wormN, money(E.wormCost(S))) }; };
const snagTip = () => { const s2 = with_(s => { s.lines++; }); return { id: 'r:snag', name: words(C.snag.tipName), desc: words(C.snag.desc), foot: words(C.snag.foot, secs(E.arriveEvery(S)), secs(E.arriveEvery(s2)), E.queueCap(S), E.queueCap(s2), S.lines, money(E.lineCost(S))) }; };
// Things show up once they are within reach (and stay).
const near = c => S.earned >= c * 0.3 || S.cash >= c * 0.5;
function cells() {
  const out = [];
  if (over()) return out;
  const vis = (id, c) => S.seen.includes(id) || near(c);
  if (E.snagOpen(S) && vis('r:snag', E.lineCost(S))) out.push({ id: 'r:snag', name: words(C.snag), count: () => S.lines, cost: () => E.lineCost(S), tip: snagTip, go: () => buyRep('snag') });
  if (E.wormsOpen(S) && vis('r:worm', E.wormCost(S))) out.push({ id: 'r:worm', name: words(C.worm), count: () => S.wormN, cost: () => E.wormCost(S), tip: wormTip, go: () => buyRep('worm') });
  for (const id of ['stalk', 'scrape', 'steady', 'advert']) {
    if (E.lineMax(S, id) || (id === 'advert' && S.tier < 1)) continue;
    if (!vis('l:' + id, E.lineCostOf(S, id))) continue;
    out.push({ id: 'l:' + id, name: id === 'stalk' ? words(G.stalk.name, E.STALK_NAMES[S.tier + 1]) : E.LINES[id].name, count: id === 'stalk' ? null : () => S.lv[id], cost: () => E.lineCostOf(S, id), tip: () => lineTip(id), go: () => buyLine(id), big: id === 'stalk' });
  }
  for (const u of E.items(S).sort((a, b) => a.cost - b.cost)) if (vis(u.id, u.cost)) out.push({ id: u.id, odd: u.kind === 'odd', name: u.name, cost: () => u.cost, tip: () => upTip(u), go: () => doBuy(u.id) });
  return out;
}
const canBuy = c => !over() && !S.show && S.cash >= c.cost();
function renderShop() {
  const all = cells();
  for (const c of all) if (!S.seen.includes(c.id)) {
    S.seen.push(c.id);
    if (S.t > 2) { sfx.unlock(); newUntil[c.id] = performance.now() + 9000; }
  }
  const sig = all.map(c => c.id).join('|');
  if (sig !== shopSig) {
    shopSig = sig; shop.innerHTML = '';
    for (const c of all) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'up' + (c.odd ? ' odd' : '');
      b.innerHTML = '<b></b><em></em>'; b.setAttribute('aria-describedby', 'tip');
      tipWire(b, () => b._c.tip(), () => { if (b.getAttribute('aria-disabled') !== 'true') b._c.go(); else sfx.deny(); });
      b._c = c; shop.append(b);
    }
    if (!all.length && !over() && S.kites > 0) { const p = document.createElement('p'); p.className = 'none'; p.textContent = words(C.nothingYet); shop.append(p); }
  } else for (const b of shop.querySelectorAll('button.up')) { const c = all.find(x => x.id === b._c.id); if (c) b._c = c; }
  const now = performance.now(); let n = 0;
  for (const b of shop.querySelectorAll('button.up')) {
    const c = b._c, can = canBuy(c); if (can) n++;
    b.querySelector('b').textContent = c.count ? `${c.name} · ${c.count()}` : c.name;
    b.querySelector('em').textContent = money(c.cost());
    b.setAttribute('aria-disabled', String(!can)); b.classList.toggle('can', can);
    const isNew = (newUntil[c.id] || 0) > now;
    b.classList.toggle('new', isNew);
    let tag = b.querySelector('.tag');
    if (isNew && !tag) { tag = document.createElement('i'); tag.className = 'tag'; tag.textContent = words(C.newTag); b.append(tag); }
    if (!isNew && tag) tag.remove();
  }
  $('afford').textContent = n ? `· ${n}` : '';
  app.shopState('lowmarsh', { open: !(over() || (!all.length && S.kites === 0)), fresh: Object.values(newUntil).some(v => v > now), n });
  if (tipOpenFor() && !tipOpenFor().startsWith('bought:') && !tipOpenFor().startsWith('sell:')) { const b = [...shop.querySelectorAll('button.up')].find(b => b._c.id === tipOpenFor()); if (b) showTip(b, b._c.tip()); }
  renderShelf();
}
function buyRep(k) {
  const ok = k === 'worm' ? E.buyWorm(S) : E.buySnag(S);
  if (!ok) { sfx.deny(); return; }
  delete newUntil[k === 'worm' ? 'r:worm' : 'r:snag']; sfx.buy();
  if (k === 'worm' && S.wormN === 1) say(words(C.worm.first), true);
  else if (k === 'snag' && S.lines === 1) say(words(C.snag.first));
  else if (k === 'worm' && Math.random() < 0.12) say(pick(alts(P.worms)));
  save(); renderShop(); hud();
}
function buyLine(id) {
  if (!E.buyLine(S, id)) { sfx.deny(); return; }
  delete newUntil['l:' + id]; hideTip();
  if (id === 'stalk') {
    sfx.stalk(); say(nth(G.stalk.grown, S.tier - 1), true);
    xSig = ''; skyCache = null;
    if (music) { lastKey = musicKey(); music.update(); }
  } else { sfx.buy(); say(nth(G[id].bought, S.lv[id] - 1), true); }
  save(); renderShop(); hud(); renderExchange(true);
}
function doBuy(id) {
  if (!E.buy(S, id)) { sfx.deny(); return; }
  delete newUntil[id]; hideTip(); sfx.buy();
  say(words(C[id].bought), true);
  if (id === 'snail') S.snailT = S.t;
  save(); renderShop(); hud(); renderExchange(true);
}

// ---------- The Bought shelf ----------
const shelfEl = $('bought');
const ui = app.ui, saveUi = () => app.saveUi();
shelfEl.open = !!ui.bought;
shelfEl.addEventListener('toggle', () => { if (!shelfEl.open) hideTip(true); if (!!ui.bought === shelfEl.open) return; ui.bought = shelfEl.open; saveUi(); });
const boughtTip = u => ({ id: 'bought:' + u.id, name: u.name, desc: u.desc, joke: C[u.id]?.bought ? `“${words(C[u.id].bought)}”` : '', foot: words(u.kind === 'odd' ? C.shelf.oddFoot : C.shelf.foot), inline: true });
let shelfSig = null;
function renderShelf() {
  const list = over() ? [] : E.bought(S);
  const sig = list.map(u => u.id).join('|');
  if (sig === shelfSig) return;
  shelfSig = sig; shelfEl.hidden = !list.length;
  $('boughtN').textContent = list.length;
  $('shelf').replaceChildren(...list.map(u => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bought' + (u.kind === 'odd' ? ' odd' : '');
    b.textContent = (u.kind === 'odd' ? '✿ ' : '') + u.name; b.setAttribute('aria-describedby', 'tip');
    const show = () => { hideTip(true); b.classList.add('on'); showTip(b, boughtTip(u)); };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(); });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideTip(); });
    b.addEventListener('focus', () => { if (!b.dataset.touch) show(); });
    b.addEventListener('blur', hideTip);
    b.addEventListener('pointerdown', e => { b.dataset.touch = e.pointerType !== 'mouse' ? '1' : ''; });
    b.addEventListener('click', () => { if (tipOpenFor() === 'bought:' + u.id && b.dataset.touch) hideTip(true); else show(); });
    return b;
  }));
}

// ---------- Sky events: classic Mac alerts over the hill ----------
const alertEl = $('alert');
let alertBar = null, alertUntil = 0, alertLen = 1;
function showAlert(title, text, rhyme, { icon = ALERT_ICON, until = 0, ok = words(EV.ok) } = {}) {
  alertEl.innerHTML = '';
  const ic = Sprites.scaleUp(icon, 2); ic.className = 'icon'; alertEl.append(ic);
  const h = document.createElement('h3'); h.textContent = title; alertEl.append(h);
  const p = document.createElement('div'); p.textContent = text; alertEl.append(p);
  if (rhyme) { const r = document.createElement('div'); r.className = 'rhyme'; r.textContent = `🥀 “${rhyme}”`; alertEl.append(r); }
  const row = document.createElement('div'); row.className = 'row';
  const tm = document.createElement('span'); tm.className = 'time'; alertBar = document.createElement('b'); tm.append(alertBar);
  if (!until) tm.style.visibility = 'hidden';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mac def'; b.textContent = ok;
  b.addEventListener('click', () => { alertEl.hidden = true; });
  row.append(tm, b); alertEl.append(row);
  alertUntil = until; alertLen = until ? until - S.t : 1;
  alertEl.hidden = false;
}
function eventStarted() {
  const ev = S.ev, T = EV[ev.id], scrap = ev.mat && E.MATS[ev.mat].name;
  const [t, txt, rh] = [words(T.title), words(T.says, ev.id === 'glut' ? scrap.toLowerCase() : scrap), words(T.rhyme)];
  sfx.alert(); if (ev.id === 'gust' || ev.id === 'fireball') sfx.gust();
  showAlert(t, txt, rh, { icon: ev.id === 'fireball' ? FIRE_ICON : ALERT_ICON, until: ev.until });
  if (ev.id === 'fireball') fireball = { t: 0 };
  renderExchange(true);
}
let fireball = null;

// ---------- The showdown: the Tremendous, in the Tramontane's last gale ----------
const gale = { gust: false, next: 6, warn: false, t: 0 };
function startShowdown() {
  if (S.show || S.ended) return;
  S.cur = null; E.startShowdown(S); board = null;
  $('faceBtn').hidden = true; alertEl.hidden = true;
  sfx.gust(); sfx.alert();
  say(words(F0.begin), true);
  showAlert(words(F0.alert.title), words(F0.alert.says), '', { ok: words(F0.alert.ok) });
  if (music) { lastKey = musicKey(); music.update(); }
  save(); renderShop(); hud();
}
$('faceBtn').addEventListener('click', startShowdown);
function galeStep(dt) {
  if (!S.show || !board || board.enter < 1) return;
  gale.t += dt; gale.next -= dt;
  if (!gale.gust && !gale.warn && gale.next <= 1.5) { gale.warn = true; sfx.alert(); }
  if (!gale.gust && gale.next <= 0) { gale.gust = true; gale.warn = false; gale.next = 2.6; sfx.gust();
    for (let i = 0; i < 5; i++) remud(40 + Math.random() * 320, 50 + Math.random() * 150, 10 + Math.random() * 10);
    S.show.clean = board.cleaned / board.total;
  } else if (gale.gust && gale.next <= 0) { gale.gust = false; gale.next = 5 + Math.random() * 3; }
}

// ---------- The kite cycle ----------
let floaters = [];
function finishKite() {
  const k = S.cur, type = k.type;
  const res = E.recycle(S);
  const parts = Object.entries(res.got).map(([m, q]) => `+${fmt(q)} ${m}`);
  if (!floaters.length || floaters[floaters.length - 1].t > 0.8) floaters.push({ x: CX, y: CY - 30, t: 0, text: parts.slice(0, 3).join(' ') });
  if (byWorm) sfx.wormDone(); else sfx.recycle();
  if (S.kites === 1) say(words(A0.firstClean, E.KITES[type].name));
  else if (S.kites === 3) say(words(A0.thirdKite), true);
  else if (logT > 14 && Math.random() < 0.25) say(pick(alts(P.recycled)), true);
  board = null; E.nextKite(S);
  save(); renderExchange(true); renderShop(); hud();
}
let byWorm = false;
function finishShowdown() {
  const sh = S.show;
  S.grade = sh.grade; S.kites++;
  S.ended = true; S.show = null;
  board.cleaned = board.total; board.mctx.clearRect(0, 0, W, H);
  end(false);
}

// ---------- HUD ----------
function hud() {
  const k = curKite();
  $('kiteName').textContent = S.show ? words(F0.kite) : k ? E.KITES[k.type].name : words(UI.status.noKite);
  $('kiteClean').parentElement.classList.toggle('idle', !k);
  $('kiteClean').textContent = words(UI.status.clean, Math.min(100, Math.floor((k?.clean || 0) * 100)));
  $('kiteGrade').textContent = `${Math.round((k?.grade ?? 1) * 100)}%`;
  $('queueN').textContent = S.show ? '—' : S.queue;
  $('queueRate').textContent = `1 / ${secs(E.arriveEvery(S))}`;
  $('wormBox').hidden = !S.wormN;
  $('wormN').textContent = S.wormN; $('wormRate').textContent = pm(perMin(S));
  $('status').hidden = over();
  const shownEarned = S.ended ? Math.max(S.earned, E.GOAL) : S.earned;
  $('earned').textContent = money(Math.min(shownEarned, 1e9));
  $('meterFill').style.width = `${Math.min(100, shownEarned / E.GOAL * 100)}%`;
  $('stalkLbl').textContent = S.ended ? (S.post ? words(AFTER.height) : words(END.height)) : S.show ? words(F0.height) : E.STALK_NAMES[S.tier];
  const ready = E.ready(S), rich = S.earned >= E.GOAL && !S.show && !S.ended;
  $('goalNote').hidden = !rich;
  $('goalNote').textContent = ready ? words(F0.ready) : words(F0.notTall);
  $('faceBtn').hidden = !ready;
  $('incRate').textContent = incRate > 0.05 ? `${money(incRate)}/s` : '';
}
let incRate = 0, incWin = [];

// ---------- Ending ----------
function drawEnding(g, t) {
  // the finished hill: the clean Tremendous pinned at the back, the chairs full, the flower mid-seminar
  g.drawImage(sky(), 0, 0);
  if (!endKite) { endKite = Sprites.canvas(W, H); KITE_DRAW.tremendous(endKite.getContext('2d')); }
  g.save(); g.translate(34, -16); g.scale(0.72, 0.72); g.drawImage(endKite, 0, 0); g.restore();
  line(g, 120, 126, 150, 200); line(g, 250, 126, 226, 200);
  drawFlower(g, t, 4, true);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
    const x = 26 + c * 30 + r * 8, y = 196 + r * 16;
    if (ICONS.chair) g.drawImage(ICONS.chair, x, y);
    g.drawImage(BUYER, x + 1, y - 7 + (reduced ? 0 : Math.round(Math.sin(t * 3 + c + r) * 0.6)));
  }
}
let endKite = null;
function end(resumed) {
  S.ended = true; S.show = null; save();
  $('ending').hidden = false; app.shopState('lowmarsh', { open: false }); $('xwin').hidden = true; alertEl.hidden = true;
  $('chairWord').textContent = words(S.up.chairs ? END.chairs.bought : END.chairs.none);
  const mins = Math.floor((S.t || 0) / 60);
  const time = mins >= 60 ? `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}m` : `${mins}m`;
  const grade = Math.round((S.grade ?? 1) * 100);
  $('endStats').textContent = words(END.stats, time, fmt(S.kites), money(Math.max(S.earned, E.GOAL)), grade);
  $('endStats').hidden = !S.kites;
  if (!resumed) {
    sfx.finale();
    say(words(F0.done), true);
    if (music) { lastKey = musicKey(); music.update(); }
    app.finished('lowmarsh', [words(END.record.time, time), words(END.record.earned, money(Math.max(S.earned, E.GOAL))), words(END.record.kites, fmt(S.kites)), words(END.record.grade, grade)]);
    setTimeout(() => $('ending').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 600);
  } else say(words(END.resumed));
  hud();
}
// Same again next year: the hill keeps going (its postgame).
$('againBtn').addEventListener('click', () => {
  $('ending').hidden = true; board = null;
  S.post = true; save();
  say(words(AFTER.again), true);
  renderExchange(true); renderShop(); hud();
  if (music) { lastKey = musicKey(); music.update(); }
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

// ---------- Main loop: the app calls tick and draw while Lowmarsh is on screen ----------
let saveT = 0, rateT = 0, wormLineT = 0;
function tick(dt) {
  const before = S.earned;
  const o = E.step(S, dt, { worms: false });
  logT += dt;
  if (o.ev === 'start') eventStarted();
  if (o.ev === 'end') renderExchange(true);
  if (o.magpie) { sfx.coin(); const [m, q, got] = o.magpie[0]; $('xnote').textContent = words(M.magpie.sold, fmt(q), E.MATS[m].unit, E.MATS[m].name.toLowerCase(), money(o.magpie.reduce((a, x) => a + x[2], 0))); if (Math.random() < 0.05) say(words(M.magpie.aside)); }
  if (o.arrived && S.queue === 1 && !S.cur) sfx.unlock();
  // the board
  if (!S.show && !S.cur && board == null && E.nextKite(S)) { board = null; }
  const k = curKite();
  if (k && !board) { makeBoard(S.show ? 'tremendous' : k.type); }
  if (board && board.enter < 1) board.enter = Math.min(1, board.enter + dt * Math.max(2.2, 4 / E.arriveEvery(S)));
  const before2 = k ? k.clean : 0;
  wormsWork(dt);
  byWorm = !!(k && k.clean > before2 && !ptr.on);
  if (S.show) {
    galeStep(dt);
    if (S.show.clean >= 0.96) finishShowdown();
  } else if (S.cur && S.cur.clean >= E.DONE) {
    board.mctx.clearRect(0, 0, W, H); finishKite();
  }
  if (S.snailT != null && S.t - S.snailT > 90 && (S.snailN || 0) < alts(C.snail.reports).length) { S.snailT = S.t; S.snailN = (S.snailN || 0) + 1; say(nth(C.snail.reports, S.snailN - 1)); }
  wormLineT += dt; if (S.wormN && wormLineT > 150 && logT > 20) { wormLineT = 0; if (Math.random() < 0.5) say(pick(alts(P.worms))); }
  // income rate (a 20 s window)
  rateT += dt; incWin.push([S.t, S.earned]); while (incWin.length && S.t - incWin[0][0] > 20) incWin.shift();
  if (rateT > 0.5) { rateT = 0; incRate = incWin.length > 1 ? (S.earned - incWin[0][1]) / Math.max(1, S.t - incWin[0][0]) : 0; renderExchange(S.histT < 0.5); renderShop(); hud(); }
  if (alertUntil && alertBar) { const f = Math.max(0, (alertUntil - S.t) / alertLen); alertBar.style.width = `${f * 100}%`; if (f <= 0 && S.ev == null) { alertEl.hidden = true; alertUntil = 0; } }
  if (E.ready(S) && !$('faceBtn').dataset.said) { $('faceBtn').dataset.said = '1'; sfx.alert(); say(words(F0.readySay)); hud(); }
  const mk = musicKey(); if (mk !== lastKey) { lastKey = mk; if (music) music.update(); }
}
// PLACEHOLDER ART for what the flower has built for the town (src/community.mjs): a clubhouse and a
// garden on the lee side of the hill. Simple shapes, awaiting the art director.
function drawBuilt(g, t) {
  const done = app.built ? app.built() : [];
  if (done.includes('clubhouse')) {
    const x = 12, y = Math.round(hillY(30)) - 24;
    g.fillStyle = PAPER; g.fillRect(x, y + 10, 34, 15);                      // walls
    g.fillStyle = INK; g.fillRect(x, y + 10, 34, 1); g.fillRect(x, y + 10, 1, 15); g.fillRect(x + 33, y + 10, 1, 15); g.fillRect(x, y + 24, 34, 1);
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? PINK : INK; g.fillRect(x - 2 + i * 2, y + 9 - i, 38 - i * 4, 1); }   // roof
    g.fillStyle = INK; g.fillRect(x + 26, y - 2, 3, 8);                       // the stove's chimney (the heron's iron)
    if (!reduced && Math.floor(t * 2) % 2) g.fillRect(x + 27, y - 5, 1, 2);
    g.fillStyle = MINT; g.fillRect(x + 5, y + 14, 7, 5); g.fillRect(x + 22, y + 14, 7, 5);   // windows (the heron's glass)
    g.fillStyle = INK; g.fillRect(x + 8, y + 14, 1, 5); g.fillRect(x + 25, y + 14, 1, 5); g.fillRect(x + 15, y + 16, 5, 8);
    g.fillStyle = PINK; g.fillRect(x + 2, y - 6, 5, 4); g.fillStyle = INK; g.fillRect(x + 1, y - 7, 1, 9);   // the Club's pennant
  }
  if (done.includes('garden')) {
    for (let i = 0; i < 9; i++) {
      const x = 56 + i * 6, y = Math.round(hillY(x));
      g.fillStyle = INK; g.fillRect(x, y - 4, 1, 4);
      g.fillStyle = MINT; g.fillRect(x - 1, y - 3, 1, 1); g.fillRect(x + 1, y - 2, 1, 1);
      g.fillStyle = i % 3 ? PINK : PAPER; g.fillRect(x - 1, y - 6 - (i % 2), 3, 2);
    }
    g.fillStyle = INK; for (const x of [53, 110]) g.fillRect(x, Math.round(hillY(x)) - 6, 1, 6);   // fence posts
    g.fillRect(53, Math.round(hillY(80)) - 9, 58, 1);
  }
}
function draw(t, dt) {
  ctx.imageSmoothingEnabled = false;
  if (over()) { drawEnding(ctx, t); drawFloaters(dt); return; }
  ctx.drawImage(sky(), 0, 0);
  const windy = S.show ? (gale.gust ? 14 : gale.warn ? 6 : 3) : S.ev?.id === 'gust' ? 8 : 0;
  if (windy && !reduced) drawWind(ctx, t, windy);
  if (fireball && !reduced) {
    fireball.t += dt; const u = fireball.t / 6;
    if (u > 1) fireball = null;
    else { const x = 20 + u * 360, y = 16 + u * 50; ctx.drawImage(FIRE_ICON, Math.round(x) - 14, Math.round(y) - 2); for (let i = 1; i < 8; i++) { ctx.fillStyle = i % 2 ? PINK : INK; ctx.fillRect(Math.round(x - 14 - i * 6), Math.round(y + 8 - i * 0.8), 3, 2); } }
  }
  if (!S.show) drawQueue(ctx, t);
  drawBuilt(ctx, t);
  if (S.up.magpie && ICONS.magpie) ctx.drawImage(ICONS.magpie, FX + 6, Math.round(hillY(FX)) - STALK_H[S.tier] - 22);
  if (S.up.vane && ICONS.rooster) ctx.drawImage(ICONS.rooster, FX + 18, Math.round(hillY(FX)) - STALK_H[S.tier] - 10);
  if (S.up.snail && ICONS.snail) ctx.drawImage(ICONS.snail, 356 + Math.round((S.t * 0.4) % 30), Math.round(hillY(370)) - 12);
  if (S.up.chairs && ICONS.chair) for (let c = 0; c < 5; c++) {
    ctx.drawImage(ICONS.chair, 286 + c * 11 - 40, 238);
    if (S.post) ctx.drawImage(BUYER, 287 + c * 11 - 40, 231 + (reduced ? 0 : Math.round(Math.sin(t * 3 + c) * 0.6)));  // season two: the Kite Club, listening
  }

  drawFlower(ctx, t, S.tier, false);
  if (board) {
    const off = Math.round((1 - board.enter) ** 2 * -260);
    ctx.drawImage(board.kite, off, 0); ctx.drawImage(board.mud, off, 0);
    for (const w of board.worms) {
      const sp = WORM[Math.floor(w.t * 6) % 2];
      ctx.save(); ctx.translate(Math.round(w.x), Math.round(w.y)); if (w.dir < 0) ctx.scale(-1, 1); ctx.drawImage(sp, -5, -2); ctx.restore();
    }
    if (S.wormN > 5 && board.worms[0]) ctx.drawImage(textSprite(`×${S.wormN}`, 10), Math.round(board.worms[0].x) + 6, Math.round(board.worms[0].y) - 12);
  } else if (!S.show) {
    ctx.drawImage(textSprite(words(UI.waiting), 12), 104, 120);
  }
  if (S.show && gale.warn) ctx.drawImage(textSprite(words(F0.gustIncoming), 16), 128, 8);
  if (S.show && gale.gust) ctx.drawImage(textSprite(words(F0.gusting), 16), 136, 8);
  // the scraper: a ring that goes jagged near tearing speed
  if (ptr.x > -50 && (ptr.inside || ptr.on) && !(ptr.touch && !ptr.on)) {
    const r = E.radius(S) * (S.show ? 1.15 : 1), hot = ptr.on && ptr.speed > E.tearSpeed(S) * 0.8;
    for (let a = 0; a < 32; a++) {
      const th = a / 32 * Math.PI * 2, rr = r + (hot && a % 2 ? 2 : 0);
      ctx.fillStyle = a % 2 ? INK : PAPER; ctx.fillRect(Math.round(ptr.x + Math.cos(th) * rr), Math.round(ptr.y + Math.sin(th) * rr), 1, 1);
    }
  }
  drawFloaters(dt);
  // the gauge
  const lim = E.tearSpeed(S) * (S.show && gale.gust ? 0.35 : 1);
  if (!ptr.on) ptr.speed *= Math.pow(0.02, dt);
  const f = Math.min(1.5, ptr.speed / lim);
  $('gaugeFill').style.width = `${f / 1.5 * 100}%`;
  $('gauge').classList.toggle('hot', f > 0.8);
  $('gaugeWord').textContent = words(UI.status.speed[f > 1 ? 'rip' : f > 0.8 ? 'careful' : 'steady']);
}
function drawFloaters(dt) {
  for (const fl of floaters) {
    fl.t += dt;
    if (!fl.spr) fl.spr = textSprite(fl.text, 10);
    ctx.drawImage(fl.spr, Math.round(fl.x - fl.spr.width / 2), Math.round(fl.y - fl.t * 30));
  }
  floaters = floaters.filter(f => f.t < 1.6);
}

// ---------- Start ----------
async function init() {
  try { await document.fonts.load('700 16px "Pixelify Sans"'); await document.fonts.load('15px "DotGothic16"'); } catch (e) {}
  await loadIcons();
  if (Sprites.sheetRequested()) {
    for (const k of E.KITE_IDS.concat('tremendous')) { const c = Sprites.canvas(W, H); KITE_DRAW[k](c.getContext('2d')); tail(c.getContext('2d'), k); Sprites.register('kite: ' + k, c); }
    Sprites.register('the hill', sky());
  }
  if (S.ended && !S.post) end(true);
  else if (S.kites === 0) say(words(A0.welcome));
  else say(words(S.post ? AWAY.backSeasonTwo : AWAY.back));
  renderExchange(true); renderShop(); hud();
}
// Coming back from another town: rebuild the board from the kite's saved progress.
function show() { board = null; skyCache = null; xSig = ''; shopSig = null; shelfSig = null; renderExchange(true); renderShop(); hud(); }
function awayNote(got) {
  if (!got || !got.kites) return null;
  return words(S.up.magpie ? AWAY.noteMagpie : AWAY.note, S.wormN, fmt(got.kites), money(got.cash));
}
// What the column badge counts: affordable things in the catalogue.
const affordable = () => over() ? 0 : cells().filter(canBuy).length;
return {
  id: 'lowmarsh', stage, init, show, tick: dt => { if (!over()) tick(dt); }, draw, musicKey, awayNote, affordable, say,
  showAlert: (title, text, quote) => showAlert(title, text, quote),
  debug: { A, sfx, long: ['finale', 'gust'], S: () => S, E, dbg: () => ({ gale, ptr }) },
};
}
