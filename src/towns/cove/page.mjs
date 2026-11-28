// Wrack Cove (provisional town): the page. A crab estate agent on a barge, sinking things on
// purpose to build a reef. Pick something on the dock, move the drop point along the surface (drag, or
// tap, or the arrow keys) and let go: it sinks, drifts on the current and settles. Life moves in; fish
// take the nooks and pay rent in kind, which the crab sells at the quayside fish market. The shell (src/app.mjs) owns saving, the frame loop, windows
// and the catalogue modal; this page draws the scene and runs the game.
import * as E from './economy.mjs';
import { PAL, objSprite, word, CRAB, HARDHAT, CLIP, FISH, FISH_L, DINGHY, BASKET, DIVEBOAT, CREWBARGE, BUOY, WHALE, ALERT_ICON, SIGN_ICON } from './art.mjs';
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import { createDraw, line, textSprite } from '../../core/draw.mjs';
import { createParticles, createShake } from '../../core/anim.mjs';
import { tipWire, showTip, hideTip, tipOpenFor, createShop, createLog, createAlert, drawSpark, reduced, pick } from '../../core/ui.mjs';
import { createExchange } from '../../core/exchange.mjs';
import { fmt, money, secs, clock } from '../../core/fmt.mjs';

const { INK, PAPER, PINK, MINT, THISTLE } = PAL;
const { W, H, CELL, COLS, ROWS, BED_Y, SURF_Y } = E;
const cx = c => c * CELL;                          // column → canvas x
const ry = r => BED_Y - r * CELL;                  // row boundary → canvas y (bottom of row r)
const cap = s => s[0].toUpperCase() + s.slice(1);
const short = k => E.KINDS[k].short || E.KINDS[k].name;
const dollars = n => n < 1000 ? '$' + Math.round(n) : money(n);   // object prices are whole dollars
const fm = rows => { const f = rows / E.FATHOM; return (f % 1 ? f.toFixed(1) : String(f)); };

