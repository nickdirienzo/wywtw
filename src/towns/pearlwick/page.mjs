// Pearlwick (provisional town): the shop on Pearlwick's promenade. An elderly tortoise who speaks
// only in auction-catalogue lot descriptions judges and mends what the house clearances bring in.
// Turn a thing over; restore it or recycle it; drag its shards into the outline (tap one to turn it);
// a light polish, stopping before the patina goes. The shell (src/app.mjs) owns saving, the frame
// loop and the window; this page builds everything inside the window body it is given.
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import * as E from './economy.mjs';
import { createArt } from './art.mjs';
import { createDraw, line, textSprite } from '../../core/draw.mjs';
import { createParticles, createShake, ease } from '../../core/anim.mjs';
import { tipWire, showTip, hideTip, tipOpenFor, createShop, createLog, createAlert, drawSpark, reduced } from '../../core/ui.mjs';
import { createExchange } from '../../core/exchange.mjs';
import { fmt, money } from '../../core/fmt.mjs';
import { clock } from '../../core/fmt.mjs';
import { line as words, nth } from '../../text/line.mjs';
import { TEXT } from './text.mjs';

// Every word the player reads is in text.mjs.
const T = TEXT, I = TEXT.interface, B = I.buttons, SC = I.scene, ST = I.status, TIPS = I.tips;
const HOUSES = E.HOUSE_IDS.map(h => T.growing.houses[h]);

// Walnut ink on old ivory, brass and baize for the accents, a rose-taupe desktop: an antiques shop.
export const PAL = { INK: '#4a3428', PAPER: '#f6efe2', PINK: '#d9a84e', MINT: '#9cc3a2', THISTLE: '#c9b3a8' };
const { INK, PAPER, PINK: BRASS, MINT: BAIZE, THISTLE: TAUPE } = PAL;
const W = E.W, H = E.H, WALL = 104;
export const gns = money;   // (Pearlwick once counted in guineas; the coast uses one currency now)

