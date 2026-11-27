// Tanglewake's page: the harbour. A heron in waders (and the seminar's VIP lanyard) on the end of the
// pier, fishing out everything the valley loses. Tap a glint to cast; hold to reel; let go when the
// line sings. The app (src/app.mjs) owns saving, audio, music playback, the frame loop and travel.
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import { scale } from '../../../vendor/kit/audio.mjs';
import * as T from './economy.mjs';
import { createDraw, line, poly, textSprite } from '../../core/draw.mjs';
import { createTweens, createParticles, createRope, createShake, ease } from '../../core/anim.mjs';
import { tipWire, showTip, hideTip, tipOpenFor, createShop, createLog, createAlert, drawSpark, reduced, pick } from '../../core/ui.mjs';
import { fmt, money, secs, clock } from '../../core/fmt.mjs';

// The harbour palette: navy ink on sea-foam paper, coral, sea green, fog. Same five-colour language as
// Tumble Hill, different weather.
export const PAL = { INK: '#2d4a6e', PAPER: '#f3f1dc', PINK: '#f6a38a', MINT: '#9fdcc9', THISTLE: '#bccbd8' };
const { INK, PAPER, PINK, MINT, THISTLE } = PAL;
const W = T.W, H = T.H, TOP = T.WATER_TOP, PIER_Y = 132;
const $ = id => document.getElementById(id);