export function createSink(app) {
const S = app.state, ID = app.id;
const $ = s => document.getElementById(`${ID}-${s}`);
const save = () => app.save();
const over = () => S.ended && !S.post;

// ---------- Sound: not yet. Every moment that should make one is named here. ----------
const sfx = {
  aim() {}, load() {}, drop() {}, splash() {}, sink() {}, settle() {}, slide() {}, thud() {}, crewDrop() {},
  fishIn() {}, coin() {}, buy() {}, permit() {}, crane() {}, contract() {}, unlock() {}, deny() {}, alert() {},
  storm() {}, whale() {}, sell() {}, broker() {}, rumour() {}, glut() {}, spawn() {}, bloom() {}, tide() {}, keystone() {}, breakSurface() {}, finale() {},
};
const musicKey = () => null;

// ---------- The window's contents ----------
app.root.innerHTML = `
<style>
  #${ID}-stage { cursor: crosshair; }
  #${ID}-dock { display: flex; flex-wrap: wrap; gap: 4px 6px; padding: 5px 8px 3px; }
  #${ID}-dock button { font: 600 12.5px/1.15 var(--head); padding: 3px 7px; border: 2px solid var(--ink); border-radius: 6px; background: var(--paper); color: var(--ink); cursor: pointer; white-space: nowrap; }
  #${ID}-dock button small { font: 400 11.5px var(--body); margin-left: 4px; }
  #${ID}-dock button:hover { background: var(--mint); }
  #${ID}-dock button[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
  #${ID}-dock button[aria-disabled="true"] { opacity: .55; }
  #${ID}-dock button:focus-visible { outline: 2px dashed var(--ink); outline-offset: 2px; }
  #${ID}-dock .lbl { font: 600 12.5px/1.6 var(--head); margin-right: 2px; }
  @media (max-width: 560px) {
    #${ID}-dock { flex-wrap: nowrap; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; padding-bottom: 6px; }
    #${ID}-dock button, #${ID}-dock .lbl { flex: none; }
  }
  #${ID}-delta { font-style: normal; margin-left: 4px; }
  .gauge.cove i::after { display: none; }
  #${ID}-ending .sail { background: repeating-linear-gradient(45deg, var(--paper) 0 6px, var(--mint) 6px 8px); }
</style>
<div class="stagewrap">
  <canvas class="scene" id="${ID}-stage" width="${W}" height="${H}" tabindex="0" aria-label="The cove. Pick something on the dock, then tap or drag along the water to aim the barge and let go to sink it. Keyboard: arrow keys move the barge, Space sinks, up and down change what's loaded."></canvas>
  <div class="alert" id="${ID}-alert" role="status" hidden></div>
</div>
<div class="status" id="${ID}-status">
  <span class="tipped" id="${ID}-loadBox" tabindex="0" aria-describedby="tip">⚓ <b id="${ID}-loadName">bathtub</b> · <span id="${ID}-loadCost">free</span></span>
  <span class="tipped" id="${ID}-reefBox" tabindex="0" aria-describedby="tip">⛰ <b id="${ID}-height">0</b> fm · <span id="${ID}-nooks">0</span> nooks · <span id="${ID}-kinds">1</span> kinds<em id="${ID}-delta"></em></span>
  <span class="tipped gauge cove" id="${ID}-gauge" tabindex="0" aria-describedby="tip"><span>life</span><i><b id="${ID}-gaugeFill"></b></i><em id="${ID}-gaugeWord">bare</em></span>
  <span class="tipped" id="${ID}-fishBox" tabindex="0" aria-describedby="tip">🐟 <b id="${ID}-fish">0</b> fish</span>
  <span class="tipped" id="${ID}-curBox" tabindex="0" aria-describedby="tip">current <b id="${ID}-cur">→</b></span>
  <span class="tipped" id="${ID}-crewBox" tabindex="0" aria-describedby="tip" hidden>⛴ <b id="${ID}-crews">0</b> crew barges</span>
</div>
<div class="market" id="${ID}-market">
  <div class="mhead"><b>Fish Market · <span id="${ID}-cash">$0</span></b><span class="xnote" id="${ID}-xnote"></span></div>
  <div id="${ID}-dock" role="group" aria-label="On the dock"></div>
  <div class="xrows" id="${ID}-xrows"></div>
  <div class="stock" id="${ID}-stock"></div>
</div>
<div class="meter" id="${ID}-meter" tabindex="0" aria-describedby="tip">
  <div class="lbl"><span>The top: reef at <b id="${ID}-top">0</b> of ${E.ROWS / E.FATHOM} fathoms</span><span id="${ID}-incRate"></span></div>
  <div class="track"><b id="${ID}-meterFill"></b></div>
  <div class="goalnote" id="${ID}-goalNote" hidden></div>
  <button type="button" class="mac def facebtn" id="${ID}-faceBtn" hidden>Wait for the spring low tide</button>
</div>
<div class="log" id="${ID}-log" aria-live="polite"></div>`;
const section = app.root.closest('section');
const ending = document.createElement('section');
ending.id = `${ID}-ending`; ending.className = 'win ending'; ending.hidden = true;
ending.innerHTML = `<div class="bar"><h2>Wrack Cove</h2></div>
<div class="body">
  <p>At the bottom of the spring tide the last granite block settles with its top in the air. Water pours off it. For a minute it is only a wet stone. Then a gull lands on it, and it is an island.</p>
  <p>By the next low tide there is sand on it, and by the summer there are picnics: people row out from the beach with rugs and sandwiches and sit on top of a reef they have spent a year looking down into. Under them, in a tram and a bathtub and a lighthouse lamp, the fish carry on.</p>
  <p>The crab has put up a board.</p>
  <p class="sail">ISLAND · NEVER BEEN LIVED ON · MOTIVATED SELLER</p>
  <p class="rhyme">🦀 “Rare opportunity. Detached. Sea views on all sides. Own reef. Viewing by boat.”</p>
  <p class="stats" id="${ID}-endStats"></p>
  <div class="btns"><button id="${ID}-againBtn" class="endbtn" type="button">Keep sinking</button></div>
</div>`;
(section || app.root).append(ending);
const barLbl = document.createElement('span'); app.barRight?.append(barLbl);

// ---------- Drawing ----------
const stage = $('stage'), ctx = stage.getContext('2d');
const draw = createDraw(ctx);
const dither = (lv, c = INK, bg = null) => draw.dither(lv, c, bg);
const ln = (g, a, b, c, d, col = INK, w = 1) => line(g, a, b, c, d, col, w);
const txt = (s, size, col = INK) => textSprite(s, size, col);
const parts = createParticles(), shake = createShake();
const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// The fixed scene: sky, the headland and beach on the left, the site office on the right, the water,
// the cove's rock and its sandy floor.
let bgCache = null;
function background() {
  if (bgCache) return bgCache;
  const c = Sprites.canvas(W, H), g = c.getContext('2d');
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  for (let y = 0; y < SURF_Y; y++) { g.fillStyle = draw.dither(Math.max(0, 6 - Math.floor(y / 9)), THISTLE, null); g.fillRect(0, y, W, 1); }
  // the sun, low and gold
  g.fillStyle = MINT; g.beginPath(); g.arc(300, 22, 9, 0, 7); g.fill();
  g.fillStyle = PAPER; for (const [x, y, s] of [[70, 18, 1], [200, 30, 0.8]]) { for (const [dx, dy, r] of [[0, 0, 9], [11, -4, 11], [24, 0, 8]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.6, 0, 0, 7); g.fill(); } g.fillStyle = INK; g.fillRect(x - 8 * s, y + 5 * s, 40 * s, 1); g.fillStyle = PAPER; }
  // the headland and its beach (left)
  g.fillStyle = draw.dither(11, INK, THISTLE);
  g.beginPath(); g.moveTo(0, 26); g.lineTo(14, 22); g.lineTo(26, 30); g.lineTo(30, 44); g.lineTo(22, SURF_Y); g.lineTo(0, SURF_Y); g.fill();
  g.fillStyle = draw.dither(4, INK, MINT);
  g.beginPath(); g.moveTo(0, 50); g.lineTo(24, 48); g.lineTo(46, SURF_Y + 2); g.lineTo(0, SURF_Y + 2); g.fill();
  g.fillStyle = INK; for (let x = 0; x < 46; x++) g.fillRect(x, Math.round(48 + Math.max(0, x - 24) * 16 / 22 + (x < 24 ? 2 - x / 12 : 0)), 1, 1);
  // the cliff and quay (right), with the site office
  g.fillStyle = draw.dither(11, INK, THISTLE);
  g.beginPath(); g.moveTo(W, 18); g.lineTo(380, 22); g.lineTo(366, 40); g.lineTo(362, SURF_Y); g.lineTo(W, SURF_Y); g.fill();
  g.fillStyle = PAPER; g.fillRect(368, 30, 26, 14); g.fillStyle = INK; g.fillRect(368, 30, 26, 1); g.fillRect(368, 43, 26, 1); g.fillRect(368, 30, 1, 14); g.fillRect(393, 30, 1, 14);
  g.fillStyle = PINK; g.beginPath(); g.moveTo(366, 31); g.lineTo(381, 23); g.lineTo(396, 31); g.fill();
  g.fillStyle = INK; g.fillRect(372, 35, 5, 8); g.fillStyle = THISTLE; g.fillRect(381, 34, 8, 5); g.fillStyle = INK; g.fillRect(385, 34, 1, 5);
  g.fillStyle = PAPER; g.fillRect(358, 46, 42, 4); g.fillStyle = INK; g.fillRect(358, 46, 42, 1); g.fillRect(358, 50, 42, 1); for (let x = 360; x < 400; x += 6) g.fillRect(x, 50, 2, SURF_Y - 50);
  // water, darker with depth
  for (let y = SURF_Y; y < BED_Y; y++) { g.fillStyle = draw.dither(Math.min(6, 1 + Math.floor((y - SURF_Y) / 34)), INK, THISTLE); g.fillRect(0, y, W, 1); }
  // rock and sand
  for (let c = 0; c < COLS; c++) {
    const h = E.ROCK[c];
    for (let r = 0; r < h; r++) { g.fillStyle = r === 0 ? draw.dither(3, INK, MINT) : draw.dither(11, INK, THISTLE); g.fillRect(cx(c), ry(r + 1), CELL, CELL); }
    g.fillStyle = INK; g.fillRect(cx(c), ry(h), CELL, 1);
    if (c > 0 && (E.ROCK[c - 1] || 1) !== h) { const a = Math.min(h, E.ROCK[c - 1]), b = Math.max(h, E.ROCK[c - 1]); g.fillRect(cx(c), ry(b), 1, (b - a) * CELL); }
  }
  g.fillStyle = draw.dither(5, INK, MINT); g.fillRect(0, BED_Y, W, H - BED_Y);
  g.fillStyle = INK; g.fillRect(0, SURF_Y, W, 1);
  return (bgCache = c);
}

// The reef layer: everything that has settled, with what has grown on it. Rebuilt when the reef
// changes, and every few seconds as life spreads.
let reef = null, reefRev = -1, reefAt = 0, kelp = [], nookCells = [], hiddenSig = '';
const hidden = new Set();      // objects still sinking (drawn by their animation instead)
function rebuildReef(t) {
  const q = E.grid(S);
  if (!reef) reef = Sprites.canvas(W, H);
  const g = reef.getContext('2d');
  g.clearRect(0, 0, W, H);
  kelp = [];
  S.objs.forEach((o, i) => {
    if (hidden.has(o.id)) return;
    const sh = E.shapeOf(o.k), x = cx(o.c), y = ry(o.r + sh.h);
    g.drawImage(objSprite(o.k, draw), x, y);
    // life: a crust on every surface open to the water, thicker as it matures; coral and weed on top
    const lf = E.life(o);
    if (lf < 0.04) return;
    for (const q2 of sh.cells) {
      const c = o.c + q2.dx, r = o.r + q2.dy, px = cx(c), py = ry(r + 1);
      const up = E.Reef.at(q.g, c, r + 1) === 0, left = E.Reef.at(q.g, c - 1, r) === 0, right = E.Reef.at(q.g, c + 1, r) === 0;
      const hh = hash(o.id * 97 + q2.dx, q2.dy);
      if (up) {
        g.fillStyle = dither(Math.round(4 + lf * 12), hh < 0.5 ? PINK : MINT, null); g.fillRect(px, py - 1, CELL, 2);
        if (lf > 0.3 && hh < lf * 0.5) { g.fillStyle = hh < 0.2 ? PINK : MINT; g.fillRect(px + Math.floor(hh * 4), py - 3, 2, 2); g.fillStyle = INK; g.fillRect(px + Math.floor(hh * 4), py - 3, 2, 1); }
        if (lf > 0.35 && hh > 0.78) kelp.push({ x: px + 2, y: py - 1, len: 4 + Math.round(lf * 9 * hash(o.id, q2.dx + 5)), ph: hh * 6.28 });
      }
      if ((left || right) && hh < lf * 0.6) { g.fillStyle = hh < 0.3 ? PINK : MINT; g.fillRect(left ? px - 1 : px + CELL - 1, py + 1 + Math.floor(hh * 3), 2, 1); }
      // oyster spat: little pale shells on the sides of things
      if (S.up.spat && (left || right) && hh > 0.55 && hh < 0.55 + lf * 0.3) { const ox = left ? px - 1 : px + CELL - 2; g.fillStyle = PAPER; g.fillRect(ox, py + 2, 3, 2); g.fillStyle = INK; g.fillRect(ox + 1, py + 2, 1, 1); }
    }
  });
  // where the fish live
  nookCells = [];
  for (let c = 0; c < COLS; c++) {
    let cover = 0;
    for (let r = E.GR - 1; r >= 0; r--) { const v = q.g[r * COLS + c]; if (v > 0) cover = E.Reef.COVER; else if (v === 0 && cover > 0) { nookCells.push([c, r]); cover--; } else if (v < 0) break; }
  }
  reefRev = S.rev; reefAt = t; hiddenSig = [...hidden].join(',');
}

// ---------- Animations: things sinking along their path, storms shifting things ----------
const anims = [];
function animate(o, path, { speed = reduced ? 80 : 13, from = 'player', delay = 0 } = {}) {
  let len = 0; for (let i = 1; i < path.length; i++) len += Math.abs(path[i][0] - path[i - 1][0]) + Math.abs(path[i][1] - path[i - 1][1]);
  hidden.add(o.id);
  anims.push({ o, path, len: Math.max(0.01, len), d: 0, speed, from, delay, bubbleT: 0 });
}
function animPos(a) {
  let d = a.d;
  for (let i = 1; i < a.path.length; i++) {
    const [c0, r0] = a.path[i - 1], [c1, r1] = a.path[i], seg = Math.abs(c1 - c0) + Math.abs(r1 - r0);
    if (d <= seg || i === a.path.length - 1) { const u = seg ? Math.min(1, d / seg) : 1; return [c0 + (c1 - c0) * u, r0 + (r1 - r0) * u]; }
    d -= seg;
  }
  return a.path[a.path.length - 1];
}
function stepAnims(dt) {
  for (const a of anims) {
    if (a.delay > 0) { a.delay -= dt; continue; }
    const [, r] = animPos(a);
    a.d += dt * a.speed * (r > ROWS - 1 ? 0.6 : 1);
    a.bubbleT -= dt;
    if (!reduced && a.bubbleT <= 0 && a.from !== 'storm') {
      a.bubbleT = 0.18; const [c2, r2] = animPos(a), sh = E.shapeOf(a.o.k);
      if (r2 < ROWS) parts.emit(1, cx(c2) + Math.random() * sh.w * CELL, ry(r2 + sh.h), { color: PAPER, speed: 8, angle: -Math.PI / 2, spread: 0.6, life: 1.2, gravity: -30 });
    }
    if (a.d >= a.len) {
      a.done = true; hidden.delete(a.o.id);
      const sh = E.shapeOf(a.o.k), x = cx(a.o.c) + sh.w * CELL / 2, y = ry(a.o.r);
      if (a.from !== 'storm') { sfx.settle(); if (!reduced) { parts.emit(8, x, y, { colors: [MINT, PAPER], speed: 26, spread: 2.6, life: 0.7, gravity: 40 }); shake.add(a.o.k === 'keystone' ? 4 : E.KINDS[a.o.k].wt * 0.7); } }
    }
  }
  for (let i = anims.length - 1; i >= 0; i--) if (anims[i].done) anims.splice(i, 1);
}
function drawAnims(g) {
  for (const a of anims) {
    if (a.delay > 0 && a.from === 'crew') continue;
    const [c, r] = animPos(a), sh = E.shapeOf(a.o.k);
    g.drawImage(objSprite(a.o.k, draw), Math.round(cx(c)), Math.round(ry(r + sh.h)));
  }
}

// ---------- The barge, the drop point, the preview ----------
let bargeX = cx(S.aim), reload = 0, keyHeld = false;
const ptr = { down: false, inside: false, touch: false, x: 0, y: 0, moved: 0, id: null };
const surfY = () => Math.round(SURF_Y + (S.show ? S.show.tide * CELL : 0));
const loaded = () => S.show ? 'keystone' : S.sel;
function clampAim() { const [lo, hi] = E.plot(S); S.aim = Math.max(lo, Math.min(hi, Math.round(S.aim))); }
let pv = null, pvKey = '';
function currentPreview() {
  if (over()) return null;
  const k = loaded();
  if (!k || (!S.show && !E.unlocked(S, k))) return null;
  const key = `${S.rev}|${k}|${S.aim}|${S.cur}|${S.lv.permit}|${S.up.shotline ? 1 : 0}|${S.show ? 1 : 0}|${E.costOf(S, k) <= S.cash ? 1 : 0}|${S.free}`;
  if (key !== pvKey) { pvKey = key; pv = E.preview(S, k, S.aim, { free: !!S.show }); }
  return pv;
}
function drawBarge(g, t) {
  const sy = surfY(), k = loaded(), sh = k ? E.shapeOf(k) : null;
  const ow = sh ? sh.w * CELL : 20, oh = sh ? sh.h * CELL : 10;
  const bw = Math.max(40, ow + 10), x0 = Math.round(bargeX - bw / 2), bob = reduced ? 0 : Math.round(Math.sin(t * 1.6) * 0.8);
  const deck = sy - 3 + bob;
  // the crane: an A-frame over the load, bigger with every crane
  const lv = S.lv.crane, top = deck - oh - 8 - lv * 3, lx = x0 + 3, rx = x0 + bw - 4;
  ln(g, lx, deck, lx + 4, top, INK, lv >= 2 ? 2 : 1); ln(g, rx, deck, rx - 4, top, INK, lv >= 2 ? 2 : 1);
  ln(g, lx + 4, top, rx - 4, top, INK, lv >= 3 ? 2 : 1);
  if (lv >= 1) { g.fillStyle = MINT; g.fillRect(lx + 2, top - 2, 4, 3); }
  if (lv >= 2) { g.fillStyle = INK; g.fillRect(rx - 3, top - 7, 3, 6); if (!reduced && Math.sin(t * 2) > 0) { g.fillStyle = PAPER; g.fillRect(rx - 4, top - 11 - Math.round((t * 4) % 3), 3, 2); } }
  if (lv >= 3) { g.fillStyle = PINK; g.fillRect(Math.round(bargeX) - 3, top - 3, 6, 3); }
  // the load on deck (unless it's just gone over the side)
  if (k && reload <= 0 && !S.show?.broke) {
    ln(g, Math.round(bargeX), top, Math.round(bargeX), deck - oh, INK);
    g.drawImage(objSprite(k, draw), Math.round(bargeX - ow / 2), deck - oh);
  } else if (k) { ln(g, Math.round(bargeX), top, Math.round(bargeX), top + 6, INK); g.fillStyle = INK; g.fillRect(Math.round(bargeX) - 1, top + 6, 3, 2); }
  // the pontoon
  g.fillStyle = THISTLE; g.fillRect(x0, deck, bw, 6);
  g.fillStyle = INK; g.fillRect(x0, deck, bw, 1); g.fillRect(x0, deck + 6, bw, 1); g.fillRect(x0, deck, 1, 6); g.fillRect(x0 + bw - 1, deck, 1, 6);
  for (let x = x0 + 4; x < x0 + bw - 3; x += 6) g.fillRect(x, deck + 3, 2, 1);
  // the rent, in a basket on deck, waiting for the market
  if (S.inv.mussels >= 1 || S.inv.lobsters >= 1) g.drawImage(BASKET, x0 + 4, deck - BASKET.height);
  // the crab, at the end of the deck with a clipboard
  const crx = x0 + bw - 2, cry = deck - CRAB.height + 1 + (reduced ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * (reload > 0 ? 1 : 0)));
  g.drawImage(CRAB, crx, cry);
  if (S.up.hardhat) g.drawImage(HARDHAT, crx + 1, cry - 2);
  g.drawImage(CLIP, crx + 9, cry + 2);
  if (S.up.shotline) { ln(g, x0 + 2, deck + 6, x0 + 2, Math.min(BED_Y - 4, deck + 60), INK); g.fillStyle = PINK; g.fillRect(x0, Math.min(BED_Y - 4, deck + 60), 5, 3); }
}
function drawPreview(g, t) {
  const p = currentPreview();
  if (!p || p.why === 'room' || reload > 0 || S.show?.broke || !(ptr.inside || ptr.down || keyHeld || ptr.touch === false && document.activeElement === stage)) return;
  const k = loaded(), sh = E.shapeOf(k), col = p.ok ? INK : PINK;
  // the path down: dotted
  for (let i = 1; i < p.path.length; i++) {
    const [c0, r0] = p.path[i - 1], [c1, r1] = p.path[i];
    const x0 = cx(c0) + sh.w * CELL / 2, y0 = ry(r0), x1 = cx(c1) + sh.w * CELL / 2, y1 = ry(r1), n = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    for (let s = 0; s < n; s += 4) { g.fillStyle = col; g.fillRect(Math.round(x0 + (x1 - x0) * s / n), Math.round(y0 + (y1 - y0) * s / n), 1, 2); }
  }
  // the ghost where it would settle: a marching dotted outline
  const off = reduced ? 0 : Math.floor(t * 8) % 2;
  const has = new Set(sh.cells.map(q => q.dx + ',' + q.dy));
  for (const q of sh.cells) {
    const x = cx(p.c + q.dx), y = ry(p.r + q.dy + 1);
    g.fillStyle = col;
    for (let i = 0; i < CELL; i++) {
      if ((i + off) % 2) continue;
      if (!has.has(q.dx + ',' + (q.dy + 1))) g.fillRect(x + i, y, 1, 1);
      if (!has.has(q.dx + ',' + (q.dy - 1))) g.fillRect(x + i, y + CELL - 1, 1, 1);
      if (!has.has((q.dx - 1) + ',' + q.dy)) g.fillRect(x, y + i, 1, 1);
      if (!has.has((q.dx + 1) + ',' + q.dy)) g.fillRect(x + CELL - 1, y + i, 1, 1);
    }
  }
  // what it would do
  const label = p.ok || p.why === 'cash' ? previewWords(p, true) : p.why === 'clearance' ? 'over the permit' : p.why === 'island' ? 'that’s the island' : '';
  if (label) {
    const spr = txt(label, 10, p.ok ? INK : PINK), lx = Math.max(2, Math.min(W - spr.width - 2, cx(p.c) + sh.w * CELL / 2 - spr.width / 2)), lyy = Math.max(surfY() + 3, ry(p.r + sh.h) - 13);
    g.fillStyle = PAPER; g.fillRect(lx, lyy + 1, spr.width, spr.height - 2); g.drawImage(spr, lx, lyy);
  }
}
function previewWords(p, shortForm = false) {
  if (S.show) return p.top > E.ROWS - E.TIDE ? 'breaks the surface!' : 'not quite the surface';
  const bits = [];
  if (p.dTop > 0) bits.push(`+${fm(p.dTop)} fm`);
  if (p.dNooks) bits.push(`${p.dNooks > 0 ? '+' : ''}${p.dNooks} nooks`);
  if (p.newKind) bits.push('new kind');
  if (!shortForm || bits.length < 2) bits.push(`+${money(p.gain * 60)}/min rent`);
  if (p.why === 'cash') bits.push(`need ${dollars(p.cost)}`);
  return bits.join(' · ');
}

