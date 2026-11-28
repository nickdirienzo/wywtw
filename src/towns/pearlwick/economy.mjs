// Pearlwick (provisional town): the rules. The page and the pacing sim
// (sim/pearlwick.mjs) both import this.
//
// An elderly tortoise keeps an antiques shop on Pearlwick's promenade. House clearances arrive in
// boxes, one object at a time, and every object is unique: its own maker, era, condition and rarity.
// For each one the tortoise judges, then fits:
//   - Appraise: turn it over. The marks underneath tell the maker, era, rarity and condition (and,
//     now and then, that it is a reproduction, or only silver plate).
//   - Decide: RECYCLE it for its materials (instant, modest), or RESTORE it (slow, far more valuable).
//   - Fit: broken things come as shards. Each one snaps into the outline when it is near its spot
//     and turned the right way up. A mis-fit has to be re-glued, and costs grade.
//   - Finish: a light polish. Past the sweet spot the cloth strips the patina, and the value falls.
// Restored pieces become stock: units of their category (bric-à-brac, fine china, silver & brass,
// clocks, glassware, objets d'art), more units for a finer piece better mended. Recycled things become
// oddments. All of it sells on the Pearlwick trade, the coast's shared commodity market: you are the
// only seller, each sale sags the price, and it climbs back. Later an apprentice restores the simple
// things (slowly, imperfectly) and an auctioneer sells the easy part of anything at a good price.
//
// Money is dollars, like everywhere on the coast; the goal is a quarter of a million. Randomness only through R().
import { R, pickWeighted } from '../../core/rng.mjs';
import { createMarket } from '../../core/market.mjs';
import { mat } from '../../goods.mjs';
import { autoSell, priceEvent, endPriceEvent, awaySales } from '../../core/exchange.mjs';

export const GOAL = 250_000;          // dollars taken at the shop, all time: a quarter of a million
export const W = 400, H = 260;        // the page's canvas; positions below are in its pixels
export const DAY = 120;               // seconds from opening to dusk: the evening auction sells at dusk

