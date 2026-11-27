// Polish Your Way to Prosperity: the shop on Pearlwick's promenade. An elderly tortoise who speaks
// only in auction-catalogue lot descriptions judges and mends what the house clearances bring in.
// Turn a thing over; restore it or recycle it; drag its shards into the outline (tap one to turn it);
// a light polish, stopping before the patina goes. The shell (src/app.mjs) owns saving, the frame
// loop and the window; this page builds everything inside the window body it is given.
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import * as E from './economy.mjs';
import { createArt } from './art.mjs';
import { createDraw, line, textSprite } from '../../core/draw.mjs';
import { createParticles, createShake, ease } from '../../core/anim.mjs';
import { tipWire, showTip, hideTip, tipOpenFor, createShop, createLog, createAlert, reduced, pick } from '../../core/ui.mjs';
import { clock } from '../../core/fmt.mjs';

// Walnut ink on old ivory, brass and baize for the accents, a rose-taupe desktop: an antiques shop.
export const PAL = { INK: '#4a3428', PAPER: '#f6efe2', PINK: '#d9a84e', MINT: '#9cc3a2', THISTLE: '#c9b3a8' };
const { INK, PAPER, PINK: BRASS, MINT: BAIZE, THISTLE: TAUPE } = PAL;
const W = E.W, H = E.H, WALL = 104;
export const gns = n => n === 1 ? '1 gn' : (n < 10 ? n.toFixed(1).replace(/\.0$/, '') : Math.round(n).toLocaleString('en-GB')) + ' gns';
const cap = s => s[0].toUpperCase() + s.slice(1);
const an = s => (/^[aeiouéAEIOU]/.test(s) ? 'an ' : 'a ') + s;

export function createPolish(app) {
const S = app.state, ID = app.id;
const $ = id => document.getElementById(`${ID}-${id}`);
const save = () => app.save();
const over = () => S.ended && !S.post;

// ---------- Sound: none yet. Every moment that should make one is named here. ----------
const sfx = Object.fromEntries(['take', 'turn', 'marks', 'restore', 'recycle', 'keep', 'pick', 'drop', 'rotate', 'fit', 'misfit', 'polish', 'strip',
  'shelve', 'offer', 'bell', 'accept', 'expire', 'auction', 'apprentice', 'buy', 'houses', 'unlock', 'alert', 'deny', 'finale', 'touch'].map(k => [k, () => {}]));
const musicKey = () => null;

// ---------- The window body ----------
if (!document.getElementById('pearlwick-style')) {
  const st = document.createElement('style'); st.id = 'pearlwick-style';
  st.textContent = `
  .pw-acts { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; padding: 6px 10px; border-top: 2px solid var(--ink); min-height: 30px; }
  .pw-acts .mac { padding: 5px 10px; }
  .pw-acts .mac[aria-disabled="true"] { opacity: .5; cursor: default; }
  .pw-acts .mac.hot { background: var(--pink); }
  .pw-acts .hint { font-size: 13px; flex: 1 1 160px; }
  #pearlwick-gauge i::after { left: var(--sweet, 66%); }
  #pearlwick-gauge i b { transition: none; }
  #pearlwick-gauge.over i b { background: var(--pink); }
  #pearlwick-xrows { grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); }
  #pearlwick-xrows .xrow { grid-template-columns: minmax(0, 1fr) 66px 46px 84px; }
  #pearlwick-xrows .pw-note { grid-column: 1 / -1; }
  #pearlwick-xrows .xrow canvas { width: 46px; }
  #pearlwick-xrows .xrow.good { background: var(--mint); }
  #pearlwick-stage { cursor: default; }
  .pw-note { font-size: 13px; padding: 4px 8px 6px; }
  @media (max-width: 560px) { #pearlwick-xrows .xrow { grid-template-columns: minmax(0, 1fr) 70px 84px; } #pearlwick-xrows .xrow canvas { display: none; } }`;
  document.head.append(st);
}
app.root.innerHTML = `
  <div class="stagewrap"><canvas class="scene" id="${ID}-stage" width="${W}" height="${H}" tabindex="0"
    aria-label="The shop on Pearlwick promenade. Tap the object on the bench to turn it over, then Restore or Recycle. Drag shards into the outline; tap a shard to turn it. Hold on the mended piece to polish, and stop in time. Keyboard: Space takes, turns over or places; R restores, X recycles; arrow keys pick and turn a shard; hold Space to polish, D when done."></canvas>
    <div class="alert" id="${ID}-alert" role="status" hidden></div></div>
  <div class="status" id="${ID}-status">
    <span class="tipped" id="${ID}-benchBox" tabindex="0" aria-describedby="tip"><b id="${ID}-benchName">the bench</b> · <span id="${ID}-benchNote"></span></span>
    <span class="tipped gauge" id="${ID}-gauge" tabindex="0" aria-describedby="tip"><span>patina</span><i><b id="${ID}-gaugeFill"></b></i><em id="${ID}-gaugeWord">—</em></span>
    <span class="tipped" id="${ID}-boxBox" tabindex="0" aria-describedby="tip">📦 <b id="${ID}-boxN">0</b> in the box</span>
    <span class="tipped" id="${ID}-apprBox" tabindex="0" aria-describedby="tip" hidden>🧢 <b id="${ID}-apprN">0</b> <span id="${ID}-apprNote"></span></span>
    <span class="tipped" id="${ID}-repBox" tabindex="0" aria-describedby="tip">repute <b id="${ID}-rep">☆☆☆☆☆</b></span>
  </div>
  <div class="pw-acts" id="${ID}-acts"></div>
  <div class="market" id="${ID}-xwin" hidden>
    <div class="mhead"><b>The Shop · <span id="${ID}-cash">0 gns</span></b><span class="xnote" id="${ID}-xnote"></span></div>
    <div class="xrows" id="${ID}-xrows"></div>
    <div class="stock" id="${ID}-stock"></div>
  </div>
  <div class="meter" id="${ID}-meter" tabindex="0" aria-describedby="tip">
    <div class="lbl"><span>A quarter of a million guineas: <b id="${ID}-earned">0 gns</b> of 250,000 gns taken</span><span id="${ID}-incRate"></span></div>
    <div class="track"><b id="${ID}-meterFill"></b></div>
    <div class="goalnote" id="${ID}-goalNote" hidden></div>
    <button type="button" class="mac def facebtn" id="${ID}-faceBtn" hidden>Open the Pier Ballroom</button>
  </div>
  <div class="log" id="${ID}-log" aria-live="polite"></div>`;
const section = app.root.closest('section') || app.root.parentElement;
const endEl = document.createElement('section');
endEl.className = 'win ending'; endEl.id = `${ID}-ending`; endEl.hidden = true;
endEl.innerHTML = `<div class="bar"><h2>Read Me</h2></div><div class="body">
  <p>Fourteen pieces, and the last one goes in with a click you feel in your shell. The tortoise steps back. The great mirror of the Pier Ballroom is whole again, gold in every seam, and for the first time in years the ballroom can see itself.</p>
  <p class="sail">LOT 1 · A MIRROR · WHOLE · PROVENANCE: PEARLWICK</p>
  <p>They rehang it that same evening. The band remembers the old tunes. Mrs Fennimore dances with the Colonel; the Misses Pell dance with each other; the very quiet man dances, very quietly, with nobody, and seems content. Everybody who ever made an offer on a teapot is there, and every one of them, sooner or later, touches the mirror, though there is a card beside it that asks them not to.</p>
  <p class="rhyme">“Lot 1. A mirror. Whole. Condition: reflective. Estimate: beyond. Provenance: Pearlwick.”</p>
  <p>Somebody asks whether the reel of string on the shop windowsill is for sale. It is not.</p>
  <p class="stats" id="${ID}-endStats"></p>
  <div class="btns"><button id="${ID}-againBtn" class="endbtn" type="button">Keep restoring</button></div></div>`;
section.append(endEl);
if (app.barRight) app.barRight.innerHTML = `the promenade · <span id="${ID}-tierLbl"></span>`;

// ---------- Drawing ----------
const stage = $('stage'), ctx = stage.getContext('2d');
const draw = createDraw(ctx);
const dither = (lv, c = INK, bg = null) => draw.dither(lv, c, bg);
const ln = (g, a, b, c, d, col = INK, w = 1) => line(g, a, b, c, d, col, w);
const txt = (s, size, col = INK) => textSprite(s, size, col);
const label = (g, s, cx, y, size = 10) => { const sp = txt(s, size); const x = Math.round(Math.max(2, Math.min(W - sp.width - 2, cx - sp.width / 2))); g.fillStyle = PAPER; g.fillRect(x - 3, y - 1, sp.width + 6, sp.height + 1); box(g, x - 3, y - 1, sp.width + 6, sp.height + 1, null); g.drawImage(sp, x, y); };
const parts = createParticles(), shake = createShake();
const art = createArt(PAL);
const box = (g, x, y, w, h, fill, edge = INK) => { if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); } g.fillStyle = edge; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); };

const WIN = { x: 6, y: 10, w: 94, h: 74 }, DOOR = { x: 336, y: 10, w: 56, h: 94 };
const SHELF_Y = [38, 67, 96], SLOT0 = 130, SLOT_W = 24;
const slotPos = k => ({ x: SLOT0 + (k % 8) * SLOT_W + 11, y: SHELF_Y[Math.floor(k / 8)] });
const BOX = { x: 4, y: 156, w: 40, h: 36 };
const TORT = { x: 46, y: 112 };

// The shop, behind everything: wall, window frame, shelving, door, counter, mat.
let bgCache = null, bgKey = '';
function background() {
  const key = [E.shelfCap(S), S.tier, S.up.sign, S.contacts, S.up.lamp, S.up.turntable].join('|');
  if (bgCache && key === bgKey) return bgCache;
  bgKey = key;
  const c = Sprites.canvas(W, H), g = c.getContext('2d');
  // wallpaper: stripes of taupe
  g.fillStyle = PAPER; g.fillRect(0, 0, W, WALL);
  for (let x = 0; x < W; x += 12) { g.fillStyle = dither(3, TAUPE); g.fillRect(x, 0, 6, WALL); }
  g.fillStyle = dither(6, INK); g.fillRect(0, WALL - 8, W, 8);
  // window frame (the view itself is drawn every frame)
  box(g, WIN.x - 3, WIN.y - 3, WIN.w + 6, WIN.h + 6, TAUPE); g.fillStyle = INK; g.fillRect(WIN.x - 4, WIN.y + WIN.h + 2, WIN.w + 8, 3);
  // shelving: one board per row of eight
  const rows = Math.ceil(E.shelfCap(S) / 8);
  for (let r = 0; r < rows; r++) {
    const y = SHELF_Y[r], n = Math.min(8, E.shelfCap(S) - r * 8), x1 = SLOT0 + n * SLOT_W + 2;
    g.fillStyle = BRASS; g.fillRect(SLOT0 - 2, y, x1 - SLOT0 + 2, 3); g.fillStyle = INK; g.fillRect(SLOT0 - 2, y + 3, x1 - SLOT0 + 2, 1); g.fillRect(SLOT0 - 2, y, x1 - SLOT0 + 2, 1);
    g.fillRect(SLOT0, y + 4, 2, 3); g.fillRect(x1 - 4, y + 4, 2, 3);
  }
  // the cork board of calling cards (clearance contacts)
  box(g, 104, 22, 18, 46, BRASS); g.fillStyle = dither(5, INK); g.fillRect(105, 23, 16, 44);
  for (let i = 0; i < Math.min(9, S.contacts); i++) { const x = 106 + (i % 2) * 6, y = 25 + Math.floor(i / 2) * 9; g.fillStyle = PAPER; g.fillRect(x, y, 8, 6); g.fillStyle = INK; g.fillRect(x, y, 8, 1); g.fillRect(x + 1, y + 3, 5, 1); }
  // door
  box(g, DOOR.x, DOOR.y, DOOR.w, DOOR.h, TAUPE);
  box(g, DOOR.x + 6, DOOR.y + 6, DOOR.w - 12, 40, PAPER);
  box(g, DOOR.x + 6, DOOR.y + 52, DOOR.w - 12, 34, null); g.fillStyle = dither(4, INK); g.fillRect(DOOR.x + 7, DOOR.y + 53, DOOR.w - 14, 32);
  g.fillStyle = BRASS; g.fillRect(DOOR.x + 6, DOOR.y + 58, 4, 3);
  // the gilt sign
  if (S.up.sign) { const sp = txt('ANTIQUES & RESTORATIONS', 8, BRASS); box(g, 228 - (sp.width >> 1) - 4, 1, sp.width + 8, 13, INK); g.drawImage(sp, 228 - (sp.width >> 1), 2); }
  // the counter and the baize mat
  g.fillStyle = TAUPE; g.fillRect(0, WALL, W, H - WALL);
  for (let y = WALL + 4; y < H; y += 7) { g.fillStyle = dither(4, INK); g.fillRect(0, y, 120, 1); }
  g.fillStyle = INK; g.fillRect(0, WALL, W, 2); g.fillStyle = BRASS; g.fillRect(0, WALL + 2, W, 2);
  const M = E.BENCH;
  g.fillStyle = dither(5, INK, BAIZE); g.fillRect(M.x, M.y, M.w, M.h);
  g.fillStyle = BAIZE; g.fillRect(M.x + 3, M.y + 3, M.w - 6, M.h - 6);
  box(g, M.x, M.y, M.w, M.h, null);
  if (S.up.turntable) { g.fillStyle = dither(8, INK, PAPER); g.beginPath(); g.ellipse(M.ox, M.oy + 4, 64, 60, 0, 0, 7); g.fill(); g.fillStyle = BAIZE; g.beginPath(); g.ellipse(M.ox, M.oy + 4, 60, 56, 0, 0, 7); g.fill(); art.ring(g, M.ox, M.oy + 4, 58, INK); }
  // the apprentices' end of the bench
  g.fillStyle = INK; g.fillRect(2, 206, 118, 1); g.fillStyle = dither(3, INK); g.fillRect(2, 207, 118, 50);
  return (bgCache = c);
}