export function createPolish(app) {
const S = app.state, ID = app.id;
const $ = id => document.getElementById(`${ID}-${id}`);
const save = () => app.save();
const over = () => S.ended && !S.post;

// ---------- Sound: none yet. Every moment that should make one is named here. ----------
const sfx = Object.fromEntries(['take', 'turn', 'marks', 'restore', 'recycle', 'keep', 'pick', 'drop', 'rotate', 'fit', 'misfit', 'polish', 'strip',
  'shelve', 'sell', 'bell', 'broker', 'apprentice', 'buy', 'houses', 'unlock', 'alert', 'deny', 'finale', 'touch'].map(k => [k, () => {}]));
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
  #pearlwick-xrows { grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); }
  #pearlwick-xrows .xrow { grid-template-columns: minmax(0, 1fr) 62px 50px 92px; }
  #pearlwick-xrows .xrow.rise { background: var(--mint); } #pearlwick-xrows .xrow.fall { background: var(--thistle); }
  #pearlwick-stage { cursor: default; }
  .pw-note { font-size: 13px; padding: 4px 8px 6px; }
  @media (max-width: 560px) { #pearlwick-xrows .xrow { grid-template-columns: minmax(0, 1fr) 62px 50px 88px; } }`;
  document.head.append(st);
}
app.root.innerHTML = `
  <div class="stagewrap"><canvas class="scene" id="${ID}-stage" width="${W}" height="${H}" tabindex="0"
    aria-label="${I.stage.text}"></canvas>
    <div class="alert" id="${ID}-alert" role="status" hidden></div></div>
  <div class="status" id="${ID}-status">
    <span class="tipped" id="${ID}-benchBox" tabindex="0" aria-describedby="tip"><b id="${ID}-benchName">${ST.bench.text}</b> · <span id="${ID}-benchNote"></span></span>
    <span class="tipped gauge" id="${ID}-gauge" tabindex="0" aria-describedby="tip"><span>${ST.patina.text}</span><i><b id="${ID}-gaugeFill"></b></i><em id="${ID}-gaugeWord">${ST.gauge.idle.text}</em></span>
    <span class="tipped" id="${ID}-boxBox" tabindex="0" aria-describedby="tip">📦 <b id="${ID}-boxN">0</b> ${ST.box.text}</span>
    <span class="tipped" id="${ID}-apprBox" tabindex="0" aria-describedby="tip" hidden>🧢 <b id="${ID}-apprN">0</b> <span id="${ID}-apprNote"></span></span>
    <span class="tipped" id="${ID}-repBox" tabindex="0" aria-describedby="tip">${ST.repute.text} <b id="${ID}-rep">☆☆☆☆☆</b></span>
  </div>
  <div class="pw-acts" id="${ID}-acts"></div>
  <div class="market" id="${ID}-xwin" hidden>
    <div class="mhead"><b>${T.market.title.text} · <span id="${ID}-cash">$0</span></b><span class="xnote" id="${ID}-xnote"></span></div>
    <div class="xrows" id="${ID}-xrows"></div>
    <div class="stock" id="${ID}-stock"></div>
  </div>
  <div class="meter" id="${ID}-meter" tabindex="0" aria-describedby="tip">
    <div class="lbl"><span>${words(I.meter, `<b id="${ID}-earned">$0</b>`, gns(E.GOAL))}</span><span id="${ID}-incRate"></span></div>
    <div class="track"><b id="${ID}-meterFill"></b></div>
    <div class="goalnote" id="${ID}-goalNote" hidden></div>
    <button type="button" class="mac def facebtn" id="${ID}-faceBtn" hidden>${T.finale.button.text}</button>
  </div>
  <div class="log" id="${ID}-log" aria-live="polite"></div>`;
const section = app.root.closest('section') || app.root.parentElement;
const endEl = document.createElement('section');
endEl.className = 'win ending'; endEl.id = `${ID}-ending`; endEl.hidden = true;
const END = T.ending;
endEl.innerHTML = `<div class="bar"><h2>${END.heading.text}</h2></div><div class="body">
  <p>${END.whole.text}</p>
  <p class="sail">${END.lot.text}</p>
  <p>${END.dance.text}</p>
  <p class="rhyme">${END.rhyme.text}</p>
  <p>${END.string.text}</p>
  <p class="stats" id="${ID}-endStats"></p>
  <div class="btns"><button id="${ID}-againBtn" class="endbtn" type="button">${END.again.text}</button></div></div>`;
section.append(endEl);
if (app.barRight) app.barRight.innerHTML = `${I.heading.text} · <span id="${ID}-tierLbl"></span>`;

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
const shelfRows = () => Math.min(3, 1 + Math.floor((S.shelfLv + 1) / 3));
const slotPos = k => ({ x: SLOT0 + (k % 8) * SLOT_W + 11, y: SHELF_Y[Math.floor(k / 8)] });
const BOX = { x: 4, y: 156, w: 40, h: 36 };
const TORT = { x: 46, y: 112 };

// The shop, behind everything: wall, window frame, shelving, door, counter, mat.
let bgCache = null, bgKey = '';
function background() {
  const key = [S.shelfLv, S.tier, S.up.sign, S.contacts, S.up.lamp, S.up.turntable].join('|');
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
  const rows = shelfRows();
  for (let r = 0; r < rows; r++) {
    const y = SHELF_Y[r], n = 8, x1 = SLOT0 + n * SLOT_W + 2;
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
  if (S.up.sign) { const sp = txt(T.catalogue.sign.painted.text, 8, BRASS); box(g, 228 - (sp.width >> 1) - 4, 1, sp.width + 8, 13, INK); g.drawImage(sp, 228 - (sp.width >> 1), 2); }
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
  if (S.up.window) { g.fillStyle = dither(8, INK, BRASS); g.fillRect(x + 8, sill - 5, 22, 5); const best = stockShown().slice(-1)[0]; if (best) { const m = art.mini(best); g.drawImage(m, x + 19 - (m.width >> 1), sill - 5 - m.height); } }
  if (S.string) { g.fillStyle = BRASS; g.fillRect(x + 40, sill - 6, 6, 6); g.fillStyle = INK; g.fillRect(x + 40, sill - 6, 6, 1); g.fillRect(x + 40, sill - 1, 6, 1); g.fillRect(x + 40, sill - 4, 6, 1); }
}

// The shelf: every restored piece, waiting for a collector.
// The shelf: stock awaiting sale, a few pieces of each line (more pieces, more on show).
function stockShown() {
  const out = [];
  for (const m of E.MAT_IDS) {
    if (m === 'oddments' || !(S.inv[m] >= 0.5)) continue;
    const k = S.last[m] || E.KIND_IDS.find(k => E.CAT[k] === m);
    const n = Math.min(6, Math.ceil(Math.log2(1 + S.inv[m])));
    for (let i = 0; i < n; i++) out.push(k);
  }
  return out.slice(0, shelfRows() * 8);
}
function drawShelf(g, t) {
  stockShown().forEach((kind, k) => {
    const m = art.mini(kind), p = slotPos(k);
    g.drawImage(m, Math.round(p.x - m.width / 2), p.y - m.height);
  });
  // oddments, boxed, under the counter end
  const ob = Math.min(4, Math.ceil(Math.log10(1 + S.inv.oddments) * 1.5));
  for (let i = 0; i < ob; i++) { const x = 52 + (i % 2) * 18, y = 186 - Math.floor(i / 2) * 9; g.fillStyle = TAUPE; g.fillRect(x, y, 16, 9); box(g, x, y, 16, 9, null); g.fillStyle = INK; g.fillRect(x + 3, y + 3, 10, 1); }
  if (S.up.touch) {
    const x = SLOT0 - 22, y = SHELF_Y[0] - 14, wob = touchT > 0 && !reduced ? Math.round(Math.sin(touchT * 30) * 2) : 0;
    g.fillStyle = PAPER; g.fillRect(x + wob, y, 18, 12); box(g, x + wob, y, 18, 12, null); g.fillStyle = INK; for (let i = 0; i < 3; i++) g.fillRect(x + 3 + wob, y + 3 + i * 3, 12 - i * 3, 1);
  }
}
let touchT = 0;
// Bought things on the walls, the counter, the tortoise. The picture is the payoff.
function drawProps(g, t) {
  if (S.up.bell) { const sw = bellT > 0 && !reduced ? Math.round(Math.sin(bellT * 24) * 2) : 0; ln(g, DOOR.x + 28, DOOR.y - 6, DOOR.x + 28 + sw, DOOR.y - 2); g.drawImage(art.BELL, DOOR.x + 25 + sw, DOOR.y - 3); }
  if (S.up.broker) { box(g, DOOR.x + 9, DOOR.y + 56, 38, 24, PAPER); g.drawImage(txt(nth(SC.auction, 0), 8), DOOR.x + 11, DOOR.y + 57); g.drawImage(txt(nth(SC.auction, 1), 8), DOOR.x + 11, DOOR.y + 67); }
  if (S.lv.buyers) for (let i = 0; i < S.lv.buyers; i++) { const x = 102 + i * 5, y = 74; g.fillStyle = PAPER; g.fillRect(x, y, 4, 6); box(g, x, y, 4, 6, null); }
  if (S.up.aspidistra) { const x = 320, y = WALL - 2; g.fillStyle = BRASS; g.fillRect(x, y - 8, 10, 8); box(g, x, y - 8, 10, 8, null); g.fillStyle = INK; for (const [dx, dy] of [[-6, -20], [-2, -24], [3, -26], [8, -22], [13, -17]]) ln(g, x + 5, y - 8, x + 5 + dx, y - 8 + dy, INK); g.fillStyle = BAIZE; for (const [dx, dy] of [[-5, -18], [-1, -21], [3, -23], [7, -19], [11, -15]]) g.fillRect(x + 5 + dx, y - 8 + dy, 3, 3); }
  if (S.up.ledger) { g.fillStyle = PAPER; g.fillRect(4, 132, 24, 14); box(g, 4, 132, 24, 14, null); g.fillStyle = INK; for (let i = 0; i < 5; i++) g.fillRect(7 + i * 4, 128 + (i % 2), 2, 5); }
  if (S.up.manual) { g.fillStyle = INK; g.fillRect(96, 196, 20, 8); g.fillStyle = BRASS; g.fillRect(98, 197, 16, 1); g.fillRect(98, 202, 16, 1); }
  // glue pot on the mat, labelled by level
  if (S.lv.glue) { const x = 128, y = 240; g.fillStyle = PAPER; g.fillRect(x, y, 12, 12); box(g, x, y, 12, 12, null); g.fillStyle = BRASS; g.fillRect(x + 2, y + 4, 8, 4); g.fillStyle = INK; g.fillRect(x + 5, y - 4, 2, 4); g.drawImage(txt(E.LINES.glue.levels[S.lv.glue - 1][0], 7), x + 3, y + 2); }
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
  const TS = Sprites.scaleUp(art.TORTOISE, 2);
  const bob = reduced ? 0 : Math.round(Math.sin(t * 1.3) * 1);
  g.drawImage(TS, TORT.x, TORT.y + bob);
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
  g.drawImage(txt(HOUSES[S.tier].box.text, 7), BOX.x + 2, BOX.y + 7);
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
    if (!S.box.length && !over()) label(g, SC.waiting.text, E.BENCH.ox, 176, 12);
    else if (!over()) label(g, SC.tapBox.text, E.BENCH.ox, 178);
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
    if (o.phase === 'arrive' && !flip && !slide && !over()) label(g, o.seeds?.length ? words(SC.tapBroken, o.n) : SC.tap.text, E.BENCH.ox, E.BENCH.y + E.BENCH.h - 17);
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
    if (!over()) label(g, polishing() ? (f.patina < 0.98 ? SC.tooMuch.text : SC.polishing.text) : SC.hold.text, L(o).ox, Math.min(H - 15, Math.round(r.y + r.h + 4)));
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
  const TK = SC.ticket;
  const lines = K.special ? [...TK.string.text] :
    [words(TK.lot, o.lot), o.maker.slice(0, 13), o.era, o.rarity === E.REPRODUCTION ? TK.reproduction.text : o.rarity, o.plate ? TK.plate.text : words(TK.cond, Math.round(o.cond * 100)), words(TK.est, gns(E.estValue(S, o))), words(TK.scrap, gns(E.scrapValue(S, o)))];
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
  { const st = stockShown(); for (let k = 0; k < st.length; k++) { const p = slotPos(k); if (Math.abs(x - p.x) < 11 && y > p.y - 24 && y < p.y + 3) { say(stockLot(E.CAT[st[k]]), true); return; } } }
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
    else if (o.phase === 'judged') say(T.playing.whichOne.text);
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
  if (S.lotN <= 3 && S.restored + S.recycled === 0) say(T.arrival.firstTake.text);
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
  if (E.KINDS[o.kind].special) say(T.playing.string.appraised.text, true);
  else say(lotOf(o), true);
  save(); hud(); acts(true);
}
function doRestore() {
  const o = S.bench; if (!o || flip) return;
  if (!E.canRestore(S)) { sfx.deny(); return; }
  if (E.KINDS[o.kind].special && !o.finale) { E.keep(S); sfx.keep(); say(T.playing.string.kept.text, true); save(); hud(); acts(true); return; }
  const wasKnown = o.known;
  E.restore(S); sfx.restore(); sel = 0;
  order_ = { id: null, list: [] };
  const SS = art.shards(o);   // the shards fly out from where they sit in the object
  if (!wasKnown) say(words(T.playing.sightUnseen, o.lot, o.maker, o.era, o.rarity));
  else if (S.restored === 0 && !o.finale) say(T.arrival.firstRestore.text);
  void SS; save(); hud(); acts(true);
}
function doRecycle() {
  const o = S.bench; if (!o || flip || o.finale) return;
  if (E.KINDS[o.kind].special) { sfx.deny(); say(T.playing.string.notForScrap.text); return; }
  const r = objRect(o);
  const got = E.recycle(S); sfx.recycle();
  recycleAnim = reduced ? null : { kind: o.kind, x: r.x + r.w / 2, y: r.y + r.h / 2, t: 0 };
  floaters.push({ x: r.x + r.w / 2, y: r.y + 10, t: 0, text: words(SC.recycled, fmt(got)) });
  if (S.recycled === 1) say(words(T.arrival.firstRecycle, E.STUFF[o.mat].name, fmt(got)));
  else if (Math.random() < 0.3 || log.since > 12) say(words(T.playing.recycled, o.lot, E.KINDS[o.kind].name, E.STUFF[o.mat].name), true);
  save(); hud(); acts(true); renderShop();
}
function dropShard(o, i) {
  const r = E.fitShard(S, i, o.shards[i].x, o.shards[i].y);
  if (r === 'fit') {
    sfx.fit(); const tg = E.target(o, o.shards[i]);
    parts.emit(8, tg.x, tg.y, { colors: [BRASS, PAPER], speed: 30, life: 0.4, gravity: 0 });
    if (o.phase === 'polish') { if (S.restored === 0 && !o.finale) say(T.arrival.firstWhole.text); else if (o.finale) say(T.finale.whole.text); }
  } else if (r === 'misfit') {
    sfx.misfit(); shake.add(2.5);
    const tg = E.target(o, o.shards[i]); parts.emit(6, tg.x, tg.y, { color: INK, speed: 25, life: 0.4 });
    floaters.push({ x: tg.x, y: tg.y - 8, t: 0, text: words(SC.misfit, Math.round(E.misfitCost(S) * 100)) });
    if (o.misfits === 1 || Math.random() < 0.35) say(words(T.playing.misfit, o.lot), true);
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
  if (!reduced) { const k = Math.max(0, stockShown().lastIndexOf(pc.kind)), p = slotPos(k); flights.push({ kind: pc.kind, x0: r.x + r.w / 2, y0: r.y + r.h / 2, x1: p.x, y1: p.y - 10, t: 0, dur: 0.6 }); }
  floaters.push({ x: r.x + r.w / 2, y: r.y, t: 0, text: words(SC.shelved, fmt(pc.units), E.MATS[pc.cat].unit, E.MATS[pc.cat].name.toLowerCase()) });
  const SH = T.playing.shelved;
  if (f.patina < 0.85) say(words(SH.overpolished, pc.lot), true);
  else if (f.shine > 0.85) { if (Math.random() < 0.5 || S.restored < 3) say(words(SH.justSo, pc.lot), true); }
  else if (Math.random() < 0.4) say(words(SH.dull, pc.lot), true);
  if (S.restored === 1) say(words(T.arrival.firstStock, fmt(pc.units), E.MATS[pc.cat].unit, E.MATS[pc.cat].name.toLowerCase()));
  save(); hud(); acts(true); renderMarket(true); renderShop();
}
function touchSign() {
  S.touches = (S.touches || 0) + 1; touchT = 0.5; sfx.touch();
  say(S.touches === 1 ? T.catalogue.touch.touched.text : words(T.catalogue.touch.touchedAgain, S.touches), S.touches === 1);
}

// ---------- Words: the tortoise speaks only in lot descriptions ----------
const log = createLog($('log'), '🏷');
const say = (t, q) => { if (t) log.say(t, q); };
const AP = T.playing.appraised;
function condWords(c) { return nth(AP.condition, c > 0.9 ? 0 : c > 0.78 ? 1 : c > 0.64 ? 2 : c > 0.52 ? 3 : 4); }
function rarWords(o) { const W_ = AP.rarity, RN = E.RARITY.map(r => r[0]); return o.fake ? W_.reproduction : o.plate ? W_.plate : o.rarity === RN[3] ? W_.veryRare : o.rarity === RN[2] ? W_.rare : o.rarity === RN[1] ? W_.uncommon : ''; }
function lotOf(o) {
  const K = E.KINDS[o.kind];
  return words(AP.lot, o.lot, K.name, o.maker, o.era, condWords(o.cond), rarWords(o), words(AP.provenance));
}
const stockLot = m => words(T.playing.onTheShelf, E.MATS[m].name, fmt(S.inv[m]), E.MATS[m].unit, gns(E.quote(S, m)));
// what the tortoise says when each thing is bought
const G = T.growing;
const BUY_LINES = Object.fromEntries(E.UP_IDS.map(id => [id, T.catalogue[id].bought.text]));
const LINE_LINES = {
  houses: HOUSES.slice(1).map(h => h.bought.text),
  glue: [G.glue.hide, G.glue.fish, G.glue.museum].map(l => l.bought.text),
  buyers: [G.buyers.catalogue, G.buyers.saleroom, G.buyers.telephone, G.buyers.overseas].map(l => l.bought.text),
};
const REP_LINES = { contacts: G.contacts.bought.text, shelf: G.cabinets.bought.text, appr: G.apprentices.bought.text };

// ---------- Alerts ----------
const alert = createAlert($('alert'), { mark: '🏷', now: () => S.t });
// [title, announcement, the tortoise's lot]
function evText(id) {
  const ev = T.events[id], said = id === 'grand' ? (S.evCount.grand === 1 ? ev.first : ev.later) : ev;
  const good = S.ev.mat ? E.MATS[S.ev.mat].name.toLowerCase() : '';
  return [ev.name.text, words(said.announce, good), said.quote.text];
}
function eventStarted() {
  const [title, text, q] = evText(S.ev.id);
  sfx.alert(); alert.show(title, text, q, { icon: art.ALERT_ICON, until: S.ev.until });
}

// ---------- Status ----------
const stars = () => { const n = Math.min(5, Math.floor(S.rep / 20) + (S.rep > 0 ? 1 : 0)); return '★'.repeat(n) + '☆'.repeat(5 - n); };
const STATUS_TIPS = {
  benchBox: () => {
    const o = S.bench, TB = TIPS.bench;
    const foot = !o ? words(TB.empty, S.box.length) : o.phase === 'fit' ? words(TB.fitting, o.shards.filter(s => s.fit).length, o.shards.length, Math.round(o.grade * 100), Math.round(E.misfitCost(S) * 100), E.snapR(S).toFixed(0)) : o.known && !E.KINDS[o.kind].special ? words(TB.judged, o.maker, o.era, o.rarity, fmt(E.estUnits(S, o)), E.MATS[o.cat].unit, E.MATS[o.cat].name.toLowerCase(), gns(E.estValue(S, o)), fmt(E.scrapUnits(S, o)), gns(E.scrapValue(S, o))) : TB.unseen.text;
    return { id: 'benchBox', name: TB.name.text, desc: TB.desc.text, foot };
  },
  gauge: () => ({ id: 'gauge', name: TIPS.gauge.name.text, desc: TIPS.gauge.desc.text, foot: S.bench?.phase === 'polish' ? (() => { const f = E.finish(S.bench, S); return words(TIPS.gauge.polishing, Math.round(f.shine * 100), Math.round(f.patina * 100), f.mult.toFixed(2)); })() : TIPS.gauge.idle.text }),
  boxBox: () => ({ id: 'boxBox', name: TIPS.box.name.text, desc: TIPS.box.desc.text, foot: words(TIPS.box.foot, E.arriveEvery(S).toFixed(1), E.boxCap(S)) }),
  apprBox: () => ({ id: 'apprBox', name: TIPS.apprentices.name.text, desc: words(TIPS.apprentices.desc, E.apprMax(S)), foot: words(TIPS.apprentices.foot, S.appr, S.apprMade) }),
  repBox: () => ({ id: 'repBox', name: TIPS.repute.name.text, desc: TIPS.repute.desc.text, foot: words(TIPS.repute.foot, Math.round(S.rep), E.repDepth(S).toFixed(2)) }),
  meter: () => ({ id: 'meter', name: TIPS.meter.name.text, desc: TIPS.meter.desc.text, foot: `${words(TIPS.meter.foot, gns(S.earned), gns(E.GOAL))}${S.tier < 4 ? '\n' + T.finale.meterHint.text : ''}` }),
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
    if (phase === 'over') hint(T.ending.hint.text);
    else if (phase === 'empty') { actsEl.append(mk(B.next.text, takeNext, { disabled: !S.box.length, hot: S.box.length > 0 })); hint(S.box.length ? '' : B.empty.text); }
    else if (phase === 'flip') hint(B.turning.text);
    else if (phase === 'arrive' || phase === 'judged') {
      const special = E.KINDS[o.kind].special;
      if (phase === 'arrive') actsEl.append(mk(B.turnOver.text, startAppraise, { hot: true }));
      if (special) actsEl.append(mk(B.keep.text, doRestore, { hot: phase === 'judged', id: 'restore' }));
      else {
        actsEl.append(mk(phase === 'judged' ? words(B.restoreFor, gns(E.estValue(S, o))) : B.restore.text, doRestore, { disabled: !E.canRestore(S), id: 'restore' }));
        actsEl.append(mk(words(B.recycle, fmt(E.scrapUnits(S, o))), doRecycle, { id: 'recycle' }));
      }
    } else if (phase === 'fit') {
      if (kbMode) {
        actsEl.append(mk(B.prevShard.text, () => { sel = nextUnfit(o, -1, sel); }), mk(B.nextShard.text, () => { sel = nextUnfit(o, 1, sel); }), mk(B.turn.text, () => { const i = nextUnfit(o, 0, sel); if (i >= 0) turnShard(o, i); }), mk(B.place.text, () => { const i = nextUnfit(o, 0, sel); if (i >= 0) { const tg = E.target(o, o.shards[i]); o.shards[i].x = tg.x; o.shards[i].y = tg.y; dropShard(o, i); } }, { hot: true }));
      } else hint(ptr.touch ? B.dragTouch.text : B.dragMouse.text);
    } else if (phase === 'polish') {
      actsEl.append(mk(B.polish.text, null, { hold: true, hot: true }), mk(B.done.text, doneBtn, { id: 'done' }));
      hint('');
    }
  }
  const done = actsEl.querySelector('[data-k="done"]');
  if (done && o?.phase === 'polish') done.textContent = o.finale ? T.finale.done.text : words(B.doneFor, fmt(E.unitsOf(S, o)), E.MATS[o.cat].unit);
}

// ---------- The Pearlwick trade: the shared commodity market ----------
let saleT = 0;
const ex = createExchange({
  rowsEl: $('xrows'), noteEl: $('xnote'), cashEl: $('cash'), market: E.market, S,
  mats: () => E.unlockedMats(S), charts: () => !!S.up.ledger, palette: PAL, draw, verb: T.market.sold.text,
  canSell: () => !over() && !S.show, onDeny: () => sfx.deny(),
  onSell: (m, q, got) => {
    sfx.sell(); saleT = 3; if (S.up.bell) { sfx.bell(); bellT = 1; }
    if (S.up.touch && Math.random() < 0.5) { S.touches = (S.touches || 0) + 1; touchT = 0.5; }
    if (S.sold <= got + 1e-9) say(T.arrival.firstSale.text);
    else if (log.since > 12 && Math.random() < 0.35) say(words(T.market.soldLot, E.MATS[m].name, fmt(q), E.MATS[m].unit, gns(got)), true);
    save(); hud(); renderShop();
  },
  evLabel: m => S.ev?.mat === m ? (S.ev.id === 'dealer' ? { text: T.events.dealer.label.text, rise: false } : { text: S.ev.id === 'scrapman' ? T.events.scrapman.label.text : T.events.collector.label.text, rise: true }) : null,
  money: gns, fmt, ui: { tipWire, showTip, tipOpenFor, drawSpark },
});
function renderMarket(full) {
  const show = (S.restored > 0 || S.recycled > 0 || E.MAT_IDS.some(m => S.inv[m] > 0)) && !S.show;
  $('xwin').hidden = !show || over();
  $('cash').textContent = gns(S.cash);
  if (!show || over()) return;
  ex.render(full);
  $('stock').textContent = S.up.broker ? T.market.auctioneer.note.text : '';
}

// ---------- The catalogue ----------
const with_ = patch => { const s = { ...S, lv: { ...S.lv }, up: { ...S.up }, ev: null }; patch(s); return s; };
const HOUSE_NAMES = HOUSES.slice(1).map(h => h.name.text);
const HOUSE_DESC = HOUSES.slice(1).map(h => h.desc.text);
function lineTip(id) {
  const lv = id === 'houses' ? S.tier : S.lv[id], s2 = with_(s => { if (id === 'houses') s.tier++; else s.lv[id]++; });
  if (id === 'houses') { const ks = E.KIND_IDS.filter(k => E.KINDS[k].tier === S.tier + 1); return { id: 'l:houses', name: HOUSE_NAMES[S.tier], desc: HOUSE_DESC[S.tier], foot: words(G.houses.foot, ks.map(k => E.KINDS[k].name).join(', '), gns(E.TIER_BASE[S.tier]), gns(E.TIER_BASE[S.tier + 1]), gns(E.lineCostOf(S, id))) }; }
  if (id === 'glue') return { id: 'l:glue', name: E.LINES.glue.levels[lv], desc: G.glue.desc.text, foot: words(G.glue.foot, Math.round(E.misfitCost(S) * 100), Math.round(E.misfitCost(s2) * 100), E.snapR(S).toFixed(1), E.snapR(s2).toFixed(1), gns(E.lineCostOf(S, id))) };
  return { id: 'l:buyers', name: E.LINES.buyers.levels[lv], desc: G.buyers.desc.text, foot: words(G.buyers.foot, fmt(E.depth(S, 'bricabrac') * Math.LN2), fmt(E.depth(s2, 'bricabrac') * Math.LN2), (E.depthMult(s2) / E.depthMult(S)).toFixed(1), gns(E.lineCostOf(S, id))) };
}
function upEffect(id) {
  const s2 = with_(s => { s.up[id] = 1; });
  const fx = T.catalogue[id]?.effect;
  if (id === 'loupe') return words(fx, E.appraiseTime(S).toFixed(1), E.appraiseTime(s2).toFixed(2));
  if (id === 'lamp') return words(fx, E.snapR(S).toFixed(1), E.snapR(s2).toFixed(1));
  if (id === 'turntable') return words(fx, Math.round(E.pRightWay(S) * 100), Math.round(E.pRightWay(s2) * 100));
  if (id === 'chamois') return words(fx);
  if (id === 'window') return words(fx, E.depthMult(S).toFixed(2), E.depthMult(s2).toFixed(2));
  if (id === 'ledger') return words(fx);
  if (id === 'broker') return words(fx);
  if (id === 'manual') return words(fx, E.apprMax(S), E.apprMax(s2));
  if (id === 'sign') return words(fx);
  return '';
}
const upTip = u => { const fx = upEffect(u.id); return { id: u.id, name: u.name, desc: u.desc, foot: (fx ? fx + '\n' : '') + gns(u.cost) + (u.kind === 'odd' ? ' · ' + T.catalogue.odd.text : '') }; };
const REP_TIP = {
  contacts: () => ({ id: 'r:contacts', name: G.contacts.name.text, desc: G.contacts.desc.text, foot: words(G.contacts.foot, E.arriveEvery(S).toFixed(1), E.arriveEvery(with_(s => s.contacts++)).toFixed(1), E.boxCap(S), E.boxCap(with_(s => s.contacts++)), S.contacts, gns(E.contactCost(S))) }),
  shelf: () => ({ id: 'r:shelf', name: G.cabinets.name.text, desc: G.cabinets.desc.text, foot: words(G.cabinets.foot, E.cabinetMult(S).toFixed(2), E.cabinetMult(with_(s => s.shelfLv++)).toFixed(2), S.shelfLv, gns(E.shelfCost(S))) }),
  appr: () => ({ id: 'r:appr', name: G.apprentices.tipName.text, desc: words(G.apprentices.desc, E.apprMax(S)), foot: words(G.apprentices.foot, S.appr, Math.round(E.apprTime(S, 3)), gns(E.apprCost(S))) }),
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
  for (const id of ['houses', 'glue', 'buyers']) {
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
  boughtTip: u => ({ id: 'bought:' + u.id, name: u.name, desc: u.desc, joke: BUY_LINES[u.id] ? `“${BUY_LINES[u.id]}”` : '', foot: u.kind === 'odd' ? T.catalogue.boughtOdd.text : T.catalogue.bought.text, inline: true }),
  ui: app.ui, uiKey: 'pwBought', emptyText: () => S.restored + S.recycled > 0 ? T.catalogue.empty.text : '', money: gns,
});
function renderShop() { const n = shop.render(); app.shopState(ID, { open: !(over() || (!cells().length && S.restored + S.recycled === 0)), fresh: shop.hasNew(), n }); return n; }
function after(line) { hideTip(); if (line) say(line, true); bgCache = null; save(); renderShop(); hud(); renderMarket(true); acts(true); }
function buyRep(id) {
  if (!E.buyRep(S, id)) { sfx.deny(); return; }
  sfx.buy();
  const n = E.repCount(S, id);
  after(n === 1 || Math.random() < 0.15 ? REP_LINES[id] : '');
  if (id === 'appr' && n === 1) say(G.apprentices.first.text);
}
function buyLine(id) {
  if (!E.buyLine(S, id)) { sfx.deny(); return; }
  if (id === 'houses') { sfx.houses(); shake.add(1.5); after(LINE_LINES.houses[S.tier - 1]); }
  else { sfx.buy(); after(LINE_LINES[id][S.lv[id] - 1]); }
}
function doBuy(id) { if (!E.buy(S, id)) { sfx.deny(); return; } sfx.buy(); if (id === 'bell') bellT = 1; after(BUY_LINES[id]); if (id === 'broker') say(T.catalogue.broker.arrives.text); }

// ---------- The finale ----------
function startShowdown() {
  if (S.show || S.ended || !E.ready(S)) return;
  drag = null; flip = null; slide = null;
  E.startShowdown(S); order_ = { id: null, list: [] };
  $('faceBtn').hidden = true;
  sfx.finale(); sfx.alert();
  say(T.finale.opened.text, true);
  alert.show(T.finale.alert.title, T.finale.alert.body.text, '', { ok: T.finale.alert.ok.text, icon: art.ALERT_ICON });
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
  $('endStats').textContent = words(END.stats, clock(S.t || 0), S.restored, S.recycled, gns(Math.max(S.earned, E.GOAL)), grade);
  if (!resumed) {
    sfx.finale();
    say(END.said.text, true);
    app.finished(ID, [words(END.card.time, clock(S.t || 0)), words(END.card.taken, gns(Math.max(S.earned, E.GOAL))), words(END.card.restored, S.restored), words(END.card.mirror, grade)]);
    setTimeout(() => endEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 600);
  } else say(END.resumed.text);
  hud(); acts(true);
}
$('againBtn').addEventListener('click', () => {
  endEl.hidden = true; S.post = true;
  say(T.after.reopened.text, true);
  save(); renderMarket(true); renderShop(); hud(); acts(true); app.refresh();
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

// ---------- HUD ----------
let incRate = 0; const incWin = [];
function hud() {
  const o = S.bench;
  $('benchName').textContent = over() ? END.bench.text : !o ? ST.clear.text : o.finale ? T.finale.bench.text : E.KINDS[o.kind].name;
  $('benchNote').textContent = !o ? `${S.box.length ? ST.next.text : ST.waiting.text}` : o.phase === 'arrive' ? (flip ? ST.turning.text : ST.unseen.text) : o.phase === 'judged' ? (E.KINDS[o.kind].special ? ST.notForSale.text : words(ST.judged, gns(E.estValue(S, o)), gns(E.scrapValue(S, o)))) : o.phase === 'fit' ? words(ST.fitting, o.shards.filter(s => s.fit).length, o.shards.length, Math.round(o.grade * 100)) : words(ST.grade, Math.round(o.grade * 100));
  $('boxN').textContent = S.box.length;
  $('apprBox').hidden = !S.appr; $('apprN').textContent = S.appr; $('apprNote').textContent = S.appr === 1 ? ST.apprentice.text : ST.apprentices.text;
  $('rep').textContent = stars();
  $('status').hidden = over();
  actsEl.hidden = over();
  const shown = S.ended ? Math.max(S.earned, E.GOAL) : S.earned;
  $('earned').textContent = gns(shown);
  $('meterFill').style.width = `${Math.min(100, shown / E.GOAL * 100)}%`;
  const tl = $('tierLbl'); if (tl) tl.textContent = S.ended ? (S.post ? T.after.status.text : END.status.text) : S.show ? T.finale.status.text : HOUSES[S.tier].status.text;
  const ready = E.ready(S), rich = S.earned >= E.GOAL && !S.show && !S.ended;
  $('goalNote').hidden = !rich;
  $('goalNote').textContent = ready ? T.finale.readyNote.text : T.finale.notYet.text;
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
    const GW = ST.gauge;
    $('gaugeWord').textContent = f.patina < 0.6 ? GW.stripped : f.patina < 0.98 ? GW.tooMuch : f.shine > 0.93 ? GW.justSo : f.shine > 0.4 ? GW.gleaming : GW.dull;
  } else { $('gaugeFill').style.width = '0%'; g.classList.remove('over'); $('gaugeWord').textContent = ST.gauge.idle.text; }
}

// ---------- Frame ----------
let rateT = 0, chatT = 0;
function tick(dt) {
  const o0 = S.bench;
  const out = E.step(S, dt);
  log.step(dt);
  if (out.ev === 'start') eventStarted();
  if (out.ev === 'end') renderMarket(true);
  if (out.broker) {
    sfx.broker(); saleT = 2;
    const [m, q] = out.broker[0];
    $('xnote').textContent = words(T.market.auctioneer.sold, fmt(q), E.MATS[m].unit, E.MATS[m].name.toLowerCase(), gns(out.broker.reduce((a, x) => a + x[2], 0)));
    renderShop();
  }
  for (const a of out.appr) { sfx.apprentice(); if (a.units && S.apprMade === 1) say(G.apprentices.firstMended.text); }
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
  if (bellT > 0) bellT -= dt; if (touchT > 0) touchT -= dt; if (saleT > 0) saleT -= dt;
  parts.step(dt);
  chatT += dt; if (chatT > 140 && log.since > 30) { chatT = 0; if (Math.random() < 0.5) { const st = stockShown(), k = st[Math.floor(Math.random() * st.length)]; if (k) say(stockLot(E.CAT[k]), true); } }
  rateT += dt; incWin.push([S.t, S.earned]); while (incWin.length && S.t - incWin[0][0] > 30) incWin.shift();
  if (rateT > 0.25) { rateT = 0; incRate = incWin.length > 1 ? (S.earned - incWin[0][1]) / Math.max(1, S.t - incWin[0][0]) : 0; renderMarket(S.histT < 0.3); renderShop(); hud(); acts(); }
  gauge();
  alert.step(() => S.ev == null);
  if (E.ready(S) && !S.saidReady) { S.saidReady = 1; sfx.alert(); say(T.finale.ready.text); hud(); }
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
    if (saleT > 0) { const n = S.up.broker ? 2 : 1; for (let i = 0; i < n; i++) ctx.drawImage(art.COLLECTOR, DOOR.x + 12 + i * 10, DOOR.y + 24 - (i % 2) * 2); }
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
  for (const fl of flights) { fl.t += dt; const u = Math.max(0, Math.min(1, fl.t / fl.dur)), v = ease.inOut(u), m = art.mini(fl.kind); ctx.drawImage(m, Math.round(fl.x0 + (fl.x1 - fl.x0) * v - m.width / 2), Math.round(fl.y0 + (fl.y1 - fl.y0) * v - Math.sin(v * Math.PI) * 24 - m.height / 2)); }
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
  else if (S.restored + S.recycled === 0 && !S.bench) say(T.arrival.welcome.text);
  else say(T.away.back.text, true);
  renderMarket(true); renderShop(); hud(); acts(true);
}
function show() {
  bgCache = null; shop.reset(); ex.reset(); flip = null; slide = null; drag = null;
  if (S.bench && S.bench.phase === 'fit') S.bench.shards.forEach(s => { if (!s.fit) s.back = true; });
  renderMarket(true); renderShop(); hud(); acts(true);
  if (S.ended && !S.post) { endEl.hidden = false; app.shopState(ID, { open: false }); }
}
function awayNote(got) { return got && got.pieces ? words(T.away.note, S.appr, got.pieces, !!S.up.broker, gns(got.cash)) : null; }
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