// ---------- Input: pointer (mouse and touch), keyboard ----------
function toStage(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
for (const ev of ['touchstart', 'touchmove']) stage.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('selectstart', e => e.preventDefault());
function aimAt(x) {
  const was = S.aim;
  S.aim = Math.round(x / CELL); clampAim();
  if (S.aim !== was) sfx.aim();
}
stage.addEventListener('pointerdown', e => {
  e.preventDefault(); stage.focus({ preventScroll: true });
  if (over()) return;
  try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  const [x, y] = toStage(e);
  Object.assign(ptr, { down: true, x, y, touch: e.pointerType !== 'mouse', inside: true, moved: 0, id: e.pointerId });
  aimAt(x);
});
stage.addEventListener('pointermove', e => {
  const [x, y] = toStage(e);
  ptr.moved += Math.abs(x - ptr.x); ptr.x = x; ptr.y = y; ptr.inside = true; ptr.touch = e.pointerType !== 'mouse';
  if (over()) return;
  if (ptr.down || e.pointerType === 'mouse') aimAt(x);
});
stage.addEventListener('pointerup', e => {
  if (!ptr.down) return;
  ptr.down = false;
  const [x, y] = toStage(e);
  // let go over the scene: sink it. Dragged off the scene first: changed your mind.
  if (x < 0 || x > W || y < 0 || y > H) return;
  aimAt(x); tryDrop();
});
stage.addEventListener('pointercancel', () => { ptr.down = false; });
stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !ptr.down) ptr.inside = false; });
stage.addEventListener('keydown', e => {
  if (over()) return;
  const k = e.key;
  if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); keyHeld = true; S.aim += (k === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 5 : 1); clampAim(); sfx.aim(); return; }
  if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); if (!S.show) cycleSel(k === 'ArrowUp' ? -1 : 1); return; }
  if (k === ' ' || k === 'Enter') { e.preventDefault(); if (!e.repeat) { keyHeld = true; tryDrop(); } return; }
  if (/^[1-9]$/.test(k) && !S.show) { const list = E.kindsOpen(S), kk = list[Number(k) - 1]; if (kk) select(kk); }
});
stage.addEventListener('blur', () => { keyHeld = false; });

function tryDrop() {
  if (over() || reload > 0) return;
  if (S.show) { dropKeystone(); return; }
  const k = S.sel;
  if (!E.unlocked(S, k)) { sfx.deny(); return; }
  const r = E.drop(S, k, S.aim);
  if (!r.ok) {
    sfx.deny();
    if (r.why === 'cash') say(`Not enough in the till for the ${short(k)}: ${dollars(E.costOf(S, k))}${E.duty(S) ? `, with ${money(E.duty(S))} stamp duty` : ''}. Sell some of the rent at the fish market.`);
    else if (r.why === 'clearance') say(`The ${E.LINES.permit.levels[S.lv.permit]} lets the reef rise to ${fm(E.clearance(S))} fathoms and no closer to the surface. Build outwards, or buy the next permit.`);
    else if (r.why === 'island') say('That’s the island. Build round it.');
    else if (r.why === 'room') say('No room there. Try further along.');
    return;
  }
  sfx.drop(); sfx.splash();
  reload = reduced ? 0.2 : 1.1;
  animate(r.obj, r.path);
  if (!reduced) parts.emit(10, cx(r.path[0][0]) + E.shapeOf(k).w * CELL / 2, SURF_Y, { colors: [PAPER, INK], speed: 40, spread: 1.6, life: 0.5, gravity: 140 });
  afterDrop(k, r);
}
function afterDrop(k, r) {
  if (S.drops === 2) say('Bijou residence. Inverted bath. Sea views throughout. Needs work. Viewing recommended.', true);
  else if (r.newKind && DROP_LINES[k]) say(DROP_LINES[k], true);
  else if (r.slid && Math.random() < 0.5) say(pick(SLID_LINES), true);
  else if (log.since > 12 && Math.random() < 0.35 && DROP_LINES[k]) say(DROP_LINES[k], true);
  $('xnote').textContent = `Sank ${an(k)} ${short(k)}${r.cost ? ` · ${dollars(r.cost)}${E.duty(S) ? ` (with ${money(E.duty(S))} duty)` : ''}` : ' · free'}${r.slid ? ' · it slid' : ''}`;
  save(); renderDock(); renderShop(); hud();
}
const an = k => /^[aeiou]/.test(short(k)) ? 'an' : 'a';