// The view from the window: the promenade, the sea, the pier and its shut ballroom. Day into dusk.
function drawWindow(g, t) {
  const f = S.dayT / E.DAY, dusk = f > 0.78, night = f > 0.93;
  const { x, y, w, h } = WIN;
  g.fillStyle = PAPER; g.fillRect(x, y, w, h);
  g.fillStyle = night ? dither(11, INK, TAUPE) : dusk ? dither(6, BRASS, PAPER) : dither(2, TAUPE); g.fillRect(x, y, w, 40);
  // sun or moon
  const sx = x + 10 + f * (w - 20), sy = y + 10 + Math.abs(f - 0.5) * 34;
  g.fillStyle = night ? PAPER : BRASS; g.beginPath(); g.arc(Math.round(sx), Math.round(sy), 4, 0, 7); g.fill();
  // sea
  g.fillStyle = dither(night ? 12 : 6, INK, BAIZE); g.fillRect(x, y + 40, w, 22);
  for (let i = 0; i < 6; i++) { const wx = x + ((i * 17 + (reduced ? 0 : t * 4)) % w); ln(g, wx, y + 46 + (i % 3) * 5, wx + 3, y + 45 + (i % 3) * 5, PAPER); }
  // the pier, and the ballroom at its end
  g.fillStyle = INK; g.fillRect(x + 30, y + 44, w - 30, 2); for (let px = x + 32; px < x + w; px += 6) g.fillRect(px, y + 46, 1, 8);
  const bx = x + 64, by = y + 30;
  g.fillStyle = S.ended ? BRASS : PAPER; g.fillRect(bx, by, 22, 14); box(g, bx, by, 22, 14, null);
  g.fillStyle = INK; g.beginPath(); g.arc(bx + 11, by, 8, Math.PI, 0); g.fill(); g.fillRect(bx + 10, by - 12, 1, 4);
  const lit = S.ended || (E.ready(S) && Math.sin(t * 3) > 0) || S.show;
  for (let i = 0; i < 3; i++) { g.fillStyle = lit ? BRASS : INK; g.fillRect(bx + 3 + i * 7, by + 4, 3, 5); }
  // promenade rail
  g.fillStyle = PAPER; g.fillRect(x, y + 62, w, h - 62); g.fillStyle = INK; g.fillRect(x, y + 62, w, 1);
  for (let px = x + 2; px < x + w; px += 5) g.fillRect(px, y + 63, 1, 5); g.fillRect(x, y + 66, w, 1);
  // mullions
  g.fillStyle = INK; g.fillRect(x + (w >> 1), y, 2, h); g.fillRect(x, y + 36, w, 2);
  // the sill: telescope, window display, a reel of string
  const sill = y + h + 1;
  if (S.up.telescope) { ln(g, x + 60, sill - 4, x + 80, sill - 10, BRASS, 3); ln(g, x + 66, sill, x + 70, sill - 6, INK); }
  if (S.up.window) { g.fillStyle = dither(8, INK, BRASS); g.fillRect(x + 8, sill - 5, 22, 5); const best = S.shelf.slice().sort((a, b) => b.value - a.value)[0]; if (best) { const m = art.mini(best.kind); g.drawImage(m, x + 19 - (m.width >> 1), sill - 5 - m.height); } }
  if (S.string) { g.fillStyle = BRASS; g.fillRect(x + 40, sill - 6, 6, 6); g.fillStyle = INK; g.fillRect(x + 40, sill - 6, 6, 1); g.fillRect(x + 40, sill - 1, 6, 1); g.fillRect(x + 40, sill - 4, 6, 1); }
}

// The shelf: every restored piece, waiting for a collector.
const flying = new Set();
function drawShelf(g, t) {
  const offered = new Set(S.offers.flatMap(o => o.pieces));
  S.shelf.forEach((pc, k) => {
    if (flying.has(pc.id) || k >= 24) return;
    const m = art.mini(pc.kind), p = slotPos(k);
    g.drawImage(m, Math.round(p.x - m.width / 2), p.y - m.height);
    if (pc.set) { g.fillStyle = BRASS; g.fillRect(p.x - 2, p.y + 4, 5, 3); g.fillStyle = INK; g.fillRect(p.x - 2, p.y + 4, 5, 1); }
    if (offered.has(pc.id)) { const bob = reduced ? 0 : Math.round(Math.sin(t * 5 + k) * 1); g.fillStyle = PAPER; g.fillRect(p.x + 4, p.y - 26 + bob, 7, 5); box(g, p.x + 4, p.y - 26 + bob, 7, 5, null); ln(g, p.x + 4, p.y - 21 + bob, p.x + 1, p.y - 18 + bob); }
  });
  if (S.up.touch) {
    const x = SLOT0 - 22, y = SHELF_Y[0] - 14, wob = touchT > 0 && !reduced ? Math.round(Math.sin(touchT * 30) * 2) : 0;
    g.fillStyle = PAPER; g.fillRect(x + wob, y, 18, 12); box(g, x + wob, y, 18, 12, null); g.fillStyle = INK; for (let i = 0; i < 3; i++) g.fillRect(x + 3 + wob, y + 3 + i * 3, 12 - i * 3, 1);
  }
}
let touchT = 0;
// Bought things on the walls, the counter, the tortoise. The picture is the payoff.
function drawProps(g, t) {
  if (S.up.bell) { const sw = bellT > 0 && !reduced ? Math.round(Math.sin(bellT * 24) * 2) : 0; ln(g, DOOR.x + 28, DOOR.y - 6, DOOR.x + 28 + sw, DOOR.y - 2); g.drawImage(art.BELL, DOOR.x + 25 + sw, DOOR.y - 3); }
  if (S.lv.auction) { box(g, DOOR.x + 9, DOOR.y + 56, 38, 24, PAPER); g.drawImage(txt('AUCTION', 8), DOOR.x + 11, DOOR.y + 57); g.drawImage(txt('AT DUSK', 8), DOOR.x + 11, DOOR.y + 67); }
  if (S.up.aspidistra) { const x = 320, y = WALL - 2; g.fillStyle = BRASS; g.fillRect(x, y - 8, 10, 8); box(g, x, y - 8, 10, 8, null); g.fillStyle = INK; for (const [dx, dy] of [[-6, -20], [-2, -24], [3, -26], [8, -22], [13, -17]]) ln(g, x + 5, y - 8, x + 5 + dx, y - 8 + dy, INK); g.fillStyle = BAIZE; for (const [dx, dy] of [[-5, -18], [-1, -21], [3, -23], [7, -19], [11, -15]]) g.fillRect(x + 5 + dx, y - 8 + dy, 3, 3); }
  if (S.up.cardindex) { g.fillStyle = PAPER; g.fillRect(4, 132, 24, 14); box(g, 4, 132, 24, 14, null); g.fillStyle = INK; for (let i = 0; i < 5; i++) g.fillRect(7 + i * 4, 128 + (i % 2), 2, 5); }
  if (S.up.manual) { g.fillStyle = INK; g.fillRect(96, 196, 20, 8); g.fillStyle = BRASS; g.fillRect(98, 197, 16, 1); g.fillRect(98, 202, 16, 1); }
  // glue pot on the mat, labelled by level
  if (S.lv.glue) { const x = 128, y = 240; g.fillStyle = PAPER; g.fillRect(x, y, 12, 12); box(g, x, y, 12, 12, null); g.fillStyle = BRASS; g.fillRect(x + 2, y + 4, 8, 4); g.fillStyle = INK; g.fillRect(x + 5, y - 4, 2, 4); g.drawImage(txt('HFM'[S.lv.glue - 1], 7), x + 3, y + 2); }
  if (S.up.chamois) { g.fillStyle = BRASS; g.fillRect(378, 240, 14, 10); g.fillStyle = dither(4, INK); g.fillRect(378, 240, 14, 10); box(g, 378, 240, 14, 10, null); }
  if (S.up.lamp && !S.show) {
    // clamped to the mat's far corner: two arms and a brass shade, angled down at the work
    g.fillStyle = dither(2, PAPER); g.beginPath(); g.moveTo(318, 132); g.lineTo(330, 128); g.lineTo(300, 236); g.lineTo(214, 226); g.closePath(); g.fill();
    g.fillStyle = INK; g.fillRect(386, 110, 8, 4); ln(g, 390, 112, 372, 120, INK, 2); ln(g, 372, 120, 342, 116, INK, 2);
    g.fillStyle = INK; g.beginPath(); g.arc(372, 120, 2, 0, 7); g.fill();
    g.fillStyle = BRASS; g.beginPath(); g.moveTo(340, 112); g.lineTo(346, 120); g.lineTo(330, 134); g.lineTo(316, 128); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
  }
}
let bellT = 0;