// ---------- Objects ----------
// Shapes in unit coordinates (0..1 of the object's width and height): ['e', cx, cy, rx, ry] ellipse,
// ['r', x, y, w, h] rectangle, ['p', [[u, v], ...]] polygon. A primitive with a trailing 'cut' is
// taken away (the hole in a frame). Both the page (to draw) and the rules (to place shards) use them.
const e = (cx, cy, rx, ry, cut) => ['e', cx, cy, rx, ry, cut];
const r = (x, y, w, h, cut) => ['r', x, y, w, h, cut];
const p = (pts, cut) => ['p', pts, cut];
export const KINDS = {
  // the bungalows
  teapot:   { name: 'teapot', tier: 0, mat: 'porcelain', w: 80, h: 64, shards: [2, 4],
              shape: [e(.45, .62, .32, .34), r(.32, .18, .26, .14), e(.45, .14, .07, .07), p([[.7, .5], [.98, .2], [1, .3], [.78, .78]]), e(.12, .58, .12, .2), e(.12, .58, .05, .1, 'cut')] },
  cup:      { name: 'cup and saucer', tier: 0, mat: 'porcelain', w: 76, h: 58, shards: [2, 3],
              shape: [p([[.12, .2], [.78, .2], [.68, .82], [.22, .82]]), e(.45, .88, .45, .1), e(.86, .46, .12, .16), e(.86, .46, .05, .08, 'cut')] },
  candlestick: { name: 'candlestick', tier: 0, mat: 'brass', w: 48, h: 96, shards: [2, 4],
              shape: [e(.5, .93, .42, .07), r(.4, .2, .2, .72), e(.5, .2, .34, .06), r(.32, .05, .36, .14), e(.5, .55, .18, .05)] },
  frame:    { name: 'picture frame', tier: 0, mat: 'wood', w: 84, h: 70, shards: [3, 4],
              shape: [r(0, 0, 1, 1), r(.2, .22, .6, .56, 'cut')] },
  jug:      { name: 'milk jug', tier: 0, mat: 'porcelain', w: 66, h: 76, shards: [2, 4],
              shape: [e(.45, .64, .34, .34), r(.24, .1, .42, .34), p([[.6, .08], [.82, .02], [.66, .2]]), e(.86, .5, .12, .22), e(.86, .5, .05, .12, 'cut')] },
  // the villas
  vase:     { name: 'vase', tier: 1, mat: 'porcelain', w: 66, h: 96, shards: [3, 5],
              shape: [e(.5, .64, .44, .34), r(.34, .12, .32, .3), e(.5, .1, .26, .07)] },
  carriageclock: { name: 'carriage clock', tier: 2, mat: 'brass', w: 70, h: 88, shards: [3, 5],
              shape: [r(.08, .18, .84, .8), r(.28, .02, .44, .1), r(.36, .05, .28, .05, 'cut'), r(.3, .1, .08, .1), r(.62, .1, .08, .1)] },
  cruet:    { name: 'cruet', tier: 1, mat: 'silver', w: 84, h: 84, shards: [3, 5],
              shape: [e(.5, .92, .46, .08), r(.12, .34, .2, .56), r(.4, .14, .2, .76), r(.68, .34, .2, .56), e(.22, .32, .1, .06), e(.5, .12, .1, .06), e(.78, .32, .1, .06), r(.06, .6, .88, .06)] },
  figurine: { name: 'china dog', tier: 1, mat: 'porcelain', w: 80, h: 80, shards: [3, 5],
              shape: [e(.56, .56, .3, .2), e(.26, .34, .17, .17), e(.16, .2, .07, .12), r(.38, .62, .1, .2), r(.66, .62, .1, .2), p([[.82, .5], [.98, .3], [.94, .26], [.8, .44]]), r(.08, .82, .86, .16)] },
  // the rectory
  urn:      { name: 'tea urn', tier: 2, mat: 'silver', w: 84, h: 100, shards: [3, 6],
              shape: [e(.5, .5, .36, .3), r(.38, .74, .24, .14), e(.5, .93, .32, .07), e(.5, .2, .22, .08), e(.5, .1, .06, .06), e(.1, .44, .09, .13), e(.1, .44, .04, .07, 'cut'), e(.9, .44, .09, .13), e(.9, .44, .04, .07, 'cut'), r(.46, .62, .16, .06)] },
  tureen:   { name: 'soup tureen', tier: 2, mat: 'porcelain', w: 96, h: 76, shards: [4, 6],
              shape: [e(.5, .62, .46, .28), e(.5, .38, .38, .14), e(.5, .2, .08, .08), r(.18, .84, .12, .14), r(.7, .84, .12, .14)] },
  barometer: { name: 'barometer', tier: 2, mat: 'wood', w: 64, h: 100, shards: [3, 6],
              shape: [e(.5, .7, .46, .28), r(.36, .04, .28, .48), e(.5, .05, .2, .05)] },
  oillamp:  { name: 'oil lamp', tier: 1, mat: 'brass', w: 64, h: 100, shards: [3, 6],
              shape: [e(.5, .58, .38, .16), r(.3, .72, .4, .22), e(.5, .95, .34, .05), r(.4, .12, .2, .36), e(.5, .1, .14, .06)] },
  // the manor
  punchbowl: { name: 'punch bowl', tier: 3, mat: 'glass', w: 100, h: 84, shards: [4, 7],
              shape: [p([[0, .2], [1, .2], [.8, .64], [.2, .64]]), e(.5, .2, .5, .07), r(.42, .6, .16, .22), e(.5, .9, .34, .09)] },
  clockface: { name: 'longcase dial', tier: 3, mat: 'brass', w: 88, h: 100, shards: [4, 7],
              shape: [r(.04, .3, .92, .68), e(.5, .32, .46, .3)] },
  epergne:  { name: 'épergne', tier: 3, mat: 'silver', w: 100, h: 100, shards: [4, 7],
              shape: [e(.5, .92, .4, .08), r(.45, .3, .1, .62), p([[.36, .02], [.64, .02], [.54, .34], [.46, .34]]), e(.14, .44, .14, .08), e(.86, .44, .14, .08), p([[.2, .5], [.5, .6], [.8, .5], [.8, .56], [.5, .66], [.2, .56]])] },
  // the Hall
  mirror:   { name: 'Venetian mirror', tier: 4, mat: 'glass', w: 84, h: 104, shards: [5, 8],
              shape: [e(.5, .54, .46, .44), e(.5, .1, .18, .1), e(.12, .2, .1, .08), e(.88, .2, .1, .08)] },
  globe:    { name: 'library globe', tier: 4, mat: 'wood', w: 90, h: 104, shards: [5, 8],
              shape: [e(.5, .4, .4, .36), r(.44, .74, .12, .16), e(.5, .93, .36, .06), p([[.06, .4], [.12, .4], [.12, .44], [.06, .44]])] },
  harp:     { name: 'gilded harp', tier: 4, mat: 'wood', w: 80, h: 104, shards: [5, 8],
              shape: [p([[.12, .96], [.2, .04], [.34, .02], [.96, .62], [.96, .96]]), p([[.3, .86], [.32, .22], [.84, .7], [.84, .86]], 'cut')] },
  // the seed: it is never explained
  string:   { name: 'reel of string', tier: 0, mat: 'none', w: 40, h: 40, shards: [0, 0], special: true,
              shape: [e(.5, .5, .4, .4)] },
  // the finale: the Pier Ballroom's great mirror
  ballroom: { name: 'the great ballroom mirror', tier: 5, mat: 'glass', w: 132, h: 170, shards: [14, 14], special: true,
              shape: [e(.5, .56, .46, .42), e(.5, .1, .24, .1), e(.1, .14, .1, .08), e(.9, .14, .1, .08), r(.4, .9, .2, .1)] },
};
export const KIND_IDS = Object.keys(KINDS).filter(k => !KINDS[k].special);

