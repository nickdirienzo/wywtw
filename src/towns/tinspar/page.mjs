// Scrap Your Way to Success: Tinspar Works. The Foreman (a mole in a flat cap, who speaks only in
// numbered steps) takes the yard's abandoned machines apart on the bench, in the right order, and sells
// the parts to the people who post orders on the board. Hold a screw to turn it out; lift what comes
// free; mind what rests on what. The shell (src/app.mjs) owns saving, the frame loop and the window.
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import * as E from './economy.mjs';
import { createArt } from './art.mjs';
import { createDraw, line, textSprite } from '../../core/draw.mjs';
import { createTweens, createParticles, createShake, ease } from '../../core/anim.mjs';
import { tipWire, showTip, hideTip, tipOpenFor, createShop, createLog, createAlert, drawSpark, reduced, pick } from '../../core/ui.mjs';
import { fmt, money, secs, clock } from '../../core/fmt.mjs';

// The Works' palette: soot on oily paper, rust, brass, and machine-shop green for the desktop.
export const PAL = { INK: '#3d2b24', PAPER: '#f1e9d6', PINK: '#d97a4a', MINT: '#e5c25c', THISTLE: '#9aa596' };
const { INK, PAPER, PINK, MINT, THISTLE } = PAL;
const W = E.W, H = E.H, BENCH_Y = 200;