export function createTanglewake(app) {
const S = app.W.towns.tanglewake;
const A = app.A;
const save = () => app.save();
const over = () => S.ended && !S.post;

// ---------- Sound: D dorian, on the music's scale ----------
const D = scale('dorian', 62);
let sellN = 0;
const sfx = {
  cast() { A.noiseHit('whoosh', { vol: 0.12, dur: 0.35 }); A.tone({ type: 'triangle', freq: D(9), glide: 0.6, dur: 0.3, vol: 0.06 }); },
  plop() { A.noiseHit('snare', { vol: 0.08, dur: 0.08 }); A.tone({ type: 'sine', freq: D(2), glide: 0.5, dur: 0.12, vol: 0.12 }); },
  hooked() { A.tone({ type: 'pluck', freq: D(7), dur: 0.1, vol: 0.12, cutoff: 2600 }); A.tone({ type: 'pluck', freq: D(11), dur: 0.12, vol: 0.1, at: A.now + 0.07, cutoff: 2600 }); },
  click(n) { A.tone({ type: 'pluck', freq: D(4 + (n % 5)), dur: 0.04, vol: 0.05, cutoff: 2200 }); },
  creak(v) { A.tone({ type: 'triangle', freq: D(-2) * (1 + v * 0.3), dur: 0.08, vol: 0.05 + v * 0.05, cutoff: 900 }); },
  tug() { A.noiseHit('kick', { vol: 0.16 }); A.tone({ type: 'triangle', freq: D(-5), dur: 0.1, vol: 0.1, cutoff: 700 }); },
  scrape() { A.noiseHit('shaker', { vol: 0.06, dur: 0.06 }); },
  snap() { A.noiseHit('whoosh', { vol: 0.18, dur: 0.2 }); A.tone({ type: 'triangle', freq: D(10), glide: 0.25, dur: 0.18, vol: 0.13, cutoff: 1800 }); },
  land() { A.noiseHit('snare', { vol: 0.1, dur: 0.12 }); [0, 2, 4, 7].forEach((d, i) => A.tone({ type: 'bell', freq: D(7 + d), dur: 0.16, vol: 0.12, at: A.now + 0.05 + i * 0.07, cutoff: 3200 })); },
  dive() { A.tone({ type: 'pluck', freq: D(12), dur: 0.06, vol: 0.05, cutoff: 3000 }); },
  sell(n) { A.tone({ type: 'bell', freq: D(11 + (n % 3)), dur: 0.1, vol: 0.14, cutoff: 3400 }); A.tone({ type: 'bell', freq: D(14 + (n % 3)), dur: 0.14, vol: 0.12, at: A.now + 0.07, cutoff: 3400 }); },
  coin() { A.tone({ type: 'bell', freq: D(12), dur: 0.08, vol: 0.07, cutoff: 3000 }); },
  buy() { [0, 2, 4, 6].forEach((d, i) => A.tone({ type: 'keys', freq: D(4 + d), dur: 0.12, vol: 0.12, at: A.now + i * 0.06, cutoff: 2800 })); },
  pier() { [0, 2, 4, 6, 7, 9].forEach((d, i) => A.tone({ type: 'bell', freq: D(3 + d), dur: 0.22, vol: 0.13, at: A.now + i * 0.09, cutoff: 3200 })); },
  unlock() { A.tone({ type: 'bell', freq: D(10), dur: 0.12, vol: 0.1, cutoff: 3200 }); A.tone({ type: 'bell', freq: D(13), dur: 0.2, vol: 0.09, at: A.now + 0.1, cutoff: 3200 }); },
  alert() { A.tone({ type: 'sine', freq: D(7), dur: 0.12, vol: 0.18 }); A.tone({ type: 'sine', freq: D(3), dur: 0.2, vol: 0.16, at: A.now + 0.14 }); },
  horn() { A.tone({ type: 'pad', freq: D(-7), dur: 1.2, vol: 0.08, attack: 0.2, release: 0.8, cutoff: 600 }); },
  deny() { A.tone({ type: 'triangle', freq: D(-4), dur: 0.08, vol: 0.12 }); },
  finale() {
    [0, 2, 4, 6, 7, 9, 11, 14].forEach((d, i) => A.tone({ type: 'bell', freq: D(d), dur: 0.4, vol: 0.13, at: A.now + i * 0.12, cutoff: 3200 }));
    [0, 4, 7].forEach(d => A.tone({ type: 'pad', freq: D(d - 7), dur: 2.4, vol: 0.05, attack: 0.4, release: 1.6, at: A.now + 1, cutoff: 1400 }));
  },
};

// ---------- Music ----------
const musicKey = () => over() ? 'tw-ending' : S.show ? 'tw-leviathan' : 'tw-harbour' + Math.min(3, S.tier);

// ---------- Drawing ----------
const stage = $('tw-stage'), ctx = stage.getContext('2d');
const draw = createDraw(ctx);
const dither = (lv, c = INK, bg = null) => draw.dither(lv, c, bg);
const ln = (g, a, b, c, d, col = INK, w = 1) => line(g, a, b, c, d, col, w);
const txt = (s, size, col = INK) => textSprite(s, size, col);
const tweens = createTweens(), parts = createParticles(), rope = createRope(18), shake = createShake();

// The heron: tall, grey-blue, long beak, waders, and the VIP lanyard from Tumble Hill.
const HERON = Sprites.register('heron', Sprites.pixel(`
  ....kk......
  ...kwwk.....
  ..kwkwwkkkkk
  ..kwwwwk....
  ...kwwk.....
  ....kwk.....
  ....kwk.....
  ....kwwk....
  ...kwwwwk...
  ..kwwtwwwk..
  ..kwwwtwwk..
  ..kwwwwtwk..
  ...kwwwwkk..
  ....kwwk.k..
  .....kk.....
  .....kk.....
  .....kk.....
  ....kkkk....`, { k: INK, w: THISTLE, t: PINK }));
const HERON2 = Sprites.scaleUp(HERON, 2);
const HAT = Sprites.register("sou'wester", Sprites.pixel(`
  ...kkkk...
  ..kyyyyk..
  .kyyyyyyk.
  kkkkkkkkkk`, { k: INK, y: PINK }));
const CORM = [
  Sprites.register('cormorant', Sprites.pixel(`
    ..kk....
    .kkpk...
    ..kk....
    ..kkk...
    .kkkkk..
    .kkkkkk.
    ..kkkk..
    ...k.k..`, { k: INK, p: PINK })),
  Sprites.register('cormorant flying', Sprites.pixel(`
    k......k
    .kk..kk.
    ..kkkk.p
    ...kkkk.
    ....k...`, { k: INK, p: PINK })),
];
const GULL = Sprites.register('gull auctioneer', Sprites.pixel(`
  ...kkk...
  ..kwwwkpp
  ..kwkwk..
  .kwwwwk..
  kwwwwwwk.
  .kwwwwkkk
  ..kwwk.kk
  ...k.k...`, { k: INK, w: PAPER, p: PINK }));
const GLINT = [
  Sprites.register('glint a', Sprites.pixel(`
    ..k..
    ..w..
    kwwwk
    ..w..
    ..k..`, { k: INK, w: PAPER })),
  Sprites.register('glint b', Sprites.pixel(`
    .....
    ..w..
    .www.
    ..w..
    .....`, { k: INK, w: PAPER })),
];
const ALERT_ICON = Sprites.register('harbour alert', Sprites.pixel(`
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
const BOTTLE_ICON = Sprites.register('bottle icon', Sprites.pixel(`
  ......kk........
  ......kk........
  .....kwwk.......
  .....kwwk.......
  ....kwwwwk......
  ...kwpppwwk.....
  ...kwpwpwwk.....
  ...kwpppwwk.....
  ...kwwwwwwk.....
  ...kwwwwwwk.....
  ...kwwwwwwk.....
  ....kkkkkk......`, { k: INK, w: PAPER, p: PINK }));

// Salvage silhouettes: what a glint is (seen through the bucket), and what comes up the line.
const ITEM_ART = {
  bottle: `..k..|.kmk.|.kmk.|kmmmk|kmmmk|kkkkk`,
  boot: `.kkk...|.kpk...|.kpk...|.kpk...|.kppkkk|.kppppk|.kkkkkk`,
  bicycle: `.kkk...kkk.|k...k.k...k|k.k.kkk.k.k|k...k.k...k|.kkk...kkk.`,
  kettle: `..kkk...|.k...k..|kmmmmmkk|kmmmmmk.|kmmmmmk.|.kkkkk..`,
  pot: `kkkkkkk|k.k.k.k|kkkkkkk|k.k.k.k|kkkkkkk`,
  porthole: `.kkkkk.|kpmmmpk|kmmmmmk|kmmmmmk|kpmmmpk|.kkkkk.`,
  bell: `...k...|..kpk..|.kpppk.|.kpppk.|kpppppk|kkkkkkk|...k...`,
  anchor: `...k...|..kkk..|...k...|...k...|k..k..k|.k.k.k.|..kkk..`,
  chest: `.kkkkkk.|kppppppk|kkkkkkkk|kpppkppk|kppppppk|kkkkkkkk`,
};
const ITEM_SPR = {};
for (const [k, a] of Object.entries(ITEM_ART)) ITEM_SPR[k] = Sprites.register('salvage: ' + k, Sprites.pixel(a.split('|').join('\n'), { k: INK, m: MINT, p: PINK }));

// ---------- The scene ----------
let skyCache = null;
function sky() {
  if (skyCache) return skyCache;
  const c = Sprites.canvas(W, H), g = c.getContext('2d');
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  for (let y = 0; y < 70; y++) { g.fillStyle = draw.dither(Math.max(0, 5 - Math.floor(y / 14)), THISTLE, null); g.fillRect(0, y, W, 1); }
  // clouds
  for (const [x, y, s] of [[40, 30, 1.1], [190, 18, 0.9], [300, 44, 1.2]]) {
    g.fillStyle = PAPER; for (const [dx, dy, r] of [[0, 0, 12], [14, -5, 14], [30, 0, 11]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.7, 0, 0, 7); g.fill(); }
    g.fillStyle = INK; g.fillRect(x - 10 * s, y + 7 * s, 50 * s, 1);
  }
  // the headland across the bay, with Tinspar's chimneys on it, far off
  g.fillStyle = draw.dither(5, INK, null);
  g.beginPath(); g.moveTo(0, TOP); for (let x = 0; x <= 230; x += 3) g.lineTo(x, TOP - 18 - 10 * Math.sin(x / 40) - 4 * Math.sin(x / 11) + Math.max(0, x - 150) * 0.22); g.lineTo(230, TOP); g.fill();
  for (const [x, h] of [[38, 16], [48, 22], [60, 13]]) { g.fillStyle = INK; g.fillRect(x, TOP - 30 - h, 3, h); }
  // the quay on the right
  g.fillStyle = draw.dither(9, INK, PAPER); g.fillRect(372, 118, 28, H - 118);
  g.fillStyle = INK; g.fillRect(372, 118, 28, 2); g.fillRect(372, 118, 2, H - 118);
  for (let y = 124; y < H; y += 8) for (let x = 376 + (y % 16 ? 4 : 0); x < W; x += 8) g.fillRect(x, y, 6, 1);
  // sea
  g.fillStyle = draw.dither(2, INK, PAPER); g.fillRect(0, TOP, 372, H - TOP);
  g.fillStyle = INK; g.fillRect(0, TOP, 372, 1);
  return (skyCache = c);
}
function drawWaves(g, t) {
  for (let r = 0; r < 7; r++) {
    const y = TOP + 8 + r * 14, sp = 6 + r * 3, off = reduced ? 0 : (t * sp) % 26;
    for (let x = -26 + off + (r % 2) * 13; x < 372; x += 26) { ln(g, x, y, x + 5, y - 2); ln(g, x + 5, y - 2, x + 10, y); }
  }
}
function drawPier(g, t) {
  const px = T.pierX(S);
  // posts into the water
  for (let x = 372; x > px; x -= 22) { g.fillStyle = INK; g.fillRect(x - 3, PIER_Y, 3, TOP + 30 - PIER_Y); g.fillStyle = dither(6, INK, PAPER); g.fillRect(x - 3, TOP, 3, 30); }
  g.fillStyle = INK; g.fillRect(px - 3, PIER_Y, 3, TOP + 30 - PIER_Y);
  // planks
  g.fillStyle = PAPER; g.fillRect(px - 4, PIER_Y - 5, 376 - px, 6);
  g.fillStyle = INK; g.fillRect(px - 4, PIER_Y - 5, 376 - px, 1); g.fillRect(px - 4, PIER_Y, 376 - px, 1);
  for (let x = px; x < 372; x += 6) g.fillRect(x, PIER_Y - 4, 1, 4);
  // a breakwater of stones at the last tier
  if (S.tier >= 4) for (let i = 0; i < 6; i++) { g.fillStyle = dither(10, INK, THISTLE); g.beginPath(); g.ellipse(px + 6 + i * 9, PIER_Y + 8, 6, 5, 0, 0, 7); g.fill(); }
}
// Bought things: the picture is the payoff.
function drawFurniture(g, t) {
  const px = T.pierX(S);
  const posts = []; for (let x = 372; x > px + 10; x -= 22) posts.push(x - 2);
  if (S.up.lighthouse) { const x = px + 2, y = PIER_Y - 5; g.fillStyle = PAPER; g.fillRect(x, y - 22, 7, 22); g.fillStyle = PINK; g.fillRect(x, y - 16, 7, 4); g.fillRect(x, y - 6, 7, 4); g.fillStyle = INK; g.fillRect(x, y - 22, 7, 1); g.fillRect(x, y - 22, 1, 22); g.fillRect(x + 6, y - 22, 1, 22); g.fillRect(x + 1, y - 26, 5, 4); if (!reduced && Math.sin(t * 2) > 0.6) { g.fillStyle = PINK; g.fillRect(x - 6, y - 25, 6, 1); g.fillRect(x + 7, y - 25, 6, 1); } }
  if (S.up.plaque) { g.fillStyle = MINT; g.fillRect(px + 30, PIER_Y - 1, 12, 5); g.fillStyle = INK; g.fillRect(px + 30, PIER_Y - 1, 12, 1); g.fillRect(px + 30, PIER_Y + 3, 12, 1); g.fillRect(px + 33, PIER_Y + 1, 6, 1); }
  if (S.up.deckchairs) for (let i = 0; i < 5; i++) { const x = px + 48 + i * 12; if (x > 360) break; g.fillStyle = draw.stripes(PINK, PAPER, 3); g.fillRect(x, PIER_Y - 12, 7, 7); g.fillStyle = INK; ln(g, x, PIER_Y - 12, x + 7, PIER_Y - 5); ln(g, x + 7, PIER_Y - 12, x, PIER_Y - 5); }
  if (S.up.barometer && posts[1]) { const x = posts[1], y = PIER_Y - 16; g.fillStyle = MINT; g.beginPath(); g.arc(x + 1, y, 5, 0, 7); g.fill(); g.fillStyle = INK; g.fillRect(x - 4, y, 10, 1); ln(g, x + 1, y, x + 1 + Math.round(Math.cos(t * 0.3) * 3), y - 3); }
  if (S.up.postcard && posts[2]) { g.fillStyle = PAPER; g.fillRect(posts[2] - 3, PIER_Y + 4, 8, 6); g.fillStyle = INK; g.fillRect(posts[2] - 3, PIER_Y + 4, 8, 1); g.fillRect(posts[2] - 2, PIER_Y + 6, 4, 1); g.fillStyle = PINK; g.fillRect(posts[2] + 2, PIER_Y + 7, 2, 2); }
  if (S.up.shanty) { const x = Math.max(px + 64, 300), y = PIER_Y - 11; g.fillStyle = PAPER; g.fillRect(x, y, 12, 6); g.fillStyle = INK; g.fillRect(x + 6, y, 1, 6); g.fillRect(x, y + 6, 12, 1); g.fillRect(x + 2, y + 2, 3, 1); g.fillRect(x + 8, y + 2, 3, 1); }
  if (S.up.divingbell) { const x = px + 18, y = TOP - 6; ln(g, x + 4, PIER_Y, x + 4, y); g.fillStyle = PINK; g.fillRect(x, y, 9, 8); g.fillStyle = INK; g.fillRect(x, y, 9, 1); g.fillRect(x, y, 1, 8); g.fillRect(x + 8, y, 1, 8); }
  if (S.up.forge) { const x = 391, y = 110; g.fillStyle = INK; g.fillRect(x, y, 8, 8); g.fillStyle = PINK; if (!reduced) for (let i = 0; i < 3; i++) g.fillRect(x + 2 + i * 2, y - 2 - Math.round(Math.abs(Math.sin(t * 5 + i)) * 3), 1, 2); }
  if (S.up.net) { const x = 362, y = PIER_Y - 22; ln(g, x, y, x + 6, PIER_Y - 5); g.fillStyle = draw.grid(INK, PAPER, 2); g.beginPath(); g.ellipse(x, y, 5, 4, 0, 0, 7); g.fill(); }
  if (S.up.kelpcart) { const x = 374, y = 107; g.fillStyle = PAPER; g.fillRect(x, y, 14, 7); g.fillStyle = INK; g.fillRect(x, y, 14, 1); g.fillRect(x, y + 6, 14, 1); g.fillStyle = MINT; g.fillRect(x + 1, y - 3, 12, 3); g.fillStyle = INK; g.beginPath(); g.arc(x + 4, y + 9, 2, 0, 7); g.arc(x + 11, y + 9, 2, 0, 7); g.fill(); }
  // kelp waiting on the pier for the cart (or just piling up)
  const kelp = Math.min(10, Math.ceil(Math.log10(1 + S.kelp) * 3));
  for (let i = 0; i < kelp; i++) { g.fillStyle = MINT; g.fillRect(350 - i * 3, PIER_Y - 7 - (i % 3), 3, 2 + (i % 3)); g.fillStyle = INK; g.fillRect(350 - i * 3, PIER_Y - 7 - (i % 3), 3, 1); }
  // the gull, gavel in hand, on the first post
  if (S.up.gull && posts[0]) g.drawImage(GULL, posts[0] - 4, PIER_Y - 13);
  // buoys
  const nb = Math.min(8, S.buoys);
  for (let i = 0; i < nb; i++) {
    const x = 30 + i * 38 + (i % 2) * 9, y = TOP + 6 + (i % 3) * 22 + (reduced ? 0 : Math.round(Math.sin(t * 1.7 + i) * 1.5));
    if (x > px - 20) continue;
    g.fillStyle = i % 2 ? PINK : PAPER; g.fillRect(x - 2, y - 5, 5, 5); g.fillStyle = INK; g.fillRect(x - 2, y - 5, 5, 1); g.fillRect(x, y - 8, 1, 3); g.fillRect(x - 3, y, 7, 1);
  }
}

// The heron and the rod. Returns the rod tip.
function drawHeron(g, t, pose) {
  const px = T.pierX(S), x = px + 6, y = PIER_Y - 5 - HERON2.height;
  g.drawImage(HERON2, x, y);
  if (S.up.souwester) g.drawImage(HAT, x + 3, y - 2);
  // the rod: from the wing, up and out over the water; it bends with the tension
  const bend = S.cast ? Math.min(1, S.cast.tension) : S.show ? Math.min(1, S.show.tension) : 0;
  const base = [x + 8, y + 20], len = 34 + (S.up.rod ? 6 : 0);
  const ang = -2.25 - (pose.castBack || 0) + bend * 0.5;
  const tip = [base[0] + Math.cos(ang) * len, base[1] + Math.sin(ang) * len + bend * 10];
  const mid = [base[0] + Math.cos(ang) * len * 0.55, base[1] + Math.sin(ang) * len * 0.55 + bend * 3];
  const col = S.up.rod ? INK : INK;
  ln(g, base[0], base[1], mid[0], mid[1], col, 2); ln(g, mid[0], mid[1], tip[0], tip[1], col, 1);
  if (S.up.rod) for (const u of [0.3, 0.6]) { g.fillStyle = PINK; g.fillRect(Math.round(base[0] + (tip[0] - base[0]) * u), Math.round(base[1] + (tip[1] - base[1]) * u), 2, 1); }
  // the reel, getting fancier
  g.fillStyle = S.lv.reel >= 3 ? MINT : PAPER; g.beginPath(); g.arc(base[0] - 2, base[1] - 2, 3 + Math.min(2, S.lv.reel >> 1), 0, 7); g.fill();
  g.fillStyle = INK; g.fillRect(base[0] - 2, base[1] - 2, 1, 1);
  return { x: tip[0], y: tip[1] };
}

// Cormorants on the posts; divers fly out and back.
const divers = [];
function drawCormorants(g, t) {
  const px = T.pierX(S), n = Math.min(6, S.corm);
  const spots = []; for (let x = 368; x > px + 20 && spots.length < 6; x -= 22) spots.push(x - 4);
  for (let i = 0; i < n; i++) {
    const busy = divers.filter(d => d.home === i).length;
    if (!busy && spots[i]) g.drawImage(CORM[0], spots[i], PIER_Y - 13 + (reduced ? 0 : Math.round(Math.sin(t * 0.7 + i) * 0.5)));
  }
  if (S.corm > 6 && spots[0]) g.drawImage(txt(`×${S.corm}`, 10), spots[0] - 2, PIER_Y - 26);
  for (const d of divers) {
    d.t += 1 / 60;
    const u = d.t / d.dur;
    let x, y;
    if (u < 0.45) { const v = ease.inOut(u / 0.45); x = d.sx + (d.tx - d.sx) * v; y = d.sy + (d.ty - d.sy) * v - Math.sin(v * Math.PI) * 30; }
    else if (u < 0.55) { x = d.tx; y = d.ty; if (!d.splashed) { d.splashed = true; parts.emit(8, d.tx, d.ty, { colors: [PAPER, INK], speed: 50, spread: 1.6, life: 0.5, gravity: 160 }); } continue; }
    else { const v = ease.inOut((u - 0.55) / 0.45); x = d.tx + (d.sx - d.tx) * v; y = d.ty + (d.sy - d.ty) * v - Math.sin(v * Math.PI) * 26; if (ITEM_SPR[d.item]) g.drawImage(ITEM_SPR[d.item], Math.round(x) + 2, Math.round(y) + 4); }
    g.drawImage(CORM[1], Math.round(x) - 4, Math.round(y) - 2);
  }
  for (let i = divers.length - 1; i >= 0; i--) if (divers[i].t >= divers[i].dur) divers.splice(i, 1);
}
function launchDiver(item, at) {
  if (reduced || divers.length >= 4 || !S.corm) return;
  const px = T.pierX(S), home = Math.floor(Math.random() * Math.min(6, S.corm));
  const sx = 368 - home * 22 - 4;
  if (sx < px + 20) return;
  divers.push({ home, item, sx, sy: PIER_Y - 10, tx: at?.x ?? (px - 40 - Math.random() * 120), ty: at?.y ?? TOP + 30 + Math.random() * 40, t: 0, dur: 2.2 });
}

// ---------- Glints ----------
function drawGlints(g, t) {
  for (const gl of S.glints) {
    const fade = gl.age > T.GLINT_LIFE - 6 ? (Math.sin(t * 12) > 0) : true;
    if (S.up.bucket && ITEM_SPR[gl.type]) { const sp = ITEM_SPR[gl.type]; g.globalAlpha = 0.45; g.drawImage(sp, Math.round(gl.x - sp.width / 2), Math.round(gl.y + 3)); g.globalAlpha = 1; }
    // a ripple ring that widens and fades, then the sparkle on top
    const ph = ((t * 0.8 + gl.id * 0.37) % 1), rr = 3 + ph * 9;
    if (!reduced && ph < 0.7) for (let a = 0; a < 20; a++) { if ((a + Math.floor(t * 4)) % 3 === 0) continue; const th = a / 20 * Math.PI * 2; g.fillStyle = INK; g.fillRect(Math.round(gl.x + Math.cos(th) * rr), Math.round(gl.y + Math.sin(th) * rr * 0.45), 1, 1); }
    if (fade) { g.fillStyle = PAPER; g.fillRect(Math.round(gl.x) - 4, Math.round(gl.y) - 1, 9, 3); g.drawImage(GLINT[Math.floor(t * 3 + gl.id) % 2], Math.round(gl.x) - 2, Math.round(gl.y) - 2); }
  }
}

// ---------- Casting and reeling ----------
const ptr = { down: false, x: -99, y: -99, inside: false, castPress: false, touch: false };
let flight = null;       // the hook in the air: { u, from, to }
let tipPos = { x: 300, y: 100 };
let tugT = 0, clickN = 0, clickT = 0, scrapeT = 0, lastResult = null;
function toStage(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
// Touch: keep the browser's long-press menu, text selection and scrolling off the scene.
for (const ev of ['touchstart', 'touchmove']) stage.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('selectstart', e => e.preventDefault());
const holding = () => (ptr.down && !ptr.castPress) || keyHold;
let keyHold = false;
stage.addEventListener('pointerdown', e => {
  e.preventDefault(); stage.setPointerCapture(e.pointerId);
  const [x, y] = toStage(e); Object.assign(ptr, { down: true, x, y, touch: e.pointerType !== 'mouse', castPress: false });
  if (over()) return;
  if (!S.cast && !S.show && !flight) tryCast(x, y);
});
stage.addEventListener('pointermove', e => { const [x, y] = toStage(e); ptr.x = x; ptr.y = y; ptr.inside = true; ptr.touch = e.pointerType !== 'mouse'; });
const up = () => { ptr.down = false; ptr.castPress = false; };
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('pointerleave', () => { ptr.inside = false; });
// Keyboard: Space or Enter casts at the best glint, then hold it to reel.
stage.addEventListener('keydown', e => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (e.repeat) return;
  if (!S.cast && !S.show && !flight) { const g = S.glints.slice().sort((a, b) => T.itemValue(S, b.type) - T.itemValue(S, a.type))[0]; if (g) tryCast(g.x, g.y, true); }
  else keyHold = true;
});
stage.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') keyHold = false; });
stage.addEventListener('blur', () => { keyHold = false; });

function tryCast(x, y, fromKey = false) {
  if (y < TOP - 4 || x > T.pierX(S) - 10) { if (!fromKey) say('Cast at the water: tap a glint. Then hold to reel, and ease off when the line sings.'); return; }
  const c = T.castAt(S, x, y); if (!c) return;
  ptr.castPress = !fromKey;
  sfx.cast();
  rope.reset();
  flight = { u: 0, from: { ...tipPos }, to: { x: c.x, y: c.y } };
  tugT = c.item ? T.tugEvery(S, c.item) * (0.6 + Math.random()) : 99;
}
function hookPos() {
  const c = S.cast || S.show; if (!c) return null;
  if (flight) { const u = ease.out(flight.u); return { x: flight.from.x + (flight.to.x - flight.from.x) * u, y: flight.from.y + (flight.to.y - flight.from.y) * u - Math.sin(u * Math.PI) * 50 }; }
  if (S.show) { const px = T.pierX(S); const f = S.show.dist / T.LEVIATHAN.dist; return { x: px - 20 - f * (px - 40), y: TOP + 40 + f * 30 }; }
  // reel the hook from where it landed straight back to the pier's end
  const px = T.pierX(S), start = c.start || (c.start = { x: c.x, y: c.y, d: c.dist });
  const f = Math.max(0, Math.min(1, c.dist / start.d));
  return { x: px - 4 + (start.x - px + 4) * f, y: TOP + 2 + (start.y - TOP - 2) * f };
}

function reelTick(dt) {
  if (flight) {
    flight.u += dt / 0.55;
    if (flight.u >= 1) {
      flight = null; sfx.plop();
      ptr.castPress = false;   // still holding the press that cast? then it reels: tap-and-hold works
      const c = S.cast; parts.emit(10, c.x, c.y, { colors: [PAPER, INK], speed: 40, spread: 1.8, life: 0.5, gravity: 150 });
      if (c.item) { sfx.hooked(); if (!S.seenHook) { S.seenHook = 1; say('Hooked! Hold to reel it in. Let go when the tension gets near the red line, or it scrapes the wall on the way up.'); } }
      else if (Math.random() < 0.4) say(pick(MISS_LINES), true);
    }
    return;
  }
  const c = S.cast; if (!c) return;
  const before = c.tension, hold = holding();
  if (c.item) { tugT -= dt; if (tugT <= 0) { const k = T.tug(S); tugT = T.tugEvery(S, c.item) * (0.5 + Math.random()); if (k > 0.05) { sfx.tug(); shake.add(2 + k * 8); rope.kick(0, 4 + k * 20); $('tw-gauge').classList.remove('rip'); void $('tw-gauge').offsetWidth; $('tw-gauge').classList.add('rip'); } } }
  const r = T.reelStep(S, dt, hold);
  if (hold) { clickT += dt; if (clickT > 0.09) { clickT = 0; sfx.click(clickN++); } }
  if (c.tension > T.RED && c.item) { scrapeT += dt; if (scrapeT > 0.12) { scrapeT = 0; sfx.scrape(); const h = hookPos(); if (h) parts.emit(2, h.x, h.y, { color: PINK, speed: 30, life: 0.3, gravity: 0 }); } }
  if (c.tension > 0.6 && before <= 0.6) sfx.creak(c.tension);
  if (r === 'snap') snapped();
  else if (r === 'landed') landed();
  else if (r === 'empty') { /* nothing on the hook */ }
}
function snapped() {
  sfx.snap(); shake.add(4);
  const h = lastHook; if (h) parts.emit(14, h.x, h.y, { colors: [INK, PAPER], speed: 60, life: 0.6 });
  const yards = T.snapYards(S), had = S.link?.stock('string') ?? 0;
  say(S.snaps === 1 ? `The line parted. The hook, and ${fmt(yards)} yards of Lowmarsh string, are at the bottom of the harbour. The ${T.ITEMS[lastItem]?.name || 'salvage'} sank back down: it still glints.` : pick(SNAP_LINES), S.snaps !== 1);
  if (had < yards) $('tw-xnote').textContent = `No Lowmarsh string left: the chandler sold you ${fmt(yards)} yards of line · ${money(yards * T.CHANDLER)}`;
  save(); hud();
}
function landed() {
  const lc = S.lastCatch, it = T.ITEMS[lc.item];
  sfx.land(); shake.add(1.5);
  const parts_ = Object.entries(lc.got).map(([m, q]) => `+${fmt(q)} ${m}`);
  floaters.push({ x: T.pierX(S) - 10, y: PIER_Y - 30, t: 0, text: parts_.slice(0, 3).join(' ') });
  landing = { item: lc.item, t: 0 };
  const grade = Math.round(lc.grade * 100);
  if (S.catches === 1) say(`Landed: a ${it.name}. Sorted, it goes to the Harbour Auction. Sell it there.`);
  else if (lc.item === 'bottle' && Math.random() < 0.35) bottleMessage();
  else if (grade < 100 && Math.random() < 0.3) say(`${cap(it.name)}, ${grade}% grade. Scraped on the harbour wall. ${pick(['Sea state: rough.', 'Visibility: moderate.', 'Outlook: polish.'])}`, true);
  else if (log.since > 14 && Math.random() < 0.3) say(forecast(it.name), true);
  save(); renderExchange(true); renderShop(); hud();
}
let lastHook = null, lastItem = null, landing = null;
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- Words: the heron speaks only in shipping forecasts ----------
const log = createLog($('tw-log'), '🪶');
const say = (t, q) => log.say(t, q);
const WINDS = ['Northerly', 'Westerly', 'Southwesterly', 'Easterly, backing northerly', 'Variable', 'Cyclonic'];
const forecast = name => `Tanglewake, pier head. ${pick(WINDS)}, ${pick(['three', 'four', 'four or five', 'moderate', 'light'])}. ${cap(name)}. ${pick(['Good.', 'Good, occasionally excellent.', 'Profitable.', 'Fair, becoming good.', 'Wet.'])}`;
const MISS_LINES = ['Nothing. Sea state: empty. Try a glint.', 'Hook: bare. Mood: undiminished.', 'Missed. Visibility: ample. Aim: poor.'];
const SNAP_LINES = [
  'Line parted. Visibility: poor. Mood: philosophical.',
  'Snap. Wind: blameless. Heron: responsible. String: gone.',
  'Line gone, salvage gone, hook gone. Outlook: try again, gentler.',
];
const BOTTLES = [
  'A message in a bottle: “If found, please return to Tinspar Works. — Foreman.” The heron files it under “later”.',
  'Another bottle: “Second notice. Please return ALL items to Tinspar Works. We know about the bicycles. — Foreman.”',
  'A bottle: “The river carries everything down to you. We are aware. We are working on it. — Tinspar Works.”',
  'A bottle: “Have you seen our traction engine? About the size of a cottage. Answers to nothing. — Foreman.”',
];
function bottleMessage() { const i = S.bottleN || 0; if (i < BOTTLES.length) { S.bottleN = i + 1; say(BOTTLES[i]); } else say(forecast('bottle'), true); }
const BUY_LINES = {
  souwester: 'Tanglewake. Dry. Hat: yellow. Morale: excellent.',
  ledger: 'Auction ledger open. Prices: recorded. Bidders: damp but keen.',
  bucket: 'Visibility under the surface: good, through a bucket. Boots, bottles, and once, a fish.',
  net: 'Net: ripstop, from Tumble Hill. Wall: gentler. Grade: improving.',
  rod: 'Rod: bamboo, from Tumble Hill, whipped with string. Aim: true, or truer.',
  kelpcart: 'Coast road: open to kelp. Donkey: willing. Worms on Tumble Hill: delighted.',
  forge: 'Quay: warm. Rust: retreating. Iron: plus half.',
  postcard: 'To Tumble Hill: weather fair, wish you were here, you are rooted. Posted.',
  sardines: 'Sardines: one barrel. Cormorants: motivated.',
  bootpress: 'Wellingtons: flattened. Bidders: inexplicably pleased.',
  magnet: 'Magnet: horseshoe, upside down, for luck and for iron.',
  gull: 'Auctioneer appointed. Gavel: borrowed. Commission: one sardine per lot.',
  coiler: 'Copper: stripped, coiled, gleaming. Outlook: bright.',
  barometer: 'Barometer: installed, falling, rising, falling. Weather: more of it.',
  shanty: 'Songbook distributed. Cormorants: silent. Interest: polite.',
  divingbell: 'Diving bell: lowered. Cormorants: resting between dives, then diving harder.',
  polish: 'Brass: polished. Reflection in it: a heron, looking prosperous.',
  lighthouse: 'Lighthouse: lit. Ships warned: none. Visible from: the heron.',
  plaque: 'Plaque: screwed on. Branch: official. Seminar: pleased, rooted, far away.',
  oyster: 'Oysters: opened. Pearls: plus half. Oysters: surprised.',
  deckchairs: 'Forty deck chairs on the breakwater, in rows, facing the sea. For the seaside session. Attendance: expected.',
};
const PIER_LINES = [
  'Pier: extended to a jetty. Water: deeper. Salvage: bicycles and kettles, by the look of it.',
  'Pier: a proper pier now. Lobster pots and portholes in reach. Gulls: interested.',
  'Pier: long. Ship’s bells and anchors in reach. Tension: expected to rise.',
  'Breakwater: built. Sea chests out in the deep water. Pearls, possibly. Something very large, possibly.',
];
const LINE_LINES = {
  line: ['Line: doubled. Snap risk: halved, roughly.', 'Line: braided, three strands of Lowmarsh string.', 'Line: waxed. Sea state: indifferent.', 'Line: plaited hawser. Fit for anchors.', 'Leader: gold thread from the dragon kites. Unbreakable, or nearly.'],
  reel: ['Reel: cotton. Winding: brisk.', 'Reel: a bicycle wheel, from the harbour. Recycling: complete.', 'Winch: kettle-built. Steam: optional.', 'Capstan: installed. Pull: considerable.', 'Steam winch: hissing. Heron: unbothered.'],
  lots: ['Chalkboard up: “LOTS TODAY”. Bidders: more.', 'Catalogue printed. Bidders: arriving by tram.', 'Bids by telegraph, from as far as Pearlwick.', 'The Wireless Hour: “Tanglewake Salvage, live from the pier.”'],
};

// ---------- Alerts ----------
const alert = createAlert($('tw-alert'), { mark: '🪶', now: () => S.t });
const EV_TEXT = {
  squall: () => ['Squall', 'A squall churns the harbour floor. Glints wash in three times as fast for 30 seconds.', 'Tanglewake. Squally, six. Salvage: plentiful. Heron: soaked.'],
  shoal: () => ['Mackerel shoal', 'The cormorants are excited: they dive twice as often for 40 seconds.', 'Mackerel, inshore. Cormorants: keen. Heron: disapproving.'],
  slack: () => ['Slack water', 'Between tides the harbour is still: tension builds half as fast for 30 seconds. Reel the heavy things now.', 'Slack water. Sea state: glass. Opportunity: good.'],
  rumour: m => ['A collector in town', `A collector from Pearlwick is bidding on ${T.MATS[m].name.toLowerCase()}: 1.8 times the price for 45 seconds.`, 'Collector, Pearlwick, deep pockets. Outlook: sell.'],
  glut: m => ['Glut', `A boat has come in loaded with ${T.MATS[m].name.toLowerCase()}. Prices are down to about half for 45 seconds. Hold yours.`, 'Glut, temporary. Outlook: patience.'],
  regatta: () => ['The Kite Club regatta', 'The Lowmarsh Kite Club have taken to the water with kite-sailed dinghies, and capsized, as usual. Six glints at once.', 'Regatta. Capsizes: all of them. Salvage: generous.'],
};
function eventStarted() {
  const ev = S.ev, [title, text, q] = EV_TEXT[ev.id](ev.mat);
  sfx.alert(); if (ev.id === 'squall' || ev.id === 'regatta') sfx.horn();
  alert.show(title, text, q, { icon: ALERT_ICON, until: ev.until });
  renderExchange(true);
}

// ---------- Status tips ----------
const perMin = () => S.corm ? Math.min(S.corm / T.cormEvery(S), 1 / T.spawnEvery(S)) * 60 : 0;
const STATUS_TIPS = {
  'tw-catchBox': () => {
    const c = S.cast, name = S.show ? 'something enormous' : c?.item ? T.ITEMS[c.item].name : c ? 'nothing (yet)' : 'nothing on the line';
    return { id: 'tw-catchBox', name: 'On the line', desc: 'Tap a glint to cast. Then hold to reel it in. Holding builds tension, faster for heavy things; letting go eases it. Past the red line, the salvage scrapes the harbour wall and loses grade. At the top, the line snaps.',
      foot: `${name}${c?.item ? ` · grade ${Math.round(c.grade * 100)}%\nworth about ${money(T.itemValue(S, c.item) * c.grade)} at usual prices` : ''}` };
  },
  'tw-gauge': () => ({ id: 'tw-gauge', name: 'Line tension', desc: 'How hard the line is pulling. Past the red line, the salvage scrapes. At the top, the line snaps and takes Lowmarsh string with it.', foot: `line strength ×${T.strength(S)} · a snap costs ${fmt(T.snapYards(S))} yards of string\nreel ${T.reelSpeed(S)} px/s` }),
  'tw-glintBox': () => ({ id: 'tw-glintBox', name: 'Glints', desc: 'Salvage under the surface, catching the light. The tide carries unclaimed ones off after a while. Buoys mark more wrecks.', foot: `one every ${secs(T.spawnEvery(S))} · room for ${T.glintCap(S)} · gone after ${T.GLINT_LIFE}s` }),
  'tw-cormBox': () => ({ id: 'tw-cormBox', name: 'Cormorants', desc: 'They dive for glints you leave, anything they can lift, and bring it up undamaged.', foot: `${S.corm} cormorants · about ${fmt(perMin())} dives a minute · lift up to weight ${T.cormLift(S)}` }),
  'tw-meter': () => ({ id: 'tw-meter', name: 'Nine figures', desc: 'Every dollar the Harbour Auction has paid you. The branch office promised the seminar nine figures.', foot: `${money(S.earned)} of $100,000,000${S.tier < 4 ? '\nthe biggest things lie beyond a breakwater' : ''}` }),
};
for (const [id, f] of Object.entries(STATUS_TIPS)) tipWire($(id), f, null);

// ---------- The Harbour Auction ----------
const xEls = {}; let xSig = '';
function sellTip(m) {
  const q = S.inv[m], unit = T.price(S, m), d = T.depth(S, m);
  return { id: 'sell:' + m, group: 'sell', name: `Sell ${T.MATS[m].name.toLowerCase()}`, desc: `Sells all you have. The auction has few bidders: the more you sell at once, the further the price sags, and it takes about ${T.RECOVER}s to come back.`,
    foot: `${fmt(q)} ${T.MATS[m].unit} → ${money(T.quote(S, m))}\nnow ${money(unit)} each · usually ${money(T.MATS[m].base)}\nthe price halves after ${fmt(d * Math.LN2)} ${T.MATS[m].unit}` };
}
function buildExchange() {
  const mats = T.unlockedMats(S), sig = mats.join('|');
  if (sig === xSig) return;
  xSig = sig; const rows = $('tw-xrows'); rows.innerHTML = '';
  for (const m of mats) {
    const row = document.createElement('div'); row.className = 'xrow';
    row.innerHTML = `<div class="nm"><b>${T.MATS[m].name}</b><small></small></div><div class="pr"><span></span><small></small></div><canvas width="50" height="18"></canvas><button type="button" class="sell" aria-describedby="tip">Sell</button>`;
    const btn = row.querySelector('.sell');
    tipWire(btn, () => sellTip(m), () => doSell(m), { onceTouch: true });
    rows.append(row);
    xEls[m] = { row, held: row.querySelector('.nm small'), pr: row.querySelector('.pr span'), arrow: row.querySelector('.pr small'), spark: row.querySelector('canvas'), btn };
  }
}
function doSell(m) {
  if (S.inv[m] < 0.05 || over()) { sfx.deny(); return; }
  const q = S.inv[m], got = T.sell(S, m);
  sfx.sell(sellN++);
  $('tw-xnote').textContent = `Sold ${fmt(q)} ${T.MATS[m].unit} of ${T.MATS[m].name.toLowerCase()} at auction · ${money(got)}`;
  if (sellN === 1) say('Going, going, gone: the Harbour Auction takes its first lot. The bidders are mostly gulls, and two humans in very good coats.');
  save(); renderShop(); hud();
}
function renderExchange(full) {
  const show = S.catches > 0 || T.MAT_IDS.some(m => S.inv[m] > 0);
  $('tw-xwin').hidden = !show || over();
  if (!show || over()) return;
  buildExchange();
  for (const m of T.unlockedMats(S)) {
    const el = xEls[m], f = T.fair(S, m), base = T.MATS[m].base;
    el.held.textContent = `${fmt(S.inv[m])} ${T.MATS[m].unit}`;
    el.pr.textContent = money(T.price(S, m));
    el.arrow.textContent = S.ev?.mat === m ? (S.ev.id === 'rumour' ? '▲ collector' : '▼ glut') : f >= base * 1.08 ? '▲ high' : f <= base * 0.92 ? '▼ low' : 'usual';
    el.row.classList.toggle('up', S.ev?.mat === m && S.ev.id === 'rumour');
    el.row.classList.toggle('down', S.ev?.mat === m && S.ev.id === 'glut');
    const can = S.inv[m] >= 0.05;
    el.btn.textContent = can ? `Sell ${money(T.quote(S, m))}` : 'Sell';
    el.btn.setAttribute('aria-disabled', String(!can));
    if (full) drawSpark(el.spark, S.mk[m].hist, base, !!S.up.ledger, PAL, draw);
  }
  // kelp waiting for the cart, and the string you've got left on Tumble Hill
  const kelpNote = S.up.kelpcart ? `kelp to Tumble Hill: ${fmt(S.kelpSent)} strands so far` : `kelp on the pier: ${fmt(S.kelp)} strands`;
  $('tw-stock').textContent = `${kelpNote} · Lowmarsh string: ${fmt(S.link?.stock('string') ?? 0)} yards`;
  if (tipOpenFor()?.startsWith('sell:')) { const m = tipOpenFor().slice(5); if (xEls[m]) showTip(xEls[m].btn, sellTip(m)); }
}

// ---------- The catalogue ----------
const MAT_NAMES = { string: 'yards of string', bamboo: 'bamboo spars', ripstop: 'ripstop panels', gold: 'spools of gold thread' };
const matText = mats => Object.entries(mats || {}).filter(([, q]) => q).map(([m, q]) => `${fmt(q)} ${MAT_NAMES[m] || m}`).join(' + ');
const matShort = mats => Object.entries(mats || {}).filter(([, q]) => q).map(([m, q]) => `${fmt(q)} ${m}`).join(' + ');
const matHave = mats => Object.entries(mats || {}).filter(([, q]) => q).map(([m, q]) => `Lowmarsh has ${fmt(S.link?.stock(m) ?? 0)} of ${fmt(q)} ${MAT_NAMES[m] || m}`).join('\n');
const with_ = patch => { const s = { ...S, lv: { ...S.lv }, up: { ...S.up }, ev: null }; patch(s); return s; };
function lineEffect(id, s, s2) {
  if (id === 'pier') { const k = T.ITEM_IDS.filter(k => T.ITEMS[k].tier === s2.tier); return `new: ${k.map(k => T.ITEMS[k].name + 's').join(' and ')}, worth about ${money(T.itemValue(s2, k[0]))} each`; }
  if (id === 'reel') return `reel ${T.reelSpeed(s)} → ${T.reelSpeed(s2)} px/s`;
  if (id === 'line') return `line strength ×${T.strength(s)} → ×${T.strength(s2)} (tension builds slower)`;
  if (id === 'lots') return `price halves after ${fmt(T.depth(s, 'glass') * Math.LN2)} → ${fmt(T.depth(s2, 'glass') * Math.LN2)} jars of glass (every lot ×${(T.depthMult(s2) / T.depthMult(s)).toFixed(1)})`;
  return '';
}
const PIER_DESC = [
  'A jetty reaches deeper water, where the bicycles and copper kettles lie.',
  'A proper pier: lobster pots and portholes, out in the channel.',
  'A long pier, out to where the ships’ bells and anchors are.',
  'A breakwater, out to the deep: sea chests, pearls, and whatever else is down there.',
];
function lineTip(id) {
  const L = T.LINES[id], lv = id === 'pier' ? S.tier : S.lv[id];
  const s2 = with_(s => { if (id === 'pier') s.tier++; else s.lv[id]++; });
  const name = id === 'pier' ? `Build a ${T.PIER_NAMES[S.tier + 1]}` : L.levels[lv];
  const desc = id === 'pier' ? PIER_DESC[S.tier] : id === 'reel' ? 'A faster reel brings things up quicker.' : id === 'line' ? 'Stronger line, made from Lowmarsh string: tension builds more slowly, so you can hold longer.' : 'More bidders at the auction: every price sags less when you sell a lot at once.';
  const mats = T.lineMats(S, id);
  return { id: 'l:' + id, name, desc, foot: `${lineEffect(id, S, s2)}\n${money(T.lineCostOf(S, id))}${matText(mats) ? ' + ' + matText(mats) : ''} · level ${lv + 1} of ${L.costs.length}${matText(mats) ? '\n' + matHave(mats) : ''}` };
}
function upEffect(id) {
  const s2 = with_(s => { s.up[id] = 1; });
  const mat = { forge: 'iron', bootpress: 'rubber', coiler: 'copper', polish: 'brass', oyster: 'pearl' }[id];
  if (mat) return `${T.MATS[mat].unit} of ${T.MATS[mat].name.toLowerCase()}: ×${T.yieldMult(S, mat)} → ×${T.yieldMult(s2, mat)}`;
  if (id === 'sardines' || id === 'divingbell') return `cormorant dives every ${secs(T.cormEvery(S))} → ${secs(T.cormEvery(s2))} each${id === 'divingbell' ? `\nlift ${T.cormLift(S)} → ${T.cormLift(s2)} (anchors!)` : ''}`;
  if (id === 'net') return `scraping costs ${Math.round(T.scrapeCost(S) * 100)}% → ${Math.round(T.scrapeCost(s2) * 100)}% grade a second`;
  if (id === 'rod') return `hook catches within ${T.hookR(S)} → ${T.hookR(s2)} px · casts scatter ${T.scatter(S)} → ${T.scatter(s2)} px`;
  if (id === 'magnet') return `iron things hook from ${Math.round(T.hookR(S, 'bicycle'))} → ${Math.round(T.hookR(s2, 'bicycle'))} px`;
  if (id === 'ledger') return 'price charts: none → two minutes of every lot';
  if (id === 'bucket') return 'what a glint is: a mystery → plain to see';
  if (id === 'gull') return 'selling while you fish (and while you’re away, at three quarters, not half): no → yes';
  if (id === 'barometer') return 'weather about every 95s → 63s';
  if (id === 'kelpcart') return 'Lowmarsh earthworms: ×1 → ×2 while there is kelp mulch';
  return '';
}
function upTip(u) {
  let foot = money(u.cost) + (matText(u.mats) ? ' + ' + matText(u.mats) : '');
  if (u.kind === 'odd') foot += ' · does very little';
  const fx = upEffect(u.id);
  return { id: u.id, name: u.name, desc: u.desc, foot: (fx ? fx + '\n' : '') + foot + (u.mats ? '\n' + matHave(u.mats) : '') };
}
const cormTip = () => { const s2 = with_(s => { s.corm++; }); return { id: 'r:corm', name: 'Cormorant', desc: 'Hire one. It sits on a post, dives for glints you leave alone (anything it can lift), and brings them up without a scratch.', foot: `dives a minute ${fmt(perMin())} → ${fmt(Math.min(s2.corm / T.cormEvery(s2), 1 / T.spawnEvery(s2)) * 60)}\nyou have ${S.corm} · ${money(T.cormCost(S))}` }; };
const buoyTip = () => { const s2 = with_(s => { s.buoys++; }); return { id: 'r:buoy', name: 'Buoy', desc: 'Mark another wreck on the harbour floor: more glints, more often.', foot: `a glint every ${secs(T.spawnEvery(S))} → ${secs(T.spawnEvery(s2))} · room for ${T.glintCap(S)} → ${T.glintCap(s2)}\nyou have ${S.buoys} · ${money(T.buoyCost(S))}` }; };
const near = c => S.earned >= c * 0.3 || S.cash >= c * 0.5;
function cells() {
  const out = [];
  if (over()) return out;
  const vis = (id, c) => S.seen.includes(id) || near(c);
  if (T.buoyOpen(S) && vis('r:buoy', T.buoyCost(S))) out.push({ id: 'r:buoy', name: 'Buoys', count: () => S.buoys, cost: () => T.buoyCost(S), tip: buoyTip, go: () => buyRep('buoy') });
  if (T.cormOpen(S) && vis('r:corm', T.cormCost(S))) out.push({ id: 'r:corm', name: 'Cormorants', count: () => S.corm, cost: () => T.cormCost(S), tip: cormTip, go: () => buyRep('corm') });
  for (const id of ['pier', 'reel', 'line', 'lots']) {
    if (T.lineMax(S, id) || (id === 'lots' && S.tier < 1)) continue;
    if (!vis('l:' + id, T.lineCostOf(S, id))) continue;
    const mats = () => T.lineMats(S, id);
    out.push({ id: 'l:' + id, name: id === 'pier' ? `Build a ${T.PIER_NAMES[S.tier + 1]}` : T.LINES[id].name, count: id === 'pier' ? null : () => S.lv[id], cost: () => T.lineCostOf(S, id), mats,
      costText: () => money(T.lineCostOf(S, id)) + (matShort(mats()) ? ' + ' + matShort(mats()) : ''), tip: () => lineTip(id), go: () => buyLine(id), big: id === 'pier' });
  }
  for (const u of T.items(S).sort((a, b) => a.cost - b.cost)) if (vis(u.id, u.cost)) out.push({ id: u.id, odd: u.kind === 'odd', name: u.name, cost: () => u.cost, mats: () => u.mats,
    costText: () => money(u.cost) + (u.mats ? ' + ' + matShort(u.mats) : ''), tip: () => upTip(u), go: () => doBuy(u.id) });
  return out;
}
const canBuy = c => !over() && !S.show && T.canAfford(S, c.cost(), c.mats?.());
const shop = createShop({
  shopEl: $('tw-shop'), affordEl: $('tw-afford'), shelfEl: $('tw-bought'), shelfList: $('tw-shelf'), shelfCount: $('tw-boughtN'),
  cells, canBuy, seen: () => S.seen, t: () => S.t, sfx, boughtList: () => over() ? [] : T.bought(S),
  boughtTip: u => ({ id: 'bought:' + u.id, name: u.name, desc: u.desc, joke: BUY_LINES[u.id] ? `“${BUY_LINES[u.id]}”` : '', foot: u.kind === 'odd' ? 'Bought · did very little' : 'Bought', inline: true }),
  ui: app.ui, uiKey: 'twBought', emptyText: () => S.catches > 0 ? 'Nothing yet. Keep fishing, keep selling.' : '', money,
});
function renderShop() { const n = shop.render(); app.shopState('tanglewake', { open: !(over() || (!cells().length && S.catches === 0)), fresh: shop.hasNew(), n }); return n; }
function buyRep(k) {
  const ok = k === 'corm' ? T.buyCorm(S) : T.buyBuoy(S);
  if (!ok) { sfx.deny(); return; }
  sfx.buy();
  if (k === 'corm' && S.corm === 1) say('Cormorant hired. Wages: fish. References: excellent. It will dive for glints you leave alone.');
  else if (k === 'buoy' && S.buoys === 1) { say('A buoy over a wreck. More glints will come up around it.'); }
  else if (k === 'corm' && Math.random() < 0.1) say(forecast('cormorant'), true);
  save(); renderShop(); hud();
}
function buyLine(id) {
  if (!T.buyLine(S, id)) { sfx.deny(); return; }
  hideTip();
  if (id === 'pier') { sfx.pier(); say(PIER_LINES[S.tier - 1], true); xSig = ''; skyCache = null; rope.reset(); app.musicUpdate(); shake.add(2); }
  else { sfx.buy(); say(LINE_LINES[id][S.lv[id] - 1], true); }
  save(); renderShop(); hud(); renderExchange(true);
}
function doBuy(id) {
  if (!T.buy(S, id)) { sfx.deny(); return; }
  hideTip(); sfx.buy(); say(BUY_LINES[id], true);
  save(); renderShop(); hud(); renderExchange(true);
}

// ---------- The finale: something enormous ----------
const surge = { on: false, next: 6, warn: false };
function startShowdown() {
  if (S.show || S.ended) return;
  T.startShowdown(S); flight = null; rope.reset();
  $('tw-faceBtn').hidden = true;
  sfx.horn(); sfx.alert();
  say('Tanglewake. Sea state: heaving. Something on the line. Large. Very large. Hold on.', true);
  alert.show('Something enormous', 'The breakwater hook has caught on something on the harbour floor, and it is coming up. Hold to reel; let go when it surges (the line won’t snap: the hawser holds, but the winch slips and you lose ground). Gently: every scrape on the wall costs it grade.', '', { ok: 'Hold on', icon: ALERT_ICON });
  app.musicUpdate(); save(); renderShop(); hud();
}
$('tw-faceBtn').addEventListener('click', startShowdown);
function showTick(dt) {
  surge.next -= dt;
  if (!surge.on && !surge.warn && surge.next <= 1.5) { surge.warn = true; sfx.alert(); }
  if (!surge.on && surge.next <= 0) { surge.on = true; surge.warn = false; surge.next = 2.6; sfx.tug(); shake.add(5); rope.kick(0, 30); }
  else if (surge.on && surge.next <= 0) { surge.on = false; surge.next = 5 + Math.random() * 3; }
  const r = T.showStep(S, dt, holding(), surge.on ? 2.4 : 1);
  if (holding()) { clickT += dt; if (clickT > 0.09) { clickT = 0; sfx.click(clickN++); } }
  if (r === 'slip') { sfx.snap(); shake.add(4); say('The winch slipped. Ground lost. Sea state: winning, for now.', true); }
  if (r === 'landed') finishShowdown();
}
function finishShowdown() {
  S.grade = S.show.grade; S.show = null; S.catches++;
  S.ended = true;
  end(false);
}

// ---------- Ending ----------
function end(resumed) {
  S.ended = true; S.show = null; save();
  $('tw-ending').hidden = false; app.shopState('tanglewake', { open: false }); $('tw-xwin').hidden = true; alert.hide();
  const grade = Math.round((S.grade ?? 1) * 100);
  $('tw-endStats').textContent = `${clock(S.t || 0)} on the pier · ${fmt(S.catches)} things fished out · ${money(Math.max(S.earned, T.GOAL))} at auction · the traction engine at ${grade}% grade`;
  if (!resumed) {
    sfx.finale();
    say('Tanglewake. Traction engine, one. Owner: known. Outlook: a long walk upriver.', true);
    app.finished('tanglewake', [`⏱ ${clock(S.t || 0)}`, `💰 ${money(Math.max(S.earned, T.GOAL))} at auction`, `🪝 ${fmt(S.catches)} catches`, `🚂 engine at ${grade}%`]);
    app.musicUpdate();
    setTimeout(() => $('tw-ending').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 600);
  } else say('The traction engine sits on the breakwater, dripping. The heron is writing to Tinspar.');
  hud();
}
$('tw-againBtn').addEventListener('click', () => {
  $('tw-ending').hidden = true; S.post = true;
  say('Back to it. Tanglewake, pier head. Wind light. Salvage: still plenty. The road to Tinspar: closed, for now.', true);
  app.musicUpdate(); save(); renderExchange(true); renderShop(); hud(); app.renderRoad();
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

// ---------- HUD ----------
let incRate = 0; const incWin = [];
function hud() {
  const c = S.cast;
  $('tw-catchName').textContent = S.show ? 'something enormous' : c ? (flight ? 'casting…' : c.item ? T.ITEMS[c.item].name : 'nothing on the hook') : 'tap a glint to cast';
  const grade = S.show ? S.show.grade : c?.item ? c.grade : 1;
  $('tw-catchGrade').textContent = `${Math.round(grade * 100)}%`;
  $('tw-glintN').textContent = S.show ? '—' : S.glints.length;
  $('tw-glintRate').textContent = `1 / ${secs(T.spawnEvery(S))}`;
  $('tw-cormBox').hidden = !S.corm; $('tw-cormN').textContent = S.corm; $('tw-cormRate').textContent = fmt(perMin());
  $('tw-status').hidden = over();
  const shown = S.ended ? Math.max(S.earned, T.GOAL) : S.earned;
  $('tw-earned').textContent = money(Math.min(shown, 1e12));
  $('tw-meterFill').style.width = `${Math.min(100, shown / T.GOAL * 100)}%`;
  $('tw-pierLbl').textContent = S.ended ? (S.post ? 'breakwater · open for business' : 'breakwater · engine landed') : S.show ? 'something enormous' : T.PIER_NAMES[S.tier];
  const ready = T.ready(S), rich = S.earned >= T.GOAL && !S.show && !S.ended;
  $('tw-goalNote').hidden = !rich;
  $('tw-goalNote').textContent = ready ? 'Nine figures. Out past the breakwater, something very large is glinting…' : 'Nine figures! But the biggest thing in the harbour lies past a breakwater. Extend the pier.';
  $('tw-faceBtn').hidden = !ready;
  $('tw-incRate').textContent = incRate > 0.05 ? `${money(incRate)}/s` : '';
}

// ---------- Frame ----------
let floaters = [], rateT = 0, lineT = 0;
function tick(dt) {
  const o = T.step(S, dt);
  log.step(dt);
  if (o.ev === 'start') eventStarted();
  if (o.ev === 'end') renderExchange(true);
  for (const d of o.dives) { sfx.dive(); launchDiver(d); }
  if (o.gull) { sfx.coin(); const [m, q] = o.gull[0]; $('tw-xnote').textContent = `🐦 The gull sold ${fmt(q)} ${T.MATS[m].unit} of ${T.MATS[m].name.toLowerCase()} · ${money(o.gull.reduce((a, x) => a + x[2], 0))}`; }
  if (S.show) showTick(dt); else reelTick(dt);
  tweens.step(dt); parts.step(dt);
  lineT += dt; if (S.corm && lineT > 160 && log.since > 25) { lineT = 0; if (Math.random() < 0.5) say(forecast(pick(['cormorant', 'kettle', 'bicycle', 'wellington'])), true); }
  rateT += dt; incWin.push([S.t, S.earned]); while (incWin.length && S.t - incWin[0][0] > 20) incWin.shift();
  if (rateT > 0.5) { rateT = 0; incRate = incWin.length > 1 ? (S.earned - incWin[0][1]) / Math.max(1, S.t - incWin[0][0]) : 0; renderExchange(S.histT < 0.5); renderShop(); hud(); }
  else if (S.cast || S.show) hud();
  alert.step(() => S.ev == null);
  if (T.ready(S) && !S.saidReady) { S.saidReady = 1; sfx.alert(); say('Nine figures. Out past the breakwater, something very large is glinting. Press “Hook the big one” when you’re ready.'); hud(); }
}
function drawFrame(t, dt) {
  ctx.imageSmoothingEnabled = false;
  const [sx, sy] = shake.step(dt);
  ctx.save(); ctx.translate(sx, sy);
  ctx.drawImage(sky(), 0, 0);
  if (over()) drawEndingScene(t);
  drawWaves(ctx, t);
  drawPier(ctx, t);
  if (!over()) drawGlints(ctx, t);
  drawFurniture(ctx, t);
  tipPos = drawHeron(ctx, t, { castBack: flight ? Math.max(0, 0.6 - flight.u) : 0 });
  drawCormorants(ctx, t);
  // the line: a verlet rope from the rod tip to the hook, sagging when slack, taut under tension
  const h = hookPos();
  if (h) {
    lastHook = h; lastItem = S.cast?.item;
    const c = S.cast || S.show, tension = flight ? 0 : Math.min(1, c.tension);
    const straight = Math.hypot(h.x - tipPos.x, h.y - tipPos.y);
    rope.step(dt, tipPos, h, { length: straight * (flight ? 1.05 : 1.25 - tension * 0.24), gravity: 260 });
    const col = tension > T.RED ? PINK : INK;
    for (let i = 0; i < rope.pts.length - 1; i++) { const p = rope.pts[i], q = rope.pts[i + 1]; ln(ctx, p.x, p.y, q.x, q.y, col); }
    // what's on the hook, under the surface (or the hook itself)
    if (!flight && c.item && ITEM_SPR[c.item]) { const sp = ITEM_SPR[c.item]; ctx.globalAlpha = 0.7; ctx.drawImage(sp, Math.round(h.x - sp.width / 2), Math.round(h.y + 1)); ctx.globalAlpha = 1; }
    else if (S.show) drawEngineShadow(ctx, h, t);
    ctx.fillStyle = INK; ctx.fillRect(Math.round(h.x) - 1, Math.round(h.y) - 1, 3, 3);
    if (S.up.magnet) { ctx.fillStyle = PINK; ctx.fillRect(Math.round(h.x) - 2, Math.round(h.y) - 5, 5, 2); }
  } else rope.reset();
  // a landed catch arcs up onto the pier
  if (landing) {
    landing.t += dt; const u = Math.min(1, landing.t / 0.7), sp = ITEM_SPR[landing.item];
    const x = T.pierX(S) - 6 + u * 30, y = TOP - Math.sin(u * Math.PI) * 30 - u * 10;
    if (sp) ctx.drawImage(Sprites.scaleUp(sp, 2), Math.round(x - sp.width), Math.round(y - sp.height));
    if (u >= 1) { parts.emit(6, x, y, { colors: [MINT, PAPER], speed: 30, life: 0.5 }); landing = null; }
  }
  parts.draw(ctx);
  // the reel cursor: a crosshair over the water
  if (!S.cast && !S.show && !flight && ptr.inside && !ptr.touch && ptr.y > TOP - 4 && !over()) {
    const x = Math.round(ptr.x), y = Math.round(ptr.y), r = T.hookR(S);
    for (let a = 0; a < 24; a++) { const th = a / 24 * Math.PI * 2; ctx.fillStyle = a % 2 ? INK : PAPER; ctx.fillRect(Math.round(x + Math.cos(th) * r), Math.round(y + Math.sin(th) * r), 1, 1); }
  }
  if (!S.glints.length && !S.cast && !S.show && !over()) ctx.drawImage(txt('waiting for a glint…', 12), 110, 190);
  if (S.show && surge.warn) ctx.drawImage(txt('SURGE INCOMING', 16), 120, 8);
  if (S.show && surge.on) ctx.drawImage(txt('SURGE! EASE OFF…', 16), 116, 8);
  for (const fl of floaters) { fl.t += dt; if (!fl.spr) fl.spr = txt(fl.text, 10); ctx.drawImage(fl.spr, Math.round(Math.min(W - fl.spr.width, fl.x - fl.spr.width / 2)), Math.round(fl.y - fl.t * 30)); }
  floaters = floaters.filter(f => f.t < 1.6);
  ctx.restore();
  // the gauge
  const c = S.show || S.cast, ten = c && !flight ? Math.min(1, c.tension) : 0;
  $('tw-gaugeFill').style.width = `${ten * 100}%`;
  $('tw-gauge').classList.toggle('hot', ten > T.RED);
  $('tw-gaugeWord').textContent = !c || flight ? 'slack' : ten > 0.92 ? (S.show ? 'slipping!' : 'snap!') : ten > T.RED ? 'scraping' : ten > 0.6 ? 'singing' : holding() ? 'reeling' : 'easy';
}
function drawEngineShadow(g, h, t) {
  g.fillStyle = dither(10, INK, null);
  g.fillRect(Math.round(h.x) - 26, Math.round(h.y) + 2, 52, 22);
  g.fillStyle = INK; g.fillRect(Math.round(h.x) + 14, Math.round(h.y) - 8, 6, 12);
  for (const dx of [-18, 10]) { g.beginPath(); g.arc(Math.round(h.x) + dx, Math.round(h.y) + 26, 7, 0, 7); g.fill(); }
}
// The finished harbour: the traction engine dripping on the breakwater, a plate on its boiler.
function drawEndingScene(t) {
  const x = T.pierX(S) + 30, y = PIER_Y - 30;
  ctx.fillStyle = draw.dither(8, INK, THISTLE); ctx.fillRect(x, y, 60, 22);
  ctx.fillStyle = INK; ctx.fillRect(x, y, 60, 2); ctx.fillRect(x + 44, y - 18, 7, 18);
  ctx.fillStyle = MINT; ctx.fillRect(x + 12, y + 7, 22, 7); ctx.fillStyle = INK; ctx.fillRect(x + 14, y + 10, 18, 1);
  for (const dx of [8, 46]) { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(x + dx, y + 24, 8, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + dx, y + 24, 8, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  if (!reduced) for (let i = 0; i < 4; i++) { ctx.fillStyle = MINT; ctx.fillRect(x + 6 + i * 15, y + 22 + ((t * 30 + i * 7) % 12), 1, 2); }
}

// ---------- Init ----------
async function init() {
  try { await document.fonts.load('700 16px "Pixelify Sans"'); } catch (e) {}
  if (S.ended && !S.post) end(true);
  else if (S.catches === 0) say('Tanglewake harbour, where everything the valley loses ends up. Tap a glint on the water to cast. Then hold to reel it in, and ease off when the line sings.');
  else say(forecast('everything'), true);
  renderExchange(true); renderShop(); hud();
}
function show() { skyCache = null; xSig = ''; shop.reset(); rope.reset(); flight = null; if (S.cast && !S.cast.item) S.cast = null; renderExchange(true); renderShop(); hud(); }
function awayNote(got) { return got && got.catches ? `Tanglewake: your ${S.corm} cormorants fished out ${fmt(got.catches)} things, and the auction sold them${S.up.gull ? ' through the gull' : ''}: ${money(got.cash)}.` : null; }
const affordable = () => over() ? 0 : cells().filter(canBuy).length;
return {
  id: 'tanglewake', init, show, tick: dt => { if (!over()) tick(dt); }, draw: drawFrame, musicKey, awayNote, affordable, say,
  showAlert: (title, text, q) => alert.show(title, text, q, { icon: BOTTLE_ICON }),
  debug: { sfx, long: ['finale', 'horn'], S: () => S, T },
};
}