export const TIER_BASE = [4, 13, 38, 105, 460];     // a typical restored piece, dollars
export const TIERS = ['bungalows', 'villas', 'the rectory', 'the manor', 'the Hall'];
// What each object is made of (its look, and what recycling it yields).
export const STUFF = {
  porcelain: { name: 'porcelain', scrap: 0.10 },
  silver:    { name: 'silver',    scrap: 0.30 },
  brass:     { name: 'brass',     scrap: 0.18 },
  wood:      { name: 'wood',      scrap: 0.08 },
  glass:     { name: 'glass',     scrap: 0.06 },
  none:      { name: 'string',    scrap: 0 },
};
export const MAKERS = {
  porcelain: ['Hartwell', 'Prowse & Daughters', 'Bellingham', 'Royal Pearlwick'],
  silver:    ['Ashby & Lane', 'J. Merriman', 'Coombe Bros.', 'Hester Vane'],
  brass:     ['Tolley', 'Gage & Wren', 'Pound Foundry', 'Arbuthnot'],
  wood:      ['Sefton', 'Mallory', 'Cotter & Son', 'Quennell'],
  glass:     ['Fairlie', 'Ostrander', 'Lisle', 'Murano (perhaps)'],
  none:      ['—'],
};
// ---------- The trade: what the shop sells ----------
// Every restored piece becomes units of its category; everything recycled becomes oddments.
export const MATS = {
  oddments:  mat('oddments',  { name: 'Oddments',         unit: 'boxes',  depth: 30, tier: 0 }),
  bricabrac: mat('bricabrac', { name: 'Bric-à-brac',      unit: 'pieces', depth: 5,  tier: 0 }),
  china:     mat('china',     { name: 'Fine China',       unit: 'pieces', depth: 4,  tier: 1 }),
  silver:    mat('silver',    { name: 'Silver & Brass',   unit: 'pieces', depth: 4,  tier: 1 }),
  clocks:    mat('clocks',    { name: 'Clocks',           unit: 'pieces', depth: 3,  tier: 2 }),
  glass:     mat('glassware', { name: 'Glassware',        unit: 'lots',   depth: 3,  tier: 3 }),
  objets:    mat('objets',    { name: "Objets d'Art",     unit: 'pieces', depth: 2,  tier: 4 }),
};
export const MAT_IDS = Object.keys(MATS);
export const CAT = {
  teapot: 'bricabrac', cup: 'bricabrac', candlestick: 'bricabrac', frame: 'bricabrac', jug: 'bricabrac',
  vase: 'china', figurine: 'china', tureen: 'china', cruet: 'silver', oillamp: 'silver', urn: 'silver', epergne: 'silver',
  carriageclock: 'clocks', barometer: 'clocks', clockface: 'clocks', punchbowl: 'glass', mirror: 'objets', globe: 'objets', harp: 'objets',
};
export const RECOVER = 30;
export const FAMOUS = new Set(['Royal Pearlwick', 'Hester Vane', 'Arbuthnot', 'Quennell', 'Murano (perhaps)']);
export const ERAS = [['Edwardian', 1], ['Victorian', 1.25], ['Regency', 1.6], ['Georgian', 2]];
export const RARITY = [['common', 1, 60], ['uncommon', 1.6, 24], ['rare', 3, 9], ['very rare', 6, 2.5], ['a reproduction', 0.15, 4.5]];

export const kindsAt = S => KIND_IDS.filter(k => KINDS[k].tier <= S.tier);
export function kindWeights(S) {
  return kindsAt(S).map(k => { const t = KINDS[k].tier; return [k, t === S.tier ? 4 : t === S.tier - 1 ? 2 : 0.8]; });
}

// ---------- Shapes ----------
function pip(pts, u, v) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hitPrim = (q, u, v) => q[0] === 'e' ? ((u - q[1]) / q[3]) ** 2 + ((v - q[2]) / q[4]) ** 2 <= 1
  : q[0] === 'r' ? u >= q[1] && u <= q[1] + q[3] && v >= q[2] && v <= q[2] + q[4] : pip(q[1], u, v);
export function inside(kind, u, v) {
  let any = false;
  for (const q of KINDS[kind].shape) {
    const cut = q[0] === 'p' ? q[2] : q[5];
    if (cut) { if (hitPrim(q, u, v)) return false; } else if (!any && hitPrim(q, u, v)) any = true;
  }
  return any;
}

// ---------- Layout ----------
// The bench: a baize mat on the counter. The object's outline sits in the middle; the shards are laid
// out either side of it. The finale fills the whole scene (the ballroom floor).
export const BENCH = { x: 122, y: 110, w: 274, h: 146, ox: 259, oy: 183 };
export function layout(obj) {
  if (obj.finale) return { ox: 200, oy: 132, cols: [[34, 86], [314, 366]], rows: [42, 98, 154, 212] };
  return { ox: BENCH.ox, oy: BENCH.oy, cols: [[150, 182], [338, 370]], rows: [132, 164, 196, 228] };
}
// Where shard i rests before it is fitted: alternate sides, top to bottom.
export function slotOf(obj, i) {
  const L = layout(obj), side = i % 2, k = i >> 1, cols = L.cols[side];
  const row = k % L.rows.length, col = Math.floor(k / L.rows.length) % cols.length;
  return { x: cols[obj.finale ? col : (row + side) % 2 ? 1 - col : col], y: L.rows[row] };
}
export function target(obj, s) { const L = layout(obj), K = KINDS[obj.kind]; return { x: L.ox - K.w / 2 + s.sx, y: L.oy - K.h / 2 + s.sy }; }