// The tortoise, at the left end of the bench. Blinks. Wears what it has been given.
let blinkT = 3;
function drawTortoise(g, t) {
  const T = Sprites.scaleUp(art.TORTOISE, 2);
  const bob = reduced ? 0 : Math.round(Math.sin(t * 1.3) * 1);
  g.drawImage(T, TORT.x, TORT.y + bob);
  blinkT -= 1 / 60;
  if (blinkT < 0.12 && blinkT > 0) { g.fillStyle = PAPER; g.fillRect(TORT.x + 62, TORT.y + bob + 14, 2, 2); g.fillStyle = INK; g.fillRect(TORT.x + 61, TORT.y + bob + 15, 4, 1); }
  if (blinkT <= 0) blinkT = 2 + Math.random() * 4;
  // spectacles (always), loupe (bought)
  if (S.up.loupe) g.drawImage(Sprites.scaleUp(art.LOUPE, 2), TORT.x + 58, TORT.y + 10 + bob);
  else { art.ring(g, TORT.x + 63, TORT.y + 15 + bob, 4, INK); ln(g, TORT.x + 58, TORT.y + 14 + bob, TORT.x + 55, TORT.y + 12 + bob); }
  if (S.up.cosy) g.drawImage(Sprites.scaleUp(art.COSY, 2), TORT.x + 52, TORT.y - 2 + bob);
}
// The clearance box.
function drawBox(g, t) {
  const n = S.box.length;
  for (let i = Math.min(2, n) - 1; i >= 0; i--) { const m = art.mini(S.box[i].kind); g.drawImage(m, BOX.x + 6 + i * 14, BOX.y - m.height + 8); }
  g.fillStyle = BRASS; g.fillRect(BOX.x, BOX.y + 6, BOX.w, BOX.h - 6); box(g, BOX.x, BOX.y + 6, BOX.w, BOX.h - 6, null);
  g.fillStyle = INK; g.fillRect(BOX.x, BOX.y + 16, BOX.w, 1); g.fillRect(BOX.x, BOX.y + 26, BOX.w, 1);
  g.drawImage(txt(['BUNGALOW', 'VILLA', 'RECTORY', 'MANOR', 'THE HALL'][S.tier], 7), BOX.x + 2, BOX.y + 7);
  g.drawImage(txt(`${n}`, 10), BOX.x + 15, BOX.y + 17);
  if (!S.bench && n && !over() && !reduced && Math.sin(t * 6) > 0) { g.fillStyle = INK; g.fillRect(BOX.x + BOX.w + 2, BOX.y + 16, 3, 3); }
}
// The apprentices, in flat caps, at their end of the bench.
function drawApprentices(g, t) {
  const n = S.appr, A = Sprites.scaleUp(art.APPRENTICE, 2);
  for (let i = 0; i < Math.min(6, n); i++) {
    const x = 6 + (i % 3) * 38, y = 212 + Math.floor(i / 3) * 22, j = S.jobs[i];
    const bob = j?.o && !reduced ? Math.round(Math.abs(Math.sin(t * 4 + i)) * 1) : 0;
    g.drawImage(A, x, y + bob); g.drawImage(Sprites.scaleUp(art.CAP, 2), x + 4, y - 2 + bob);
    if (j?.o) {
      const m = art.mini(j.o.kind); g.drawImage(m, x + 26, y + 12 - m.height + 6, Math.min(m.width, 10), Math.min(m.height, 12));
      g.fillStyle = PAPER; g.fillRect(x + 2, y + 13, 22, 3); g.fillStyle = INK; g.fillRect(x + 2, y + 13, Math.round(22 * Math.min(1, j.t / j.dur)), 3); box(g, x + 2, y + 13, 22, 3, null);
    }
  }
}

// ---------- The bench: one object at a time ----------
let slide = null;      // the object sliding out of the box onto the mat
let flip = null;       // turning it over: { t, dur }
let recycleAnim = null, flights = [], floaters = [];
const vstate = new Map();   // per object: each shard's drawn position and angle
let sel = 0, kbMode = false;
const L = o => E.layout(o);
function vis(o, i) {
  let arr = vstate.get(o.id);
  if (!arr) { arr = []; vstate.set(o.id, arr); if (vstate.size > 6) vstate.delete(vstate.keys().next().value); }
  if (!arr[i]) { const s = o.shards[i], tg = E.target(o, s); arr[i] = { x: o.phase === 'fit' && !s.p ? tg.x : s.x, y: o.phase === 'fit' && !s.p ? tg.y : s.y, a: s.rot * Math.PI / 2, ta: s.rot * Math.PI / 2 }; }
  return arr[i];
}
const rotXY = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// Put a resting shard's middle where its slot is (the rules only know its anchor), inside the mat.
function settle(o, i, cx, cy) {
  const s = o.shards[i], P = art.shards(o).pieces[i], a = s.rot * Math.PI / 2;
  const [dx, dy] = rotXY(P.w / 2 - P.ax, P.h / 2 - P.ay, a);
  const hw = (s.rot % 2 ? P.h : P.w) / 2, hh = (s.rot % 2 ? P.w : P.h) / 2;
  const box_ = o.finale ? { x: 2, y: 4, w: W - 4, h: H - 8 } : { x: E.BENCH.x + 2, y: E.BENCH.y + 2, w: E.BENCH.w - 4, h: E.BENCH.h - 4 };
  cx = Math.max(box_.x + hw, Math.min(box_.x + box_.w - hw, cx)); cy = Math.max(box_.y + hh, Math.min(box_.y + box_.h - hh, cy));
  s.x = Math.round(cx - dx); s.y = Math.round(cy - dy);
}
function settleAll(o) {
  if (o.phase !== 'fit') return;
  o.shards.forEach((s, i) => { if (s.fit) return; if (!s.p || s.back) { const sl = E.slotOf(o, i); settle(o, i, sl.x, sl.y); s.p = 1; delete s.back; } });
}
const shardCenter = (o, i) => { const s = o.shards[i], P = art.shards(o).pieces[i], [dx, dy] = rotXY(P.w / 2 - P.ax, P.h / 2 - P.ay, s.rot * Math.PI / 2); return [s.x + dx, s.y + dy]; };
function hitShard(o, px, py, tol) {
  const SS = art.shards(o);
  const order = drawOrder(o);
  for (let k = order.length - 1; k >= 0; k--) {
    const i = order[k], s = o.shards[i]; if (s.fit) continue;
    const v = vis(o, i), P = SS.pieces[i];
    const [lx0, ly0] = rotXY(px - v.x, py - v.y, -v.a), lx = Math.round(lx0 + P.ax), ly = Math.round(ly0 + P.ay);
    for (let dy = -tol; dy <= tol; dy += 2) for (let dx = -tol; dx <= tol; dx += 2) {
      const x = lx + dx, y = ly + dy;
      if (x >= 0 && y >= 0 && x < P.w && y < P.h && P.mask[y * P.w + x]) return i;
    }
  }
  return -1;
}
let order_ = { id: null, list: [] };
function drawOrder(o) {
  if (order_.id !== o.id || order_.list.length !== o.shards.length) order_ = { id: o.id, list: o.shards.map((_, i) => i) };
  return order_.list;
}
const toTop = (o, i) => { const l = drawOrder(o); const k = l.indexOf(i); if (k >= 0) { l.splice(k, 1); l.push(i); } };
function objRect(o) { const K = E.KINDS[o.kind], l = L(o); return { x: l.ox - K.w / 2, y: l.oy - K.h / 2, w: K.w, h: K.h }; }