export function createScrap(app) {
const S = app.state, ID = app.id;
const $ = s => document.getElementById(`${ID}-${s}`);
const save = () => app.save();
const over = () => S.ended && !S.post;

// ---------- Sound: none yet. Every moment that should make one is named here. ----------
const sfx = Object.fromEntries(['pick', 'turn', 'squeak', 'pop', 'lift', 'tray', 'stuck', 'strain', 'bend', 'crack', 'collapse', 'bin', 'load',
  'delivery', 'order', 'fill', 'expire', 'shelfFull', 'sell', 'coin', 'buy', 'bay', 'unlock', 'deny', 'alert', 'apprentice', 'clerk', 'whistle',
  'urn', 'finale', 'engine'].map(k => [k, () => {}]));
const musicKey = () => null;

// ---------- The window body ----------
const root = app.root;
root.innerHTML = `
  <div class="stagewrap">
    <canvas class="scene" id="${ID}-stage" width="400" height="260" tabindex="0" aria-label="Tinspar Works: a machine on the bench. Hold a screw to turn it out, then tap or drag a free part to lift it. Keyboard: arrow keys choose a screw, a part or a machine in the yard; hold Space or Enter on a screw to turn it out; press it on a part to lift it; F forces a part; X scraps the rest."></canvas>
    <div class="alert" id="${ID}-alert" role="status" hidden></div>
  </div>
  <div class="status" id="${ID}-status">
    <span class="tipped" id="${ID}-benchBox" tabindex="0" aria-describedby="tip"><b id="${ID}-benchName">the bench is clear</b> · <span id="${ID}-benchParts"></span></span>
    <span class="tipped gauge" id="${ID}-gauge" tabindex="0" aria-describedby="tip"><span>turn</span><i><b id="${ID}-gaugeFill"></b></i><em id="${ID}-gaugeWord">idle</em></span>
    <span class="tipped" id="${ID}-yardBox" tabindex="0" aria-describedby="tip">⚙ <b id="${ID}-yardN">0</b> in the yard · <span id="${ID}-yardRate"></span></span>
    <span class="tipped" id="${ID}-apprBox" tabindex="0" aria-describedby="tip" hidden>🐭 <b id="${ID}-apprN">0</b> · <span id="${ID}-apprRate">0</span>/min</span>
    <button type="button" class="mac" id="${ID}-binBtn" hidden>Scrap the rest</button>
  </div>
  <div class="${ID}-markets">
  <div class="market" id="${ID}-board">
    <div class="mhead"><b>Orders board · <span id="${ID}-cash">$0</span></b><span class="xnote" id="${ID}-onote"></span></div>
    <div class="xrows" id="${ID}-orows"></div>
    <div class="stock" id="${ID}-stock"></div>
  </div>
  <div class="market" id="${ID}-xwin" hidden>
    <div class="mhead"><b>Scrap merchant</b><span class="xnote" id="${ID}-xnote"></span></div>
    <div class="xrows" id="${ID}-xrows"></div>
  </div>
  </div>
  <div class="meter" id="${ID}-meter" tabindex="0" aria-describedby="tip">
    <div class="lbl"><span>Six figures: <b id="${ID}-earned">$0</b> of $150,000 earned</span><span id="${ID}-incRate"></span></div>
    <div class="track"><b id="${ID}-meterFill"></b></div>
    <div class="goalnote" id="${ID}-goalNote" hidden></div>
    <button type="button" class="mac def facebtn" id="${ID}-faceBtn" hidden>Strip the Great Engine</button>
  </div>
  <div class="log" id="${ID}-log" aria-live="polite"></div>`;
const section = root.closest('section') || root.parentElement;
const endEl = document.createElement('section');
endEl.className = 'win ending'; endEl.id = `${ID}-ending`; endEl.hidden = true;
endEl.innerHTML = `
  <div class="bar"><h2>Read Me</h2></div>
  <div class="body">
    <p>The last bolt comes out of the bedplate, and the Great Engine is in pieces: every part numbered and laid out across the yard in rows, the way the manual says. It drove every lathe in the Works until the winter it seized. After that nobody could fix anything, and the yard filled up.</p>
    <p>Inside the boiler, where nobody had looked for forty years, there was a tin box. In it is the first Tinspar Works manual, in pencil, in the Founder’s hand. Step 1 is: <i>Do not panic.</i></p>
    <p class="sail">TINSPAR WORKS · OPEN · ALL ORDERS WELCOME</p>
    <p>Tomorrow the Foreman will put the Great Engine back together, better, and the lathes will turn again, and the town will bring its broken things to the gate instead of to the river. The board is full of orders. The yard is nearly empty. Tonight there is tea.</p>
    <p class="rhyme">“Step 1. Put it all back together. Step 2. Better. Step 3. Tea.”</p>
    <p class="stats" id="${ID}-endStats"></p>
    <div class="btns"><button id="${ID}-againBtn" class="endbtn" type="button">Next machine, please</button></div>
  </div>`;
section.append(endEl);

// A few rules of our own, on top of the shared stylesheet (no inline <style>: a constructed sheet).
if (!document.adoptedStyleSheets.some(s => s._tinspar)) try {
  const sh = new CSSStyleSheet(); sh._tinspar = 1;
  sh.replaceSync(`
    #${ID}-gauge i::after { display: none; }
    #${ID}-status .mac { padding: 3px 9px; font-size: 12.5px; }
    #${ID}-orows .xrow { grid-template-columns: 1fr 56px 50px 82px; }
    #${ID}-orows .xrow .nm small { display: block; }
    #${ID}-orows .xrow.rush .nm b::after { content: " · rush"; }
    #${ID}-orows .xrow.rush { box-shadow: inset 3px 0 0 var(--pink); }
    #${ID}-orows .none { padding: 4px 2px; font-size: 13px; }
    #${ID}-orows { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
    #${ID}-xrows { grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sh];
} catch (e) {}

// ---------- Drawing kit ----------
const stage = $('stage'), ctx = stage.getContext('2d');
const draw = createDraw(ctx);
const dither = (lv, c = INK, bg = null) => draw.dither(lv, c, bg);
const ln = (g, a, b, c, d, col = INK, w = 1) => line(g, a, b, c, d, col, w);
const txt = (s, size, col = INK) => textSprite(s, size, col);
const tweens = createTweens(), parts = createParticles(), shake = createShake();
const ART = createArt(PAL, draw);
const ALERT_ICON = Sprites.register('works alert', Sprites.pixel(`
  ......kkkk......
  ...kk.kmmk.kk...
  ..kmmkkmmkkmmk..
  ..kmmmmmmmmmmk..
  ...kmmkkkkmmk...
  .kkmmkwwwwkmmkk.
  kmmmkwwkkwwkmmmk
  kmmmkwkkkkwkmmmk
  kmmmkwwkkwwkmmmk
  .kkmmkwwwwkmmkk.
  ...kmmkkkkmmk...
  ..kmmmmmmmmmmk..
  ..kmmkkmmkkmmk..
  ...kk.kmmk.kk...
  ......kkkk......`, { k: INK, w: PAPER, m: MINT }));

// ---------- Scene layout ----------
const WIN = { x: 6, y: 5, w: 136, h: 40 }, BOARD = { x: 176, y: 4, w: 118, h: 41 };
const SHELF = { x: 302, y: 50, w: 94 }, TRAY = { x: 300, y: 188, w: 68, h: 12 };
const CARD = { x: 4, y: 213, w: 34, h: 43, gap: 36, n: 7 };
const APX = 262;

let bgCache = null;
function background() {
  if (bgCache) return bgCache;
  const c = Sprites.canvas(W, H), g = c.getContext('2d');
  // the shed wall: whitewashed boards
  g.fillStyle = PAPER; g.fillRect(0, 0, W, BENCH_Y);
  g.fillStyle = dither(2, THISTLE, null); g.fillRect(0, 0, W, BENCH_Y);
  g.fillStyle = dither(1, INK, null); for (let x = 0; x < W; x += 20) g.fillRect(x, 0, 1, BENCH_Y);
  // the window onto the yard
  const { x, y, w, h } = WIN;
  g.fillStyle = PAPER; g.fillRect(x, y, w, h);
  g.fillStyle = dither(3, THISTLE, null); g.fillRect(x, y, w, 14);
  // stacks of machines nobody could fix
  g.fillStyle = dither(9, INK, THISTLE);
  for (const [sx, sw, sh] of [[x + 2, 26, 18], [x + 22, 18, 26], [x + 42, 30, 14], [x + 66, 14, 22]]) g.fillRect(sx, y + h - sh, sw, sh);
  g.fillStyle = INK; for (const [sx, sy] of [[x + 8, y + h - 20], [x + 26, y + h - 28], [x + 50, y + h - 16]]) { ART.ring(g, sx, sy, 3); }
  // the yard crane
  g.fillStyle = INK; g.fillRect(x + 36, y + 4, 2, h - 4); ln(g, x + 37, y + 5, x + 62, y + 9); ln(g, x + 60, y + 9, x + 60, y + 18);
  // a traction engine under a tarpaulin, with dried kelp on it (nobody says anything about it)
  const tx = x + 86, ty = y + h;
  g.fillStyle = dither(6, INK, THISTLE); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + 3, ty - 14); g.lineTo(tx + 14, ty - 19); g.lineTo(tx + 17, ty - 27); g.lineTo(tx + 22, ty - 27); g.lineTo(tx + 24, ty - 19); g.lineTo(tx + 40, ty - 17); g.lineTo(tx + 45, ty); g.closePath(); g.fill();
  ln(g, tx, ty - 1, tx + 3, ty - 14); ln(g, tx + 3, ty - 14, tx + 14, ty - 19); ln(g, tx + 14, ty - 19, tx + 17, ty - 27); ln(g, tx + 17, ty - 27, tx + 22, ty - 27); ln(g, tx + 22, ty - 27, tx + 24, ty - 19); ln(g, tx + 24, ty - 19, tx + 40, ty - 17); ln(g, tx + 40, ty - 17, tx + 45, ty - 1);
  ln(g, tx + 8, ty - 16, tx + 10, ty - 1, PAPER); ln(g, tx + 32, ty - 17, tx + 33, ty - 1, PAPER);
  g.fillStyle = INK; g.beginPath(); g.arc(tx + 9, ty - 3, 4, 0, 7); g.fill(); g.beginPath(); g.arc(tx + 36, ty - 3, 4, 0, 7); g.fill();
  for (const [kx, ky, n] of [[tx + 5, ty - 13, 4], [tx + 20, ty - 21, 5], [tx + 28, ty - 18, 3], [tx + 41, ty - 13, 5]]) for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? MINT : INK; g.fillRect(kx + (i % 2), ky + i, 1, 1); }
  // window frame
  g.fillStyle = INK; g.fillRect(x - 2, y - 2, w + 4, 2); g.fillRect(x - 2, y + h, w + 4, 3); g.fillRect(x - 2, y, 2, h); g.fillRect(x + w, y, 2, h);
  g.fillRect(x + (w >> 1), y, 2, h); g.fillRect(x, y + (h >> 1) - 4, w, 1);
  // the orders board (cork)
  g.fillStyle = dither(5, PINK, PAPER); g.fillRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  ART.box(g, BOARD.x - 1, BOARD.y - 1, BOARD.w + 2, BOARD.h + 2); ART.box(g, BOARD.x, BOARD.y, BOARD.w, BOARD.h, MINT);
  g.drawImage(txt('ORDERS', 10), BOARD.x + 3, BOARD.y);
  // the pegboard
  g.fillStyle = dither(4, PINK, PAPER); g.fillRect(302, 4, 94, 42); ART.box(g, 302, 4, 94, 42);
  g.fillStyle = INK; for (let yy = 8; yy < 44; yy += 5) for (let xx = 306; xx < 394; xx += 5) g.fillRect(xx, yy, 1, 1);
  // a hammer, pliers and a hacksaw that were always there
  g.fillStyle = PINK; g.fillRect(366, 9, 3, 18); ART.box(g, 366, 9, 3, 18); g.fillStyle = THISTLE; g.fillRect(361, 7, 13, 5); ART.box(g, 361, 7, 13, 5);
  ln(g, 380, 8, 386, 24); ln(g, 386, 8, 380, 24); g.fillStyle = PINK; g.fillRect(379, 20, 3, 6); g.fillRect(385, 20, 3, 6);
  g.fillStyle = INK; g.fillRect(352, 8, 2, 14); ln(g, 352, 8, 340, 12); ln(g, 352, 21, 340, 17); ln(g, 340, 12, 340, 17); g.fillStyle = PINK; g.fillRect(353, 9, 4, 12);
  // the bench
  g.fillStyle = dither(6, PINK, PAPER); g.fillRect(0, BENCH_Y, W, 6);
  g.fillStyle = INK; g.fillRect(0, BENCH_Y, W, 1); g.fillRect(0, BENCH_Y + 6, W, 2);
  for (let xx = 30; xx < W; xx += 47) g.fillRect(xx, BENCH_Y + 2, 6, 1);
  // the floor by the door, where the yard's machines wait
  g.fillStyle = PAPER; g.fillRect(0, BENCH_Y + 8, W, H - BENCH_Y - 8);
  g.fillStyle = dither(1, INK, null); g.fillRect(0, BENCH_Y + 8, W, H - BENCH_Y - 8);
  g.fillStyle = INK; for (let xx = 0; xx < W; xx += 33) g.fillRect(xx, H - 2, 20, 1);
  g.fillStyle = INK; g.fillRect(APX - 4, BENCH_Y + 10, 1, H - BENCH_Y - 12);
  g.drawImage(txt('yard', 10), 4, BENCH_Y + 7); g.drawImage(txt('apprentices', 10), APX, BENCH_Y + 7);
  return (bgCache = c);
}

// ---------- Part sprites ----------
const sprCache = new WeakMap();
function partSpr(p) {
  const key = `${p.grade < E.SOUND ? 'x' : 'o'}${p.w}`;
  const c = sprCache.get(p);
  if (c && c.key === key) return c.c;
  const s = ART.partSprite(p, E.KINDS); sprCache.set(p, { key, c: s }); return s;
}

// ---------- Input state ----------
const ptr = { down: false, x: -99, y: -99, x0: 0, y0: 0, inside: false, touch: false };
let press = null;          // { kind: 'fast'|'part', pid, i, moved, strain }
let keyTurn = null, kbSel = 0, kbAt = -99, wiggle = null, benchIn = null, lastT = 0;
const fallAnim = {};       // pid -> { from, t }
let flying = [], floaters = [], tray = [];
function toStage(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
for (const ev of ['touchstart', 'touchmove']) stage.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('selectstart', e => e.preventDefault());

// What's under a point
function hitFast(x, y, r) {
  const m = E.cur(S); if (!m) return null;
  let best = null, bd = r * r;
  for (const [p, i] of E.reachable(m)) { const f = p.fast[i], d = (f.x - x) ** 2 + (f.y - y) ** 2; if (d <= bd) { bd = d; best = { pid: p.id, i }; } }
  return best;
}
function hitPart(x, y) {
  const m = E.cur(S); if (!m) return null;
  let best = null;
  for (const p of m.parts) if (!p.gone && x >= p.x - 1 && x <= p.x + p.w + 1 && y >= p.y - 1 && y <= p.y + p.h + 1 && (!best || p.d > best.d)) best = p;
  return best;
}
const cardAt = i => ({ x: CARD.x + i * CARD.gap, y: CARD.y, w: CARD.w, h: CARD.h });
function hitYard(x, y) {
  for (let i = 0; i < Math.min(S.yard.length, CARD.n); i++) { const c = cardAt(i); if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return i; }
  return -1;
}

stage.addEventListener('pointerdown', e => {
  e.preventDefault(); stage.setPointerCapture?.(e.pointerId);
  const [x, y] = toStage(e);
  Object.assign(ptr, { down: true, x, y, x0: x, y0: y, touch: e.pointerType !== 'mouse', inside: true });
  kbAt = -99;
  if (over()) return;
  const m = E.cur(S);
  if (!m) {
    const yi = hitYard(x, y);
    if (yi >= 0) loadAt(yi);
    else if (S.yard.length) say(`Step 1. Pick a machine from the yard, down by the door. Step 2. Tap it.`, true);
    return;
  }
  const fh = hitFast(x, y, ptr.touch ? 11 : 6);
  if (fh) { press = { kind: 'fast', ...fh }; sfx.pick(); return; }
  const p = hitPart(x, y);
  if (p) { press = { kind: 'part', pid: p.id, moved: false, strain: 0 }; return; }
  if (hitYard(x, y) >= 0) say('Step 1. Finish the machine on the bench. Step 2. Then the next one. Step 3. Or scrap the rest.', true);
});
stage.addEventListener('pointermove', e => {
  const [x, y] = toStage(e); ptr.x = x; ptr.y = y; ptr.inside = true; ptr.touch = e.pointerType !== 'mouse';
  if (press?.kind === 'part' && ptr.down) {
    const d = Math.hypot(x - ptr.x0, y - ptr.y0);
    if (d > 5) press.moved = true;
    const m = E.cur(S), p = m?.parts[press.pid];
    if (!p || p.gone) { press = null; return; }
    if (press.moved && !E.isFree(m, p)) {
      const was = press.strain; press.strain = d;
      if (d > 14 && was <= 14) sfx.strain();
      if (d > 36) { const pid = press.pid; press = null; doLift(pid, true); }
    }
  }
});
function release() {
  ptr.down = false;
  const pr = press; press = null;
  if (!pr || over()) return;
  if (pr.kind === 'part') {
    const m = E.cur(S), p = m?.parts[pr.pid];
    if (!p || p.gone) return;
    if (!pr.moved || E.isFree(m, p)) doLift(pr.pid);
    else { explainStuck(p, true); }
  }
}
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', () => { ptr.down = false; press = null; });
stage.addEventListener('pointerleave', () => { ptr.inside = false; });

// Keyboard: arrows choose, Space (held) turns a screw out, Enter lifts, F forces, X scraps the rest.
function targets() {
  const m = E.cur(S);
  if (!m) return S.yard.slice(0, CARD.n).map((k, i) => { const c = cardAt(i); return { type: 'yard', i, x: c.x + c.w / 2, y: c.y + c.h / 2 }; });
  const out = [];
  for (const [p, i] of E.reachable(m)) out.push({ type: 'fast', pid: p.id, i, x: p.fast[i].x, y: p.fast[i].y });
  for (const p of E.present(m)) out.push({ type: 'part', pid: p.id, x: p.x + p.w / 2, y: p.y + p.h / 2 });
  return out.sort((a, b) => a.x - b.x || a.y - b.y);
}
const kbTarget = () => { const t = targets(); if (!t.length) return null; kbSel = ((kbSel % t.length) + t.length) % t.length; return t[kbSel]; };
stage.addEventListener('keydown', e => {
  if (over()) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(k)) { e.preventDefault(); kbSel += k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1; kbAt = lastT; keyTurn = null; return; }
  const t = kbTarget();
  if (k === ' ' || k === 'Enter') {
    e.preventDefault(); kbAt = lastT;
    if (e.repeat || !t) return;
    if (t.type === 'yard') loadAt(t.i);
    else if (t.type === 'fast') { keyTurn = { pid: t.pid, i: t.i }; sfx.pick(); }
    else doLift(t.pid);
  } else if ((k === 'f' || k === 'F') && t?.type === 'part') { e.preventDefault(); doLift(t.pid, true); }
  else if (k === 'x' || k === 'X' || k === 'Delete') { e.preventDefault(); binRest(); }
});
stage.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') keyTurn = null; });
stage.addEventListener('blur', () => { keyTurn = null; });

// ---------- Doing things ----------
function loadAt(i) {
  if (E.cur(S) || over()) return;
  const m = E.loadMachine(S, i); if (!m) return;
  sfx.load(); benchIn = { t: 0 }; kbSel = 0;
  if (S.machines === 0 && !S.saidHow) { S.saidHow = 1; say('Step 1. Find a screw you can reach: they wink. Step 2. Hold it until it comes out. Step 3. Lift whatever comes free. Step 4. Panic later, in your own time.', true); }
  else if (log.since > 20 && Math.random() < 0.35) say(pick(LOAD_LINES)(E.TPL[m.type].name), true);
  save(); hud();
}
function turnTick(dt) {
  const tgt = press?.kind === 'fast' && ptr.down ? press : keyTurn;
  if (!tgt) return;
  const m = E.cur(S), p = m?.parts[tgt.pid], f = p?.fast[tgt.i];
  if (!f || p.gone || f.out >= 1) { press = keyTurn = null; return; }
  if (press === tgt && Math.hypot(ptr.x - f.x, ptr.y - f.y) > (ptr.touch ? 22 : 14)) return;   // slid off it: it waits
  const r = E.turn(S, tgt.pid, tgt.i, dt);
  turnSnd += dt; if (turnSnd > 0.14) { turnSnd = 0; sfx.turn(); if (f.rust > 0.5) sfx.squeak(); }
  if (r === 'out') {
    sfx.pop(); if (press === tgt) press = null; if (keyTurn === tgt) keyTurn = null;
    flying.push({ kind: 'screw', b: f.b, x: f.x, y: f.y, tx: TRAY.x + 8 + Math.random() * 50, ty: TRAY.y + 4, t: 0, dur: 0.5 });
    parts.emit(4, f.x, f.y, { colors: [INK, MINT], speed: 30, life: 0.35, gravity: 120 });
    if (!S.saidScrew) { S.saidScrew = 1; say('Step 1. One out. Step 2. Put it in the tray. Step 3. Never, ever lose it.', true); }
    hud();
  } else if (r === 'blocked') { press = keyTurn = null; }
}
let turnSnd = 0;
function explainStuck(p, dragged) {
  const m = E.cur(S), nf = E.fastened(p), q = E.coverOf(m, p);
  sfx.stuck(); wiggle = { pid: p.id, t: 0 };
  const name = E.kindName(p.k);
  const word = n => p.fast.find(f => f.out < 1)?.b ? (n === 1 ? 'bolt' : 'bolts') : (n === 1 ? 'screw' : 'screws');
  const force = !S.saidForce ? ' Step 3. Or drag it hard and force it, and accept the consequences.' : '';
  if (q) say(`Step 1. The ${E.kindName(q.k)} is in front of the ${name}. Step 2. Lift that first.${force}`, true);
  else if (nf) say(`Step 1. The ${name} is still held by ${nf} ${word(nf)}. Step 2. Turn ${nf === 1 ? 'it' : 'them'} out first.${force}`, true);
  if (force) S.saidForce = 1;
}
function doLift(pid, force = false) {
  const m = E.cur(S); if (!m || over()) return;
  const p = m.parts[pid]; if (!p || p.gone) return;
  const spr = partSpr(p), from = { x: p.x, y: p.y };
  const r = E.lift(S, pid, { force });
  if (!r) return;
  if (r.stuck) { explainStuck(p); return; }
  sfx.lift();
  const toShelf = r.tray.to === 'shelf';
  flying.push({ kind: 'part', spr, x: from.x, y: from.y, w: p.w, h: p.h, tx: toShelf ? SHELF.x + 40 : TRAY.x + TRAY.w / 2, ty: toShelf ? SHELF.y + 10 : TRAY.y, t: 0, dur: 0.6, k: p.k, scrap: !toShelf });
  if (r.how === 'bent') { sfx.bend(); shake.add(2); say(pick(BENT_LINES)(E.kindName(p.k)), true); }
  else if (r.how === 'cracked') { sfx.crack(); shake.add(3); say(pick(CRACK_LINES)(E.kindName(p.k)), true); }
  if (r.fell.length) {
    sfx.collapse(); shake.add(4 + r.fell.length * 1.5);
    for (const f of r.fell) { const q = m.parts[f.id]; fallAnim[f.id] = { from: q.fromY, t: 0 }; parts.emit(10, q.x + q.w / 2, m.floor, { colors: [INK, THISTLE, PAPER], speed: 50, spread: 2.4, life: 0.6, gravity: 140 }); }
    const broke = r.fell.filter(f => f.broke).length;
    say(S.collapses === 1 ? `Step 1. Something was resting on that. Step 2. It is now resting on the bench${broke ? ', in pieces' : ''}. Step 3. Read the machine first: what sits on what.` : pick(COLLAPSE_LINES), true);
  }
  const k = E.kindName(p.k);
  if (toShelf) {
    floaters.push({ x: p.x + p.w / 2, y: p.y, t: 0, text: `${k} → shelf` });
    if (!S.saidShelf) { S.saidShelf = 1; say('Step 1. Sound parts go on the shelf. Step 2. When the shelf has what an order wants, fill it on the board below.', true); }
    if (r.tray.bumped) { sfx.shelfFull(); $('onote').textContent = `Shelf full: a ${E.kindName(r.tray.bumped)} nobody ordered went for scrap`; }
  } else if (r.tray.to === 'scrap') {
    floaters.push({ x: p.x + p.w / 2, y: p.y, t: 0, text: `+${fmt(r.tray.q)} lb ${r.tray.mat}` });
    if (!S.saidScrap) { S.saidScrap = 1; say(`Step 1. Nobody orders a ${k}${p.grade < E.SOUND ? ' in that state' : ''}. Step 2. It goes to the scrap merchant, by the pound.`, true); }
  }
  if (r.done) machineDone(r.done);
  save(); renderBoard(); renderScrap(); hud();
}
function machineDone(how) {
  if (how === 'engine') { finishShowdown(); return; }
  sfx.tray();
  say(how === 'clean' ? pick(CLEAN_LINES) : pick(MESSY_LINES), true);
}
function binRest() {
  if (!S.bench || S.show || over()) return;
  const r = E.binRest(S); if (!r) return;
  sfx.bin(); shake.add(1.5);
  parts.emit(16, 150, 180, { colors: [INK, THISTLE, PINK], speed: 60, life: 0.6, gravity: 150 });
  say(pick(BIN_LINES), true);
  save(); renderScrap(); hud();
}
$('binBtn').addEventListener('click', binRest);

// ---------- Words: the Foreman speaks only in numbered steps ----------
const log = createLog($('log'), '🔧');
const say = (t, q) => log.say(t, q);
const LOAD_LINES = [
  n => `Step 1. One ${n}. Step 2. Look at it properly. Step 3. Then touch it.`,
  n => `Step 1. A ${n}. Step 2. Someone put this together, in some order. Step 3. Find it.`,
  n => `Step 1. ${cap(n)} on the bench. Step 2. Sleeves up.`,
];
const BENT_LINES = [
  n => `Step 1. The ${n} was still screwed in. Step 2. It is now a different shape.`,
  n => `Step 1. Never force it. Step 2. See step 1. Step 3. One bent ${n}.`,
];
const CRACK_LINES = [
  n => `Step 1. The ${n} was under something. Step 2. It is now in two pieces.`,
  n => `Step 1. Pulled out from underneath. Step 2. Cracked. Step 3. Scrap.`,
];
const COLLAPSE_LINES = [
  'Step 1. Do not panic. Step 2. That was the panic.',
  'Step 1. Read the machine. Step 2. Then take it apart. Step 3. Not the other way round.',
  'Step 1. Pick everything up. Step 2. Count the pieces. Step 3. Try not to count them twice.',
  'Step 1. Reset the sign. Step 2. Yes, again.',
];
const CLEAN_LINES = [
  'Step 1. Machine. Step 2. Parts. Step 3. Tea.',
  'Step 1. Bench clear. Step 2. Not a scratch. Step 3. Next.',
  'Step 1. Lefty-loosey. Step 2. Righty-tighty. Step 3. Next machine.',
];
const MESSY_LINES = ['Step 1. Sweep up. Step 2. Next.', 'Step 1. That could have gone better. Step 2. It could also have gone worse. Step 3. Next.'];
const BIN_LINES = [
  'Step 1. Frames and panels in the scrap bins. Step 2. Nobody orders a frame.',
  'Step 1. Sweep the rest into the bins. Step 2. By the pound is still money.',
];
const CHATTER = [
  'Step 1. Count the screws out. Step 2. Count them back in. Step 3. Accept the difference.',
  'Step 1. Every machine was put together by someone. Step 2. In some order. Step 3. Find it.',
  'Step 1. A place for everything. Step 2. Everything in the tray.',
  'Step 1. Measure twice. Step 2. Unscrew once.',
  'Step 1. If it will not come, it is held. Step 2. Find out by what.',
];
const BUY_LINES = {
  oil: 'Step 1. Oil the rusty ones. Step 2. Wait. Step 3. Turn. Step 4. Marvel.',
  urn: 'Step 1. Fill the urn. Step 2. Wait for it to boil. Step 3. Keep waiting. Step 4. It is nearly there.',
  lamp: 'Step 1. Switch on the lamp. Step 2. Look through the cover plates. Step 3. See what rests on what.',
  spanners: 'Step 1. Unroll the spanners. Step 2. Find the one that fits. Step 3. It is the missing one. Step 4. Use the next size.',
  clerk: 'Step 1. Here is the order book. Step 2. Here are your sleeve garters. Step 3. Fill what the shelf can fill.',
  sign: 'Step 1. Hang the sign. Step 2. Paint the number. Step 3. Paint it again.',
  caps: 'Step 1. One cap each. Step 2. No swapping. Step 3. Very smart.',
  bins: 'Step 1. Tin in the tin bin. Step 2. Brass in the brass bin. Step 3. Do not argue about the bronze.',
  directory: 'Step 1. Tinspar Works, under M. Step 2. And under T, for some reason. Step 3. Answer the telephone.',
  manual: 'Step 1. Read the manual. Step 2. All of it. Step 3. Step 3 is on page forty.',
  cart: 'Step 1. Load the cart. Step 2. Do not load the pony. Step 3. Wave.',
  portrait: 'Step 1. Hang the Founder. Step 2. Straighten the Founder. Step 3. Do not catch the Founder’s eye.',
  whistle: 'Step 1. Pull the cord. Step 2. Cover your ears. Step 3. That was step 2.',
  bunting: 'Step 1. Hang the bunting. Step 2. Do not ask what for. Step 3. Admire it.',
};
const BAY_LINES = [
  'Step 1. Clear the second bay. Step 2. Sewing machines. Step 3. Mind the needles.',
  'Step 1. Clear the third bay. Step 2. Typewriters. Step 3. Do not type anything rude.',
  'Step 1. Clear the fourth bay. Step 2. Mantel clocks. Step 3. They are all wrong. Step 4. Twice a day they are right.',
  'Step 1. Clear the fifth bay. Step 2. Telephones. Step 3. If one rings, do not answer it.',
  'Step 1. Open the big doors. Step 2. Steam pumps. Step 3. Stand well back.',
];
const LINE_LINES = {
  driver: ['Step 1. A proper screwdriver. Step 2. Not the bent one. Step 3. Hide the bent one.', 'Step 1. Ratchet. Step 2. Click. Step 3. Click.', 'Step 1. Brace. Step 2. Bit. Step 3. Elbow.', 'Step 1. Wheel brace. Step 2. Spin it. Step 3. Wheee. Step 4. Quietly.', 'Step 1. Connect the steam. Step 2. Point it at a screw. Step 3. Do not point it at an apprentice.'],
  shelf: ['Step 1. Another shelf. Step 2. More room for things people want.', 'Step 1. A shelving unit. Step 2. Labels. Step 3. Alphabetical, mostly.', 'Step 1. Racking, floor to ceiling. Step 2. A ladder. Step 3. Mind the ladder.'],
};
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- Alerts ----------
const alert = createAlert($('alert'), { mark: '🔧', now: () => S.t });
const wantText = want => Object.entries(want).map(([k, n]) => `${n} ${E.kindName(k, n)}`).join(', ');
const EV_TEXT = {
  rush: ev => { const o = S.orders.find(o => o.id === ev.order); return ['Rush order', o ? `${o.who} needs ${wantText(o.want)} in 75 seconds, and will pay ${money(o.price)}: more than twice the usual.` : 'A rush order is on the board.', 'Step 1. Drop everything. Step 2. Carefully.']; },
  lorry: () => ['A lorry-load', 'A lorry has tipped four machines into the yard, one of them from the newest bay.', 'Step 1. Stand back. Step 2. Count them. Step 3. Rub your hands.'],
  rust: () => ['Rust storm', 'Red dust off the old foundry. For 40 seconds everything turns half again as slowly, and new deliveries come in rustier.', 'Step 1. Shut the window. Step 2. Oil everything. Step 3. Mutter.'],
  buyer: ev => ['A buyer in town', `A clockmaker up from Pearlwick is buying ${E.MATS[ev.mat].name.toLowerCase()}: 1.8 times the scrap price for 45 seconds.`, 'Step 1. Sell. Step 2. Do not sell the clockmaker the clock.'],
  foundry: ev => ['Foundry glut', `The foundry has dumped a load of ${E.MATS[ev.mat].name.toLowerCase()}. Scrap prices for it are down to about half for 45 seconds. Hold yours.`, 'Step 1. Wait. Step 2. Wait a bit more.'],
};
function eventStarted() {
  const ev = S.ev, [title, text, q] = EV_TEXT[ev.id](ev);
  sfx.alert();
  alert.show(title, text, q, { icon: ALERT_ICON, until: ev.until });
  renderBoard(); renderScrap();
}

// ---------- Status tips ----------
const apprPerMin = () => { if (!S.appr) return 0; const ks = E.MACHINE_IDS.filter(k => E.TPL[k].tier <= E.easyTier(S)); const w = ks.reduce((a, k) => a + E.apprWork(k), 0) / (ks.length || 1); return Math.min(S.appr * E.apprSpeed(S) / w, 1 / E.deliverEvery(S)) * 60; };
function benchTip() {
  const m = E.cur(S);
  const base = { id: `${ID}-benchBox`, name: 'On the bench', desc: 'Hold a screw or bolt to turn it out: the ones you can reach wink. A part comes free when its fasteners are out and nothing lies in front of it: tap it (or drag it) to lift it. Lifting a part drops anything loose resting on it. Forcing a part that is still held bends or cracks it.' };
  if (!m) return { ...base, foot: S.yard.length ? 'the bench is clear: tap a machine in the yard' : 'the bench is clear, and so is the yard: a delivery is on its way' };
  const live = E.present(m), free = live.filter(p => E.isFree(m, p)).length, reach = E.reachable(m).length;
  return { ...base, foot: `${E.TPL[m.type].name} · ${live.length} of ${m.parts.length} parts left\n${reach} fasteners in reach · ${free} parts free to lift` };
}
const STATUS_TIPS = {
  'benchBox': benchTip,
  'gauge': () => {
    const t = curTurn(), m = E.cur(S), f = t && m?.parts[t.pid]?.fast[t.i];
    return { id: `${ID}-gauge`, name: 'Turning', desc: 'How far the fastener you are holding has come out. Rust makes them slower; better screwdrivers make them faster.', foot: f ? `this one: ${secs(E.turnTime(S, f))} to turn out · rust ${Math.round(f.rust * 100)}%` : `a clean screw: ${secs(E.turnTime(S, { b: 0, rust: 0 }))} · a clean bolt: ${secs(E.turnTime(S, { b: 1, rust: 0 }))}` };
  },
  'yardBox': () => ({ id: `${ID}-yardBox`, name: 'The yard', desc: 'Machines nobody could fix, waiting by the door. Pick the one with the parts your orders want. More yard space means more room, and the carters come more often.', foot: `${S.yard.length} waiting · room for ${E.yardCap(S)} · a delivery every ${secs(E.deliverEvery(S))}` }),
  'apprBox': () => ({ id: `${ID}-apprBox`, name: 'Apprentices', desc: 'Dormice in overalls. Each takes an easy machine from the yard and strips it, slowly, breaking a few parts. Sound parts go on the shelf; the rest to scrap. They work while you are away.', foot: `${S.appr} apprentices · about ${fmt(apprPerMin())} machines a minute\nthey take: ${E.MACHINE_IDS.filter(k => E.TPL[k].tier <= E.easyTier(S)).map(k => E.TPL[k].pl).join(', ')} · they break ${Math.round(E.breakRate(S) * 100)}% of parts` }),
  'meter': () => ({ id: `${ID}-meter`, name: 'Six figures', desc: 'Every dollar the Works has earned: orders filled, and scrap sold by the pound. The Foreman has a figure in mind.', foot: `${money(S.earned)} of $150,000${S.tier < E.MAX_TIER ? '\nthe biggest machines are in the last bay' : ''}` }),
};
for (const [k, f] of Object.entries(STATUS_TIPS)) tipWire($(k), f, null);
const curTurn = () => (press?.kind === 'fast' ? press : null) || keyTurn;

// ---------- The orders board ----------
const oEls = {}; let oSig = '';
function orderTip(o) {
  const have = Object.entries(o.want).map(([k, n]) => `${E.kindName(k, n)}: ${Math.min(n, S.stock[k] || 0)} of ${n} on the shelf`).join('\n');
  return { id: 'sell:o' + o.id, group: 'fill', name: `${o.who}`, desc: `Wants ${wantText(o.want)}. Fill it from the shelf before the deadline, or they go elsewhere.${o.rush ? ' A rush order: it pays more than twice the usual.' : ''}`, foot: `${have}\n${money(o.price)} · ${secs(Math.max(0, o.until - S.t))} left` };
}
function doFill(id) {
  const o = E.fill(S, id);
  if (!o) { sfx.deny(); const x = S.orders.find(x => x.id === id); if (x) say(`Step 1. ${x.who} wants ${wantText(x.want)}. Step 2. The shelf has not got ${Object.entries(x.want).filter(([k, n]) => (S.stock[k] || 0) < n).map(([k]) => E.kindName(k, 2)).join(' or ')} yet. Step 3. Find a machine with them in.`, true); return; }
  sfx.fill(); filledFx(o);
  if (S.filled === 1) say('Step 1. Take the money. Step 2. Say thank you. Step 3. In that order.', true);
  else if (Math.random() < 0.15 && log.since > 10) say(pick(['Step 1. Wrap it in newspaper. Step 2. Not today’s.', 'Step 1. Hand it over. Step 2. Do not mention the rust.', 'Step 1. Receipt. Step 2. Smile. Step 3. Optional.']), true);
  save(); renderBoard(); renderShop(); hud();
}
function filledFx(o, by) {
  $('onote').textContent = `${by ? '🦔 ' : ''}${o.who}: ${wantText(o.want)} · ${money(o.price)}`;
  floaters.push({ x: BOARD.x + BOARD.w / 2, y: BOARD.y + 30, t: 0, text: `+${money(o.price)}` });
}
function renderBoard() {
  $('board').hidden = over() || !!S.show;
  if (over() || S.show) return;
  $('cash').textContent = money(S.cash);
  const sig = S.orders.map(o => o.id).join('|');
  const rows = $('orows');
  if (sig !== oSig) {
    oSig = sig; rows.innerHTML = '';
    for (const k in oEls) delete oEls[k];
    if (!S.orders.length) { const p = document.createElement('p'); p.className = 'none'; p.textContent = S.show ? 'The board can wait: the Great Engine is on the bench.' : 'No orders just now. They come in every few seconds.'; rows.append(p); }
    for (const o of S.orders) {
      const row = document.createElement('div'); row.className = 'xrow' + (o.rush ? ' rush' : '');
      row.innerHTML = `<div class="nm"><b></b><small></small></div><div class="pr"><span></span><small></small></div><canvas width="50" height="18"></canvas><button type="button" class="sell" aria-describedby="tip">Fill</button>`;
      row.querySelector('.nm b').textContent = o.who;
      const btn = row.querySelector('.sell');
      tipWire(btn, () => orderTip(o), () => doFill(o.id), { onceTouch: true });
      rows.append(row);
      oEls[o.id] = { row, want: row.querySelector('.nm small'), pr: row.querySelector('.pr span'), left: row.querySelector('.pr small'), bar: row.querySelector('canvas'), btn };
    }
  }
  for (const o of S.orders) {
    const el = oEls[o.id]; if (!el) continue;
    const can = E.canFill(S, o), left = Math.max(0, o.until - S.t);
    el.want.textContent = Object.entries(o.want).map(([k, n]) => `${Math.min(n, S.stock[k] || 0)}/${n} ${E.kindName(k, n)}`).join(' · ');
    el.pr.textContent = money(o.price);
    el.left.textContent = left < 60 ? `${Math.ceil(left)}s left` : `${Math.floor(left / 60)}m${String(Math.floor(left % 60)).padStart(2, '0')} left`;
    el.row.classList.toggle('rise', can);
    el.btn.textContent = can ? `Fill ${money(o.price)}` : 'Fill';
    el.btn.setAttribute('aria-disabled', String(!can));
    const g = el.bar.getContext('2d'), f = left / o.len;
    g.fillStyle = PAPER; g.fillRect(0, 0, 50, 18); g.fillStyle = dither(3, INK, null); g.fillRect(0, 0, 50, 18);
    g.fillStyle = PAPER; g.fillRect(1, 6, 48, 6); g.fillStyle = f < 0.25 ? PINK : INK; g.fillRect(1, 6, Math.round(48 * f), 6);
    g.fillStyle = INK; g.fillRect(0, 5, 50, 1); g.fillRect(0, 12, 50, 1); g.fillRect(0, 5, 1, 8); g.fillRect(49, 5, 1, 8);
  }
  const st = Object.entries(S.stock).filter(([, n]) => n > 0).sort((a, b) => E.KINDS[b[0]].v - E.KINDS[a[0]].v);
  $('stock').textContent = `On the shelf (${E.stockTotal(S)}/${E.shelfCap(S)}): ${st.length ? st.map(([k, n]) => `${n} ${E.kindName(k, n)}`).join(', ') : 'nothing yet'}`;
  if (tipOpenFor()?.startsWith('sell:o')) { const o = S.orders.find(o => 'sell:o' + o.id === tipOpenFor()); if (o && oEls[o.id]) showTip(oEls[o.id].btn, orderTip(o)); }
}

// ---------- The scrap merchant ----------
const xEls = {}; let xSig = '';
function sellTip(m) {
  const q = S.inv[m], unit = E.price(S, m), d = E.depth(S, m);
  return { id: 'sell:' + m, group: 'sell', name: `Sell ${E.MATS[m].name.toLowerCase()}`, desc: `Sells all you have to the scrap merchant. Sell a lot at once and the price sags; it takes about ${E.RECOVER}s to come back.`,
    foot: `${fmt(q)} lb → ${money(E.quote(S, m))}\nnow ${money(unit)} a pound · usually ${money(E.MATS[m].base)}\nthe price halves after ${fmt(d * Math.LN2)} lb` };
}
function doSell(m) {
  if (S.inv[m] < 0.05 || over()) { sfx.deny(); return; }
  const q = S.inv[m], got = E.sell(S, m);
  sfx.sell();
  $('xnote').textContent = `Sold ${fmt(q)} lb of ${E.MATS[m].name.toLowerCase()} · ${money(got)}`;
  save(); renderScrap(); renderShop(); hud();
}
function renderScrap() {
  const mats = E.unlockedMats(S), show = !over() && !S.show && (S.partsOut > 0 || mats.some(m => S.inv[m] > 0));
  $('xwin').hidden = !show; if (!show) return;
  const sig = mats.join('|');
  if (sig !== xSig) {
    xSig = sig; const rows = $('xrows'); rows.innerHTML = '';
    for (const m of mats) {
      const row = document.createElement('div'); row.className = 'xrow';
      row.innerHTML = `<div class="nm"><b>${E.MATS[m].name}</b><small></small></div><div class="pr"><span></span><small></small></div><canvas width="50" height="18"></canvas><button type="button" class="sell" aria-describedby="tip">Sell</button>`;
      const btn = row.querySelector('.sell');
      tipWire(btn, () => sellTip(m), () => doSell(m), { onceTouch: true });
      rows.append(row);
      xEls[m] = { row, held: row.querySelector('.nm small'), pr: row.querySelector('.pr span'), arrow: row.querySelector('.pr small'), spark: row.querySelector('canvas'), btn };
    }
  }
  for (const m of mats) {
    const el = xEls[m], f = E.fair(S, m), base = E.MATS[m].base;
    el.held.textContent = `${fmt(S.inv[m])} lb`;
    el.pr.textContent = money(E.price(S, m));
    el.arrow.textContent = S.ev?.mat === m ? (S.ev.id === 'buyer' ? '▲ buyer' : '▼ glut') : f >= base * 1.08 ? '▲ high' : f <= base * 0.92 ? '▼ low' : 'usual';
    el.row.classList.toggle('rise', S.ev?.mat === m && S.ev.id === 'buyer');
    el.row.classList.toggle('fall', S.ev?.mat === m && S.ev.id === 'foundry');
    const can = S.inv[m] >= 0.05;
    el.btn.textContent = can ? `Sell ${money(E.quote(S, m))}` : 'Sell';
    el.btn.setAttribute('aria-disabled', String(!can));
    if (sparkDue) drawSpark(el.spark, S.mk[m].hist, base, true, PAL, draw);
  }
  sparkDue = false;
  if (tipOpenFor()?.startsWith('sell:') && !tipOpenFor().startsWith('sell:o')) { const m = tipOpenFor().slice(5); if (xEls[m]) showTip(xEls[m].btn, sellTip(m)); }
}
let sparkDue = true;

// ---------- The catalogue: the stores ----------
const with_ = patch => { const s = { ...S, lv: { ...S.lv }, up: { ...S.up }, ev: null }; patch(s); return s; };
const rustyScrew = { b: 0, rust: 0.8 }, cleanBolt = { b: 1, rust: 0 };
function lineTip(id) {
  const L = E.LINES[id];
  if (id === 'bay') {
    const next = E.TIER_MACHINE[S.tier + 1], t = E.TPL[next];
    const kinds = [...new Set(t.parts.map(p => p.k).filter(k => E.orderable(k) && E.KINDS[k].tier === t.tier))];
    return { id: 'l:bay', name: `Clear ${E.BAY_NAMES[S.tier + 1]}`, desc: `Room for ${t.pl}. They come into the yard, and the board starts asking for their parts: ${kinds.map(k => E.kindName(k, 2)).join(', ')}.`, foot: `new parts worth about ${money(kinds.reduce((a, k) => a + E.KINDS[k].v, 0) / kinds.length * 2)} each on an order\n${money(E.lineCostOf(S, 'bay'))} · bay ${S.tier + 2} of ${E.MAX_TIER + 1}` };
  }
  const lv = S.lv[id], s2 = with_(s => { s.lv[id]++; });
  const desc = id === 'driver' ? 'A better screwdriver: every fastener turns out faster (and the apprentices borrow it).' : 'More shelf: keep more sound parts for the orders still to come.';
  const fx = id === 'driver' ? `a rusty screw ${secs(E.turnTime(S, rustyScrew))} → ${secs(E.turnTime(s2, rustyScrew))}` : `room for ${E.shelfCap(S)} → ${E.shelfCap(s2)} parts`;
  return { id: 'l:' + id, name: L.levels[lv], desc, foot: `${fx}\n${money(E.lineCostOf(S, id))} · level ${lv + 1} of ${L.costs.length}` };
}
function upEffect(id) {
  const s2 = with_(s => { s.up[id] = 1; });
  if (id === 'oil') return `a rusty screw ${secs(E.turnTime(S, rustyScrew))} → ${secs(E.turnTime(s2, rustyScrew))}`;
  if (id === 'spanners') return `a clean bolt ${secs(E.turnTime(S, cleanBolt))} → ${secs(E.turnTime(s2, cleanBolt))}`;
  if (id === 'lamp') return 'hidden fasteners and what rests on what: guesswork → plain to see';
  if (id === 'clerk') return 'filling orders while you work (and while you are away): no → yes';
  if (id === 'bins') return 'scrap from every part ×1 → ×1.3';
  if (id === 'directory') return 'every new order pays ×1 → ×1.25';
  if (id === 'manual') return `apprentices: speed ×${E.apprSpeed(S).toFixed(1)} → ×${E.apprSpeed(s2).toFixed(1)} · breakage ${Math.round(E.breakRate(S) * 100)}% → ${Math.round(E.breakRate(s2) * 100)}%\nthey take ${E.TPL[E.TIER_MACHINE[E.easyTier(S)]].pl} → ${E.TPL[E.TIER_MACHINE[E.easyTier(s2)]].pl} too`;
  if (id === 'cart') return 'selling scrap while you work (and while you are away): no → yes';
  if (id === 'whistle') return `a delivery every ${secs(E.deliverEvery(S))} → ${secs(E.deliverEvery(s2))}`;
  return '';
}
function upTip(u) {
  let foot = money(u.cost);
  if (u.kind === 'odd') foot += ' · does very little';
  const fx = upEffect(u.id);
  return { id: u.id, name: u.name, desc: u.desc, foot: (fx ? fx + '\n' : '') + foot };
}
function repTip(k) {
  const s2 = with_(s => { if (k === 'appr') s.appr++; else if (k === 'peg') s.pegs++; else s.yardLv++; });
  if (k === 'appr') return { id: 'r:appr', name: 'Apprentice', desc: 'Take on a dormouse. It comes with its own overalls. It strips the easy machines in the yard, slowly, and breaks a few parts.', foot: `machines a minute ${fmt(apprPerMin())} → ${fmt((() => { const ks = E.MACHINE_IDS.filter(k => E.TPL[k].tier <= E.easyTier(s2)); const w = ks.reduce((a, k) => a + E.apprWork(k), 0) / ks.length; return Math.min(s2.appr * E.apprSpeed(s2) / w, 1 / E.deliverEvery(s2)) * 60; })())}\nyou have ${S.appr} · ${money(E.apprCost(S))}` };
  if (k === 'peg') return { id: 'r:peg', name: 'Order Peg', desc: 'Another peg on the orders board: room for one more order at a time.', foot: `orders at once ${E.slots(S)} → ${E.slots(s2)}\n${S.pegs} of ${E.PEG_MAX} · ${money(E.pegCost(S))}` };
  return { id: 'r:yard', name: 'Yard Space', desc: 'Clear another corner of the yard: room for another machine, and the carters come a little more often.', foot: `room for ${E.yardCap(S)} → ${E.yardCap(s2)} · a delivery every ${secs(E.deliverEvery(S))} → ${secs(E.deliverEvery(s2))}\n${money(E.yardCost(S))}` };
}
const near = c => S.earned >= c * 0.3 || S.cash >= c * 0.5;
function cells() {
  const out = [];
  if (over() || S.show) return out;
  const vis = (id, c) => S.seen.includes(id) || near(c);
  if (E.yardOpen(S) && vis('r:yard', E.yardCost(S))) out.push({ id: 'r:yard', name: 'Yard Space', count: () => S.yardLv, cost: () => E.yardCost(S), tip: () => repTip('yard'), go: () => buyRep('yard') });
  if (E.pegOpen(S) && S.pegs < E.PEG_MAX && vis('r:peg', E.pegCost(S))) out.push({ id: 'r:peg', name: 'Order Pegs', count: () => S.pegs, cost: () => E.pegCost(S), tip: () => repTip('peg'), go: () => buyRep('peg') });
  if (E.apprOpen(S) && vis('r:appr', E.apprCost(S))) out.push({ id: 'r:appr', name: 'Apprentices', count: () => S.appr, cost: () => E.apprCost(S), tip: () => repTip('appr'), go: () => buyRep('appr') });
  for (const id of ['bay', 'driver', 'shelf']) {
    if (E.lineMax(S, id) || !vis('l:' + id, E.lineCostOf(S, id))) continue;
    out.push({ id: 'l:' + id, name: id === 'bay' ? `Clear ${E.BAY_NAMES[S.tier + 1]}` : E.LINES[id].levels[S.lv[id]], cost: () => E.lineCostOf(S, id), tip: () => lineTip(id), go: () => buyLine(id), big: id === 'bay' });
  }
  for (const u of E.items(S).sort((a, b) => a.cost - b.cost)) if (vis(u.id, u.cost)) out.push({ id: u.id, odd: u.kind === 'odd', name: u.name, cost: () => u.cost, tip: () => upTip(u), go: () => doBuy(u.id) });
  return out;
}
const canBuy = c => !over() && !S.show && E.canAfford(S, c.cost());
const shop = createShop({
  ...app.shopEls, cells, canBuy, seen: () => S.seen, t: () => S.t, sfx, boughtList: () => over() ? [] : E.bought(S),
  boughtTip: u => ({ id: 'bought:' + u.id, name: u.name, desc: u.desc, joke: BUY_LINES[u.id] ? `“${BUY_LINES[u.id]}”` : '', foot: u.kind === 'odd' ? 'Bought · did very little' : 'Bought', inline: true }),
  ui: app.ui, uiKey: 'tinsparBought', emptyText: () => S.machines > 0 ? 'Nothing yet. Fill some orders.' : '', money,
});
function renderShop() { const n = shop.render(); app.shopState(ID, { open: !(over() || S.show || (!cells().length && S.machines === 0 && S.filled === 0)), fresh: shop.hasNew(), n }); return n; }
function buyRep(k) {
  if (!E.buyRep(S, k)) { sfx.deny(); return; }
  sfx.buy();
  if (k === 'appr' && S.appr === 1) say('Step 1. Here are your overalls. Step 2. Start with the easy ones. Step 3. Nobody is cross about the screws.', true);
  else if (k === 'peg' && S.pegs === 1) say('Step 1. Another peg. Step 2. Another order. Step 3. Another customer to disappoint, or not.', true);
  else if (k === 'yard' && S.yardLv === 1) say('Step 1. Clear a corner of the yard. Step 2. Tell the carters. Step 3. Stand back.', true);
  save(); renderShop(); hud();
}
function buyLine(id) {
  if (!E.buyLine(S, id)) { sfx.deny(); return; }
  hideTip();
  if (id === 'bay') { sfx.bay(); say(BAY_LINES[S.tier - 1], true); bgCache = null; shake.add(2); }
  else { sfx.buy(); say(LINE_LINES[id][S.lv[id] - 1], true); }
  save(); renderShop(); hud(); renderBoard(); renderScrap();
}
function doBuy(id) {
  if (!E.buy(S, id)) { sfx.deny(); return; }
  hideTip(); sfx.buy(); say(BUY_LINES[id], true);
  if (id === 'urn') sfx.urn(); if (id === 'whistle') sfx.whistle();
  save(); renderShop(); hud(); renderScrap();
}

// ---------- The finale: the Great Engine ----------
function startShowdown() {
  if (S.show || S.ended) return;
  press = keyTurn = null;
  E.startShowdown(S); benchIn = { t: 0 };
  $('faceBtn').hidden = true;
  sfx.engine(); sfx.alert();
  say('Step 1. Open the big doors. Step 2. Bring in the Great Engine. Step 3. Read it. Step 4. Read it again. Step 5. Begin.', true);
  alert.show('The Great Engine', 'The Works’ own engine, the one that seized: boiler, cylinder, flywheel, governor, gauges and all, laid across the whole bench. Take it apart the same way, all of it, in the right order. Some of it rests on other bits of it.', 'Step 1. Do not panic.', { ok: 'Begin', icon: ALERT_ICON });
  save(); renderShop(); renderBoard(); hud();
}
$('faceBtn').addEventListener('click', startShowdown);
function finishShowdown() {
  const eng = E.finishShowdown(S);
  sfx.finale();
  end(false, eng);
}

// ---------- Ending ----------
function end(resumed) {
  S.ended = true; S.show = null; save();
  endEl.hidden = false; app.shopState(ID, { open: false }); alert.hide();
  const g = Math.round((S.engine?.grade ?? 1) * 100);
  $('endStats').textContent = `${clock(S.t || 0)} at the Works · ${fmt(S.machines)} machine${S.machines === 1 ? '' : 's'} taken apart · ${fmt(S.filled)} order${S.filled === 1 ? '' : 's'} filled · ${money(Math.max(S.earned, E.GOAL))} earned · the Great Engine’s parts at ${g}%`;
  if (!resumed) {
    say('Step 1. Open the tin box. Step 2. Read step 1. Step 3. Do not panic.', true);
    app.finished(ID, [`⏱ ${clock(S.t || 0)}`, `💰 ${money(Math.max(S.earned, E.GOAL))} earned`, `⚙ ${fmt(S.machines)} machines`, `🔩 the Great Engine at ${g}%`]);
    setTimeout(() => endEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 600);
  } else say('Step 1. The Great Engine is in rows across the yard. Step 2. Tomorrow it goes back together. Step 3. Tonight, tea.', true);
  renderBoard(); renderScrap(); hud();
}
$('againBtn').addEventListener('click', () => {
  endEl.hidden = true; S.post = true;
  say('Step 1. Next machine, please. Step 2. The board is full. Step 3. The kettle is on.', true);
  save(); renderBoard(); renderScrap(); renderShop(); hud(); app.refresh();
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

// ---------- HUD ----------
let incRate = 0; const incWin = [];
function hud() {
  const m = E.cur(S);
  app.barRight.textContent = `Tinspar Works · ${S.ended ? 'the whole Works' : S.show ? 'the Great Engine' : E.BAY_NAMES[S.tier]}`;
  $('benchName').textContent = m ? E.TPL[m.type].name : S.yard.length ? 'the bench is clear' : 'waiting for the carter';
  const live = m ? E.present(m).length : 0;
  $('benchParts').textContent = m ? `${live} of ${m.parts.length} parts left` : S.yard.length ? 'tap a machine in the yard' : 'nothing in the yard';
  $('yardN').textContent = S.yard.length; $('yardRate').textContent = `1 / ${secs(E.deliverEvery(S))}`;
  $('apprBox').hidden = !S.appr; $('apprN').textContent = S.appr; $('apprRate').textContent = fmt(apprPerMin());
  $('binBtn').hidden = !S.bench || S.show || over() || live === 0;
  $('status').hidden = over();
  const shown = S.ended ? Math.max(S.earned, E.GOAL) : S.earned;
  $('earned').textContent = money(Math.min(shown, 1e12));
  $('meterFill').style.width = `${Math.min(100, shown / E.GOAL * 100)}%`;
  const ready = E.ready(S), rich = S.earned >= E.GOAL && !S.show && !S.ended;
  $('goalNote').hidden = !(rich || S.show);
  $('goalNote').textContent = S.show ? 'The Great Engine is on the bench. Every part of it, in order.' : ready ? 'Six figures. The Great Engine is waiting at the back of the Works.' : 'Six figures! But the Great Engine needs the whole Works: clear the last bay.';
  $('faceBtn').hidden = !ready;
  $('incRate').textContent = incRate > 0.01 && !S.show && !S.ended ? `${money(incRate)}/s` : '';
  $('cash').textContent = money(S.cash);
}

// ---------- Frame ----------
let rateT = 0, chatT = 0, boardT = 0;
function tick(dt) {
  const o = E.step(S, dt);
  log.step(dt);
  if (o.ev === 'start') eventStarted();
  if (o.ev === 'end') { renderBoard(); renderScrap(); }
  if (o.delivered.length) { sfx.delivery(); if (S.up.whistle) puffs.push({ t: 0 }); }
  if (o.orders.length) { sfx.order(); if (!S.saidOrder && S.filled === 0 && S.t > 30) { S.saidOrder = 1; } }
  for (const x of o.expired) { sfx.expire(); if (log.since > 6) say(`Step 1. ${x.who} has given up waiting. Step 2. So it goes. Step 3. Watch the clocks on the board.`, true); }
  for (const x of o.filled) { sfx.clerk(); filledFx(x, true); }
  for (const a of o.appr) { sfx.apprentice(); if (a.broke && Math.random() < 0.05 && log.since > 30) say('Step 1. The apprentices broke a part. Step 2. They are very sorry. Step 3. They are dormice.', true); }
  if (o.cart) { sfx.coin(); const [m, q] = o.cart[0]; $('xnote').textContent = `🐴 The cart took ${fmt(q)} lb of ${E.MATS[m].name.toLowerCase()} · ${money(o.cart.reduce((a, x) => a + x[2], 0))}`; }
  if (o.delivered.length || o.orders.length || o.expired.length || o.filled.length || o.appr.length || o.cart) { renderBoard(); if (o.filled.length || o.cart) renderShop(); }
  turnTick(dt);
  tweens.step(dt); parts.step(dt);
  if (wiggle) { wiggle.t += dt; if (wiggle.t > 0.35) wiggle = null; }
  if (benchIn) { benchIn.t += dt; if (benchIn.t > 0.45) benchIn = null; }
  for (const k in fallAnim) { fallAnim[k].t += dt; if (fallAnim[k].t > 0.4) delete fallAnim[k]; }
  chatT += dt; if (chatT > 150 && log.since > 40) { chatT = 0; if (Math.random() < 0.5) say(pick(CHATTER), true); }
  rateT += dt; incWin.push([S.t, S.earned]); while (incWin.length && S.t - incWin[0][0] > 30) incWin.shift();
  boardT += dt;
  if (rateT > 0.5) { rateT = 0; incRate = incWin.length > 1 ? (S.earned - incWin[0][1]) / Math.max(1, S.t - incWin[0][0]) : 0; if (S.histT < 0.6) sparkDue = true; renderBoard(); renderScrap(); renderShop(); hud(); }
  alert.step(() => S.ev == null);
  if (E.ready(S) && !S.saidReady) { S.saidReady = 1; sfx.alert(); say('Step 1. Six figures. Step 2. Now the Great Engine. Step 3. Press “Strip the Great Engine” when you are ready.', true); hud(); }
}
let puffs = [];

function drawFrame(t, dt) {
  lastT = t;
  ctx.imageSmoothingEnabled = false;
  const [sx, sy] = shake.step(dt);
  ctx.save(); ctx.translate(sx, sy);
  ctx.drawImage(background(), 0, 0);
  drawWall(ctx, t, dt);
  drawFloor(ctx, t);
  if (over()) drawEndingScene(ctx, t);
  else drawMachine(ctx, t, dt);
  drawForeman(ctx, t);
  drawTray(ctx, t);
  drawFlying(ctx, dt);
  parts.draw(ctx);
  for (const fl of floaters) { fl.t += dt; if (!fl.spr) fl.spr = txt(fl.text, 10); ctx.drawImage(fl.spr, Math.round(Math.max(0, Math.min(W - fl.spr.width, fl.x - fl.spr.width / 2))), Math.round(Math.max(0, fl.y - 10 - fl.t * 24))); }
  floaters = floaters.filter(f => f.t < 1.4);
  ctx.restore();
  // the turning gauge
  const ct = curTurn(), m = E.cur(S), f = ct && m?.parts[ct.pid]?.fast[ct.i];
  $('gaugeFill').style.width = `${(f ? f.out : 0) * 100}%`;
  $('gauge').classList.toggle('hot', !!f && f.rust > 0.5);
  $('gaugeWord').textContent = f ? (f.rust > 0.5 ? 'rusty…' : 'turning') : press?.kind === 'part' && press.strain > 14 ? 'forcing!' : 'idle';
  // cursor
  if (!ptr.touch && ptr.inside) {
    let cur = 'default';
    if (press?.kind === 'part' && press.moved) cur = 'grabbing';
    else if (m && hitFast(ptr.x, ptr.y, 6)) cur = 'pointer';
    else if (m) { const p = hitPart(ptr.x, ptr.y); if (p) cur = E.isFree(m, p) ? 'grab' : 'pointer'; }
    else if (hitYard(ptr.x, ptr.y) >= 0) cur = 'pointer';
    if (stage.style.cursor !== cur) stage.style.cursor = cur;
  }
}

// The wall: pegboard, shelf, signs, the board, bunting, the portrait, the lamp, the bins.
function drawWall(g, t, dt) {
  // the screwdriver on the pegboard (the Foreman holds the current one; the old ones hang here)
  for (let i = 0; i < S.lv.driver; i++) g.drawImage(ART.TOOLS[i], 306 + i * 14, 10);
  if (S.up.spanners) { g.fillStyle = PINK; g.fillRect(306, 28, 30, 10); ART.box(g, 306, 28, 30, 10); g.fillStyle = INK; for (let i = 0; i < 8; i++) g.fillRect(309 + i * 3, 30, 1, 6); }
  if (S.up.oil) { g.fillStyle = MINT; g.fillRect(344, 30, 9, 10); ART.box(g, 344, 30, 9, 10); ln(g, 352, 31, 360, 24); }
  if (S.up.directory) { g.fillStyle = PINK; g.fillRect(372, 26, 8, 16); ART.box(g, 372, 26, 8, 16); g.fillStyle = MINT; g.fillRect(374, 30, 4, 2); }
  if (S.up.manual) { g.fillStyle = PAPER; g.fillRect(382, 26, 9, 16); ART.box(g, 382, 26, 9, 16); g.fillStyle = INK; for (let y = 29; y < 40; y += 3) g.fillRect(384, y, 5, 1); }
  // shelves, more of them as you buy shelving; what's on them, by kind
  const planks = 1 + S.lv.shelf;
  for (let i = 0; i < planks; i++) { const y = SHELF.y + 12 + i * 12; g.fillStyle = dither(8, PINK, PAPER); g.fillRect(SHELF.x, y, SHELF.w, 3); g.fillStyle = INK; g.fillRect(SHELF.x, y + 3, SHELF.w, 1); }
  const st = Object.entries(S.stock).filter(([, n]) => n > 0).sort((a, b) => a[0] < b[0] ? -1 : 1);
  st.slice(0, planks * 4).forEach(([k, n], j) => {
    const row = Math.floor(j / 4), x = SHELF.x + 3 + (j % 4) * 23, y = SHELF.y + 12 + row * 12, ic = ART.kindIcon(k, E.KINDS);
    const sc = ic.height > 11 ? 11 / ic.height : 1;
    g.drawImage(ic, x, Math.round(y - ic.height * sc), Math.round(ic.width * sc), Math.round(ic.height * sc));
    if (n > 1) g.drawImage(txt('' + n, 9), x + Math.round(ic.width * sc) + 1, y - 11);
  });
  // the sign
  if (S.up.sign) {
    const days = Math.floor((S.t - (S.lastCollapse || 0)) / 600);
    g.fillStyle = PAPER; g.fillRect(304, 102, 90, 24); ART.box(g, 304, 102, 90, 24); g.fillStyle = PINK; g.fillRect(305, 103, 88, 2);
    g.drawImage(txt('days since last', 10), 307, 104); g.drawImage(txt(`collapse: ${S.collapses ? days : 0}`, 10), 307, 114);
  }
  // the board: pegs and order slips
  const n = E.slots(S);
  for (let i = 0; i < n; i++) {
    const x = BOARD.x + 6 + i * Math.min(16, (BOARD.w - 12) / n), o = S.orders.filter(o => !o.rush)[i];
    g.fillStyle = INK; g.fillRect(x + 4, BOARD.y + 11, 2, 2);
    if (o) { g.fillStyle = PAPER; g.fillRect(x, BOARD.y + 13, 11, 14); ART.box(g, x, BOARD.y + 13, 11, 14, E.canFill(S, o) ? MINT : INK); g.fillStyle = INK; for (let yy = 0; yy < 3; yy++) g.fillRect(x + 2, BOARD.y + 16 + yy * 3, 7 - yy * 2, 1); if (E.canFill(S, o)) { g.fillStyle = MINT; g.fillRect(x + 2, BOARD.y + 25, 7, 1); } }
  }
  const rush = S.orders.find(o => o.rush);
  if (rush) { const x = BOARD.x + BOARD.w - 26, on = reduced || Math.sin(t * 8) > -0.3; g.fillStyle = on ? PINK : PAPER; g.fillRect(x, BOARD.y + 13, 14, 16); ART.box(g, x, BOARD.y + 13, 14, 16); g.drawImage(txt('!', 10), x + 4, BOARD.y + 14); }
  if (S.up.clerk) g.drawImage(ART.HEDGEHOG, BOARD.x + BOARD.w - 14, BOARD.y + BOARD.h - 4);
  // the bay, stencilled on the wall
  g.drawImage(txt(S.ended ? 'the works' : S.show ? 'engine' : `bay ${S.tier + 1}`, 10, PINK), 146, 36);
  // the portrait of the Founder
  if (S.up.portrait) { const x = 148, y = 6; g.fillStyle = MINT; g.fillRect(x, y, 24, 30); ART.box(g, x, y, 24, 30); g.fillStyle = dither(6, INK, THISTLE); g.fillRect(x + 3, y + 3, 18, 24); g.fillStyle = INK; g.fillRect(x + 7, y + 12, 10, 12); g.fillRect(x + 6, y + 10, 12, 3); g.fillRect(x + 8, y + 7, 9, 3); g.fillStyle = PINK; g.fillRect(x + 16, y + 15, 2, 2); }
  // bunting
  if (S.up.bunting) for (let x = 0, i = 0; x < W; x += 12, i++) { g.fillStyle = i % 2 ? PINK : MINT; for (let r = 0; r < 6; r++) g.fillRect(x + r, 1 + r, 10 - 2 * r, 1); g.fillStyle = INK; g.fillRect(x, 1, 12, 1); }
  // the lamp, on its bendy arm
  if (S.up.lamp) { ln(g, 2, 56, 14, 72, INK, 2); ln(g, 14, 72, 24, 62, INK, 2); g.fillStyle = MINT; g.fillRect(20, 56, 10, 6); ART.box(g, 20, 56, 10, 6); if (!reduced) { g.fillStyle = dither(1, MINT, null); g.beginPath(); g.moveTo(22, 62); g.lineTo(30, 62); g.lineTo(90, 196); g.lineTo(40, 196); g.closePath(); g.fill(); } }
  // the sorting bins
  if (S.up.bins) for (let i = 0; i < 4; i++) { const x = 2 + (i % 2) * 13, y = 176 + Math.floor(i / 2) * 12; g.fillStyle = [THISTLE, MINT, PINK, PAPER][i]; g.fillRect(x, y, 12, 11); ART.box(g, x, y, 12, 11); }
  // the yard through the window: a lorry, the cart, rust in the air, the whistle
  if (S.ev?.id === 'lorry') { const x = WIN.x + WIN.w - 40 + (reduced ? 0 : Math.round(Math.sin(t * 2) * 2)); g.fillStyle = PINK; g.fillRect(x, WIN.y + 24, 26, 10); g.fillStyle = INK; g.fillRect(x + 26, WIN.y + 27, 8, 7); g.fillRect(x + 4, WIN.y + 34, 4, 3); g.fillRect(x + 24, WIN.y + 34, 4, 3); }
  if (S.up.cart) { const x = WIN.x + 50, y = WIN.y + WIN.h - 10; g.fillStyle = PINK; g.fillRect(x, y, 14, 6); ART.box(g, x, y, 14, 6); g.fillStyle = INK; g.fillRect(x + 3, y + 6, 3, 3); g.fillRect(x + 14, y + 1, 9, 4); g.fillRect(x + 21, y - 2, 3, 3); g.fillRect(x + 15, y + 5, 1, 4); g.fillRect(x + 21, y + 5, 1, 4); }
  if (S.ev?.id === 'rust' && !reduced) for (let i = 0; i < 26; i++) { g.fillStyle = PINK; g.fillRect(WIN.x + ((i * 37 + t * 60) % WIN.w), WIN.y + ((i * 13 + t * 9) % WIN.h), 1, 1); }
  if (S.up.whistle) { g.fillStyle = MINT; g.fillRect(WIN.x + 110, WIN.y - 4, 4, 4); }
  for (const p of puffs) { p.t += dt; if (!reduced) { g.fillStyle = PAPER; const r = 2 + p.t * 6; g.beginPath(); g.arc(WIN.x + 112, WIN.y - 6 - p.t * 10, r, 0, 7); g.fill(); } }
  puffs = puffs.filter(p => p.t < 1);
}

// The floor by the door: the yard's machines waiting, and the apprentices at work.
function drawFloor(g, t) {
  if (over()) return;
  const benchFree = !E.cur(S);
  const cap = E.yardCap(S), shownN = Math.min(CARD.n, Math.max(S.yard.length, Math.min(cap, CARD.n)));
  const sel = kbShown() ? kbTarget() : null;
  for (let i = 0; i < shownN; i++) {
    const c = cardAt(i), k = S.yard[i];
    if (!k) { for (let x = c.x; x < c.x + c.w; x += 3) { g.fillStyle = INK; g.fillRect(x, c.y + c.h - 1, 1, 1); g.fillRect(x, c.y + 8, 1, 1); } continue; }
    const hot = benchFree && (hitYard(ptr.x, ptr.y) === i && ptr.inside && !ptr.touch || sel?.type === 'yard' && sel.i === i);
    const blink = benchFree && !reduced && Math.sin(t * 4 + i) > 0.6;
    g.fillStyle = hot ? MINT : PAPER; g.fillRect(c.x, c.y + 6, c.w, c.h - 6);
    ART.box(g, c.x, c.y + 6, c.w, c.h - 6, blink ? PINK : INK);
    const ic = ART.MICON2[k]; g.drawImage(ic, Math.round(c.x + (c.w - ic.width) / 2), c.y + 9 + Math.round((26 - ic.height) / 2));
    const tier = E.TPL[k].tier;
    for (let s = 0; s <= tier; s++) { g.fillStyle = INK; g.fillRect(c.x + 3 + s * 4, c.y + c.h - 5, 3, 2); }
  }
  if (S.yard.length > CARD.n) g.drawImage(txt(`+${S.yard.length - CARD.n}`, 9), CARD.x + CARD.n * CARD.gap - 2, CARD.y + 18);
  if (benchFree && S.yard.length) { const c = hitYard(ptr.x, ptr.y) >= 0 && ptr.inside ? cardAt(hitYard(ptr.x, ptr.y)) : sel?.type === 'yard' ? cardAt(sel.i) : null; if (c) { const k = S.yard[(c.x - CARD.x) / CARD.gap]; if (k) g.drawImage(txt(E.TPL[k].name, 9), Math.min(200, c.x), BENCH_Y - 12); } }
  // apprentices
  const n = Math.min(4, S.appr);
  for (let i = 0; i < n; i++) {
    const x = APX + i * 33, y = 222, j = S.jobs[i];
    const bob = j && !reduced ? Math.round(Math.abs(Math.sin(t * 6 + i)) * 1.5) : 0;
    g.drawImage(ART.DORMOUSE, x, y + 8 - bob);
    if (S.up.caps) g.drawImage(ART.CAP, x + 1, y + 6 - bob);
    if (j) {
      const ic = ART.MICON[j.type]; g.drawImage(ic, x + 12, y + 18 - ic.height + 6, Math.round(ic.width * 0.8), Math.round(ic.height * 0.8));
      const f = 1 - j.left / j.total; g.fillStyle = PAPER; g.fillRect(x, y + 30, 28, 3); g.fillStyle = INK; g.fillRect(x, y + 30, Math.round(28 * f), 3); ART.box(g, x, y + 30, 28, 3);
    } else if (!reduced && Math.sin(t * 2 + i) > 0.7) g.drawImage(txt('?', 9), x + 12, y);
  }
  if (S.appr > 4) g.drawImage(txt(`×${S.appr}`, 10), APX + 112, BENCH_Y + 8);
}

// The machine on the bench: parts back to front, each with its fasteners; what you can reach winks.
function drawMachine(g, t, dt) {
  const m = E.cur(S);
  if (!m) {
    const msg = txt(S.yard.length ? 'pick a machine from the yard' : 'waiting for the carter...', 14), mx = Math.round(150 - msg.width / 2);
    g.drawImage(msg, mx, 120);
    if (S.yard.length) for (const ax of [mx - 14, mx + msg.width + 6]) { const ay = 124 + (reduced ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * 4)); g.fillStyle = INK; g.fillRect(ax + 3, ay, 2, 7); for (let r = 0; r < 4; r++) g.fillRect(ax + r, ay + 6 + r, 8 - 2 * r, 1); }
    return;
  }
  const lift = benchIn ? (1 - ease.out(Math.min(1, benchIn.t / 0.45))) * 70 : 0;
  g.save(); g.translate(0, Math.round(lift));
  const reach = new Set(E.reachable(m).map(([p, i]) => p.id + ':' + i));
  const sel = kbShown() ? kbTarget() : null;
  const hoverF = !ptr.touch && ptr.inside && !press ? hitFast(ptr.x, ptr.y, 6) : null;
  const hoverP = !ptr.touch && ptr.inside && !press && !hoverF ? hitPart(ptr.x, ptr.y) : null;
  const focusP = press?.kind === 'part' ? m.parts[press.pid] : hoverP || (sel?.type === 'part' ? m.parts[sel.pid] : null);
  const order = m.parts.filter(p => !p.gone).sort((a, b) => a.d - b.d);
  for (const p of order) {
    let ox = 0, oy = 0;
    if (fallAnim[p.id]) { const u = ease.in(Math.min(1, fallAnim[p.id].t / 0.4)); oy = Math.round((fallAnim[p.id].from - p.y) * (1 - u)); }
    if (wiggle?.pid === p.id && !reduced) ox = Math.round(Math.sin(wiggle.t * 50) * 2);
    if (press?.kind === 'part' && press.pid === p.id && press.moved) {
      const dx = ptr.x - ptr.x0, dy = ptr.y - ptr.y0;
      if (E.isFree(m, p)) { ox = Math.round(dx); oy = Math.round(dy); }
      else { const k = Math.min(1, press.strain / 36); ox = Math.round(dx * 0.08 + (reduced ? 0 : Math.sin(t * 60) * k * 2)); oy = Math.round(dy * 0.08); }
    }
    if (ox || oy) { g.fillStyle = dither(4, INK, null); g.fillRect(p.x + 2, p.y + 2, p.w, p.h); }
    g.drawImage(partSpr(p), p.x - 1 + ox, p.y - 1 + oy);
    for (let i = 0; i < p.fast.length; i++) {
      const f = p.fast[i]; if (f.out >= 1) continue;
      drawFastener(g, f, ox, oy, reach.has(p.id + ':' + i), t, (hoverF && hoverF.pid === p.id && hoverF.i === i) || (sel?.type === 'fast' && sel.pid === p.id && sel.i === i), curTurn()?.pid === p.id && curTurn()?.i === i);
    }
    if (press?.kind === 'part' && press.pid === p.id && press.strain > 14) { g.drawImage(txt('forcing!', 10, PINK), p.x + ox, p.y + oy - 12); }
  }
  // free parts get a little lift arrow; with the lamp, a warning where something loose rests on one
  for (const p of order) {
    if (!E.isFree(m, p)) continue;
    const danger = S.up.lamp && !E.isSafe(m, p), x = Math.round(p.x + p.w / 2), y = p.y - 3 - (reduced ? 0 : Math.round(Math.abs(Math.sin(t * 3 + p.id)) * 2));
    g.fillStyle = danger ? PINK : MINT; g.fillRect(x - 3, y - 1, 7, 1); g.fillRect(x - 2, y - 2, 5, 1); g.fillRect(x - 1, y - 3, 3, 1); g.fillRect(x, y - 4, 1, 1);
    g.fillStyle = INK; g.fillRect(x - 3, y, 7, 1);
  }
  // the lamp shows what's behind the plates, and what sits on what
  if (S.up.lamp) {
    for (const p of order) for (const f of p.fast) if (f.out < 1 && E.blockerOf(m, p, f)) { g.fillStyle = (Math.floor(t * 3) % 2) ? INK : PAPER; g.fillRect(f.x - 1, f.y - 1, 1, 1); g.fillRect(f.x + 1, f.y + 1, 1, 1); g.fillRect(f.x + 1, f.y - 1, 1, 1); g.fillRect(f.x - 1, f.y + 1, 1, 1); }
    for (const q of order) for (const sid of q.rests) { const s = m.parts[sid]; if (s.gone) continue; const x = Math.round(q.x + q.w / 2), y0 = q.y + q.h - 2; g.fillStyle = E.loose(q) ? PINK : INK; g.fillRect(x, y0, 1, 5); g.fillRect(x - 2, y0 + 3, 5, 1); g.fillRect(x - 1, y0 + 4, 3, 1); }
  }
  // what you're looking at: the part, and whatever rests on it
  if (focusP && !focusP.gone) {
    ants(g, focusP.x - 1, focusP.y - 1, focusP.w + 2, focusP.h + 2, t, INK);
    for (const q of E.restingOn(m, focusP)) ants(g, q.x - 1, q.y - 1, q.w + 2, q.h + 2, t, PINK);
  }
  g.restore();
}
function drawFastener(g, f, ox, oy, reachable, t, hot, turning) {
  const x = f.x + ox, y = f.y + oy - (f.out > 0 ? 1 : 0);
  if (f.b) { g.fillStyle = THISTLE; g.fillRect(x - 2, y - 2, 5, 5); ART.box(g, x - 2, y - 2, 5, 5); g.fillStyle = INK; g.fillRect(x, y, 1, 1); }
  else {
    g.fillStyle = PAPER; g.fillRect(x - 1, y - 1, 3, 3); ART.box(g, x - 2, y - 2, 5, 5);
    const a = f.out * Math.PI * 6, dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
    g.fillStyle = INK; g.fillRect(x - dx, y - dy, 1, 1); g.fillRect(x, y, 1, 1); g.fillRect(x + dx, y + dy, 1, 1);
  }
  if (f.rust > 0.45) { g.fillStyle = PINK; g.fillRect(x + 1, y - 2, 1, 1); g.fillRect(x - 2, y + 1, 1, 1); }
  if (f.out > 0) { const n = Math.round(f.out * 16); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / 16 * Math.PI * 2; g.fillStyle = PINK; g.fillRect(Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 5), 1, 1); } }
  if (reachable && (hot || turning)) { ART.ring(g, x, y, 5, turning ? MINT : INK); ART.ring(g, x, y, 6, INK); }
  else if (reachable && !turning) { const ph = reduced ? 1 : (t * 1.6 + (f.x * 7 + f.y * 3) % 10 / 10) % 1; if (ph < 0.45) { const r = 4 + Math.round(ph * 6); for (let i = 0; i < 12; i++) { if (i % 2) continue; const a = i / 12 * Math.PI * 2; g.fillStyle = MINT; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); } } }
}
function ants(g, x, y, w, h, t, col) {
  const off = reduced ? 0 : Math.floor(t * 8) % 4;
  g.fillStyle = col;
  for (let i = 0; i < w; i++) { if ((i + off) % 4 < 2) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + w - 1 - i, y + h - 1, 1, 1); } }
  for (let i = 0; i < h; i++) { if ((i + off) % 4 < 2) { g.fillRect(x + w - 1, y + i, 1, 1); g.fillRect(x, y + h - 1 - i, 1, 1); } }
}
const kbShown = () => document.activeElement === stage && lastT - kbAt < 6;

// The Foreman, the tray and the tea urn
function drawForeman(g, t) {
  const F = ART.FOREMAN, x = 318, y = BENCH_Y - F.height + 4 + (reduced ? 0 : Math.round(Math.sin(t * 1.3)));
  g.drawImage(F, x, y);
  const busy = !!curTurn(), tool = ART.TOOLS[S.lv.driver];
  g.drawImage(tool, x - 10 + (busy && !reduced ? Math.round(Math.sin(t * 20)) : 0), y + 26);
  if (S.up.urn) {
    const ux = 374, uy = 166; g.fillStyle = MINT; g.fillRect(ux, uy, 20, 30); ART.box(g, ux, uy, 20, 30); g.fillStyle = INK; g.fillRect(ux + 3, uy - 3, 14, 3); g.fillRect(ux + 8, uy - 6, 4, 3); g.fillRect(ux - 4, uy + 20, 5, 2);
    if (!reduced) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; g.fillStyle = PAPER; g.fillRect(ux + 9 + Math.round(Math.sin(ph * 6 + i) * 2), uy - 8 - Math.round(ph * 16), 2, 2); }
  }
}
function drawTray(g, t) {
  g.fillStyle = dither(4, INK, THISTLE); g.fillRect(TRAY.x, TRAY.y, TRAY.w, TRAY.h); ART.box(g, TRAY.x, TRAY.y, TRAY.w, TRAY.h);
  const sh = tray.slice(-6);
  sh.forEach((it, i) => {
    const x = TRAY.x + 3 + i * 11;
    if (it.screw) { g.fillStyle = it.b ? THISTLE : PAPER; g.fillRect(x, TRAY.y + 4, 3, 3); g.fillStyle = INK; g.fillRect(x + 1, TRAY.y + 5, 1, 1); }
    else { const ic = ART.kindIcon(it.k, E.KINDS), sc = Math.min(1, 10 / Math.max(ic.width, ic.height)); g.drawImage(ic, x, TRAY.y + TRAY.h - 1 - Math.round(ic.height * sc), Math.round(ic.width * sc), Math.round(ic.height * sc)); }
  });
}
function drawFlying(g, dt) {
  for (const f of flying) {
    f.t += reduced ? dt * 4 : dt; const u = Math.min(1, f.t / f.dur), v = ease.inOut(u);
    const x = f.x + (f.tx - f.x) * v, y = f.y + (f.ty - f.y) * v - (reduced ? 0 : Math.sin(u * Math.PI) * 30);
    if (f.kind === 'screw') { g.fillStyle = f.b ? THISTLE : PAPER; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.fillStyle = INK; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    else { const s = 1 - u * 0.75; g.drawImage(f.spr, Math.round(x), Math.round(y), Math.max(1, Math.round(f.spr.width * s)), Math.max(1, Math.round(f.spr.height * s))); }
    if (u >= 1) { f.over = true; if (f.kind === 'screw') tray.push({ screw: true, b: f.b }); else if (f.scrap) tray.push({ k: f.k }); if (tray.length > 12) tray.shift(); }
  }
  flying = flying.filter(f => !f.over);
}
// The finished Works: the bench clear, the tin box open on it, a page of the manual pinned up.
function drawEndingScene(g, t) {
  g.fillStyle = dither(2, THISTLE, PAPER); g.fillRect(100, 168, 40, 30); ART.box(g, 100, 168, 40, 30); g.fillStyle = PAPER; g.fillRect(104, 160, 32, 10); ART.box(g, 104, 160, 32, 10);
  g.fillStyle = PAPER; g.fillRect(150, 70, 70, 90); ART.box(g, 150, 70, 70, 90); g.fillStyle = PINK; g.fillRect(184, 66, 3, 6);
  g.drawImage(txt('MANUAL', 9), 164, 74);
  g.drawImage(txt('Step 1.', 9), 156, 92); g.drawImage(txt('Do not', 9), 156, 104); g.drawImage(txt('panic.', 9), 156, 116);
  g.fillStyle = INK; for (let y = 132; y < 152; y += 5) g.fillRect(156, y, 50 - (y % 3) * 6, 1);
  // the Great Engine's parts in rows on the floor
  for (let i = 0; i < 18; i++) { const x = 8 + (i % 9) * 28, y = 214 + Math.floor(i / 9) * 22, k = ['gear', 'valve', 'spring', 'bgear', 'gauge', 'piston', 'flywheel', 'bell', 'pipe'][i % 9]; const ic = ART.kindIcon(k, E.KINDS); g.drawImage(ic, x, y); }
  if (!reduced) for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; g.fillStyle = PAPER; g.beginPath(); g.arc(120 + Math.sin(ph * 5) * 3, 156 - ph * 30, 2 + ph * 3, 0, 7); g.fill(); }
}

// ---------- Init ----------
async function init() {
  try { await document.fonts.load('700 16px "Pixelify Sans"'); } catch (e) {}
  if (S.ended && !S.post) end(true);
  else if (S.machines === 0 && !S.bench) say('Step 1. Do not panic. Step 2. Mrs Pell wants two iron gears; there are two in a mangle. Step 3. Tap a mangle in the yard, down by the door, to put it on the bench.', true);
  else say(pick(CHATTER), true);
  renderBoard(); renderScrap(); renderShop(); hud();
}
function show() { bgCache = null; oSig = ''; xSig = ''; sparkDue = true; shop.reset(); press = keyTurn = null; flying = []; renderBoard(); renderScrap(); renderShop(); hud(); }
function awayNote(got) { return got && (got.machines || got.cash) ? `Tinspar: your ${S.appr} apprentices took ${fmt(got.machines)} machines apart${S.up.clerk ? ', and the clerk filled what orders it could' : ''}: ${money(got.cash)}${S.up.cart ? '' : ' (the scrap is waiting in the bins)'}.` : null; }
const affordable = () => over() ? 0 : cells().filter(canBuy).length;
return {
  id: ID, palette: { ink: INK, paper: PAPER, pink: PINK, mint: MINT, thistle: THISTLE }, stage,
  init, show, tick: dt => { if (!over()) tick(dt); }, draw: drawFrame, musicKey, awayNote, affordable, say,
  showAlert: (title, text, q) => alert.show(title, text, q, { icon: ALERT_ICON }),
  debug: { sfx, S: () => S, E, startShowdown, finale: () => { S.earned = Math.max(S.earned, E.GOAL); S.tier = E.MAX_TIER; hud(); startShowdown(); } },
};
}