// ---------- Making an object ----------
const pickR = a => a[Math.floor(R() * a.length)];
const between = (a, b) => a + (b - a) * R();
function seedsFor(kind, n) {
  const K = KINDS[kind], pts = [];
  let area = 0; for (let y = 0; y < K.h; y += 4) for (let x = 0; x < K.w; x += 4) if (inside(kind, x / K.w, y / K.h)) area += 16;
  let dmin = Math.sqrt(area / Math.max(1, n)) * 0.72;
  for (let tries = 0; pts.length < n && tries < 3000; tries++) {
    if (tries && tries % 400 === 0) dmin *= 0.85;
    const x = Math.round(2 + R() * (K.w - 4)), y = Math.round(2 + R() * (K.h - 4));
    if (!inside(kind, x / K.w, y / K.h)) continue;
    if (pts.some(([a, b]) => Math.hypot(a - x, b - y) < dmin)) continue;
    pts.push([x, y]);
  }
  return pts;
}
export function makeObject(S, kind = pickWeighted(kindWeights(S)), opts = {}) {
  const K = KINDS[kind], tier = K.tier, B = TIER_BASE[Math.min(4, tier)];
  const o = { id: S.nextId++, lot: ++S.lotN, kind, tier, mat: K.mat, phase: 'arrive', known: false, grade: 1, misfits: 0, polish: 0, holdT: 0, shards: [] };
  if (K.special) { Object.assign(o, { maker: '—', era: '—', rarity: '—', cond: 1, value: 0, scrap: 0, sweet: 0.7, n: 0 }); return o; }
  o.cat = CAT[kind];
  o.maker = pickR(MAKERS[K.mat]);
  const era = pickWeighted(ERAS.map(([n], i) => [i, [5, 4, 2, 1][i] * (i <= tier ? 1.4 : 1)]));
  o.era = ERAS[era][0];
  const rar = opts.rare ? 2 + (R() < 0.3 ? 1 : 0) : pickWeighted(RARITY.map(([, , w], i) => [i, w]));
  o.rarity = RARITY[rar][0];
  o.fake = o.rarity === 'a reproduction';
  o.plate = K.mat === 'silver' && !o.fake && R() < 0.3;
  o.cond = Math.round((0.45 + 0.55 * R()) * 100) / 100;
  const [lo, hi] = K.shards;
  o.n = Math.max(lo, Math.min(hi, Math.round(lo + (1 - o.cond) / 0.55 * (hi - lo) + (R() - 0.5))));
  o.value = Math.round(B * ERAS[era][1] * RARITY.find(x => x[0] === o.rarity)[1] * (FAMOUS.has(o.maker) ? 1.5 : 1) * (o.plate ? 0.5 : 1)
    * (0.55 + 0.45 * o.cond) * (1 + 0.12 * (o.n - lo)) * between(0.85, 1.15) * 10) / 10;
  o.scrap = Math.round(B * STUFF[K.mat].scrap * (o.plate ? 0.2 : 1) * (K.w * K.h / 6400) * between(0.8, 1.2) * 10) / 10;
  o.sweet = Math.max(0.45, Math.min(0.92, 0.86 - era * 0.08 + (R() - 0.5) * 0.16));
  o.seeds = seedsFor(kind, o.n); o.n = o.seeds.length;
  return o;
}
export function makeFinale(S) {
  const o = makeObject(S, 'ballroom');
  Object.assign(o, { finale: true, maker: 'unknown, Venice', era: 'Regency', rarity: 'unique', cond: 0.2, n: 14, value: 0, sweet: 0.6, known: true, phase: 'judged' });
  o.seeds = seedsFor('ballroom', 14); o.n = o.seeds.length;
  return o;
}

// ---------- The state ----------
export function newState() {
  const S = blank();
  // the first box: a teapot, a cup and saucer, a candlestick: small things, to learn on
  for (const k of ['teapot', 'cup', 'candlestick']) { const o = makeObject(S, k); S.box.push(o); S.arrivals++; }
  return S;
}
function blank() {
  return {
    t: 0, cash: 0, earned: 0, sold: 0, seen: [], up: {}, ended: false, post: false, show: null,
    lastSeen: Date.now(),
    tier: 0, lv: { glue: 0, buyers: 0 }, contacts: 0, shelfLv: 0, appr: 0,
    inv: Object.fromEntries(MAT_IDS.map(m => [m, 0])), mk: market.newBook(), histT: 0, brokerT: 0,
    nextId: 1, lotN: 0, box: [], arriveT: 0, bench: null, jobs: [], dayT: 0, days: 0, rep: 0, last: {},
    restored: 0, recycled: 0, misfits: 0, overpolished: 0, apprMade: 0, brokered: 0, string: 0, touches: 0,
    ev: null, nextEv: 100, evN: 0, evCount: {}, lastEv: null, arrivals: 0,
  };
}

// ---------- Derived numbers ----------
export const LINES = {
  houses:  { name: 'Grander Houses', costs: [110, 900, 8500, 32000] },
  glue:    { name: 'Glue', costs: [20, 300, 3000], cost: [0.1, 0.07, 0.045, 0.03],
             levels: ['Hide Glue', 'Fish Glue', 'Museum Glue'] },
  buyers:  { name: 'More Buyers', costs: [90, 1200, 9000, 70000], depth: [1, 2.5, 6, 15, 30],
             levels: ['Printed Catalogue', 'Gaslit Saleroom', 'Telephone Bidders', 'Overseas Agents'] },
};
export const lineCostOf = (S, id) => LINES[id].costs[id === 'houses' ? S.tier : S.lv[id]];
export const lineMax = (S, id) => (id === 'houses' ? S.tier : S.lv[id]) >= LINES[id].costs.length;