function drawBench(g, t, dt) {
  const o = S.bench;
  if (!o) {
    if (!S.box.length && !over()) label(g, 'waiting for the carter…', E.BENCH.ox, 176, 12);
    else if (!over()) label(g, 'tap the box for the next thing', E.BENCH.ox, 178);
    return;
  }
  const r = objRect(o), SS = art.shards(o);
  if (o.phase === 'arrive' || o.phase === 'judged') {
    let x = r.x, y = r.y, sc = 1, under = false;
    if (slide) { slide.t += dt; const u = ease.out(Math.min(1, slide.t / 0.45)); x = BOX.x + 20 + (r.x - BOX.x - 20) * u; y = BOX.y - 20 + (r.y - BOX.y + 20) * u; sc = 0.3 + 0.7 * u; if (u >= 1) slide = null; }
    if (flip) {
      flip.t += dt; const u = flip.t / flip.dur;
      // over (40%), read the marks (40%), back (20%)
      if (u < 0.4) { sc = Math.cos(u / 0.4 * Math.PI); under = sc < 0; } else if (u < 0.8) { sc = -1; under = true; } else { sc = -Math.cos((u - 0.8) / 0.2 * Math.PI); under = sc < 0; }
      if (u >= 1) { flip = null; appraised(); }
    }
    const img = under ? art.underside(o) : (o.seeds?.length ? SS.cracked : SS.art);
    g.save(); g.translate(Math.round(x + r.w / 2), Math.round(y + r.h / 2));
    if (slide) g.scale(sc, sc); else if (flip) g.scale(1, Math.abs(sc) < 0.05 ? 0.05 : Math.abs(sc));
    g.drawImage(img, -r.w / 2, -r.h / 2); g.restore();
    if (o.phase === 'judged' && !flip && !slide) drawTicket(g, o);
    if (o.phase === 'arrive' && !flip && !slide && !over()) label(g, o.seeds?.length ? `in ${o.n} pieces · tap to turn it over` : 'tap to turn it over', E.BENCH.ox, E.BENCH.y + E.BENCH.h - 17);
    return;
  }
  if (o.phase === 'fit') {
    settleAll(o);
    // the outline where it goes
    g.drawImage(S.up.lamp ? SS.ghostLamp : SS.ghost, Math.round(r.x), Math.round(r.y));
    const order = drawOrder(o);
    for (const i of [...o.shards.keys()].filter(i => o.shards[i].fit)) drawShard(g, o, i, t, dt);
    for (const i of order) if (!o.shards[i].fit && !(drag && drag.i === i)) drawShard(g, o, i, t, dt);
    if (drag && !o.shards[drag.i].fit) drawShard(g, o, drag.i, t, dt);
    if (kbMode) { const i = nextUnfit(o, 0, sel); if (i >= 0) { const [cx, cy] = shardCenter(o, i); const v = vis(o, i); const P = SS.pieces[i]; const rr = Math.max(P.w, P.h) / 2 + 3; for (let a = 0; a < 32; a++) { if (a % 2) continue; const th = a / 32 * Math.PI * 2; g.fillStyle = INK; g.fillRect(Math.round(cx + (v.x - o.shards[i].x) + Math.cos(th) * rr), Math.round(cy + (v.y - o.shards[i].y) + Math.sin(th) * rr), 2, 2); } } }
    return;
  }
  if (o.phase === 'polish') {
    const f = E.finish(o, S);
    g.drawImage(SS.mended, Math.round(r.x), Math.round(r.y));
    // stripped patina: the piece goes pale and flat
    if (f.patina < 0.999) {
      const c = tmp(r.w, r.h), tg = c.getContext('2d'); tg.clearRect(0, 0, r.w, r.h); tg.drawImage(SS.mended, 0, 0);
      tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = dither(Math.round((1 - f.patina) * 12), PAPER); tg.fillRect(0, 0, r.w, r.h); tg.globalCompositeOperation = 'source-over';
      g.drawImage(c, Math.round(r.x), Math.round(r.y));
    }
    // shine: glints that come and go
    if (!reduced) for (let k = 0; k < Math.round(f.shine * 5); k++) { const ph = (t * 1.5 + k * 0.37) % 1; if (ph > 0.5) continue; const gx = r.x + ((k * 37 + 11) % r.w), gy = r.y + ((k * 53 + 7) % r.h); if (!SS.art.ins[Math.floor(gy - r.y) * r.w + Math.floor(gx - r.x)]) continue; g.fillStyle = PAPER; const s2 = Math.round((0.5 - Math.abs(ph - 0.25)) * 8); g.fillRect(Math.round(gx) - s2, Math.round(gy), s2 * 2 + 1, 1); g.fillRect(Math.round(gx), Math.round(gy) - s2, 1, s2 * 2 + 1); }
    if (polishing()) {
      const a = t * 9, cx = r.x + r.w / 2 + Math.cos(a) * r.w * 0.22, cy = r.y + r.h / 2 + Math.sin(a) * r.h * 0.18;
      g.drawImage(Sprites.scaleUp(art.CLOTH, 2), Math.round(cx - 8), Math.round(cy - 5));
      if (f.patina < 0.98 && Math.random() < 0.5) parts.emit(1, cx, cy + 4, { color: INK, speed: 20, life: 0.5, gravity: 60 });
    }
    if (!over()) label(g, polishing() ? (f.patina < 0.98 ? 'too much! the patina is going' : 'polishing…') : 'hold to polish · stop at the line', L(o).ox, Math.min(H - 15, Math.round(r.y + r.h + 4)));
  }
}
let tmpC = null;
const tmp = (w, h) => { if (!tmpC || tmpC.width < w || tmpC.height < h) tmpC = Sprites.canvas(Math.max(w, tmpC?.width || 0), Math.max(h, tmpC?.height || 0)); return tmpC; };
function drawShard(g, o, i, t, dt) {
  const s = o.shards[i], v = vis(o, i), P = art.shards(o).pieces[i];
  const dragging = drag && drag.i === i;
  if (dragging) { v.x = s.x; v.y = s.y; }
  else { const k = reduced ? 1 : 1 - Math.pow(0.0001, dt); v.x += (s.x - v.x) * k; v.y += (s.y - v.y) * k; }
  const want = s.rot * Math.PI / 2, diff = ((want - v.ta) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  if (diff > 0.01 && diff < Math.PI * 2 - 0.01) v.ta += diff;
  v.a = reduced ? v.ta : v.a + (v.ta - v.a) * (1 - Math.pow(0.00005, dt));
  const a = Math.abs(v.a - v.ta) < 0.02 ? v.ta : v.a;
  g.save(); g.translate(Math.round(v.x), Math.round(v.y)); g.rotate(a);
  if (dragging) { g.fillStyle = dither(6, INK); g.fillRect(-P.ax + 3, -P.ay + 3, P.w, P.h); }
  g.drawImage(P.c, -P.ax, -P.ay);
  // the loupe shows each shard's mark on its top edge: which way up it goes
  if (S.up.loupe && !s.fit) { g.fillStyle = BRASS; g.fillRect(P.top[0] - P.ax - 1, P.top[1] - P.ay + 1, 3, 2); g.fillStyle = INK; g.fillRect(P.top[0] - P.ax, P.top[1] - P.ay + 1, 1, 1); }
  g.restore();
}
// The lot ticket: what turning it over told us.
function drawTicket(g, o) {
  const x = 326, y = 114, w = 68;
  const K = E.KINDS[o.kind];
  const lines = K.special ? ['LOT 0', 'string, reel', 'unopened', 'very good', 'not for sale'] :
    [`LOT ${o.lot}`, o.maker.slice(0, 13), o.era, o.rarity === 'a reproduction' ? 'REPRODUCTION' : o.rarity, o.plate ? 'silver plate' : `cond. ${Math.round(o.cond * 100)}%`, `est ${gns(E.estValue(S, o))}`, `scrap ${gns(E.scrapValue(S, o))}`];
  const h = 8 + lines.length * 11;
  g.fillStyle = dither(6, INK); g.fillRect(x + 3, y + 3, w, h);
  g.fillStyle = PAPER; g.fillRect(x, y, w, h); box(g, x, y, w, h, null);
  g.fillStyle = INK; g.beginPath(); g.arc(x + 6, y + 6, 2, 0, 7); g.fill();
  lines.forEach((l, i) => g.drawImage(txt(l, 8, i === 0 ? INK : INK), x + (i === 0 ? 12 : 4), y + 2 + i * 11));
}

// ---------- The finale: the Pier Ballroom ----------
function drawBallroom(g, t) {
  g.fillStyle = TAUPE; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 14) { g.fillStyle = dither(5, INK); g.fillRect(x, 0, 7, 226); }
  // the alcove where the mirror hangs
  g.fillStyle = PAPER; g.fillRect(116, 40, 168, 186); g.beginPath(); g.arc(200, 44, 84, Math.PI, 0); g.fill();
  g.fillStyle = dither(2, TAUPE); g.fillRect(116, 40, 168, 186);
  g.fillStyle = INK; g.fillRect(115, 40, 1, 186); g.fillRect(284, 40, 1, 186); art.ring(g, 200, 44, 85, INK);
  g.fillStyle = TAUPE; g.fillRect(110, 40, 6, 186); g.fillRect(285, 40, 6, 186);
  // tall windows onto the sea
  for (const x of [14, 344]) { g.fillStyle = dither(5, INK, BAIZE); g.fillRect(x, 20, 40, 120); box(g, x, 20, 40, 120, null); g.fillStyle = INK; g.fillRect(x + 19, 20, 2, 120); g.beginPath(); g.arc(x + 20, 20, 20, Math.PI, 0); g.fill(); g.fillStyle = dither(5, INK, BAIZE); g.beginPath(); g.arc(x + 20, 20, 17, Math.PI, 0); g.fill(); }
  // the chandelier, waiting
  ln(g, 200, 0, 200, 14, BRASS); for (let i = -3; i <= 3; i++) { g.fillStyle = BRASS; g.fillRect(200 + i * 8, 16 + Math.abs(i) * 2, 3, 4); }
  // the floor
  g.fillStyle = dither(4, INK, BRASS); g.fillRect(0, 226, W, 34);
  for (let x = 0; x < W; x += 16) ln(g, x, 226, x - 20, H, INK);
  g.fillStyle = INK; g.fillRect(0, 226, W, 1);
}
function drawEnding(g, t) {
  drawBallroom(g, t);
  const K = E.KINDS.ballroom, x = 200 - K.w / 2, y = 132 - K.h / 2;
  const fin = S.bench?.finale ? S.bench : null;
  const o = fin || { id: 'end', kind: 'ballroom', seeds: S.mirrorSeeds || [] };
  g.drawImage(o.seeds.length ? art.shards(o).mended : art.paint('ballroom'), Math.round(x), Math.round(y));
  // dancers, two by two
  for (let i = 0; i < 6; i++) {
    const ph = t * 1.6 + i * 1.1, dx = reduced ? 0 : Math.round(Math.sin(ph) * 6), dy = reduced ? 0 : Math.round(Math.abs(Math.cos(ph)) * 2);
    const bx = [24, 70, 300, 348, 120, 262][i], by = 204 + (i > 3 ? 12 : 0);
    const C2 = Sprites.scaleUp(art.COLLECTOR, 2);
    g.drawImage(C2, bx + dx - 6, by - dy - 10); g.drawImage(C2, bx + 10 + dx - 6, by - dy - 10);
  }
  g.drawImage(Sprites.scaleUp(art.TORTOISE, 2), 164, 206);
  if (!reduced && Math.random() < 0.3) parts.emit(1, 200 + (Math.random() - 0.5) * K.w, 132 + (Math.random() - 0.5) * K.h, { color: PAPER, speed: 6, life: 0.6, gravity: 0 });
}