// ---------- The dock: what's loaded next ----------
let dockSig = '';
function select(k) { if (S.sel === k) return; S.sel = k; sfx.load(); pvKey = ''; renderDock(); hud(); save(); }
function cycleSel(d) { const list = E.kindsOpen(S); const i = list.indexOf(S.sel); select(list[(i + d + list.length) % list.length]); }
const WEIGHT = ['', 'light: the current carries it', 'middling', 'heavy: sinks nearly straight', 'very heavy: sinks straight'];
function kindTip(k) {
  const K = E.KINDS[k], d = E.duty(S);
  return { id: 'k:' + k, group: 'dock', name: cap(K.name), desc: K.desc,
    foot: `${E.costOf(S, k) === 0 ? 'free (one of three bathtubs on the dock)' : `${dollars(E.priceOf(S, k))}${d ? ` + ${money(d)} stamp duty` : ''}`}\ncharm ×${K.ch} · ${WEIGHT[K.wt]}\nsunk so far: ${S.n[k] || 0} · each one costs a tenth more` };
}
function renderDock() {
  const el = $('dock');
  if (over()) { el.hidden = true; return; }
  el.hidden = false;
  const list = S.show ? ['keystone'] : E.kindsOpen(S);
  const sig = list.join('|') + (S.show ? '!' : '');
  if (!list.includes(S.sel) && !S.show) S.sel = list[0];
  if (sig !== dockSig) {
    dockSig = sig; el.innerHTML = '';
    const lb = document.createElement('span'); lb.className = 'lbl'; el.append(lb);
    for (const k of list) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-describedby', 'tip');
      b.innerHTML = '<span></span><small></small>';
      if (k === 'keystone') b.addEventListener('click', () => {});
      else tipWire(b, () => kindTip(k), () => select(k), { onceTouch: true });
      el.append(b);
    }
  }
  el.querySelector('.lbl').textContent = !S.show && E.duty(S) ? `On the dock (+${money(E.duty(S))} duty each):` : 'On the dock:';
  for (const b of el.querySelectorAll('button')) {
    const k = b.dataset.k, c = k === 'keystone' ? 0 : E.costOf(S, k), pr = k === 'keystone' ? 0 : E.priceOf(S, k);
    b.querySelector('span').textContent = cap(short(k));
    b.querySelector('small').textContent = k === 'keystone' ? `${S.show ? S.show.keys : 0} sunk · free` : c === 0 ? 'free' : dollars(pr);
    b.setAttribute('aria-pressed', String(k === loaded()));
    b.setAttribute('aria-disabled', String(k !== 'keystone' && c > S.cash));
  }
  if (tipOpenFor()?.startsWith('k:')) { const k = tipOpenFor().slice(2), b = el.querySelector(`button[data-k="${k}"]`); if (b) showTip(b, kindTip(k)); }
}

// ---------- The quayside fish market: the series' exchange strip ----------
let sellN = 0;
const exchange = createExchange({
  rowsEl: $('xrows'), noteEl: $('xnote'), cashEl: $('cash'), market: E.market, S, mats: () => E.unlockedMats(S),
  charts: () => !!S.up.slate, palette: { INK, PAPER }, draw, buyer: 'the fish market', verb: 'Sold',
  canSell: () => !over(), onDeny: () => sfx.deny(),
  onSell: () => { sfx.sell(); sellN++; if (sellN === 1) say('Rent collected, in kind. Sold at the quay. Landlord: delighted.', true); else if (log.since > 14 && Math.random() < 0.3) say(pick(SELL_LINES), true); save(); renderShop(); hud(); },
  evLabel: m => S.ev?.mat === m ? { text: S.ev.id === 'rumour' ? '▲ critic' : '▼ trawler', rise: S.ev.id === 'rumour' } : null,
  money, fmt, ui: { tipWire, showTip, tipOpenFor, drawSpark },
});
function renderMarket(full) {
  if (over()) return;
  exchange.render(full);
  const per = E.yields(S), rent = E.rentValue(per);
  $('stock').textContent = rent > 0.005 ? `Rent roll: ${E.unlockedMats(S).filter(m => per[m] > 0.0005).map(m => `${fmt(per[m] * 60)} ${E.MATS[m].unit}`).join(', ')} a minute (about ${money(rent * 60)} at usual prices)` : 'Rent roll: nothing yet. Sink something; life will move in.';
}

// ---------- Words: the crab speaks only in property listings ----------
const log = createLog($('log'), '🦀');
const say = (t, q) => log.say(t, q);
const DROP_LINES = {
  bathtub: 'Charming bathroom suite. Inverted. Viewing recommended.',
  tyres: 'Compact starter home. Round. Ideal first-time buyer (lobster).',
  piano: 'Characterful property. Musical heritage. Some keys missing.',
  phonebox: 'Tall, narrow, period. Original features. No dialling tone.',
  car: 'Detached. Off-road parking. Four wheels, no engine.',
  rowboat: 'Open-plan living. Vaulted ceiling. Generous crawlspace.',
  shelter: 'Covered outdoor space. Timetable sadly out of date.',
  boiler: 'Solid construction. Excellent foundations. Warm, historically.',
  frame: 'Light and airy. Unusual frame. Previous owner very thorough.',
  bell: 'Bronze period feature. Strikingly quiet.',
  tram: 'Terraced. Twenty windows. Excellent transport links (former).',
  lamp: 'Unique glass residence. Enviable light. Lighthouse provenance.',
  carousel: 'Entertaining space. Original horses. Goes round.',
  hull: 'Cathedral ceiling. Keel exposed. Must be seen.',
  steamer: 'Substantial. Ocean-going heritage. Storage throughout.',
};
const SELL_LINES = ['Rent: in shellfish. Payable weekly. Collected.', 'Income property. Yield: steady. Smell: considerable.', 'Under offer. Sold. Next.', 'Tenants paid in full. In lobsters.'];
const SLID_LINES = ['Sloping site. Some settlement. Priced accordingly.', 'Split-level. Not by design. Character abounds.', 'Settled where it liked. Flexible layout.'];
const FISH_LINES = [[5, 'Now let. Tenants: five small fish. References: excellent.'], [25, 'Fully occupied. Waiting list (wrasse).'], [100, 'Thriving community. A hundred residents. Low turnover.'],
  [250, 'Sought-after address. Two hundred and fifty residents. Gated (by an eel).'], [500, 'Five hundred residents. Lively neighbourhood. Schools nearby (of fish).']];
const IDLE_LINES = ['Sea views. Needs work. Viewing recommended.', 'Waterfront. Very waterfront. Underwater, in fact.', 'Ripe for development. Bring your own bathtub.', 'Quiet location. Fish neighbours. No chain.', 'Must be seen. By boat. Through glass.'];
const BUY_LINES = {
  hardhat: 'Agent on site. Hard hat: compulsory. Small. Very small.',
  shotline: 'Guided descent. Arrives where expected. Mostly.',
  slate: 'Market report. Chalked hourly. Prices: displayed.',
  otter: 'Sales agent appointed. Commission: one mussel per sack. Apron: striped.',
  sold: 'SOLD. Buyer undisclosed. Buyer, between us, the sea.',
  spat: 'Established planting. Matures quickly. Oysters included.',
  diveshop: 'Ground-floor retail. Tanks on site. Lobster collection by appointment.',
  echo: 'Survey complete. Every nook measured. Tenants notified.',
  brochure: 'Glossy brochure. Waterproof. Take one. Take two.',
  seagrass: 'Mature gardens. Nursery on site. Lawn needs no mowing.',
  guide: 'Fully illustrated. Every resident named. Some mis-spelled.',
  doormat: 'WELCOME. Front entrance. Wipe your fins.',
  lanterns: 'Mood lighting throughout. Night harvests welcome.',
  doorbell: 'Period doorbell. Rings silently. Nobody answers.',
};
const PERMIT_LINES = ['Planning granted. Larger plot. Higher ambitions.', 'Extension approved. Room to grow. Upwards, mostly.', 'Shallows permitted. Penthouse potential. Sea level within reach.', 'Island permit. Surface rights. Waiting on the tide.'];
const BUYER_LINES = ['Chalkboard up. FRESH FROM THE REEF. Enquiries welcome.', 'Restaurant round. Chefs interested. Daily viewings.', 'Fish van. Wider market. Refrigerated.', 'Ferry freight. Buyers overseas. Highly motivated.'];
const CRANE_LINES = ['Derrick on site. Heavier lots accepted. Cars, boilers, the odd shelter.', 'Steam crane. Serious lifting. Contracts invited.', 'Floating sheerlegs. Nothing too large. Hulls considered.'];
const CON_LINES = {
  fair: 'Fairground lots. Carousel included. Other items: as seen.',
  tram: 'Tramways surplus. Terraced. Twenty windows apiece.',
  light: 'Lighthouse fittings. Brass, bronze, glass. Exceptional light.',
  ships: 'Ship sections. Substantial. Previous owners: the sea, briefly.',
};

// ---------- Alerts: weather and the market ----------
const alert = createAlert($('alert'), { mark: '🦀', now: () => S.t });
const EV_TEXT = {
  storm: n => ['Storm', `A storm churns the cove: a hard current for 30 seconds, and anything loose shifts${n ? ` (${n} thing${n > 1 ? 's' : ''} moved)` : ''}. Half the harvest, till it passes.`, 'Exposed position. Dramatic weather. Some movement in the structure.'],
  whale: () => ['A whale', 'A whale is passing the mouth of the cove, and a coach party up from Tinspar has stopped on the quay to look. The fish market is mobbed: every price is back to full.', 'Sea views. Occasional whale. Price reflects this.'],
  rumour: m => ['A restaurant critic', `A restaurant critic is in town and has written about the cove's ${E.MATS[m].name.toLowerCase()}. 1.8 times the price for 45 seconds.`, 'Highly recommended. Book early. Sell now.'],
  glut: m => ['A trawler glut', `A trawler has landed a hold full of ${E.MATS[m].name.toLowerCase()}. Prices are down to about half for 45 seconds. Hold yours.`, 'Buyer’s market. Temporarily. Patience advised.'],
  spawn: () => ['Spawning night', 'Under a full moon the reef spawns. For 40 seconds life grows four times as fast, and fish move in quickly.', 'Growing family. Room to expand. Nursery on site.'],
  bloom: () => ['Plankton bloom', 'The water clouds green. The pickers find half as much, but life grows twice as fast, for 40 seconds.', 'Lush grounds. Views temporarily obscured.'],
};
function eventStarted(moved) {
  const ev = S.ev, [title, text, q] = EV_TEXT[ev.id](ev.mat ?? ev.moved);
  sfx.alert(); sfx[ev.id]?.();
  alert.show(title, text, q, { icon: ALERT_ICON, until: ev.until });
  if (moved?.length) for (const m of moved) { const o = S.objs.find(x => x.id === m.id); if (o) animate(o, [m.from, m.to], { speed: reduced ? 40 : 5, from: 'storm' }); }
  if (ev.id === 'whale') whale = { x: -60 };
  if (ev.id === 'storm') shake.add(3);
  renderMarket(true);
}
let whale = null;