export const arriveEvery = S => Math.max(2.5, 8 * Math.pow(0.9, S.contacts)) / (S.ev?.id === 'rain' ? 2.5 : 1);
export const boxCap = S => Math.min(10, 4 + Math.floor(S.contacts / 2));
export const snapR = S => 10 * (S.up.lamp ? 1.4 : 1) * (1 + 0.08 * S.lv.glue) * (S.ev?.id === 'mist' ? 0.6 : 1);
export const misfitCost = S => LINES.glue.cost[S.lv.glue];
export const pRightWay = S => S.up.turntable ? 0.6 : 0.25;     // a shard comes out of the box the right way up
export const appraiseTime = S => S.up.loupe ? 0.35 : 1.1;
// Reputation brings buyers: it deepens every market, as do the window and the trade line.
export const repDepth = S => 1 + 0.6 * S.rep / 100;
export const depthMult = S => LINES.buyers.depth[S.lv.buyers] * repDepth(S) * (S.up.window ? 1.25 : 1);
export const cabinetMult = S => 1 + 0.08 * S.shelfLv;          // display cabinets: restored stock shows better
export const apprMax = S => S.up.manual ? 5 : 3;              // the most shards an apprentice will take on
export const apprTime = (S, n) => (12 + 7 * n) * (S.up.manual ? 0.75 : 1) * (S.ev?.id === 'mist' ? 1.6 : 1) / (S.boost?.appr || 1);   // boost: Tinspar's brass
export const apprCost = S => Math.round(130 * Math.pow(1.62, S.appr));
export const contactCost = S => Math.round(5 * Math.pow(1.34, S.contacts));
export const shelfCost = S => Math.round(12 * Math.pow(1.6, S.shelfLv));
export const apprOpen = S => S.restored >= 5 || S.appr > 0;
export const contactOpen = () => true;
export const shelfOpen = S => S.restored >= 1 || S.shelfLv > 0;
export const evGap = () => 75 + R() * 55;
export const unlockedMats = S => MAT_IDS.filter(m => MATS[m].tier <= S.tier);

// ---------- The market ----------
export const market = createMarket({ table: MATS, recover: RECOVER, depthMult: S => depthMult(S) });
export const { fair, price, depth, quote, sell } = market;

// What a piece is worth: restored value x grade x the finish. finish(p, sweet): shine up to the sweet
// spot (+25%), then the patina goes (down to half).
export function finish(o, S) {
  const pl = o.polish, sw = o.sweet;
  const shine = Math.min(1, pl / sw), patina = Math.max(0, Math.min(1, 1 - (pl - sw) / 0.35));
  const bonus = S?.up?.chamois ? 0.3 : 0.25;
  return { shine, patina, mult: (1 + bonus * shine) * (0.5 + 0.5 * patina) };
}
// Restored: units of its category. A finer piece, better fitted, polished just so: more units.
export const pieceValue = (S, o) => o.value * o.grade * finish(o, S).mult;
export const unitsOf = (S, o) => pieceValue(S, o) * cabinetMult(S) / MATS[o.cat].base;
export const estUnits = (S, o) => o.value * finish({ polish: o.sweet, sweet: o.sweet }, S).mult * cabinetMult(S) / MATS[o.cat].base;
export const estValue = (S, o) => estUnits(S, o) * MATS[o.cat].base;          // at the usual price
// Recycled: oddments, by weight of material.
export const scrapUnits = (S, o) => o.scrap / MATS.oddments.base;
export const scrapValue = (S, o) => o.scrap;                                   // at the usual price