// ---------- Input: tap, hold and drag, for mouse and touch alike ----------
const ptr = { down: false, x: 0, y: 0, polish: false, touch: false };
let drag = null, keyHold = false, actHold = false;
const polishing = () => !!S.bench && S.bench.phase === 'polish' && (ptr.polish || keyHold || actHold) && !over();
function toStage(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
for (const ev of ['touchstart', 'touchmove']) stage.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
stage.addEventListener('contextmenu', e => { e.preventDefault(); if (drag && S.bench) turnShard(S.bench, drag.i); });
stage.addEventListener('selectstart', e => e.preventDefault());
const inRect = (x, y, r, pad = 0) => x >= r.x - pad && y >= r.y - pad && x <= r.x + r.w + pad && y <= r.y + r.h + pad;
stage.addEventListener('pointerdown', e => {
  e.preventDefault(); stage.setPointerCapture(e.pointerId); kbMode = false;
  const [x, y] = toStage(e); Object.assign(ptr, { down: true, x, y, touch: e.pointerType !== 'mouse' });
  if (over() || e.button > 0) return;
  const o = S.bench;
  if (o?.phase === 'fit') {
    const i = hitShard(o, x, y, ptr.touch ? 7 : 3);
    if (i >= 0) { const s = o.shards[i]; drag = { i, ox: s.x - x, oy: s.y - y, sx: x, sy: y, t0: performance.now(), moved: false }; toTop(o, i); sfx.pick(); }
    return;
  }
  if (o?.phase === 'polish') { if (inRect(x, y, objRect(o), 10)) { ptr.polish = true; sfx.polish(); } return; }
  if (o?.phase === 'arrive' && inRect(x, y, objRect(o), 6)) { startAppraise(); return; }
  if (!o && inRect(x, y, BOX, 8)) { takeNext(); return; }
  if (!o && inRect(x, y, E.BENCH) && S.box.length) { takeNext(); return; }
  // the shelf: tap a piece to read its lot
  for (let k = 0; k < S.shelf.length; k++) { const p = slotPos(k); if (Math.abs(x - p.x) < 11 && y > p.y - 24 && y < p.y + 3) { const pc = S.shelf[k]; say(shelfLot(pc), true); return; } }
  if (S.up.touch && x >= SLOT0 - 24 && x <= SLOT0 - 2 && y >= SHELF_Y[0] - 16 && y <= SHELF_Y[0]) { touchSign(); return; }
});
stage.addEventListener('pointermove', e => {
  const [x, y] = toStage(e); ptr.x = x; ptr.y = y;
  if (!drag || !S.bench || S.bench.phase !== 'fit') return;
  const s = S.bench.shards[drag.i];
  if (Math.hypot(x - drag.sx, y - drag.sy) > 4) drag.moved = true;
  if (drag.moved) { s.x = Math.max(0, Math.min(W, x + drag.ox)); s.y = Math.max(0, Math.min(H, y + drag.oy)); }
});
function up() {
  ptr.down = false; ptr.polish = false;
  if (!drag) return;
  const d = drag; drag = null;
  const o = S.bench; if (!o || o.phase !== 'fit') return;
  if (!d.moved && performance.now() - d.t0 < 450) { turnShard(o, d.i); return; }
  dropShard(o, d.i);
}
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('wheel', e => { const o = S.bench; if (o?.phase !== 'fit') return; const [x, y] = toStage(e); const i = drag ? drag.i : hitShard(o, x, y, 3); if (i >= 0) { e.preventDefault(); turnShard(o, i, e.deltaY < 0 ? -1 : 1); } }, { passive: false });
// Keyboard: Space takes, turns over, places; R restores; X recycles; arrows pick and turn shards; hold Space to polish; D done.
stage.addEventListener('keydown', e => {
  const o = S.bench, k = e.key.toLowerCase();
  if (over()) return;
  const act = () => { e.preventDefault(); kbMode = true; };
  if (k === ' ' || k === 'enter') {
    act(); if (e.repeat && o?.phase !== 'polish') return;
    if (!o) takeNext();
    else if (o.phase === 'arrive') startAppraise();
    else if (o.phase === 'judged') say('Restore it (R) or recycle it (X)?');
    else if (o.phase === 'fit') { const i = nextUnfit(o, 0, sel); if (i >= 0) { const tg = E.target(o, o.shards[i]); o.shards[i].x = tg.x; o.shards[i].y = tg.y; dropShard(o, i); } }
    else if (o.phase === 'polish') { if (k === 'enter') doneBtn(); else keyHold = true; }
    return;
  }
  if (k === 'r' && o && (o.phase === 'arrive' || o.phase === 'judged')) { act(); doRestore(); return; }
  if (k === 'x' && o && (o.phase === 'arrive' || o.phase === 'judged')) { act(); doRecycle(); return; }
  if (k === 'a' && o?.phase === 'arrive') { act(); startAppraise(); return; }
  if (k === 'd' && o?.phase === 'polish') { act(); doneBtn(); return; }
  if (o?.phase === 'fit') {
    if (k === 'arrowright' || k === 'arrowleft') { act(); sel = nextUnfit(o, k === 'arrowright' ? 1 : -1, sel); return; }
    if (k === 'arrowup' || k === 'arrowdown' || k === 'r') { act(); const i = nextUnfit(o, 0, sel); if (i >= 0) turnShard(o, i, k === 'arrowdown' ? -1 : 1); return; }
  }
});
stage.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') keyHold = false; });
stage.addEventListener('blur', () => { keyHold = false; });
function nextUnfit(o, dir, from) {
  const n = o.shards.length; if (!n) return -1;
  let i = ((from % n) + n) % n;
  if (dir === 0 && !o.shards[i].fit) return (sel = i);
  for (let k = 0; k < n; k++) { i = ((i + (dir || 1)) % n + n) % n; if (!o.shards[i].fit) return (sel = i); }
  return -1;
}
function turnShard(o, i, dir = 1) {
  const s = o.shards[i]; if (!s || s.fit) return;
  const [cx, cy] = shardCenter(o, i);
  E.rotate(S, i, dir); sfx.rotate();
  if (!drag || drag.i !== i) settle(o, i, cx, cy);   // turn about its middle
  else { const nc = shardCenter(o, i); s.x += cx - nc[0]; s.y += cy - nc[1]; drag.ox = s.x - ptr.x; drag.oy = s.y - ptr.y; const v = vis(o, i); v.x = s.x; v.y = s.y; }
}

// ---------- Actions ----------
function takeNext() {
  if (S.bench || over()) return;
  const o = E.takeNext(S); if (!o) { sfx.deny(); return; }
  sfx.take(); slide = reduced ? null : { t: 0 }; flip = null;
  if (S.lotN <= 3 && S.restored + S.recycled === 0) say('Out of the box: tap it to turn it over and read the marks underneath. Then restore it or recycle it.');
  save(); hud(); acts(true);
}
function startAppraise() {
  const o = S.bench; if (!o || o.phase !== 'arrive' || flip || over()) return;
  sfx.turn(); flip = { t: 0, dur: reduced ? 0.01 : E.appraiseTime(S) * 1.4 };
  acts(true);
}
function appraised() {
  const o = S.bench; if (!o || o.phase !== 'arrive') return;
  E.appraise(S); sfx.marks();
  if (E.KINDS[o.kind].special) say('Lot 0. A reel of string. Unopened. Very good. Provenance: none given.', true);
  else say(lotOf(o), true);
  save(); hud(); acts(true);
}
function doRestore() {
  const o = S.bench; if (!o || flip) return;
  if (!E.canRestore(S)) { sfx.deny(); say(E.shelfFree(S) <= 0 ? 'The shelf is full. Sell something to a collector first, or recycle this one.' : ''); return; }
  if (E.KINDS[o.kind].special && !o.finale) { E.keep(S); sfx.keep(); say('Lot 0. A reel of string. Kept. On the windowsill. Not for sale.', true); save(); hud(); acts(true); return; }
  const wasKnown = o.known;
  E.restore(S); sfx.restore(); sel = 0;
  order_ = { id: null, list: [] };
  const SS = art.shards(o);   // the shards fly out from where they sit in the object
  if (!wasKnown) say(`Restored sight unseen. Lot ${o.lot}: ${o.maker}, ${o.era}, ${o.rarity}. A gamble.`);
  else if (S.restored === 0 && !o.finale) say('Drag each shard into the outline. It snaps in near its spot if it’s the right way up: tap a shard to turn it. A wrong fit has to be re-glued, and that costs grade.');
  void SS; save(); hud(); acts(true);
}
function doRecycle() {
  const o = S.bench; if (!o || flip || o.finale) return;
  if (E.KINDS[o.kind].special) { sfx.deny(); say('Not that. Not for scrap.'); return; }
  const r = objRect(o);
  const got = E.recycle(S); sfx.recycle();
  recycleAnim = reduced ? null : { kind: o.kind, x: r.x + r.w / 2, y: r.y + r.h / 2, t: 0 };
  floaters.push({ x: r.x + r.w / 2, y: r.y + 10, t: 0, text: `+${gns(got)} ${E.MATS[o.mat].name}` });
  if (S.recycled === 1) say(`Recycled for its ${E.MATS[o.mat].name}: ${gns(got)}, at once. Restoring takes longer and pays far more, if the piece is worth it.`);
  else if (Math.random() < 0.3 || log.since > 12) say(`Lot ${o.lot}. ${cap(an(E.KINDS[o.kind].name))}. Recycled. ${cap(E.MATS[o.mat].name)}: ${gns(got)}. Sentiment: none.`, true);
  save(); hud(); acts(true); renderShop();
}
function dropShard(o, i) {
  const r = E.fitShard(S, i, o.shards[i].x, o.shards[i].y);
  if (r === 'fit') {
    sfx.fit(); const tg = E.target(o, o.shards[i]);
    parts.emit(8, tg.x, tg.y, { colors: [BRASS, PAPER], speed: 30, life: 0.4, gravity: 0 });
    if (o.phase === 'polish') { if (S.restored === 0 && !o.finale) say('Whole again. Now a light polish: hold on it, and stop at the line on the patina gauge. Too much takes the patina off, and the value with it.'); else if (o.finale) say('Whole. Every seam in gold. Now the lightest of polishes, and no more.'); }
  } else if (r === 'misfit') {
    sfx.misfit(); shake.add(2.5);
    const tg = E.target(o, o.shards[i]); parts.emit(6, tg.x, tg.y, { color: INK, speed: 25, life: 0.4 });
    floaters.push({ x: tg.x, y: tg.y - 8, t: 0, text: `re-glued −${Math.round(E.misfitCost(S) * 100)}%` });
    if (o.misfits === 1 || Math.random() < 0.35) say(pick([`Lot ${o.lot}. Glued. Crooked. Unglued. Regrettable.`, 'Re-glued. Grade: diminished. Dignity: intact.', `Lot ${o.lot}. Fitted, wrongly. Estimate: revised downward.`]), true);
  } else sfx.drop();
  hud(); acts(); save();
}
function doneBtn() {
  const o = S.bench; if (!o || o.phase !== 'polish') return;
  keyHold = false; actHold = false; ptr.polish = false;
  const f = E.finish(o, S), r = objRect(o);
  const pc = E.shelve(S);
  if (!pc) return;
  if (pc.finale) { S.mirrorSeeds = o.seeds; finishShowdown(pc); return; }
  sfx.shelve();
  if (!reduced) { const k = S.shelf.length - 1, p = slotPos(k); flying.add(pc.id); flights.push({ kind: pc.kind, id: pc.id, x0: r.x + r.w / 2, y0: r.y + r.h / 2, x1: p.x, y1: p.y - 10, t: 0, dur: 0.6 }); }
  floaters.push({ x: r.x + r.w / 2, y: r.y, t: 0, text: `on the shelf · ${gns(pc.value * E.repMult(S))}` });
  if (f.patina < 0.85) say(pick([`Lot ${pc.lot}. Polished. Overpolished. Patina: departed. Estimate: lower.`, `Lot ${pc.lot}. Shiny. Too shiny. Collectors: suspicious.`]), true);
  else if (f.shine > 0.85) { if (Math.random() < 0.5 || S.restored < 3) say(pick([`Lot ${pc.lot}. Polished. Just so. Patina: present. Estimate: pleasing.`, `Lot ${pc.lot}. Mended. Gleaming, modestly. Provenance: this bench.`]), true); }
  else if (Math.random() < 0.4) say(`Lot ${pc.lot}. Mended. A little dull. Honest, though.`, true);
  if (S.restored === 1) say('On the shelf. Collectors come in and make offers on what’s there: take one, or wait for a better. Offers don’t wait for ever.');
  save(); hud(); acts(true); renderMarket(true); renderShop();
}
function touchSign() {
  S.touches = (S.touches || 0) + 1; touchT = 0.5; sfx.touch();
  say(S.touches === 1 ? 'Lot 3. A card. “Please Do Not Touch.” Touched. By you. Estimate: hypocritical.' : `“Please Do Not Touch.” Touched ${S.touches} times now.`, S.touches === 1);
}

// ---------- Words: the tortoise speaks only in lot descriptions ----------
const log = createLog($('log'), '🏷');
const say = (t, q) => { if (t) log.say(t, q); };
const PROV = ['optimistic', 'a bungalow', 'a cupboard under the stairs', 'a vicar, allegedly', 'unclear', 'a great-aunt', 'disputed', 'the seaside', 'impeccable (unverified)', 'a hatbox', 'a sea captain, possibly', 'a very long story'];
function condWords(c) { return c > 0.9 ? 'Fine.' : c > 0.78 ? 'Good. Chipped, a little.' : c > 0.64 ? 'Chipped. Charming.' : c > 0.52 ? 'In pieces. Promising.' : 'Shattered. Hopeful.'; }
function rarWords(o) { return o.fake ? 'A reproduction. Regrettable. ' : o.plate ? 'Silver plate, not silver. Disappointing. ' : o.rarity === 'very rare' ? 'Very rare. Ahem. ' : o.rarity === 'rare' ? 'Rare. ' : o.rarity === 'uncommon' ? 'Uncommon. ' : ''; }
function lotOf(o) {
  const K = E.KINDS[o.kind];
  return `Lot ${o.lot}. ${cap(an(K.name))}, ${o.maker}, ${o.era}. ${condWords(o.cond)} ${rarWords(o)}${o.set ? `One of ${o.setSize}. ` : ''}Provenance: ${pick(PROV)}.`;
}
const shelfLot = pc => `Lot ${pc.lot}. ${cap(an(E.KINDS[pc.kind].name))}, ${pc.maker}, ${pc.era}. ${pc.appr ? 'Restored by an apprentice. Keen. ' : ''}${pc.set ? `One of a set of ${pc.setSize}; ${E.setOnShelf(S, pc.set).length} on the shelf. ` : ''}Estimate: ${gns(pc.value * E.repMult(S))}.`;
const BUY_LINES = {
  bell: 'Lot 1. A bell, brass, over a door. Rings. Estimate: one ring per collector.',
  loupe: 'Lot 2. A loupe. Small. Sees everything. Provenance: a jeweller, retired.',
  touch: 'Lot 3. A card. “Please Do Not Touch.” Touched already. Estimate: futile.',
  lamp: 'Lot 4. A lamp, anglepoise. Bends. Illuminating. Provenance: a dentist.',
  chamois: 'Lot 5. A chamois leather. Soft. Discreet. Knows when to stop.',
  turntable: 'Lot 6. A cake stand. Revolves. Cakeless. Provenance: a tea room, closed.',
  window: 'Lot 7. A cushion, velvet, in a window. Admired from the promenade. Estimate: footfall.',
  aspidistra: 'Lot 8. An aspidistra. Indestructible. Obligatory. Provenance: every shop, ever.',
  cardindex: 'Lot 9. A shoebox of cards. Every collector in Pearlwick. Alphabetical, mostly.',
  manual: 'Lot 10. A manual, handwritten. Chapter one: patience. Chapter two: more patience.',
  telescope: 'Lot 11. A telescope, brass. Pointed at the pier. The ballroom: shut. Estimate: wistful.',
  sign: 'Lot 12. A sign, gilt. Visible from the bandstand. Provenance: us.',
  cosy: 'Lot 13. A tea cosy. Knitted. Worn as a hat. Condition: snug.',
};
const LINE_LINES = {
  houses: ['Lot. A villa, cleared. Vases. Clocks. Cruets. A dog, china, unimpressed.', 'Lot. The rectory, cleared. Urns. Tureens. A barometer, insisting on rain.', 'Lot. The manor, cleared. Punch bowls. Dials. An épergne, which nobody can spell.', 'Lot. The Hall, cleared at last. Mirrors. Globes. A harp. Estimate: considerable.'],
  glue: ['Lot. Hide glue, in a pot. Smells. Holds.', 'Lot. Fish glue. Smells worse. Holds better.', 'Lot. Museum glue. Odourless. Invisible. Worth it.'],
  auction: ['Lot. An evening auction, at the shop, at dusk. Fair prices. Gavel: borrowed.', 'Lot. A printed catalogue. Typeset. Misprints: charming.', 'Lot. A gaslit saleroom. Ambience: considerable. Bidders: more.', 'Lot. Telephone bidders. Disembodied. Generous.'],
};
const REP_LINES = { contacts: 'Lot. A calling card, from a clearance man. Boxes: more, sooner.', shelf: 'Lot. A shelf. Pine. Level, nearly.', appr: 'Lot. An apprentice, in a flat cap. Keen. Glues, mostly straight. Provenance: a nephew.' };

// ---------- Alerts ----------
const alert = createAlert($('alert'), { mark: '🏷', now: () => S.t });
const EV_TEXT = {
  collector: () => ['A famous collector in town', 'Word on the promenade: a famous collector is in Pearlwick for the afternoon. Offers come twice as often, and higher, for 45 seconds.', 'Lot. A famous collector. Monocled. Solvent. Estimate: high.'],
  grand: () => S.evCount.grand === 1
    ? ['A grand house clearance', 'The old harbourmaster’s house up the coast at Tanglewake has been cleared at last. Three fine things come down in one box, a cut above the usual.', 'Lot. Three items, fine. Smell faintly of the sea. Provenance: a harbourmaster.']
    : ['A grand house clearance', 'A house on the cliffs has been cleared. Three fine things arrive in one box, a cut above the usual.', 'Lot. Three items, fine. Provenance: the cliffs.'],
  mist: () => ['Sea mist', 'A sea mist rolls up the promenade. The glue won’t take: shards have to go in closer to snap, and the apprentices work slowly, for 40 seconds.', 'Lot. A sea mist. Damp. Glue: reluctant. Estimate: patience.'],
  rain: () => ['Rain on the promenade', 'Nobody comes in when it rains, but everybody clears their attic: no offers, and boxes come twice as fast, for 35 seconds.', 'Lot. Rain. Persistent. Attics: emptied.'],
  scrapman: () => ['The scrap man', 'The scrap man’s cart is on the promenade and he’s paying double for anything: recycling pays twice as much for 40 seconds.', 'Lot. A scrap man, with cart. Pays double. Asks no questions.'],
};
function eventStarted() {
  const [title, text, q] = EV_TEXT[S.ev.id]();
  sfx.alert(); alert.show(title, text, q, { icon: art.ALERT_ICON, until: S.ev.until });
}

// ---------- Status ----------
const stars = () => { const n = Math.min(5, Math.floor(S.rep / 20) + (S.rep > 0 ? 1 : 0)); return '★'.repeat(n) + '☆'.repeat(5 - n); };
const STATUS_TIPS = {
  benchBox: () => {
    const o = S.bench;
    const foot = !o ? `${S.box.length} in the box` : o.phase === 'fit' ? `${o.shards.filter(s => s.fit).length} of ${o.shards.length} shards fitted · grade ${Math.round(o.grade * 100)}%\na wrong fit costs ${Math.round(E.misfitCost(S) * 100)}% grade · shards snap within ${E.snapR(S).toFixed(0)} px` : o.known && !E.KINDS[o.kind].special ? `${o.maker} · ${o.era} · ${o.rarity}\nrestored, about ${gns(E.estValue(S, o))} · recycled, ${gns(E.scrapValue(S, o))}` : 'not appraised yet: turn it over';
    return { id: 'benchBox', name: 'On the bench', desc: 'One thing at a time. Turn it over to read its marks; restore it (slow, valuable) or recycle it for its materials (instant, modest). Restoring means fitting the shards, then a light polish.', foot };
  },
  gauge: () => ({ id: 'gauge', name: 'Patina', desc: 'Polishing raises the shine (worth up to a quarter more), faster the longer you hold. Past the line it strips the patina, and an old thing without its patina is worth half. Stop at the line.', foot: S.bench?.phase === 'polish' ? (() => { const f = E.finish(S.bench, S); return `shine ${Math.round(f.shine * 100)}% · patina ${Math.round(f.patina * 100)}% · value ×${f.mult.toFixed(2)}`; })() : 'nothing to polish' }),
  boxBox: () => ({ id: 'boxBox', name: 'The clearance box', desc: 'House clearances arrive here, one thing at a time. Contacts bring them sooner; grander houses bring finer things.', foot: `one every ${E.arriveEvery(S).toFixed(1)}s · room for ${E.boxCap(S)}` }),
  apprBox: () => ({ id: 'apprBox', name: 'Apprentices', desc: `They take the simple things out of the box (up to ${E.apprMax(S)} shards), and restore them slowly and not quite straight. Junk they recycle. They keep working when the shop is shut.`, foot: `${S.appr} apprentices · ${S.apprMade} pieces restored so far` }),
  repBox: () => ({ id: 'repBox', name: 'Reputation', desc: 'Good restorations get talked about on the promenade. Reputation brings collectors in more often and lifts every offer. Over-polished or crooked work lowers it.', foot: `${Math.round(S.rep)} of 100 · offers ×${E.repMult(S).toFixed(2)}` }),
  meter: () => ({ id: 'meter', name: 'A quarter of a million guineas', desc: 'Every guinea the shop has taken. The tortoise has promised itself a quarter of a million, and then something rather grander than a teapot.', foot: `${gns(S.earned)} of ${gns(E.GOAL)}${S.tier < 4 ? '\nthe finest things come from the Hall' : ''}` }),
};
for (const [id, f] of Object.entries(STATUS_TIPS)) tipWire($(id), f, null);

// ---------- The action row (buttons for every step, and for keyboard and switch users) ----------
let actSig = '';
const actsEl = $('acts');
function mk(label, fn, { hot = false, disabled = false, hold = null, id } = {}) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mac' + (hot ? ' hot' : ''); b.textContent = label; b.dataset.k = id || label;
  b.setAttribute('aria-disabled', String(disabled));
  if (hold) {
    b.addEventListener('pointerdown', e => { e.preventDefault(); actHold = true; b.setPointerCapture(e.pointerId); });
    const off = () => { actHold = false; }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); actHold = true; } });
    b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') actHold = false; });
  } else b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') === 'true') { sfx.deny(); return; } fn(); });
  return b;
}
function acts(force) {
  const o = S.bench;
  const phase = over() ? 'over' : !o ? 'empty' : flip ? 'flip' : o.phase;
  const sig = `${phase}|${o?.id}|${o?.known}|${E.canRestore(S)}|${kbMode}|${S.box.length > 0}`;
  if (sig !== actSig || force) {
    actSig = sig; actsEl.replaceChildren();
    const hint = t => { const s = document.createElement('span'); s.className = 'hint'; s.textContent = t; actsEl.append(s); };
    if (phase === 'over') hint('The ballroom is open.');
    else if (phase === 'empty') { actsEl.append(mk('Next from the box', takeNext, { disabled: !S.box.length, hot: S.box.length > 0 })); hint(S.box.length ? '' : 'The box is empty: the carter is on his way.'); }
    else if (phase === 'flip') hint('Turning it over…');
    else if (phase === 'arrive' || phase === 'judged') {
      const special = E.KINDS[o.kind].special;
      if (phase === 'arrive') actsEl.append(mk('Turn it over', startAppraise, { hot: true }));
      if (special) actsEl.append(mk('Keep it', doRestore, { hot: phase === 'judged', id: 'restore' }));
      else {
        actsEl.append(mk(phase === 'judged' ? `Restore · est ${gns(E.estValue(S, o))}` : 'Restore', doRestore, { disabled: !E.canRestore(S), id: 'restore' }));
        actsEl.append(mk(`Recycle · ${gns(E.scrapValue(S, o))}`, doRecycle, { id: 'recycle' }));
      }
      if (!E.canRestore(S) && !special) hint('The shelf is full.');
    } else if (phase === 'fit') {
      if (kbMode) {
        actsEl.append(mk('◂ Shard', () => { sel = nextUnfit(o, -1, sel); }), mk('Shard ▸', () => { sel = nextUnfit(o, 1, sel); }), mk('Turn ↻', () => { const i = nextUnfit(o, 0, sel); if (i >= 0) turnShard(o, i); }), mk('Place', () => { const i = nextUnfit(o, 0, sel); if (i >= 0) { const tg = E.target(o, o.shards[i]); o.shards[i].x = tg.x; o.shards[i].y = tg.y; dropShard(o, i); } }, { hot: true }));
      } else hint(ptr.touch ? 'Drag each shard into the outline. Tap a shard to turn it.' : 'Drag each shard into the outline. Click (or right-click while dragging, or scroll) to turn it.');
    } else if (phase === 'polish') {
      actsEl.append(mk('Polish (hold)', null, { hold: true, hot: true }), mk('Done', doneBtn, { id: 'done' }));
      hint('');
    }
  }
  const done = actsEl.querySelector('[data-k="done"]');
  if (done && o?.phase === 'polish') done.textContent = o.finale ? 'Done: hang it' : `Done · ${gns(E.pieceValue(S, o) * E.repMult(S))}`;
}