// ---------- Status tips ----------
const STATUS_TIPS = {
  loadBox: () => { const k = loaded(); if (S.show) return { id: `${ID}-loadBox`, name: 'On the barge', desc: 'A granite keystone. Sink it on the highest part of the reef to break the surface while the tide is out.', foot: `tide ${S.show.tide >= E.TIDE ? 'out' : 'going out…'}` };
    const p = currentPreview(); return { id: `${ID}-loadBox`, name: 'On the barge', desc: 'What goes over the side next. Choose on the dock below. Aim by tapping or dragging along the water, or with the arrow keys; let go (or press Space) to sink it. The dotted outline shows where it will settle.', foot: `${cap(E.KINDS[k].name)} · ${E.costOf(S, k) ? money(E.costOf(S, k)) : 'free'}${p?.ok || p?.why === 'cash' ? `\nthere: ${previewWords(p)}` : ''}` }; },
  reefBox: () => { const q = E.grid(S); return { id: `${ID}-reefBox`, name: 'The reef', desc: 'Height: how far the reef rises from the seabed. Nooks: open water with something close over it, where fish move in. Kinds: variety, which multiplies what the reef yields. Overhangs and hollow things make nooks; open surfaces grow life.', foot: `${fm(q.top)} of ${fm(E.ROWS)} fathoms · ${q.nookN} nooks · ${q.kinds} kinds\nvariety: yields ×${E.vmult(S).toFixed(2)}` }; },
  gauge: () => ({ id: `${ID}-gauge`, name: 'Life', desc: 'How far weed, coral and oysters have grown over the reef. A new thing starts bare and takes a few minutes to grow over; the more grown, the more rent it pays (and the more tenants its nooks hold). Old, fully grown things make pearls.', foot: `${Math.round(E.lifeAvg(S) * 100)}% grown over · ×${E.growthRate(S).toFixed(1)} growth now` }),
  fishBox: () => ({ id: `${ID}-fishBox`, name: 'Fish', desc: 'Tenants: fish, crabs and lobsters move into the nooks as the reef around them grows over. They pay rent in lobsters.', foot: `${Math.round(S.fish)} fish · room for about ${Math.round(E.grid(S).nookN * E.fishPerNook(S))} when it's all grown\n${E.fishPerNook(S).toFixed(2)} a nook` }),
  curBox: () => ({ id: `${ID}-curBox`, name: 'The current', desc: 'It turns every half a minute or so and carries things sideways as they sink: light things a long way, heavy things hardly at all. The dotted line shows the way down. Wait for a better current, or aim upstream.', foot: S.cur ? `${Math.abs(S.cur)} ${S.cur < 0 ? 'westward (left)' : 'eastward (right)'}${S.up.shotline ? ' · halved by the shot line' : ''}` : 'slack: things sink straight' }),
  crewBox: () => ({ id: `${ID}-crewBox`, name: 'Crew barges', desc: 'Each has a deckhand who sinks the cheapest thing going, now and then, wherever it lands lowest. They pay for the thing but never the stamp duty, and only when there’s plenty in the till. Sensible. Not clever.', foot: `${S.crews} crew barges · about one drop every ${secs(1 / E.crewRate(S))}` }),
  meter: () => ({ id: `${ID}-meter`, name: 'The top', desc: 'The reef’s highest point, in fathoms up from the seabed. The surface is eighteen. The Harbour Board’s permits say how close it may come; the last one allows an island, at a spring low tide.', foot: `${fm(E.reefTop(S))} of ${fm(E.ROWS)} fathoms · permit to ${fm(E.clearance(S))}` }),
};
for (const [k, f] of Object.entries(STATUS_TIPS)) tipWire($(k), f, null);

// ---------- The site office: the catalogue ----------
const with_ = patch => { const s = { ...S, lv: { ...S.lv }, up: { ...S.up }, con: { ...S.con }, ev: null }; patch(s); return s; };
const PERMIT_DESC = [
  'From the Harbour Board: a wider plot, and the reef may come closer to the surface. Stamp duty rises with it.',
  'A wider plot again, and the reef may rise further. Duty rises with it.',
  'The shallows: the whole cove, and the reef within a few fathoms of the surface.',
  'Permission for the reef to break the surface. It needs a spring low tide, and a keystone.',
];
function permitTip() {
  const lv = S.lv.permit, s2 = with_(s => { s.lv.permit++; }), [a, b] = E.plot(S), [c, d] = E.plot(s2);
  return { id: 'l:permit', name: E.LINES.permit.levels[lv + 1], desc: PERMIT_DESC[lv],
    foot: `plot ${b - a + 1} → ${d - c + 1} columns · reef up to ${fm(E.clearance(S))} → ${fm(E.clearance(s2))} fathoms\nstamp duty ${money(E.DUTY[lv])} → ${money(E.DUTY[lv + 1])} a thing\n${money(E.lineCostOf(S, 'permit'))} · permit ${lv + 1} of 4` };
}
function craneTip() {
  const lv = S.lv.crane, s2 = with_(s => { s.lv.crane++; });
  const fresh = E.SINKABLE.filter(k => E.unlocked(s2, k) && !E.unlocked(S, k));
  const needs = E.CON_IDS.filter(c => E.CONTRACTS[c].need === lv + 1).map(c => E.CONTRACTS[c].name);
  return { id: 'l:crane', name: E.LINES.crane.levels[lv + 1], desc: ['A proper derrick on the barge: it can take cars, boats, shelters and boilers.', 'A steam crane: heavy enough for anything a salvage contract can send.', 'Floating sheerlegs: hulls, and the bows of ships.'][lv],
    foot: `${fresh.length ? 'new on the dock: ' + fresh.map(k => E.KINDS[k].plural).join(', ') : ''}${needs.length ? `${fresh.length ? '\n' : ''}lets you sign: ${needs.join(', ')}` : ''}\n${money(E.lineCostOf(S, 'crane'))} · crane ${lv + 1} of 3` };
}
function conTip(cid) {
  const C = E.CONTRACTS[cid], ks = E.SINKABLE.filter(k => E.KINDS[k].con === cid);
  return { id: 'c:' + cid, name: C.name, desc: C.desc, foot: `${ks.map(k => `${E.KINDS[k].plural} (${money(E.KINDS[k].cost)})`).join(', ')}${E.conOpen(S, cid) ? '' : `\nneeds the ${E.LINES.crane.levels[C.need]}`}\n${money(C.cost)}` };
}
function upEffect(uid) {
  const s2 = with_(s => { s.up[uid] = 1; }), v1 = E.rentValue(E.yields(S, true)), v2 = E.rentValue(E.yields(s2, true));
  const rent = `rent roll ${money(v1 * 60)} → ${money(v2 * 60)} a minute at usual prices`;
  if (uid === 'shotline') return `the current moves things: ×1 → ×0.5`;
  if (uid === 'slate') return 'price charts: none → two minutes of every material';
  if (uid === 'otter') return 'selling while you sink (and while you’re away, at three quarters, not half): no → yes';
  if (uid === 'spat') return `life grows ×1 → ×1.6 as fast · pearls ×2${E.unlockedMats(S).includes('pearls') ? '\n' + rent : ''}`;
  if (uid === 'diveshop') return `${rent}\nand dive boats can run from it`;
  if (uid === 'echo' || uid === 'seagrass') return `tenants a nook ${E.fishPerNook(S).toFixed(2)} → ${E.fishPerNook(s2).toFixed(2)}${uid === 'echo' ? '\nand every nook shown on the scene' : ''}`;
  if (uid === 'guide') return `variety: each kind adds ${Math.round(E.varietyK(S) * 100)}% → ${Math.round(E.varietyK(s2) * 100)}%\n${rent}`;
  if (uid === 'lanterns') return rent;
  return '';
}
const upTip = u => { const fx = upEffect(u.id); return { id: u.id, name: u.name, desc: u.desc, foot: (fx ? fx + '\n' : '') + money(u.cost) + (u.kind === 'odd' ? ' · does very little' : '') }; };
const REP_DESC = {
  crews: 'A barge and a deckhand. Sinks the cheapest thing going, now and then, where it lands lowest. Pays for the thing, never the duty. Keeps going while you’re elsewhere, and while you’re away.',
  boats: 'A dinghy and a picker, working the reef’s surfaces: more mussels, sponges and coral. Each adds a little less than the last.',
  divers: 'A dive boat from the dive shop, working the nooks and the shallows: more lobsters and urchins. Each adds a little less than the last.',
};
function repTip(rid) {
  const s2 = with_(s => { s[rid]++; }), v1 = E.rentValue(E.yields(S, true)), v2 = E.rentValue(E.yields(s2, true));
  const fx = rid === 'crews' ? `a drop every ${S.crews ? secs(1 / E.crewRate(S)) : 'never'} → ${secs(1 / E.crewRate(s2))}` : `rent roll ${money(v1 * 60)} → ${money(v2 * 60)} a minute at usual prices`;
  return { id: 'r:' + rid, name: E.REPS[rid].name, desc: REP_DESC[rid], foot: `${fx}\nyou have ${S[rid]} · ${money(E.repCost(S, rid))}` };
}
const LINE_DESC = { buyers: ['A chalkboard on the quay: FRESH FROM THE REEF. More buyers for everything.', 'The restaurants along the front take a share of everything, every morning.', 'A refrigerated van to the inland towns.', 'Freight on the ferry. Buyers across the water.'] };
function buyersTip() {
  const lv = S.lv.buyers, s2 = with_(s => { s.lv.buyers++; });
  return { id: 'l:buyers', name: E.LINES.buyers.levels[lv], desc: LINE_DESC.buyers[lv], foot: `the price halves after ${fmt(E.depth(S, 'mussels') * Math.LN2)} → ${fmt(E.depth(s2, 'mussels') * Math.LN2)} sacks of mussels (every material ×${(E.LINES.buyers.depth[lv + 1] / E.LINES.buyers.depth[lv]).toFixed(1)})\n${money(E.lineCostOf(S, 'buyers'))} · level ${lv + 1} of 4` };
}
const near = c => S.earned >= c * 0.3 || S.cash >= c * 0.5;
function cells() {
  const out = [];
  if (over() || S.show) return out;
  const vis = (cid, c) => S.seen.includes(cid) || near(c);
  if (!E.lineMax(S, 'permit') && vis('l:permit', E.lineCostOf(S, 'permit'))) out.push({ id: 'l:permit', big: true, name: E.LINES.permit.levels[S.lv.permit + 1], cost: () => E.lineCostOf(S, 'permit'), tip: permitTip, go: () => buyLine('permit') });
  if (!E.lineMax(S, 'buyers') && vis('l:buyers', E.lineCostOf(S, 'buyers'))) out.push({ id: 'l:buyers', name: E.LINES.buyers.levels[S.lv.buyers], count: () => S.lv.buyers, cost: () => E.lineCostOf(S, 'buyers'), tip: buyersTip, go: () => buyLine('buyers') });
  if (!E.lineMax(S, 'crane') && vis('l:crane', E.lineCostOf(S, 'crane'))) out.push({ id: 'l:crane', name: E.LINES.crane.levels[S.lv.crane + 1], cost: () => E.lineCostOf(S, 'crane'), tip: craneTip, go: () => buyLine('crane') });
  for (const rid of ['crews', 'boats', 'divers']) if (E.repOpen(S, rid) && vis('r:' + rid, E.repCost(S, rid))) out.push({ id: 'r:' + rid, name: E.REPS[rid].name + 's', count: () => S[rid], cost: () => E.repCost(S, rid), tip: () => repTip(rid), go: () => buyRep(rid) });
  for (const cid of E.CON_IDS) if (E.conShown(S, cid) && vis('c:' + cid, E.CONTRACTS[cid].cost)) out.push({ id: 'c:' + cid, name: E.CONTRACTS[cid].name, cost: () => E.CONTRACTS[cid].cost, can: () => E.conOpen(S, cid), tip: () => conTip(cid), go: () => buyCon(cid) });
  for (const u of E.items(S).sort((a, b) => a.cost - b.cost)) if (vis(u.id, u.cost)) out.push({ id: u.id, odd: u.kind === 'odd', name: u.name, cost: () => u.cost, tip: () => upTip(u), go: () => doBuy(u.id) });
  return out;
}
const canBuy = c => !over() && !S.show && (!c.can || c.can()) && S.cash >= c.cost();
const shop = createShop({
  ...app.shopEls, cells, canBuy, seen: () => S.seen, t: () => S.t, sfx, money,
  boughtList: () => over() ? [] : E.bought(S),
  boughtTip: u => ({ id: 'bought:' + u.id, name: u.name, desc: u.desc, joke: BUY_LINES[u.id] ? `🦀 “${BUY_LINES[u.id]}”` : u.kind === 'contract' ? `🦀 “${CON_LINES[u.id.slice(4)]}”` : '', foot: u.kind === 'odd' ? 'Bought · did very little' : 'Bought', inline: true }),
  ui: app.ui, uiKey: 'coveBought', emptyText: () => S.drops > 0 ? 'Nothing yet. Let the reef grow, and sell the rent.' : '',
});
function renderShop() { const n = shop.render(); app.shopState(ID, { open: !over() && !S.show && (cells().length > 0 || S.drops > 0), fresh: shop.hasNew(), n }); return n; }
function bought(fn) { hideTip(); save(); renderShop(); renderDock(); hud(); app.refresh?.(); return fn; }
function buyLine(lid) {
  if (!E.buyLine(S, lid)) { sfx.deny(); return; }
  if (lid === 'permit') { sfx.permit(); say(PERMIT_LINES[S.lv.permit - 1], true); bgCache = null; shake.add(2); exchange.reset(); }
  else if (lid === 'buyers') { sfx.buy(); say(BUYER_LINES[S.lv.buyers - 1], true); }
  else { sfx.crane(); say(CRANE_LINES[S.lv.crane - 1], true); }
  bought();
}
function buyCon(cid) { if (!E.buyCon(S, cid)) { sfx.deny(); return; } sfx.contract(); say(CON_LINES[cid], true); bought(); }
function buyRep(rid) {
  if (!E.buyRep(S, rid)) { sfx.deny(); return; }
  sfx.buy();
  if (rid === 'crews' && S.crews === 1) say('Crew engaged. Deckhand: reliable. Judgement: adequate. Will sink cheap things where they land lowest.');
  else if (rid === 'boats' && S.boats === 1) say('Property management. Picker engaged. Rent collected promptly, in mussels.', true);
  else if (rid === 'divers' && S.divers === 1) say('Full survey of the lower floors. Lobsters collected. Fins provided.', true);
  bought();
}
function doBuy(uid) { if (!E.buy(S, uid)) { sfx.deny(); return; } sfx.buy(); say(BUY_LINES[uid], true); reefRev = -1; bought(); }