// ---------- The bench: one object at a time ----------
export function takeNext(S) {
  if (S.bench || !S.box.length || (S.ended && !S.post)) return null;
  S.bench = S.box.shift();
  return S.bench;
}
export function appraise(S) {
  const o = S.bench; if (!o || o.phase !== 'arrive') return null;
  o.known = true; o.phase = 'judged';
  return o;
}
export function recycle(S) {
  const o = S.bench; if (!o || !(o.phase === 'arrive' || o.phase === 'judged') || o.finale) return 0;
  if (KINDS[o.kind].special) return keep(S);
  const q = scrapUnits(S, o);
  S.inv.oddments += q; S.recycled++;
  S.bench = null; S.lastRecycle = { kind: o.kind, q, mat: o.mat };
  return q;
}
// The reel of string can't be restored or recycled. It is kept. Nobody says why.
export function keep(S) { const o = S.bench; if (!o || !KINDS[o.kind].special || o.finale) return 0; S.string = 1; S.bench = null; return 0; }
export function canRestore(S) { const o = S.bench; return !!o && (o.phase === 'arrive' || o.phase === 'judged'); }
export function restore(S) {
  const o = S.bench; if (!o || !canRestore(S)) return false;
  if (KINDS[o.kind].special && !o.finale) { keep(S); return true; }
  o.known = true; o.phase = 'fit';
  const seeds = o.seeds?.length ? o.seeds : seedsFor(o.kind, o.n);
  o.n = seeds.length; o.seeds = seeds;
  o.shards = seeds.map(([sx, sy], i) => {
    const sl = slotOf(o, i);
    return { sx, sy, x: sl.x, y: sl.y, rot: R() < pRightWay(S) ? 0 : 1 + Math.floor(R() * 3), fit: false };
  });
  return true;
}
export function rotate(S, i, dir = 1) { const s = S.bench?.shards[i]; if (!s || s.fit) return; s.rot = (s.rot + dir + 4) % 4; }
// Put shard i down with its anchor at (x, y). Returns 'fit' | 'misfit' | 'loose'.
// Near its own spot and the right way up: it snaps. Near its spot the wrong way round, or on another
// shard's spot: glued wrong, has to be re-glued (grade lost), and goes back to the side of the mat.
export function fitShard(S, i, x, y) {
  const o = S.bench; if (!o || o.phase !== 'fit') return null;
  const s = o.shards[i]; if (!s || s.fit) return null;
  const R0 = snapR(S), tg = target(o, s), d = Math.hypot(x - tg.x, y - tg.y);
  if (d <= R0 && s.rot === 0) {
    s.fit = true; s.x = tg.x; s.y = tg.y;
    if (o.shards.every(q => q.fit)) o.phase = 'polish';
    return 'fit';
  }
  const wrongSpot = o.shards.some((q, j) => j !== i && !q.fit && Math.hypot(x - target(o, q).x, y - target(o, q).y) <= R0 * 0.8);
  if ((d <= R0 * 1.6 && s.rot !== 0) || (wrongSpot && d > R0)) {
    o.grade = Math.max(0.35, o.grade - misfitCost(S)); o.misfits++; S.misfits++;
    const sl = slotOf(o, i); s.x = sl.x; s.y = sl.y; s.back = true;
    return 'misfit';
  }
  s.x = x; s.y = y;
  return 'loose';
}
// Polishing: holding the cloth raises the shine, faster the longer you hold. Returns the finish.
export function polishStep(S, dt, holding) {
  const o = S.bench; if (!o || o.phase !== 'polish') return null;
  if (holding) {
    o.holdT += dt;
    const near = S.up.chamois && Math.abs(o.polish - o.sweet) < 0.12 ? 0.55 : 1;
    o.polish = Math.min(1.5, o.polish + (0.25 + 0.35 * o.holdT) * near * dt);
  } else o.holdT = 0;
  return finish(o, S);
}
// Done: the piece goes into stock (or, for the great mirror, back on the ballroom wall).
export function shelve(S) {
  const o = S.bench; if (!o || o.phase !== 'polish') return null;
  const f = finish(o, S), q = o.grade * (0.5 + 0.5 * f.patina) * (0.9 + 0.1 * f.shine);
  if (f.patina < 0.85) S.overpolished++;
  S.rep = Math.max(0, Math.min(100, S.rep + (q - 0.62) * 1.8 * (S.up.sign ? 1.5 : 1)));
  S.bench = null;
  if (o.finale) { S.grade = q; S.show = null; S.ended = true; return { finale: true, q }; }
  const units = unitsOf(S, o);
  S.inv[o.cat] += units; S.restored++; S.last[o.cat] = o.kind;
  return { lot: o.lot, kind: o.kind, cat: o.cat, units, q };
}

// ---------- Apprentices: automation ----------
// Each takes the first simple thing in the box (few shards), and restores it slowly and imperfectly.
// Junk (not worth restoring) they recycle. Anything harder they leave for the tortoise.
const apprWorth = o => o.value > 2.2 * o.scrap && !o.fake;
export function apprenticeStep(S, dt, out) {
  while (S.jobs.length < S.appr) S.jobs.push({ o: null, t: 0, dur: 0 });
  if (S.jobs.length > S.appr) S.jobs.length = S.appr;
  for (const j of S.jobs) {
    if (!j.o) {
      const i = S.box.findIndex(o => !KINDS[o.kind].special && o.n <= apprMax(S));
      if (i < 0) continue;
      const o = S.box[i];
      S.box.splice(i, 1);
      if (!apprWorth(o)) { const q = scrapUnits(S, o); S.inv.oddments += q; S.recycled++; out.appr.push({ recycled: o.kind, q }); continue; }
      j.o = o; j.t = 0; j.dur = apprTime(S, o.n);
      continue;
    }
    j.t += dt * (S.ev?.id === 'mist' ? 1 / 1.6 : 1);
    if (j.t >= j.dur) {
      const o = j.o; j.o = null;
      o.grade = S.up.manual ? 0.72 + 0.2 * R() : 0.58 + 0.24 * R();
      o.polish = o.sweet * (0.6 + 0.6 * R());
      const f = finish(o, S), q = o.grade * (0.5 + 0.5 * f.patina) * (0.9 + 0.1 * f.shine);
      const units = unitsOf(S, o);
      S.inv[o.cat] += units; S.apprMade++; S.restored++; S.last[o.cat] = o.kind;
      S.rep = Math.max(0, Math.min(100, S.rep + (q - 0.62) * 0.7));
      out.appr.push({ kind: o.kind, cat: o.cat, units });
    }
  }
}