// ---------- The shop: collectors' offers, the shelf, the auction ----------
const tagCanvas = new Map();
let mSig = '';
function offerTip(of) {
  const pcs = S.shelf.filter(x => of.pieces.includes(x.id));
  const names = pcs.map(p => `${E.KINDS[p.kind].name} (lot ${p.lot})`).join(', ');
  const k = of.amt / of.fair;
  return { id: 'sell:' + of.id, group: 'sell', name: `${cap(of.who)} offers ${gns(of.amt)}`, desc: `For ${names}. ${pcs.length > 1 ? 'A set, together: worth more than the pieces apart. ' : ''}Take it, or wait for a better one. Offers don’t wait for ever.`,
    foot: `about ${gns(of.fair)} would be fair · this is ${k >= 1.12 ? 'generous' : k >= 0.95 ? 'fair' : 'mean'} (${Math.round(k * 100)}%)\ngoes in ${Math.max(0, Math.ceil(of.until - S.t))}s` };
}
function renderMarket(full) {
  const show = (S.restored > 0 || S.shelf.length > 0 || S.offers.length > 0) && !S.show;
  $('xwin').hidden = !show || over();
  $('cash').textContent = gns(S.cash);
  if (!show || over()) return;
  const sig = S.offers.map(o => o.id).join('|');
  const rows = $('xrows');
  if (sig !== mSig || full) {
    mSig = sig; rows.replaceChildren();
    for (const of of S.offers) {
      const row = document.createElement('div'); row.className = 'xrow'; row.dataset.id = of.id;
      row.innerHTML = '<div class="nm"><b></b><small></small></div><div class="pr"><span></span><small></small></div><canvas width="46" height="18"></canvas><button type="button" class="sell" aria-describedby="tip">Accept</button>';
      const pcs = S.shelf.filter(x => of.pieces.includes(x.id));
      row.querySelector('.nm b').textContent = cap(of.who);
      row.querySelector('.nm small').textContent = pcs.length > 1 ? `the set of ${pcs.length} ${E.KINDS[pcs[0].kind].name}s` : pcs[0] ? `${E.KINDS[pcs[0].kind].name}, lot ${pcs[0].lot}` : '';
      row.querySelector('.pr span').textContent = gns(of.amt);
      const k = of.amt / of.fair;
      row.querySelector('.pr small').textContent = k >= 1.12 ? '▲ generous' : k >= 0.95 ? 'fair' : '▼ mean';
      row.classList.toggle('good', k >= 1.12);
      const btn = row.querySelector('.sell');
      tipWire(btn, () => offerTip(of), () => doAccept(of.id), { onceTouch: true });
      tagCanvas.set(of.id, row.querySelector('canvas'));
      rows.append(row);
    }
    if (!S.offers.length) { const p = document.createElement('div'); p.className = 'pw-note'; p.textContent = S.shelf.length ? (S.ev?.id === 'rain' ? 'Nobody in: it’s raining.' : 'Nobody in just now. Collectors drift in while there’s something on the shelf.') : 'The shelf is empty. Restore something.'; rows.append(p); }
  }
  // the time each offer has left
  for (const of of S.offers) {
    const c = tagCanvas.get(of.id); if (!c) continue;
    const g = c.getContext('2d'), f = Math.max(0, (of.until - S.t) / (of.until - of.t0));
    g.fillStyle = PAPER; g.fillRect(0, 0, 46, 18); g.fillStyle = dither(3, INK); g.fillRect(2, 6, 42, 6);
    g.fillStyle = f < 0.2 ? BRASS : INK; g.fillRect(2, 6, Math.round(42 * f), 6); box(g, 1, 5, 44, 8, null);
  }
  const nextDusk = E.DAY - S.dayT;
  $('stock').textContent = `On the shelf: ${S.shelf.length} of ${E.shelfCap(S)}` + (S.lv.auction ? ` · evening auction at dusk (in ${Math.ceil(nextDusk)}s): ${E.auctionLots(S)} lots at a fair price` : ' · dusk in ' + Math.ceil(nextDusk) + 's');
  if (tipOpenFor()?.startsWith('sell:')) { const id = +tipOpenFor().slice(5), of = S.offers.find(x => x.id === id); const b = rows.querySelector(`.xrow[data-id="${id}"] .sell`); if (of && b) showTip(b, offerTip(of)); else hideTip(); }
}
function doAccept(id) {
  const of = S.offers.find(x => x.id === id); if (!of || over()) { sfx.deny(); return; }
  const ks = S.shelf.map((p, k) => [p, k]).filter(([p]) => of.pieces.includes(p.id));
  const got = E.accept(S, id); if (!got) return;
  sfx.accept();
  if (!reduced) for (const [p, k] of ks) { const sp = slotPos(k); flights.push({ kind: p.kind, x0: sp.x, y0: sp.y - 10, x1: DOOR.x + 20, y1: DOOR.y + 60, t: 0, dur: 0.7 }); }
  $('xnote').textContent = `Sold to ${of.who} · ${gns(got)}`;
  if (S.salesN <= 1) say(`Sold. ${cap(of.who)} takes it home wrapped in newspaper, and pays ${gns(got)}.`);
  else if (log.since > 10 && Math.random() < 0.4) say(`Lot ${S.shelf.length ? '' : ''}sold to ${of.who}. ${gns(got)}. Wrapped in newspaper. Provenance: now theirs.`, true);
  save(); hud(); renderMarket(true); renderShop();
}