// ---------- The finale: a spring low tide, and the keystone ----------
let breakT = 0;
function startShowdown() {
  if (S.show || S.ended || !E.ready(S)) return;
  E.startShowdown(S);
  $('faceBtn').hidden = true; sfx.tide(); sfx.alert();
  say('Spring low tide. Surface rights granted. Keystone on the barge. One careful owner.', true);
  alert.show('The spring low tide', 'The tide is going out further than it has all year. The barge has a granite keystone from the old harbour steps. Sink it on the highest part of the reef, and break the surface. (Another follows, free, until one does.)', '', { ok: 'Ready', icon: SIGN_ICON });
  pvKey = ''; save(); renderShop(); renderDock(); hud();
}
$('faceBtn').addEventListener('click', startShowdown);
function dropKeystone() {
  if (S.show.tide < E.TIDE) { say('Wait for the tide. It’s still going out.'); sfx.deny(); return; }
  if (S.show.broke) return;
  const r = E.dropKeystone(S, S.aim);
  if (!r.ok) { sfx.deny(); return; }
  sfx.keystone(); reload = reduced ? 0.2 : 1.4;
  animate(r.obj, r.path, { speed: reduced ? 80 : 11 });
  if (S.show.broke) { breakT = reduced ? 1 : 4.5; say('Above the waterline. Freehold. Detached. Dry, briefly.', true); }
  else say('Close. Very close. Foundations laid. Another keystone on its way.', true);
  save(); renderDock(); hud();
}
function showTick(dt) {
  if (S.show?.broke) {
    breakT -= dt;
    if (breakT < 2 && !S.show.flash) { S.show.flash = 1; sfx.breakSurface(); if (!reduced) { shake.add(5); const at = S.show.at; parts.emit(30, cx(at.c) + 20, surfY(), { colors: [PAPER, MINT, PINK], speed: 70, life: 1.2, gravity: 90 }); } }
    if (breakT <= 0) finishShowdown();
  }
}
function finishShowdown() { E.finish(S); bgCache = null; reefRev = -1; end(false); }