// ---------- Time ----------
export function addArrival(S, kind, opts) {
  const n = S.arrivals++;
  // one box, early on, holds an unopened reel of very good string
  if (!S.stringCame && n === 14) { S.stringCame = 1; const o = makeObject(S, 'string'); S.box.push(o); return o; }
  const o = makeObject(S, kind, opts); S.box.push(o); return o;
}
export function step(S, dt, { background = false } = {}) {
  const out = { arrived: 0, appr: [], broker: null, ev: null };
  if (S.ended && !S.post) return out;
  S.t += dt;
  const finale = !!S.show;
  if (!finale) {
    S.arriveT += dt;
    const every = arriveEvery(S);
    while (S.arriveT >= every) { S.arriveT -= every; if (S.box.length < boxCap(S)) { addArrival(S); out.arrived++; } else S.arriveT = 0; }
  }
  if (S.appr) apprenticeStep(S, dt, out);
  // Nobody at the bench: when the box is full of things too hard for the apprentices, the oldest goes
  // for oddments, so the clearances keep coming.
  if (background && S.appr && S.box.length >= boxCap(S) && !S.box.some(o => !KINDS[o.kind].special && o.n <= apprMax(S))) {
    const i = S.box.findIndex(o => !KINDS[o.kind].special);
    if (i >= 0) { const [o] = S.box.splice(i, 1); S.inv.oddments += scrapUnits(S, o); S.recycled++; out.appr.push({ recycled: o.kind, q: scrapUnits(S, o) }); }
  }
  market.step(S, dt);
  // the auctioneer: sells the easy part of anything at or above its usual price
  if (S.up.broker) {
    S.brokerT += dt;
    if (S.brokerT >= 4) { S.brokerT = 0; const sold = autoSell(market, S, unlockedMats(S)); if (sold.length) { out.broker = sold; S.brokered += sold.length; } }
  }
  S.dayT += dt;
  if (S.dayT >= DAY) { S.dayT -= DAY; S.days++; }
  if (S.ev) { if (S.t >= S.ev.until) { endEvent(S); out.ev = 'end'; } }
  else if (!finale && !background && S.t >= S.nextEv) { startEvent(S); out.ev = 'start'; }
  return out;
}

// ---------- Events ----------
export const EVENTS = {
  collector: { name: 'A famous collector in town', secs: 45 },  // rumour: one category ×1.8
  dealer:    { name: 'A dealer clearing stock', secs: 45 },     // glut: one category ×0.55
  grand:     { name: 'A grand house clearance', secs: 20 },     // three fine things arrive at once
  mist:      { name: 'Sea mist', secs: 40 },                    // glue won't take: shards snap from closer; apprentices slow
  rain:      { name: 'Rain on the promenade', secs: 35 },       // attics get cleared: boxes come faster
  scrapman:  { name: 'The scrap man', secs: 40 },              // oddments ×2
};
export function eventPool(S) {
  const p = ['collector', 'mist', 'rain', 'scrapman'];
  if (S.restored >= 4) p.push('grand');
  if (S.tier >= 1) p.push('dealer');
  return p;
}
export function startEvent(S, id) {
  const pool = eventPool(S);
  if (!id) { const opts = pool.filter(e => e !== S.lastEv); id = !S.evCount.grand && pool.includes('grand') && S.evN >= 1 ? 'grand' : opts[Math.floor(R() * opts.length)]; }
  const secs = EVENTS[id].secs, goods = unlockedMats(S).filter(m => m !== 'oddments');
  if (id === 'collector') S.ev = priceEvent(S, goods, 'rumour', secs, { id });
  else if (id === 'dealer') S.ev = priceEvent(S, goods, 'glut', secs, { id });
  else if (id === 'scrapman') { S.ev = { id, until: S.t + secs, mat: 'oddments' }; S.mk.oddments.shock = 2; }
  else S.ev = { id, until: S.t + secs };
  if (id === 'grand') {
    const t = Math.min(4, S.tier + 1), ks = KIND_IDS.filter(k => KINDS[k].tier === t);
    for (let i = 0; i < 3; i++) addArrival(S, ks[Math.floor(R() * ks.length)]);
  }
  S.evN++; S.evCount[id] = (S.evCount[id] || 0) + 1; S.lastEv = id;
  return S.ev;
}
export function endEvent(S) { endPriceEvent(S, S.ev); S.ev = null; S.nextEv = S.t + evGap(S); }