// ---------- The catalogue ----------
const with_ = patch => { const s = { ...S, lv: { ...S.lv }, up: { ...S.up }, ev: null }; patch(s); return s; };
const HOUSE_NAMES = ['Villa Clearances', 'The Rectory', 'The Manor', 'The Hall'];
const HOUSE_DESC = ['Clear the villas along the cliff road: vases, carriage clocks, cruets, china dogs.', 'Clear the old rectory: silver tea urns, tureens, barometers, oil lamps.', 'Clear the manor: punch bowls, longcase dials, épergnes.', 'Clear the Hall itself: Venetian mirrors, library globes, a gilded harp. And the keys to something.'];
function lineTip(id) {
  const lv = id === 'houses' ? S.tier : S.lv[id], s2 = with_(s => { if (id === 'houses') s.tier++; else s.lv[id]++; });
  if (id === 'houses') { const ks = E.KIND_IDS.filter(k => E.KINDS[k].tier === S.tier + 1); return { id: 'l:houses', name: HOUSE_NAMES[S.tier], desc: HOUSE_DESC[S.tier], foot: `new: ${ks.map(k => E.KINDS[k].name).join(', ')}\na typical piece ${gns(E.TIER_BASE[S.tier])} → ${gns(E.TIER_BASE[S.tier + 1])}\n${gns(E.lineCostOf(S, id))}` }; }
  if (id === 'glue') return { id: 'l:glue', name: E.LINES.glue.levels[lv], desc: 'Better glue: a wrong fit costs less grade to put right, and shards take from a little further off.', foot: `a wrong fit costs ${Math.round(E.misfitCost(S) * 100)}% → ${Math.round(E.misfitCost(s2) * 100)}% grade · snaps within ${E.snapR(S).toFixed(1)} → ${E.snapR(s2).toFixed(1)} px\n${gns(E.lineCostOf(S, id))}` };
  return { id: 'l:auction', name: E.LINES.auction.levels[lv], desc: lv === 0 ? 'An auction at the shop every evening at dusk. It sells the pieces that have sat longest on the shelf (not the parts of an unfinished set) at a fair price, whether you are here or not.' : 'More bidders, better prices: more lots each evening, and a fairer price for each.', foot: `${E.auctionLots(S)} → ${E.auctionLots(s2)} lots an evening · ${Math.round(E.auctionFrac(S) * 100)}% → ${Math.round(E.auctionFrac(s2) * 100)}% of fair\n${gns(E.lineCostOf(S, id))}` };
}
function upEffect(id) {
  const s2 = with_(s => { s.up[id] = 1; });
  if (id === 'loupe') return `turning it over ${E.appraiseTime(S).toFixed(1)}s → ${E.appraiseTime(s2).toFixed(2)}s · marks on every shard`;
  if (id === 'lamp') return `shards snap within ${E.snapR(S).toFixed(1)} → ${E.snapR(s2).toFixed(1)} px · the seams show in the outline`;
  if (id === 'turntable') return `shards the right way up ${Math.round(E.pRightWay(S) * 100)}% → ${Math.round(E.pRightWay(s2) * 100)}%`;
  if (id === 'chamois') return 'the shine is worth up to +25% → +30% · slows near the line';
  if (id === 'window') return `a collector about every ${E.offerEvery(S).toFixed(0)}s → ${E.offerEvery(s2).toFixed(0)}s`;
  if (id === 'cardindex') return `offers last ${E.offerLife(S)}s → ${E.offerLife(s2)}s · up to ${E.offerMax(S)} → ${E.offerMax(s2)} at once · whole sets`;
  if (id === 'manual') return `apprentices take up to ${E.apprMax(S)} → ${E.apprMax(s2)} shards · a quarter faster · straighter`;
  if (id === 'sign') return 'reputation from good work ×1 → ×1.5';
  return '';
}
const upTip = u => { const fx = upEffect(u.id); return { id: u.id, name: u.name, desc: u.desc, foot: (fx ? fx + '\n' : '') + gns(u.cost) + (u.kind === 'odd' ? ' · does very little' : '') }; };
const REP_TIP = {
  contacts: () => ({ id: 'r:contacts', name: 'Clearance Contacts', desc: 'Another house-clearance man with your card in his pocket. Boxes come sooner, and the box holds more.', foot: `one every ${E.arriveEvery(S).toFixed(1)}s → ${E.arriveEvery(with_(s => s.contacts++)).toFixed(1)}s · room for ${E.boxCap(S)} → ${E.boxCap(with_(s => s.contacts++))}\nyou have ${S.contacts} · ${gns(E.contactCost(S))}` }),
  shelf: () => ({ id: 'r:shelf', name: 'Shelf Space', desc: 'Another length of shelf. More room for restored pieces to wait for the right collector.', foot: `room for ${E.shelfCap(S)} → ${E.shelfCap(with_(s => s.shelfLv++))}\n${gns(E.shelfCost(S))}` }),
  appr: () => ({ id: 'r:appr', name: 'Apprentice', desc: `A young apprentice in a flat cap. Takes simple things out of the box (up to ${E.apprMax(S)} shards) and restores them, slowly and not quite straight; recycles junk. Works on when you’re away.`, foot: `you have ${S.appr} · each takes about ${Math.round(E.apprTime(S, 3))}s over a three-shard teapot\n${gns(E.apprCost(S))}` }),
};
const near = c => S.earned >= c * 0.3 || S.cash >= c * 0.5;
function cells() {
  const out = [];
  if (over()) return out;
  const vis_ = (id, c) => S.seen.includes(id) || near(c);
  for (const id of ['contacts', 'shelf', 'appr']) {
    const R0 = E.REP[id];
    if (!R0.open(S) || E.repCount(S, id) >= R0.max || !vis_('r:' + id, R0.cost(S))) continue;
    out.push({ id: 'r:' + id, name: R0.name, count: () => E.repCount(S, id), cost: () => R0.cost(S), costText: () => gns(R0.cost(S)), tip: REP_TIP[id], go: () => buyRep(id) });
  }
  for (const id of ['houses', 'glue', 'auction']) {
    if (E.lineMax(S, id) || !vis_('l:' + id, E.lineCostOf(S, id))) continue;
    const name = id === 'houses' ? HOUSE_NAMES[S.tier] : E.LINES[id].levels[S.lv[id]];
    out.push({ id: 'l:' + id, name, big: id === 'houses', cost: () => E.lineCostOf(S, id), costText: () => gns(E.lineCostOf(S, id)), tip: () => lineTip(id), go: () => buyLine(id) });
  }
  for (const u of E.items(S).sort((a, b) => a.cost - b.cost)) if (vis_(u.id, u.cost)) out.push({ id: u.id, odd: u.kind === 'odd', name: u.name, cost: () => u.cost, costText: () => gns(u.cost), tip: () => upTip(u), go: () => doBuy(u.id) });
  return out;
}
const canBuy = c => !over() && !S.show && E.canAfford(S, c.cost());
const shop = createShop({
  ...app.shopEls, cells, canBuy, seen: () => S.seen, t: () => S.t, sfx, boughtList: () => over() ? [] : E.bought(S),
  boughtTip: u => ({ id: 'bought:' + u.id, name: u.name, desc: u.desc, joke: BUY_LINES[u.id] ? `“${BUY_LINES[u.id]}”` : '', foot: u.kind === 'odd' ? 'Bought · did very little' : 'Bought', inline: true }),
  ui: app.ui, uiKey: 'pwBought', emptyText: () => S.restored + S.recycled > 0 ? 'Nothing yet. Keep judging, keep mending.' : '', money: gns,
});
function renderShop() { const n = shop.render(); app.shopState(ID, { open: !(over() || (!cells().length && S.restored + S.recycled === 0)), fresh: shop.hasNew(), n }); return n; }
function after(line) { hideTip(); if (line) say(line, true); bgCache = null; save(); renderShop(); hud(); renderMarket(true); acts(true); }
function buyRep(id) {
  if (!E.buyRep(S, id)) { sfx.deny(); return; }
  sfx.buy();
  const n = E.repCount(S, id);
  after(n === 1 || Math.random() < 0.15 ? REP_LINES[id] : '');
  if (id === 'appr' && n === 1) say('An apprentice, in a flat cap, at the end of the bench. It will take the simple things out of the box and mend them, slowly and not quite straight, and recycle the junk. It keeps working while you’re away.');
}
function buyLine(id) {
  if (!E.buyLine(S, id)) { sfx.deny(); return; }
  if (id === 'houses') { sfx.houses(); shake.add(1.5); after(LINE_LINES.houses[S.tier - 1]); }
  else { sfx.buy(); after(LINE_LINES[id][S.lv[id] - 1]); if (id === 'auction' && S.lv.auction === 1) say('Every evening at dusk the auction sells what has sat longest on the shelf, at a fair price, whether you’re here or not.'); }
}
function doBuy(id) { if (!E.buy(S, id)) { sfx.deny(); return; } sfx.buy(); if (id === 'bell') bellT = 1; after(BUY_LINES[id]); }