// ---------- Ending ----------
function end(resumed) {
  S.show = null; save();
  ending.hidden = false; app.shopState(ID, { open: false }); alert.hide();
  const stats = `${clock(S.t || 0)} in the cove · ${fmt(S.drops)} things sunk · ${fmt(Math.round(S.fish))} fish in residence · ${money(S.earned)} at the fish market`;
  $('endStats').textContent = stats;
  if (!resumed) {
    sfx.finale();
    say('Island. Never been lived on. Motivated seller.', true);
    app.finished(ID, [`⏱ ${clock(S.t || 0)}`, `⚓ ${fmt(S.drops)} things sunk`, `🐟 ${fmt(Math.round(S.fish))} fish`, '🏝 one island']);
    setTimeout(() => ending.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 600);
  } else say('Island. Never been lived on. Motivated seller.', true);
  renderDock(); hud();
}
$('againBtn').addEventListener('click', () => {
  ending.hidden = true; S.post = true;
  say('Back on the market. Island, reef, fish, the lot. The sea is still very large. Room for improvement.', true);
  save(); dockSig = ''; renderDock(); renderShop(); hud(); app.refresh?.();
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

// ---------- HUD ----------
let incRate = 0; const incWin = [];
function hud() {
  const q = E.grid(S), k = loaded();
  barLbl.textContent = `the cove · ${S.ended ? 'an island' : E.LINES.permit.levels[S.lv.permit]}`;
  $('status').hidden = over();
  $('market').hidden = over();
  $('loadName').textContent = S.show ? 'granite keystone' : k ? short(k) : '—';
  $('loadCost').textContent = S.show ? (S.show.tide < E.TIDE ? 'tide going out…' : 'free') : k ? (E.costOf(S, k) ? dollars(E.costOf(S, k)) : 'free') : '';
  $('height').textContent = fm(q.top); $('nooks').textContent = q.nookN; $('kinds').textContent = q.kinds;
  const p = currentPreview();
  $('delta').textContent = p && (p.ok || p.why === 'cash') && !S.show && (ptr.inside || ptr.down || keyHeld) ? `(${[p.dTop ? `+${fm(p.dTop)}` : '', p.dNooks ? `${p.dNooks > 0 ? '+' : ''}${p.dNooks}` : '', p.newKind ? '+1' : ''].filter(Boolean).join(' ') || 'same'})` : '';
  const lf = E.lifeAvg(S);
  $('gaugeFill').style.width = `${Math.round(lf * 100)}%`;
  $('gaugeWord').textContent = lf < 0.15 ? 'bare' : lf < 0.45 ? 'settling' : lf < 0.8 ? 'growing' : 'thriving';
  $('gauge').classList.toggle('hot', S.ev?.id === 'spawn' || S.ev?.id === 'bloom');
  $('fish').textContent = fmt(Math.round(S.fish));
  $('cur').textContent = S.cur ? (S.cur < 0 ? '←' : '→').repeat(Math.min(3, Math.abs(S.cur))) : 'slack';
  $('crewBox').hidden = !S.crews; $('crews').textContent = S.crews;
  const shown = S.ended ? E.ROWS : q.top;
  $('top').textContent = fm(shown);
  $('meterFill').style.width = `${Math.min(100, shown / E.ROWS * 100)}%`;
  const ready = E.ready(S);
  $('faceBtn').hidden = !ready;
  const nearTop = S.lv.permit >= 4 && !S.ended && !S.show;
  $('goalNote').hidden = !(nearTop || S.show);
  $('goalNote').textContent = S.show ? (S.show.tide < E.TIDE ? 'The tide is going out…' : 'Low water. Sink the keystone on the highest part of the reef.') : ready ? 'The reef is nearly at the surface. A spring low tide is due: when you’re ready, wait for it.' : `The Island Permit is in. Build the reef to ${fm(E.READY_TOP)} fathoms, then wait for a spring low tide.`;
  $('incRate').textContent = incRate > 0.005 ? `${money(incRate * 60)} a minute` : '';
}

// ---------- Pickers, boats and crews on the scene ----------
const crewAt = [];          // where each crew barge is (x), and where it's going
function crewSlot(i) { const [lo, hi] = E.plot(S); return i % 2 ? cx(hi) + 22 + (i >> 1) * 18 : cx(lo) - 22 - (i >> 1) * 18; }
function launchCrew(d) {
  const i = Math.floor(Math.random() * Math.min(3, S.crews));
  const x = cx(d.path[0][0]) + E.shapeOf(d.obj.k).w * CELL / 2;
  crewAt[i] = { x: crewAt[i]?.x ?? crewSlot(i), to: x, back: 3 };
  animate(d.obj, d.path, { from: 'crew', delay: reduced ? 0 : 1.2 });
  sfx.crewDrop();
}
function drawVisitors(g, t) {
  const sy = surfY();
  const [lo, hi] = E.plot(S);
  // harvest dinghies drifting along the reef, a picker in each
  const nb = Math.min(4, S.boats);
  for (let i = 0; i < nb; i++) {
    const span = cx(hi) - cx(lo) + 40, x = Math.round(cx(lo) - 20 + (((reduced ? 0 : t * (4 + i)) + i * span / Math.max(1, nb)) % span));
    g.drawImage(DINGHY, x, sy - DINGHY.height + 2);
    if (!reduced && Math.sin(t * 2 + i) > 0.7) { g.fillStyle = INK; g.fillRect(x + 9, sy - 1, 1, 4); }
  }
  // dive boats at anchor, divers' bubbles rising from the reef
  const nd = Math.min(3, S.divers);
  for (let i = 0; i < nd; i++) {
    const x = Math.round(cx(lo) + (i + 0.5) * (cx(hi) - cx(lo)) / Math.max(1, nd)) - 8;
    g.drawImage(DIVEBOAT, x, sy - DIVEBOAT.height + 3);
    ln(g, x + 2, sy + 2, x - 2, sy + 30, INK);
    if (!reduced && Math.random() < 0.08) parts.emit(1, x + 10 + Math.random() * 20, sy + 60 + Math.random() * 60, { color: PAPER, speed: 10, angle: -Math.PI / 2, spread: 0.4, life: 2, gravity: -25 });
  }
  // crew barges at the edges of the plot (or off to drop something)
  const nc = Math.min(3, S.crews);
  for (let i = 0; i < nc; i++) {
    const a = crewAt[i] || (crewAt[i] = { x: crewSlot(i), to: null, back: 0 });
    const goal = a.to ?? crewSlot(i);
    a.x += (goal - a.x) * Math.min(1, (reduced ? 1 : 1.6) / 60 * 4);
    if (a.to != null) { a.back -= 1 / 60; if (a.back <= 0) a.to = null; }
    g.drawImage(CREWBARGE, Math.round(a.x - 7), sy - CREWBARGE.height + 3);
  }
  // the critic's table on the quay, during a rumour; the trawler, during a glut
  if (S.ev?.id === 'rumour') { g.fillStyle = PAPER; g.fillRect(362, 41, 8, 3); g.fillStyle = INK; g.fillRect(363, 44, 1, 2); g.fillRect(368, 44, 1, 2); g.fillStyle = PINK; g.fillRect(365, 38, 2, 3); }
  if (S.ev?.id === 'glut') { const x = Math.round(((reduced ? 0 : t * 6) % (W + 60)) - 30); g.fillStyle = INK; g.fillRect(x, sy - 8, 30, 8); g.fillRect(x + 20, sy - 16, 6, 8); g.fillStyle = PINK; g.fillRect(x + 2, sy - 6, 26, 2); ln(g, x + 6, sy - 8, x + 6, sy - 20, INK); }
}
// The plot's buoys, the permit's line, and bought things on the scene.
function drawFurniture(g, t) {
  const sy = surfY(), [lo, hi] = E.plot(S), bob = i => reduced ? 0 : Math.round(Math.sin(t * 1.4 + i) * 0.8);
  if (!S.ended) {
    for (const [i, c] of [[0, lo - 4], [1, hi + 4]]) g.drawImage(BUOY, Math.max(2, Math.min(W - 7, cx(c))), sy - 4 + bob(i));
    // the permit's limit: a dotted line across the plot
    const cl = E.clearance(S);
    if (!S.show && cl < E.ROWS) { const y = ry(cl); for (let x = cx(lo - 4); x < cx(hi + 5); x += 3) { g.fillStyle = PINK; g.fillRect(x, y, 2, 1); } const lb = txt(`permit: ${fm(cl)} fm`, 10, INK), lx = Math.max(2, cx(lo - 4)); g.fillStyle = PAPER; g.fillRect(lx, y - 11, lb.width, lb.height - 2); g.drawImage(lb, lx, y - 12); }
  }
  // beach and quay furniture: the price slate, the otter's counter, the dive shop, the brochure stand
  if (S.up.slate) { g.fillStyle = INK; g.fillRect(346, 38, 12, 8); g.fillStyle = PAPER; for (let i = 0; i < 3; i++) g.fillRect(348, 40 + i * 2, 4 + ((i * 3) % 5), 1); }
  if (S.up.otter) { g.fillStyle = PAPER; g.fillRect(372, 41, 18, 4); g.fillStyle = INK; g.fillRect(372, 41, 18, 1); g.fillStyle = THISTLE; g.fillRect(380, 35, 4, 6); g.fillStyle = INK; g.fillRect(380, 34, 4, 2); g.fillStyle = PINK; g.fillRect(380, 38, 4, 1); g.drawImage(BASKET, 385, 37); }
  if (S.up.diveshop) { g.fillStyle = PAPER; g.fillRect(14, 40, 14, 10); g.fillStyle = INK; g.fillRect(14, 40, 14, 1); g.fillRect(14, 40, 1, 10); g.fillRect(27, 40, 1, 10); g.fillStyle = PINK; g.fillRect(16, 42, 10, 3); g.fillStyle = PAPER; g.fillRect(16, 43, 10, 1); }
  if (S.up.guide) { g.fillStyle = INK; g.fillRect(39, 51, 1, 6); g.fillRect(45, 51, 1, 6); g.fillStyle = PAPER; g.fillRect(37, 45, 11, 7); g.fillStyle = INK; g.fillRect(37, 45, 11, 1); g.fillRect(37, 51, 11, 1); g.fillRect(37, 45, 1, 7); g.fillRect(47, 45, 1, 7); g.drawImage(FISH[1], 40, 47); }
  if (S.up.brochure) { g.fillStyle = INK; g.fillRect(32, 50, 1, 8); g.fillStyle = MINT; g.fillRect(29, 46, 7, 5); g.fillStyle = INK; g.fillRect(29, 46, 7, 1); g.fillRect(30, 48, 5, 1); }
  if (S.up.sold && !S.ended) { const x = Math.round((cx(lo) + cx(hi)) / 2) + 40, y = sy - 4 + bob(3); g.drawImage(BUOY, x, y); g.fillStyle = PAPER; g.fillRect(x - 4, y - 9, 13, 6); g.fillStyle = INK; g.fillRect(x - 4, y - 9, 13, 1); g.fillRect(x + 2, y - 3, 1, 3); word(g, 'SOLD', x - 3, y - 8, PINK); }
  // on the reef
  const wreck = S.objs.find(o => o.k === 'wreck');
  if (S.up.doormat && wreck) { const x = cx(wreck.c) - 12, y = ry(1) - 2; g.fillStyle = MINT; g.fillRect(x, y, 11, 2); g.fillStyle = INK; g.fillRect(x, y + 2, 11, 1); }
  if (S.up.doorbell && wreck) { const x = cx(wreck.c) + 6, y = ry(wreck.r + 2) + 3; g.fillStyle = MINT; g.fillRect(x, y, 3, 3); g.fillStyle = INK; g.fillRect(x + 1, y + 1, 1, 1); }
  if (S.up.seagrass) for (let c = 9; c < 72; c += 3) { if (E.grid(S).tops[c] > 1) continue; const h = 4 + Math.round(hash(c, 9) * 5), sw = reduced ? 0 : Math.sin(t * 1.2 + c) * 1.5; ln(g, cx(c), ry(1), cx(c) + sw, ry(1) - h, MINT); }
  if (S.up.lanterns) for (let i = 0; i < nookCells.length; i += 23) { const [c, r] = nookCells[i]; if (reduced || Math.sin(t * 1.5 + i) > -0.3) { g.fillStyle = MINT; g.fillRect(cx(c) + 1, ry(r + 1) + 1, 2, 2); } }
  if (S.up.echo && !reduced) { const ph = (t * 0.5) % 1; if (ph < 0.3) for (let i = 0; i < nookCells.length; i += 2) { const [c, r] = nookCells[i]; g.fillStyle = PINK; g.fillRect(cx(c) + 2, ry(r + 1) + 2, 1, 1); } }
  else if (S.up.echo) for (let i = 0; i < nookCells.length; i += 2) { const [c, r] = nookCells[i]; g.fillStyle = PINK; g.fillRect(cx(c) + 2, ry(r + 1) + 2, 1, 1); }
  // contracts: crates on the quay
  E.CON_IDS.forEach((cid, i) => { if (!S.con[cid]) return; const x = 362 + i * 9; g.fillStyle = [PINK, MINT, PAPER, THISTLE][i]; g.fillRect(x, 40, 7, 6); g.fillStyle = INK; g.fillRect(x, 40, 7, 1); g.fillRect(x, 40, 1, 6); g.fillRect(x + 6, 40, 1, 6); });
}
function drawFish(g, t) {
  if (!nookCells.length) return;
  const n = Math.min(70, Math.round(S.fish));
  for (let i = 0; i < n; i++) {
    const home = nookCells[(i * 131 + 7) % nookCells.length];
    const ph = t * (0.5 + hash(i, 1) * 0.6) + i, dx = reduced ? 0 : Math.sin(ph) * (3 + hash(i, 2) * 6), dy = reduced ? 0 : Math.sin(ph * 1.7) * 1.5;
    const x = Math.round(cx(home[0]) + dx), y = Math.round(ry(home[1] + 1) + 1 + dy);
    const dir = Math.cos(ph) >= 0, f = (i % 3);
    g.drawImage(dir ? FISH[f] : FISH_L[f], x - 2, y);
  }
}
function drawKelp(g, t) {
  for (const k of kelp) {
    let x = k.x, y = k.y;
    for (let s = 0; s < k.len; s++) { const sw = reduced ? 0 : Math.sin(t * 1.3 + k.ph + s * 0.4) * 0.6; x += sw; y -= 1; g.fillStyle = s % 3 ? MINT : INK; g.fillRect(Math.round(x), y, 1, 1); }
  }
}
function drawSurface(g, t) {
  const sy = surfY();
  for (let x = 0; x < W; x += 2) { const y = sy + (reduced ? 0 : Math.round(Math.sin(x / 9 + t * 1.6) * 0.8)); g.fillStyle = INK; g.fillRect(x, y, 2, 1); }
  // the current: chevrons drifting along under the surface
  if (S.cur && !over()) {
    const dir = Math.sign(S.cur), sp = reduced ? 0 : t * 10 * Math.abs(S.cur);
    for (let i = 0; i < 5; i++) {
      const x = Math.round(((i * 83 + sp * dir) % W + W) % W), y = sy + 8 + (i % 2) * 5;
      g.fillStyle = PAPER; for (let k = 0; k < Math.abs(S.cur); k++) { const xx = x + k * 4 * dir; g.fillRect(xx, y, 1, 1); g.fillRect(xx - dir, y - 1, 1, 1); g.fillRect(xx - dir, y + 1, 1, 1); }
    }
  }
}
function drawWeather(g, t) {
  const id = S.ev?.id;
  if (id === 'storm' || id === 'spawn') { g.fillStyle = dither(id === 'storm' ? 8 : 10, INK, null); g.fillRect(0, 0, W, SURF_Y); }
  if (id === 'spawn') { g.fillStyle = PAPER; g.beginPath(); g.arc(90, 20, 7, 0, 7); g.fill(); if (!reduced) for (let i = 0; i < 26; i++) { const x = (i * 53 + t * 4) % W, y = BED_Y - ((t * 12 + i * 37) % (BED_Y - SURF_Y)); g.fillStyle = i % 2 ? PINK : PAPER; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  if (id === 'storm' && !reduced) for (let i = 0; i < 40; i++) { const x = (i * 37 + t * 140) % (W + 40) - 20, y = (i * 23 + t * 260) % SURF_Y; ln(g, x, y, x - 3, y + 6, PAPER); }
  if (id === 'bloom') { g.fillStyle = dither(3, MINT, null); g.fillRect(0, SURF_Y + 1, W, BED_Y - SURF_Y - 1); }
}
function drawWhale(g, dt) {
  if (!whale) return;
  whale.x += dt * (reduced ? 40 : 14);
  g.drawImage(WHALE, Math.round(whale.x), 150);
  if (whale.x > W + 10) whale = null;
}
// The low tide uncovering the top of the cove; the island afterwards.
function drawTide(g) {
  const sy = surfY();
  if (sy <= SURF_Y) return;
  g.fillStyle = PAPER; g.fillRect(0, SURF_Y, W, sy - SURF_Y);
  g.fillStyle = dither(2, THISTLE, null); g.fillRect(0, SURF_Y, W, sy - SURF_Y);
  // wet rock at the sides
  for (let c = 0; c < COLS; c++) { const h = E.ROCK[c]; if (ry(h) < sy) { g.fillStyle = dither(11, INK, THISTLE); g.fillRect(cx(c), Math.max(SURF_Y, ry(h)), CELL, sy - Math.max(SURF_Y, ry(h))); } }
}
function drawIsland(g, t) {
  if (!S.island) return;
  const I = S.island;
  for (let c = I.c; c < I.c + I.w; c++) {
    const y0 = ry(E.islandTop(S, c));
    g.fillStyle = dither(5, INK, MINT); g.fillRect(cx(c), y0, CELL, Math.max(0, SURF_Y + 6 - y0));
    g.fillStyle = INK; g.fillRect(cx(c), y0, CELL, 1);
  }
  const x0 = cx(I.c), yTop = ry(I.top);
  // a flag, a picnic rug, two picnickers, the crab with its board, a gull
  g.fillStyle = INK; g.fillRect(x0 + 10, yTop - 14, 1, 14); g.fillStyle = PINK; g.fillRect(x0 + 11, yTop - 14, 6, 4);
  g.fillStyle = draw.stripes(PINK, PAPER, 2); g.fillRect(x0 + 20, yTop - 2, 12, 2);
  for (const [dx, col] of [[22, THISTLE], [29, PINK]]) { g.fillStyle = col; g.fillRect(x0 + dx, yTop - 7, 3, 5); g.fillStyle = INK; g.fillRect(x0 + dx, yTop - 9, 3, 2); }
  g.drawImage(CRAB, x0 + 40, yTop - CRAB.height);
  if (S.up.hardhat) g.drawImage(HARDHAT, x0 + 41, yTop - CRAB.height - 2);
  g.drawImage(SIGN_ICON, x0 + 48, yTop - 16); word(g, 'SALE', x0 + 50, yTop - 14, PINK);
  const gx = x0 + 4 + (reduced ? 0 : Math.round(Math.sin(t) * 2)); g.fillStyle = PAPER; g.fillRect(gx, yTop - 22, 5, 2); g.fillStyle = INK; g.fillRect(gx, yTop - 23, 1, 1); g.fillRect(gx + 4, yTop - 23, 1, 1);
}

// ---------- Frame ----------
let rateT = 0, lineT = 0, fishSaid = 0, lastRev = -1;
function tick(dt) {
  const o = E.step(S, dt);
  log.step(dt);
  if (o.ev === 'start') eventStarted(o.moved);
  if (o.ev === 'end') renderMarket(true);
  if (o.broker) { sfx.broker(); const [m, q] = o.broker[0]; $('xnote').textContent = `🦦 The otter sold ${fmt(q)} ${E.MATS[m].unit} of ${E.MATS[m].name.toLowerCase()} · ${money(o.broker.reduce((a, x) => a + x[2], 0))}`; }
  for (const d of o.crew) launchCrew(d);
  if (o.cur) pvKey = '';
  if (S.show) showTick(dt);
  reload = Math.max(0, reload - dt);
  stepAnims(dt); parts.step(dt);
  const bx = S.show?.broke ? (cx(S.show.at.c) > W / 2 ? 70 : W - 70) : cx(S.aim);
  bargeX += (bx - bargeX) * Math.min(1, dt * (reduced ? 60 : S.show?.broke ? 1.2 : 10));
  // fish milestones, in the crab's words
  const fl = FISH_LINES.find(([n]) => S.fish >= n && fishSaid < n);
  if (fl) { fishSaid = fl[0]; S.fishSaid = fishSaid; sfx.fishIn(); say(fl[1], true); }
  lineT += dt; if (lineT > 75 && log.since > 40) { lineT = 0; say(pick(IDLE_LINES), true); }
  rateT += dt; incWin.push([S.t, S.earned]); while (incWin.length && S.t - incWin[0][0] > 20) incWin.shift();
  if (rateT > 0.5) { rateT = 0; incRate = incWin.length > 1 ? (S.earned - incWin[0][1]) / Math.max(1, S.t - incWin[0][0]) : 0; renderMarket(S.histT < 0.5); renderDock(); renderShop(); hud(); }
  alert.step(() => S.ev == null);
  if (E.ready(S) && !S.saidReady) { S.saidReady = 1; sfx.alert(); say('Nearly at the surface. A spring low tide is due. Press “Wait for the spring low tide” when you’re ready.'); hud(); }
  if (S.rev !== lastRev) { lastRev = S.rev; hud(); }
}
function drawFrame(t, dt) {
  ctx.imageSmoothingEnabled = false;
  const [sx, sy] = shake.step(dt);
  ctx.save(); ctx.translate(sx, sy);
  ctx.drawImage(background(), 0, 0);
  drawWeather(ctx, t);
  drawTide(ctx);
  drawWhale(ctx, dt);
  const sig = [...hidden].join(',');
  if (!reef || S.rev !== reefRev || sig !== hiddenSig || t - reefAt > 3) rebuildReef(t);
  ctx.drawImage(reef, 0, 0);
  drawKelp(ctx, t);
  drawFish(ctx, t);
  drawFurniture(ctx, t);
  drawAnims(ctx);
  drawIsland(ctx, t);
  parts.draw(ctx);
  drawSurface(ctx, t);
  drawVisitors(ctx, t);
  if (!over()) { drawPreview(ctx, t); drawBarge(ctx, t); }
  if (S.show && S.show.tide < E.TIDE) ctx.drawImage(txt('the tide is going out…', 12), 140, 6);
  ctx.restore();
}

// ---------- Init ----------
async function init() {
  try { await document.fonts.load('700 16px "Pixelify Sans"'); } catch (e) {}
  fishSaid = S.fishSaid || 0;
  clampAim(); bargeX = cx(S.aim);
  if (S.ended && !S.post) end(true);
  else if (S.drops === 0) say('The cove. Pick something on the dock, then tap or drag along the water to aim the barge, and let go to sink it. Life moves in slowly, and the tenants pay rent in kind: sell it at the fish market below. (Keys: arrows aim, Space sinks.)');
  else say(pick(IDLE_LINES), true);
  renderDock(); renderMarket(true); renderShop(); hud();
}
function show() { bgCache = null; reefRev = -1; anims.length = 0; hidden.clear(); dockSig = ''; shop.reset(); exchange.reset(); renderDock(); renderMarket(true); renderShop(); hud(); }
function awayNote(got) {
  if (!got || !(got.cash > 0.5 || got.drops)) return null;
  return `The cove: the tenants paid rent in kind, and the fish market bought it${S.up.otter ? ' through the otter' : ''}: ${money(got.cash)}${got.drops ? `. The crews sank ${got.drops} thing${got.drops > 1 ? 's' : ''}` : ''}.`;
}
const affordable = () => over() ? 0 : cells().filter(canBuy).length;
return {
  id: ID, palette: { ink: INK, paper: PAPER, pink: PINK, mint: MINT, thistle: THISTLE }, stage,
  init, show, tick: dt => { if (!over()) tick(dt); }, draw: drawFrame, musicKey, awayNote, affordable, say,
  showAlert: (title, text, q) => alert.show(title, text, q, { icon: SIGN_ICON }),
  debug: {
    sfx, S: () => S, E,
    // Playtesting: build the reef to just under the surface with the last permit in, ready for the tide.
    toTop() {
      S.lv.permit = 4; S.lv.crane = 3; for (const c of E.CON_IDS) S.con[c] = 1;
      const [lo, hi] = E.plot(S);
      for (let i = 0; i < 400 && E.reefTop(S) < E.READY_TOP; i++) {
        let best = null;
        for (let c = lo; c <= hi; c++) { const p = E.preview(S, 'boiler', c, { free: true }); if (p.ok && (!best || p.top > best.top)) best = { c, top: p.top }; }
        if (!best) break;
        const r = E.drop(S, 'boiler', best.c, { free: true }); if (!r.ok) break; r.obj.g = E.TAU * 3;
      }
      S.saidReady = 0; reefRev = -1; renderShop(); renderDock(); hud();
    },
    drop: (k, c) => { if (k) S.sel = k; if (c != null) S.aim = c; reload = 0; tryDrop(); },
  },
};
}