// ---------- Buying ----------
// kind 'odd': does nothing (it shows in the shop, though). need: house tier to show.
export const UP = {
  bell:      { name: 'Bell over the Door', cost: 6, kind: 'odd', need: 0,
               desc: 'A brass bell on a curl of spring. It rings when a buyer comes in. It rang before, too, in a sense. Does nothing.' },
  loupe:     { name: 'Jeweller’s Loupe', cost: 15, need: 0,
               desc: 'Turn a piece over and read its marks at a glance. Every shard shows a tiny maker’s mark on its top edge, so you can see which way up it goes.' },
  touch:     { name: '“Please Do Not Touch”', cost: 30, kind: 'odd', need: 0,
               desc: 'A hand-lettered card for the shelf. Everyone touches it. Does nothing.' },
  lamp:      { name: 'Anglepoise Lamp', cost: 45, need: 0,
               desc: 'A good light over the mat. You can see where each shard goes: it snaps in from further away.' },
  ledger:    { name: 'Dealer’s Price Ledger', cost: 70, need: 0,
               desc: 'Every price the trade has paid, written down in pencil. Each line of stock gets a two-minute price chart, so you can sell near the top.' },
  chamois:   { name: 'Chamois Leather', cost: 120, need: 1,
               desc: 'A soft leather for the finish. It slows down as you near the sweet spot, and the shine is worth a little more.' },
  turntable: { name: 'Turntable', cost: 200, need: 1,
               desc: 'A cake stand that spins. Turn the whole piece instead of every shard: shards come out of the box the right way up far more often.' },
  broker:    { name: 'The Auctioneer', cost: 320, need: 1,
               desc: 'A retired auctioneer with a gavel and a good voice. Every few seconds he sells the easy part of any stock that is fetching its usual price or better, and keeps going while you are away.' },
  window:    { name: 'Window Display', cost: 300, need: 1,
               desc: 'A velvet cushion in the window, and one good piece on it. More buyers come in: every market is a quarter deeper.' },
  aspidistra:{ name: 'Aspidistra', cost: 450, kind: 'odd', need: 1,
               desc: 'In a brass pot by the door. It has been in every antiques shop since antiques shops began. Does nothing.' },
  manual:    { name: 'Apprentice’s Manual', cost: 1800, need: 2,
               desc: 'Written by the tortoise, slowly, in longhand. Apprentices take on things in up to five pieces, work faster, and glue straighter.' },
  telescope: { name: 'Brass Telescope', cost: 2500, kind: 'odd', need: 2,
               desc: 'On the windowsill, pointed at the pier. The Pier Ballroom has been shut for years. Does nothing.' },
  sign:      { name: 'Gilt Shop Sign', cost: 6000, need: 3,
               desc: 'Painted over the door in gold leaf. Good work is talked about: reputation (which brings buyers) climbs half as fast again.' },
  cosy:      { name: 'Tea Cosy', cost: 15000, kind: 'odd', need: 3,
               desc: 'Knitted, for the teapot. Worn by the tortoise. Does nothing.' },
};
export const UP_IDS = Object.keys(UP);
export const shown = (S, id) => UP[id].need <= S.tier;
export function items(S) { return UP_IDS.filter(id => !S.up[id] && shown(S, id)).map(id => ({ id, ...UP[id] })); }
export function bought(S) { return UP_IDS.filter(id => S.up[id]).map(id => ({ id, ...UP[id] })); }
export const canAfford = (S, cost) => S.cash >= cost;
function pay(S, c) { if (S.cash < c || (S.ended && !S.post) || S.show) return false; S.cash -= c; return true; }
export function buy(S, id) { const u = UP[id]; if (!u || S.up[id] || !shown(S, id) || !pay(S, u.cost)) return false; S.up[id] = 1; return true; }
export function buyLine(S, id) {
  if (lineMax(S, id) || !pay(S, lineCostOf(S, id))) return false;
  if (id === 'houses') S.tier++; else S.lv[id]++;
  return true;
}
export const REP = {
  contacts: { name: 'Clearance Contacts', cost: contactCost, open: contactOpen, max: 24 },
  shelf:    { name: 'Display Cabinets', cost: shelfCost, open: shelfOpen, max: 10 },
  appr:     { name: 'Apprentices', cost: apprCost, open: apprOpen, max: 6 },
};
export const repCount = (S, id) => id === 'contacts' ? S.contacts : id === 'shelf' ? S.shelfLv : S.appr;
export function buyRep(S, id) {
  const R0 = REP[id]; if (!R0.open(S) || repCount(S, id) >= R0.max || !pay(S, R0.cost(S))) return false;
  if (id === 'contacts') S.contacts++; else if (id === 'shelf') S.shelfLv++; else S.appr++;
  return true;
}

// ---------- The finale: the Pier Ballroom's great mirror ----------
export const ready = S => S.earned >= GOAL && S.tier >= 4 && !S.show && !S.ended;
export function startShowdown(S) {
  if (S.bench) { const o = S.bench; if (!o.finale) { o.phase = 'arrive'; o.known = false; o.shards = []; o.grade = 1; o.polish = 0; S.box.unshift(o); } }
  S.ev && endEvent(S);
  S.show = { t: S.t };
  S.bench = makeFinale(S);
  restore(S);
  return S.bench;
}

// ---------- Time away ----------
// The apprentices keep restoring the simple things; the trade buys them at half the usual price, or
// three quarters through the auctioneer. About a thirtieth of an attended shop.
export const AWAY_CAP = 2 * 3600, AWAY_SHARE = 0.03;
export function apprRates(S) {
  const per = Object.fromEntries(MAT_IDS.map(m => [m, 0]));
  const w = kindWeights(S), tot = w.reduce((a, [, v]) => a + v, 0) || 1;
  const rate = S.appr / apprTime({ ...S, ev: null }, 3) * 0.6;   // simple pieces a second (about 60% of the box is simple)
  const q = S.up.manual ? 0.82 : 0.7;
  for (const [k, v] of w) per[CAT[k]] += rate * v / tot * TIER_BASE[KINDS[k].tier] * 1.35 * q * cabinetMult(S) / MATS[CAT[k]].base;
  return { rate, per };
}
export function offline(S, secs) {
  secs = Math.min(secs, AWAY_CAP);
  if (secs < 60 || (S.ended && !S.post) || S.show || !S.appr) return null;
  const { rate, per } = apprRates(S);
  const got = awaySales(market, S, per, secs, { broker: !!S.up.broker, share: AWAY_SHARE });
  const pieces = Math.floor(rate * secs * AWAY_SHARE);
  S.restored += pieces;
  while (S.box.length < boxCap(S)) addArrival(S);
  return { secs, pieces, cash: got.cash };
}