// ---------- The finale ----------
function startShowdown() {
  if (S.show || S.ended || !E.ready(S)) return;
  drag = null; flip = null; slide = null;
  E.startShowdown(S); order_ = { id: null, list: [] };
  $('faceBtn').hidden = true;
  sfx.finale(); sfx.alert();
  say('Lot 1. A mirror. The Pier Ballroom’s own. Fourteen pieces. Provenance: the storm of ’09.', true);
  alert.show('The Pier Ballroom', 'The town has sent round the keys to the Pier Ballroom. Its great mirror came down in the storm years ago and has lain in a crate since: fourteen pieces, and nobody would touch it. Fit them, the right way up. Then the lightest of polishes, and no more.', '', { ok: 'Begin', icon: art.ALERT_ICON });
  save(); renderShop(); hud(); renderMarket(true); acts(true); app.refresh();
}
$('faceBtn').addEventListener('click', startShowdown);
function finishShowdown(pc) {
  S.ended = true; S.show = null;
  end(false, pc.q);
}
function end(resumed, q = S.grade ?? 1) {
  save();
  endEl.hidden = false; app.shopState(ID, { open: false }); $('xwin').hidden = true; alert.hide();
  const grade = Math.round(q * 100);
  $('endStats').textContent = `${clock(S.t || 0)} on the promenade · ${S.restored} pieces restored · ${S.recycled} recycled · ${gns(Math.max(S.earned, E.GOAL))} taken · the mirror at ${grade}%`;
  if (!resumed) {
    sfx.finale();
    say('Lot 1. A mirror. Whole. Condition: reflective. Provenance: Pearlwick.', true);
    app.finished(ID, [`⏱ ${clock(S.t || 0)}`, `💰 ${gns(Math.max(S.earned, E.GOAL))} taken`, `🏺 ${S.restored} restored`, `🪞 the mirror at ${grade}%`]);
    setTimeout(() => endEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 600);
  } else say('The ballroom is open on Saturdays now. The tortoise goes, and does not dance, and enjoys it enormously.');
  hud(); acts(true);
}
$('againBtn').addEventListener('click', () => {
  endEl.hidden = true; S.post = true;
  say('Lot. A shop, reopened. Boxes: arriving. Teapots: chipped, as ever. Estimate: more of the same, gladly.', true);
  save(); renderMarket(true); renderShop(); hud(); acts(true); app.refresh();
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

// ---------- HUD ----------
let incRate = 0; const incWin = [];
function hud() {
  const o = S.bench;
  $('benchName').textContent = over() ? 'the great mirror' : !o ? 'the bench is clear' : o.finale ? 'the ballroom mirror' : E.KINDS[o.kind].name;
  $('benchNote').textContent = !o ? `${S.box.length ? 'next from the box' : 'waiting for the carter'}` : o.phase === 'arrive' ? (flip ? 'turning it over…' : 'not yet appraised') : o.phase === 'judged' ? (E.KINDS[o.kind].special ? 'not for sale' : `est ${gns(E.estValue(S, o))} · scrap ${gns(E.scrapValue(S, o))}`) : o.phase === 'fit' ? `${o.shards.filter(s => s.fit).length}/${o.shards.length} fitted · grade ${Math.round(o.grade * 100)}%` : `grade ${Math.round(o.grade * 100)}%`;
  $('boxN').textContent = S.box.length;
  $('apprBox').hidden = !S.appr; $('apprN').textContent = S.appr; $('apprNote').textContent = S.appr === 1 ? 'apprentice' : 'apprentices';
  $('rep').textContent = stars();
  $('status').hidden = over();
  actsEl.hidden = over();
  const shown = S.ended ? Math.max(S.earned, E.GOAL) : S.earned;
  $('earned').textContent = gns(shown);
  $('meterFill').style.width = `${Math.min(100, shown / E.GOAL * 100)}%`;
  const tl = $('tierLbl'); if (tl) tl.textContent = S.ended ? (S.post ? 'open, and the ballroom too' : 'the ballroom, reopened') : S.show ? 'the Pier Ballroom' : ['bungalow clearances', 'villa clearances', 'the rectory', 'the manor', 'the Hall'][S.tier];
  const ready = E.ready(S), rich = S.earned >= E.GOAL && !S.show && !S.ended;
  $('goalNote').hidden = !rich;
  $('goalNote').textContent = ready ? 'A quarter of a million. And the keys to the Pier Ballroom have come with the Hall’s last box…' : 'A quarter of a million! But the finest things, and a certain set of keys, are in the Hall. Clear it.';
  $('faceBtn').hidden = !ready;
  $('incRate').textContent = incRate > 0.05 ? `${gns(incRate)}/s` : '';
  $('cash').textContent = gns(S.cash);
}
function gauge() {
  const o = S.bench, g = $('gauge');
  if (o?.phase === 'polish') {
    const f = E.finish(o, S), max = 1.4;
    $('gaugeFill').style.width = `${Math.min(100, o.polish / max * 100)}%`;
    g.style.setProperty('--sweet', `${o.sweet / max * 100}%`);
    g.classList.toggle('over', f.patina < 0.98);
    $('gaugeWord').textContent = f.patina < 0.6 ? 'stripped!' : f.patina < 0.98 ? 'too much' : f.shine > 0.93 ? 'just so' : f.shine > 0.4 ? 'gleaming' : 'dull';
  } else { $('gaugeFill').style.width = '0%'; g.classList.remove('over'); $('gaugeWord').textContent = '—'; }
}

// ---------- Frame ----------
let rateT = 0, chatT = 0;
function tick(dt) {
  const o0 = S.bench;
  const out = E.step(S, dt);
  log.step(dt);
  if (out.ev === 'start') eventStarted();
  if (out.ev === 'end') renderMarket(true);
  if (out.offers.length) { sfx.offer(); if (S.up.bell) { sfx.bell(); bellT = 1; } renderMarket(true); if (S.up.touch && Math.random() < 0.6) { S.touches = (S.touches || 0) + 1; touchT = 0.5; } }
  if (out.expired) { sfx.expire(); renderMarket(true); }
  if (out.auction) {
    sfx.auction(); shake.add(1);
    $('xnote').textContent = `🔨 The evening auction sold ${out.auction.n} lot${out.auction.n > 1 ? 's' : ''} · ${gns(out.auction.cash)}`;
    if (!reduced) out.auction.lots.forEach((p, i) => flights.push({ kind: p.kind, x0: slotPos(i).x, y0: slotPos(i).y - 10, x1: DOOR.x + 20, y1: DOOR.y + 60, t: -i * 0.15, dur: 0.8 }));
    if (S.days < 6 || Math.random() < 0.3) say(`Lots ${out.auction.lots.map(p => p.lot).join(', ')}. Sold at dusk. ${gns(out.auction.cash)}. Gavel: satisfied.`, true);
    renderMarket(true); renderShop();
  }
  for (const a of out.appr) { sfx.apprentice(); if (a.piece && S.apprMade === 1) say('Your apprentice has mended something and put it on the shelf. Not quite straight. Collectors don’t seem to mind much.'); }
  if (out.appr.length) renderMarket(true);
  // the next thing comes out of the box by itself, after a moment
  if (!S.bench && S.box.length && !S.show && !over()) { autoT += dt; if (autoT > 0.7) { autoT = 0; takeNext(); } } else autoT = 0;
  if (S.bench?.phase === 'polish') {
    const before = E.finish(S.bench, S).patina;
    E.polishStep(S, dt, polishing());
    const f = E.finish(S.bench, S);
    if (before >= 0.98 && f.patina < 0.98) sfx.strip();
  }
  if (o0 !== S.bench) acts(true);
  if (bellT > 0) bellT -= dt; if (touchT > 0) touchT -= dt;
  parts.step(dt);
  chatT += dt; if (chatT > 140 && log.since > 30) { chatT = 0; if (Math.random() < 0.5) { const pc = S.shelf[Math.floor(Math.random() * S.shelf.length)]; if (pc) say(shelfLot(pc), true); } }
  rateT += dt; incWin.push([S.t, S.earned]); while (incWin.length && S.t - incWin[0][0] > 30) incWin.shift();
  if (rateT > 0.25) { rateT = 0; incRate = incWin.length > 1 ? (S.earned - incWin[0][1]) / Math.max(1, S.t - incWin[0][0]) : 0; renderMarket(false); renderShop(); hud(); acts(); }
  gauge();
  alert.step(() => S.ev == null);
  if (E.ready(S) && !S.saidReady) { S.saidReady = 1; sfx.alert(); say('A quarter of a million guineas. And in the Hall’s last box, wrapped in a duster: the keys to the Pier Ballroom. Press “Open the Pier Ballroom” when you’re ready.'); hud(); }
}
let autoT = 0;
function drawFrame(t, dt) {
  ctx.imageSmoothingEnabled = false;
  const [sx, sy] = shake.step(dt);
  ctx.save(); ctx.translate(sx, sy);
  if (over()) { drawEnding(ctx, t); parts.step(dt); parts.draw(ctx); ctx.restore(); return; }
  if (S.show) { drawBallroom(ctx, t); drawBench(ctx, t, dt); }
  else {
    ctx.drawImage(background(), 0, 0);
    drawWindow(ctx, t);
    drawShelf(ctx, t);
    if (S.offers.length) { const n = Math.min(3, S.offers.length); for (let i = 0; i < n; i++) ctx.drawImage(art.COLLECTOR, DOOR.x + 12 + i * 10, DOOR.y + 24 - (i % 2) * 2); }
    drawProps(ctx, t);
    drawTortoise(ctx, t);
    drawBox(ctx, t);
    drawApprentices(ctx, t);
    drawBench(ctx, t, dt);
    // dusk: a little lamplight in the shop
    const f = S.dayT / E.DAY;
    if (f > 0.85 && !reduced) { ctx.fillStyle = dither(1, BRASS); ctx.fillRect(0, 0, W, WALL); }
  }
  if (recycleAnim) { recycleAnim.t += dt; const u = recycleAnim.t / 0.5, m = art.mini(recycleAnim.kind); ctx.globalAlpha = Math.max(0, 1 - u); ctx.drawImage(m, Math.round(recycleAnim.x - m.width / 2 + u * 40), Math.round(recycleAnim.y + u * u * 60)); ctx.globalAlpha = 1; if (u >= 1) recycleAnim = null; }
  for (const fl of flights) { fl.t += dt; const u = Math.max(0, Math.min(1, fl.t / fl.dur)), v = ease.inOut(u), m = art.mini(fl.kind); ctx.drawImage(m, Math.round(fl.x0 + (fl.x1 - fl.x0) * v - m.width / 2), Math.round(fl.y0 + (fl.y1 - fl.y0) * v - Math.sin(v * Math.PI) * 24 - m.height / 2)); if (u >= 1 && fl.id) flying.delete(fl.id); }
  flights = flights.filter(f => f.t < f.dur);
  parts.draw(ctx);
  for (const fl of floaters) { fl.t += dt; if (!fl.spr) fl.spr = txt(fl.text, 10); ctx.drawImage(fl.spr, Math.round(Math.max(0, Math.min(W - fl.spr.width, fl.x - fl.spr.width / 2))), Math.round(fl.y - fl.t * 24)); }
  floaters = floaters.filter(f => f.t < 1.6);
  ctx.restore();
}

// ---------- Init ----------
async function init() {
  try { await document.fonts.load('700 16px "Pixelify Sans"'); } catch (e) {}
  if (S.ended && !S.post) end(true);
  else if (S.restored + S.recycled === 0 && !S.bench) say('A shop on Pearlwick promenade, and a box from a house clearance. Take the first thing out, turn it over, and judge it: restore it, or recycle it.');
  else say('Lot. A shop. Open. Boxes: waiting. Proprietor: present, eventually.', true);
  renderMarket(true); renderShop(); hud(); acts(true);
}
function show() {
  bgCache = null; shop.reset(); flip = null; slide = null; drag = null; mSig = '';
  if (S.bench && S.bench.phase === 'fit') S.bench.shards.forEach(s => { if (!s.fit) s.back = true; });
  renderMarket(true); renderShop(); hud(); acts(true);
  if (S.ended && !S.post) { endEl.hidden = false; app.shopState(ID, { open: false }); }
}
function awayNote(got) { return got && got.pieces ? `Pearlwick: your ${S.appr} apprentice${S.appr > 1 ? 's' : ''} mended ${got.pieces} small thing${got.pieces > 1 ? 's' : ''}, and the evening auction sold them: ${gns(got.cash)}.` : null; }
const affordable = () => over() ? 0 : cells().filter(canBuy).length;
return {
  id: ID, palette: { ink: INK, paper: PAPER, pink: BRASS, mint: BAIZE, thistle: TAUPE }, stage,
  init, show, tick: dt => { if (!over()) tick(dt); }, draw: drawFrame, musicKey, awayNote, affordable, say,
  showAlert: (title, text, q) => alert.show(title, text, q, { icon: art.TAG_ICON }),
  debug: {
    sfx, S: () => S, E, art,
    // playtesting: fit every shard on the bench, or skip to the finale
    fitAll() { const o = S.bench; if (o?.phase !== 'fit') return; o.shards.forEach((s, i) => { s.rot = 0; const tg = E.target(o, s); E.fitShard(S, i, tg.x, tg.y); }); hud(); acts(true); },
    forceFinale() { S.earned = Math.max(S.earned, E.GOAL); S.tier = 4; S.bench = null; startShowdown(); },
  },
};
}
