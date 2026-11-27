// Scrap Your Way to Success, set in Tinspar: the rules. The page and the pacing sim (sim/tinspar.mjs)
// both import this. No DOM.
//
// Tinspar is a town of machine yards upriver. The Works' yard is stacked with machines nobody could
// fix. The Foreman (a mole in a flat cap) takes them apart on the bench, carefully, in the right order,
// and sells the parts to the people who post orders on the board.
//
// The verb is SEQUENCE. A machine on the bench is a stack of parts with depth. A part is held by
// fasteners, and some parts rest on others:
//   - a fastener can be turned out only if nothing in front of its part lies over it;
//   - a part can be lifted cleanly once its fasteners are out and nothing in front of it overlaps it;
//   - lifting a part drops whatever loose part rests on it (a collapse), and a drop may break it;
//   - forcing a part that is still fastened bends it; forcing one that is trapped cracks it.
// "Covers" is read straight off the picture (a higher-depth part overlapping a lower one), so the
// player reads the machine the way the rules do. "Rests on" is written in each template.
//
// Money: customers post orders for specific parts with a price and a deadline (the main income).
// Sound parts nobody ordered sit on the shelf until it overflows; everything else goes to the scrap
// merchant, whose prices sag when you sell a lot at once (src/core/market.mjs).
//
// Every number here is this game's own. Nothing comes from any other game.
import { R, pickWeighted } from '../../core/rng.mjs';
import { createMarket } from '../../core/market.mjs';

export const GOAL = 150_000;         // six figures: a works counts in plain dollars, and this is a lot of them
export const W = 400, H = 260;       // the page's canvas
export const MX = 30, MY = 48;       // where a machine's template (0,0) sits on the bench
export const SOUND = 0.7;            // grade at or above which a part is good enough for an order
export const MAX_TIER = 5;
export const RECOVER = 30;

// ---------- Scrap metal ----------
export const MATS = {
  tin:    { name: 'Tin',    unit: 'lb', base: 0.5, depth: 40, tier: 0 },
  iron:   { name: 'Iron',   unit: 'lb', base: 0.8, depth: 40, tier: 0 },
  brass:  { name: 'Brass',  unit: 'lb', base: 3,   depth: 16, tier: 1 },
  copper: { name: 'Copper', unit: 'lb', base: 5,   depth: 12, tier: 4 },
};
export const MAT_IDS = Object.keys(MATS);

// ---------- Kinds of part ----------
// v: what one is worth to a customer (orders pay about twice that). Parts without v are structural:
// nobody orders a frame; they go for scrap. art: how the page draws it.
export const KINDS = {
  frame:    { name: 'frame',            pl: 'frames',           mat: 'iron',   art: 'frame' },
  body:     { name: 'cast body',        pl: 'cast bodies',      mat: 'iron',   art: 'body' },
  cover:    { name: 'cover plate',      pl: 'cover plates',     mat: 'tin',    art: 'plate' },
  case:     { name: 'cabinet',          pl: 'cabinets',         mat: 'tin',    art: 'case' },
  rail:     { name: 'carriage rail',    pl: 'carriage rails',   mat: 'iron',   art: 'rail' },
  hook:     { name: 'hook',             pl: 'hooks',            mat: 'iron',   art: 'hook' },
  pipe:     { name: 'pipe',             pl: 'pipes',            mat: 'copper', art: 'pipe' },
  rod:      { name: 'connecting rod',   pl: 'connecting rods',  mat: 'iron',   art: 'rail' },
  governor: { name: 'governor',         pl: 'governors',        mat: 'brass',  art: 'governor' },
  tinbox:   { name: 'tin box',          pl: 'tin boxes',        mat: 'tin',    art: 'tinbox' },
  roller:   { name: 'roller',           pl: 'rollers',          mat: 'iron',   art: 'roller',   v: 1.2,  tier: 0 },
  crank:    { name: 'crank handle',     pl: 'crank handles',    mat: 'iron',   art: 'crank',    v: 1.4,  tier: 0 },
  gear:     { name: 'iron gear',        pl: 'iron gears',       mat: 'iron',   art: 'gear',     v: 1.6,  tier: 0 },
  spring:   { name: 'spring',           pl: 'springs',          mat: 'iron',   art: 'spring',   v: 1.0,  tier: 0 },
  wheel:    { name: 'handwheel',        pl: 'handwheels',       mat: 'iron',   art: 'wheel',    v: 5,    tier: 1 },
  needle:   { name: 'needle bar',       pl: 'needle bars',      mat: 'iron',   art: 'needle',   v: 4,    tier: 1 },
  bobbin:   { name: 'bobbin case',      pl: 'bobbin cases',     mat: 'brass',  art: 'bobbin',   v: 6,    tier: 1 },
  spool:    { name: 'spool',            pl: 'spools',           mat: 'tin',    art: 'spool',    v: 4,  tier: 1 },
  bgear:    { name: 'brass gear',       pl: 'brass gears',      mat: 'brass',  art: 'gear',     v: 5,    tier: 1 },
  keys:     { name: 'key bank',         pl: 'key banks',        mat: 'tin',    art: 'keys',     v: 24,   tier: 2 },
  typebars: { name: 'set of typebars',  pl: 'sets of typebars', mat: 'iron',   art: 'typebars', v: 18,   tier: 2 },
  bell:     { name: 'bell',             pl: 'bells',            mat: 'brass',  art: 'bell',     v: 14,   tier: 2 },
  dial:     { name: 'clock dial',       pl: 'clock dials',      mat: 'brass',  art: 'dial',     v: 45,   tier: 3 },
  hands:    { name: 'pair of hands',    pl: 'pairs of hands',   mat: 'brass',  art: 'hands',    v: 32,   tier: 3 },
  mainspring:{ name: 'mainspring',      pl: 'mainsprings',      mat: 'iron',   art: 'mainspring', v: 36, tier: 3 },
  pendulum: { name: 'pendulum',         pl: 'pendulums',        mat: 'brass',  art: 'pendulum', v: 48,   tier: 3 },
  coil:     { name: 'copper coil',      pl: 'copper coils',     mat: 'copper', art: 'coil',     v: 110,  tier: 4 },
  receiver: { name: 'receiver',         pl: 'receivers',        mat: 'copper', art: 'receiver', v: 130,  tier: 4 },
  rotary:   { name: 'telephone dial',   pl: 'telephone dials',  mat: 'brass',  art: 'rotary',   v: 120,  tier: 4 },
  gauge:    { name: 'pressure gauge',   pl: 'pressure gauges',  mat: 'brass',  art: 'dial',     v: 400,  tier: 5 },
  valve:    { name: 'valve',            pl: 'valves',           mat: 'brass',  art: 'valve',    v: 350,  tier: 5 },
  piston:   { name: 'piston',           pl: 'pistons',          mat: 'iron',   art: 'piston',   v: 470,  tier: 5 },
  flywheel: { name: 'flywheel',         pl: 'flywheels',        mat: 'iron',   art: 'wheel',    v: 520,  tier: 5 },
};
export const KIND_IDS = Object.keys(KINDS);
export const orderable = k => !!KINDS[k].v;
export const kindName = (k, n = 1) => n === 1 ? KINDS[k].name : KINDS[k].pl;

// ---------- Machines ----------
// A template is laid out in its own box (w × h, bench pixels). Each part: n (name in the template), k
// (kind), r [x, y, w, h], d (depth: higher is nearer you), f (fasteners), b (bolts, not screws),
// p (fastener points, relative to the part, instead of the default placement), rests (names of the
// parts it rests on), opt (chance it's there at all). sv: dollars of scrap in the structural parts.
export const TPL = {
  mangle: { name: 'mangle', pl: 'mangles', tier: 0, w: 230, h: 150, sv: 1.2, parts: [
    { n: 'frame', k: 'frame', r: [10, 6, 206, 144], d: 0, f: 4, b: 1, p: [[6, 4], [200, 4], [6, 138], [200, 138]] },
    { n: 'roller2', k: 'roller', r: [30, 78, 160, 20], d: 1, f: 2 },
    { n: 'roller1', k: 'roller', r: [30, 58, 160, 20], d: 1, f: 2, rests: ['roller2'] },
    { n: 'spring1', k: 'spring', r: [62, 28, 16, 30], d: 1, f: 1, p: [[8, 4]], rests: ['roller1'] },
    { n: 'spring2', k: 'spring', r: [132, 28, 16, 30], d: 1, f: 1, p: [[8, 4]], rests: ['roller1'], opt: 0.55 },
    { n: 'presser', k: 'cover', r: [48, 20, 116, 12], d: 2, f: 2 },
    { n: 'gear1', k: 'gear', r: [174, 46, 34, 34], d: 2, f: 1 },
    { n: 'gear2', k: 'gear', r: [178, 82, 28, 28], d: 2, f: 1 },
    { n: 'crank', k: 'crank', r: [186, 22, 34, 30], d: 3, f: 1, p: [[6, 26]] },
  ] },
  sewing: { name: 'sewing machine', pl: 'sewing machines', tier: 1, w: 230, h: 150, sv: 4, parts: [
    { n: 'base', k: 'frame', r: [0, 120, 230, 28], d: 0, f: 4, b: 1 },
    { n: 'arm', k: 'body', r: [24, 20, 162, 100], d: 1, f: 3, b: 1, p: [[8, 94], [154, 94], [150, 8]], rests: ['base'] },
    { n: 'spool', k: 'spool', r: [92, 4, 18, 16], d: 1, f: 0, rests: ['arm'] },
    { n: 'cover', k: 'cover', r: [62, 34, 98, 54], d: 3, f: 4 },
    { n: 'gearA', k: 'bgear', r: [70, 40, 32, 32], d: 2, f: 1 },
    { n: 'gearB', k: 'bgear', r: [106, 48, 26, 26], d: 2, f: 1 },
    { n: 'spring', k: 'spring', r: [138, 42, 14, 34], d: 2, f: 2 },
    { n: 'wheel', k: 'wheel', r: [178, 26, 46, 46], d: 2, f: 1, b: 1 },
    { n: 'needle', k: 'needle', r: [30, 58, 10, 56], d: 2, f: 2 },
    { n: 'slide', k: 'cover', r: [44, 110, 46, 12], d: 2, f: 2 },
    { n: 'bobbin', k: 'bobbin', r: [54, 116, 24, 14], d: 1, f: 0, rests: ['base'] },
    { n: 'spool2', k: 'spool', r: [140, 4, 18, 16], d: 1, f: 0, rests: ['arm'], opt: 0.4 },
  ] },
  typewriter: { name: 'typewriter', pl: 'typewriters', tier: 2, w: 230, h: 150, sv: 9, parts: [
    { n: 'body', k: 'frame', r: [12, 44, 206, 104], d: 0, f: 4, b: 1 },
    { n: 'rail', k: 'rail', r: [6, 32, 218, 12], d: 2, f: 2 },
    { n: 'spoolL', k: 'spool', r: [28, 8, 26, 24], d: 2, f: 0, rests: ['rail'] },
    { n: 'spoolR', k: 'spool', r: [176, 8, 26, 24], d: 2, f: 0, rests: ['rail'] },
    { n: 'bell', k: 'bell', r: [104, 14, 22, 18], d: 2, f: 1, p: [[11, 15]], rests: ['rail'] },
    { n: 'top', k: 'cover', r: [26, 48, 178, 42], d: 3, f: 4 },
    { n: 'spring1', k: 'spring', r: [44, 54, 14, 30], d: 2, f: 2 },
    { n: 'spring2', k: 'spring', r: [170, 54, 14, 30], d: 2, f: 2, opt: 0.6 },
    { n: 'gear', k: 'bgear', r: [64, 54, 28, 28], d: 2, f: 1 },
    { n: 'bars', k: 'typebars', r: [100, 52, 62, 34], d: 2, f: 2 },
    { n: 'keys', k: 'keys', r: [26, 96, 178, 34], d: 2, f: 4 },
    { n: 'front', k: 'cover', r: [22, 122, 186, 24], d: 3, f: 3 },
  ] },
  clock: { name: 'mantel clock', pl: 'mantel clocks', tier: 3, w: 230, h: 150, sv: 30, parts: [
    { n: 'case', k: 'case', r: [34, 2, 162, 146], d: 0, f: 4 },
    { n: 'door', k: 'cover', r: [56, 12, 118, 120], d: 5, f: 2, p: [[4, 20], [4, 100]] },
    { n: 'hands', k: 'hands', r: [100, 52, 30, 30], d: 4, f: 1 },
    { n: 'dial', k: 'dial', r: [70, 22, 90, 90], d: 3, f: 3, p: [[45, 6], [8, 70], [82, 70]] },
    { n: 'gearA', k: 'bgear', r: [74, 34, 32, 32], d: 2, f: 1 },
    { n: 'gearB', k: 'bgear', r: [116, 30, 28, 28], d: 2, f: 1 },
    { n: 'spring', k: 'mainspring', r: [80, 72, 30, 30], d: 2, f: 1 },
    { n: 'gearC', k: 'bgear', r: [120, 62, 26, 26], d: 2, f: 0, rests: ['spring'], opt: 0.7 },
    { n: 'pendulum', k: 'pendulum', r: [104, 104, 22, 40], d: 2, f: 1, p: [[11, 3]] },
    { n: 'chime', k: 'bell', r: [158, 108, 26, 20], d: 1, f: 1 },
  ] },
  telephone: { name: 'telephone', pl: 'telephones', tier: 4, w: 230, h: 150, sv: 100, parts: [
    { n: 'case', k: 'case', r: [42, 2, 148, 146], d: 0, f: 4 },
    { n: 'bellL', k: 'bell', r: [60, 8, 34, 26], d: 2, f: 1, p: [[17, 22]] },
    { n: 'bellR', k: 'bell', r: [136, 8, 34, 26], d: 2, f: 1, p: [[17, 22]] },
    { n: 'cover', k: 'cover', r: [58, 40, 116, 62], d: 3, f: 4 },
    { n: 'coilA', k: 'coil', r: [68, 46, 42, 50], d: 2, f: 2 },
    { n: 'coilB', k: 'coil', r: [120, 46, 42, 50], d: 2, f: 2, opt: 0.6 },
    { n: 'dial', k: 'rotary', r: [92, 104, 46, 40], d: 2, f: 3 },
    { n: 'magneto', k: 'crank', r: [12, 58, 36, 34], d: 2, f: 1, p: [[30, 17]] },
    { n: 'hook', k: 'hook', r: [186, 90, 30, 10], d: 2, f: 1, p: [[6, 5]] },
    { n: 'receiver', k: 'receiver', r: [192, 30, 24, 60], d: 2, f: 0, rests: ['hook'] },
  ] },
  pump: { name: 'steam pump', pl: 'steam pumps', tier: 5, w: 230, h: 150, sv: 380, parts: [
    { n: 'bed', k: 'frame', r: [0, 122, 230, 26], d: 0, f: 6, b: 1 },
    { n: 'cylinder', k: 'body', r: [54, 42, 110, 80], d: 1, f: 4, b: 1, rests: ['bed'] },
    { n: 'head', k: 'cover', r: [54, 42, 110, 34], d: 3, f: 6, b: 1 },
    { n: 'piston', k: 'piston', r: [66, 48, 86, 22], d: 2, f: 2 },
    { n: 'valve1', k: 'valve', r: [18, 32, 30, 30], d: 2, f: 2 },
    { n: 'valve2', k: 'valve', r: [18, 84, 30, 30], d: 2, f: 2, opt: 0.6 },
    { n: 'pipe', k: 'pipe', r: [174, 40, 12, 82], d: 2, f: 2, b: 1, p: [[6, 4], [6, 76]] },
    { n: 'gauge', k: 'gauge', r: [163, 6, 34, 34], d: 2, f: 0, rests: ['pipe'] },
    { n: 'flywheel', k: 'flywheel', r: [152, 66, 74, 74], d: 3, f: 1, b: 1 },
  ] },
  // The finale: the Works' own Great Engine, bigger than the bench.
  engine: { name: 'the Great Engine', pl: 'Great Engines', tier: 6, w: 300, h: 172, sv: 4000, finale: true, parts: [
    { n: 'bed', k: 'frame', r: [0, 152, 300, 20], d: 0, f: 6, b: 1 },
    { n: 'boiler', k: 'body', r: [8, 44, 156, 108], d: 1, f: 6, b: 1, rests: ['bed'] },
    { n: 'box', k: 'tinbox', r: [70, 96, 30, 22], d: 0.5, f: 2 },
    { n: 'front', k: 'cover', r: [8, 62, 74, 90], d: 3, f: 6, b: 1 },
    { n: 'door', k: 'cover', r: [20, 104, 42, 36], d: 4, f: 2 },
    { n: 'chimney', k: 'pipe', r: [124, 2, 22, 42], d: 2, f: 2, p: [[11, 4], [11, 38]], rests: ['boiler'] },
    { n: 'whistle', k: 'bell', r: [94, 26, 16, 18], d: 2, f: 0, rests: ['boiler'] },
    { n: 'safety', k: 'valve', r: [56, 24, 22, 20], d: 2, f: 1, p: [[11, 17]], rests: ['boiler'] },
    { n: 'gaugeA', k: 'gauge', r: [92, 62, 32, 32], d: 4, f: 2 },
    { n: 'gaugeB', k: 'gauge', r: [128, 66, 28, 28], d: 4, f: 2 },
    { n: 'springA', k: 'spring', r: [104, 104, 14, 34], d: 2, f: 2 },
    { n: 'springB', k: 'spring', r: [124, 104, 14, 34], d: 2, f: 2 },
    { n: 'cylinder', k: 'body', r: [164, 76, 74, 52], d: 2, f: 4, b: 1 },
    { n: 'piston', k: 'piston', r: [172, 84, 58, 16], d: 2.5, f: 2 },
    { n: 'head', k: 'cover', r: [164, 76, 74, 28], d: 3, f: 4, b: 1 },
    { n: 'governor', k: 'governor', r: [184, 36, 30, 40], d: 2, f: 0, rests: ['cylinder'] },
    { n: 'rod', k: 'rod', r: [200, 110, 66, 10], d: 3, f: 2 },
    { n: 'flywheel', k: 'flywheel', r: [236, 48, 62, 62], d: 4, f: 1, b: 1 },
    { n: 'gearA', k: 'bgear', r: [170, 122, 30, 30], d: 3, f: 1 },
    { n: 'gearB', k: 'bgear', r: [140, 124, 26, 26], d: 3, f: 0, rests: ['gearA'] },
    { n: 'valveA', k: 'valve', r: [244, 122, 26, 26], d: 3, f: 2 },
    { n: 'valveB', k: 'valve', r: [272, 122, 26, 26], d: 3, f: 2 },
  ] },
};
export const MACHINE_IDS = Object.keys(TPL).filter(k => !TPL[k].finale);
export const TIER_MACHINE = MACHINE_IDS.reduce((a, k) => { a[TPL[k].tier] = k; return a; }, []);
// Where a machine's box sits on the bench: centred over the bench (the engine spreads wider).
export const originOf = tpl => tpl.finale ? [8, 30] : [MX, MY];

// Default fastener placement on a part (relative points).
export function fastenerPoints(w, h, n) {
  const ix = Math.min(5, w / 4), iy = Math.min(5, h / 4);
  if (n <= 0) return [];
  if (n === 1) return [[w / 2, h / 2]];
  if (n === 2) return w >= h ? [[ix, h / 2], [w - ix, h / 2]] : [[w / 2, iy], [w / 2, h - iy]];
  if (n === 3) return [[ix, iy], [w - ix, iy], [w / 2, h - iy]];
  const pts = [[ix, iy], [w - ix, iy], [ix, h - iy], [w - ix, h - iy]];
  for (let i = 4; i < n; i++) { const top = i % 2 === 0, k = Math.floor((i - 4) / 2) + 1, m = Math.ceil((n - 4) / 2) + 1; pts.push([ix + (w - 2 * ix) * k / m, top ? iy : h - iy]); }
  return pts;
}
const rustRoll = (S, tier) => Math.min(1, R() * R() * (0.6 + tier * 0.12) * (S?.ev?.id === 'rust' ? 2.2 : 1));

// Build a machine from its template, with seeded variation (which optional parts, fastener counts,
// rust, a little jitter). Coordinates are absolute bench pixels.
export function makeMachine(S, type) {
  const tpl = TPL[type], [ox, oy] = originOf(tpl), parts = [], idx = {};
  for (const sp of tpl.parts) {
    if (sp.opt && R() > sp.opt) continue;
    const jx = sp.d >= 2 && !tpl.finale ? Math.round((R() - 0.5) * 4) : 0, jy = sp.d >= 2 && !tpl.finale ? Math.round((R() - 0.5) * 2) : 0;
    const [x, y, w, h] = sp.r;
    let nf = sp.f;
    if (!sp.p && nf >= 2 && nf <= 4 && R() < 0.3) nf += R() < 0.5 ? -1 : 1;
    const pts = sp.p || fastenerPoints(w, h, nf);
    const p = { id: parts.length, n: sp.n, k: sp.k, x: ox + x + jx, y: oy + y + jy, w, h, d: sp.d, grade: 1, gone: false, fallen: false, rests: sp.rests || [],
      fast: pts.map(([fx, fy]) => ({ x: Math.round(ox + x + jx + fx), y: Math.round(oy + y + jy + fy), b: sp.b ? 1 : 0, rust: +rustRoll(S, tpl.tier).toFixed(2), out: 0 })) };
    idx[sp.n] = p.id; parts.push(p);
  }
  for (const p of parts) p.rests = p.rests.filter(n => n in idx).map(n => idx[n]);
  // scrap weight: orderable parts carry about a sixth of their value in metal; the structural parts
  // share the template's salvage by area
  const struct = parts.filter(p => !orderable(p.k)), area = struct.reduce((a, p) => a + p.w * p.h, 0) || 1;
  for (const p of parts) {
    const m = KINDS[p.k].mat;
    p.s = +(orderable(p.k) ? KINDS[p.k].v * 0.1 / MATS[m].base : tpl.sv * (p.w * p.h / area) / MATS[m].base).toFixed(2);
  }
  return { type, tier: tpl.tier, parts, floor: oy + tpl.h, t: 0, collapses: 0, forced: 0, broke: 0, finale: !!tpl.finale };
}

// ---------- Reading the machine ----------
const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
export const present = m => m.parts.filter(p => !p.gone);
// The nearest present part lying over p (or null).
export function coverOf(m, p) {
  let best = null;
  for (const q of m.parts) if (!q.gone && q !== p && q.d > p.d && overlap(p, q) >= 8 && (!best || q.d > best.d)) best = q;
  return best;
}
// What lies over a fastener's head (or null): a fastener is reachable when this is null.
export function blockerOf(m, p, f) {
  for (const q of m.parts) if (!q.gone && q !== p && q.d > p.d && f.x >= q.x - 1 && f.x <= q.x + q.w + 1 && f.y >= q.y - 1 && f.y <= q.y + q.h + 1) return q;
  return null;
}
export const fastened = p => p.fast.filter(f => f.out < 1).length;
export const loose = p => fastened(p) === 0;
export const restingOn = (m, p) => m.parts.filter(q => !q.gone && q.rests.includes(p.id));
export const isFree = (m, p) => !p.gone && loose(p) && !coverOf(m, p);
// A clean lift: free, and nothing loose resting on it.
export const isSafe = (m, p) => isFree(m, p) && !restingOn(m, p).some(loose);
export function reachable(m) {
  const out = [];
  for (const p of m.parts) if (!p.gone) p.fast.forEach((f, i) => { if (f.out < 1 && !blockerOf(m, p, f)) out.push([p, i]); });
  return out;
}
export const cur = S => S.show || S.bench;

// ---------- Tools ----------
export const LINES = {
  driver: { name: 'Screwdriver', costs: [6, 70, 420, 2600, 11000], speed: [1, 1.45, 2, 2.7, 3.5, 4.5],
            levels: ['Proper Screwdriver', 'Ratchet Driver', 'Brace and Bit', 'Wheel Brace', 'Steam Driver'] },
  bay:    { name: 'Clear a Bay', costs: [30, 260, 1200, 5500, 9000] },
  shelf:  { name: 'Shelving', costs: [45, 520, 3600], cap: [8, 16, 32, 64],
            levels: ['Second Shelf', 'Shelving Unit', 'Racking'] },
};
export const BAY_NAMES = ['the kitchen-table end', 'bay two', 'bay three', 'bay four', 'bay five', 'the whole Works'];
export const driverSpeed = S => LINES.driver.speed[S.lv.driver];
export const shelfCap = S => LINES.shelf.cap[S.lv.shelf];
export const lineCostOf = (S, id) => LINES[id].costs[id === 'bay' ? S.tier : S.lv[id]];
export const lineMax = (S, id) => (id === 'bay' ? S.tier : S.lv[id]) >= LINES[id].costs.length;

// One-time upgrades. kind 'odd' does very little (but shows). need: bay tier before it's offered.
export const UP = {
  oil:      { name: 'Penetrating Oil', cost: 14, need: 0,
              desc: 'A can with a long spout. Rusty fasteners turn out much more easily.' },
  urn:      { name: 'Tea Urn', cost: 24, kind: 'odd', need: 0,
              desc: 'A dented urn on the end of the bench. It is always just about to boil. Does nothing.' },
  lamp:     { name: 'Inspection Lamp', cost: 60, need: 0,
              desc: 'A lamp on a bendy arm. See through cover plates to the fasteners behind them, and which parts rest on which.' },
  spanners: { name: 'Spanner Set', cost: 110, need: 1,
              desc: 'Nine spanners in a roll, one missing. Bolts come out as quickly as screws.' },
  clerk:    { name: 'Order Clerk', cost: 160, need: 1,
              desc: 'A hedgehog in sleeve garters. Fills any order the shelf can cover, the moment it can, and keeps at it while you are away.' },
  sign:     { name: '“Days Since Last Collapse” Sign', cost: 120, kind: 'odd', need: 1,
              desc: 'Painted, with a slot for the number. The number is usually 0. Does nothing.' },
  caps:     { name: 'Tiny Flat Caps', cost: 380, kind: 'odd', need: 1,
              desc: 'One for every apprentice, from a hatter on the high street. They will not take them off. Does nothing.' },
  bins:     { name: 'Sorting Bins', cost: 600, need: 2,
              desc: 'Four bins, labelled. Nothing small goes in the sweepings any more: +30% scrap from everything.' },
  directory:{ name: 'Trade Directory', cost: 900, need: 2,
              desc: 'Tinspar Works, listed under M for Machine Parts and, by mistake, under T for Tea. Orders pay 25% more.' },
  manual:   { name: 'Apprentice’s Manual', cost: 1500, need: 2,
              desc: 'Written by the Foreman. Three hundred numbered steps. Apprentices work half again as fast, break half as much, and can take on the next kind of machine up.' },
  cart:     { name: 'Rag-and-Bone Cart', cost: 2400, need: 3,
              desc: 'A cart and a patient pony. Sells scrap whenever the price is fair, and while you are away.' },
  portrait: { name: 'Portrait of the Founder', cost: 3600, kind: 'odd', need: 3,
              desc: 'A mole in a larger flat cap, in oils, looking at a machine sternly. Hung above the bench. Does nothing.' },
  whistle:  { name: 'Works Whistle', cost: 8000, need: 4,
              desc: 'A steam whistle on the roof. Deliveries come half again as often, because the carters can hear where the yard is.' },
  bunting:  { name: 'Bunting', cost: 12000, kind: 'odd', need: 4,
              desc: 'Forty yards of it, strung across the yard, for no occasion in particular. Does nothing.' },
};
export const UP_IDS = Object.keys(UP);

// Repeatables
export const apprCost = S => Math.round(60 * Math.pow(1.25, S.appr));
export const pegCost = S => Math.round(12 * Math.pow(1.75, S.pegs));
export const yardCost = S => Math.round(10 * Math.pow(1.38, S.yardLv));
export const PEG_MAX = 5;
export const apprOpen = S => S.machines >= 10 || S.appr > 0;
export const pegOpen = S => S.filled >= 1 || S.pegs > 0;
export const yardOpen = S => S.machines >= 1 || S.yardLv > 0;

// ---------- Market ----------
export const depthMult = S => [1, 2, 4.5, 10, 24, 60][Math.min(5, S.tier)];
export const market = createMarket({ table: MATS, recover: RECOVER, depthMult: S => depthMult(S) });
export const { fair, price, depth, quote, sell } = market;
export const unlockedMats = S => MAT_IDS.filter(m => MATS[m].tier <= S.tier || S.inv[m] > 0);
export const scrapMult = S => S.up.bins ? 1.3 : 1;

export function newState() {
  return {
    t: 0, cash: 0, earned: 0, sold: 0, fromOrders: 0, filled: 0, expired: 0, machines: 0, partsOut: 0, screws: 0,
    collapses: 0, forced: 0, lastCollapse: 0,
    tier: 0, lv: { driver: 0, shelf: 0 }, appr: 0, pegs: 0, yardLv: 0,
    up: {}, inv: Object.fromEntries(MAT_IDS.map(m => [m, 0])), stock: {}, mk: market.newBook(),
    yard: ['mangle', 'mangle'], deliverT: 0, bench: null,
    // the first order is on the board already, for what the first machine in the yard has in it
    orders: [{ id: 1, who: 'Mrs Pell', want: { gear: 2 }, price: 6.4, until: 300, len: 300, rush: false }], orderT: 20, nextOrder: 2, jobs: [], clerkT: 0, cartT: 0,
    ev: null, nextEv: 100, evN: 0, evCount: {}, lastEv: null,
    seen: [], show: null, ended: false, post: false, histT: 0,
    lastSeen: Date.now(),
  };
}

// ---------- Turning and lifting ----------
// Seconds to turn one fastener out with the current tools.
export function turnTime(S, f) {
  const base = f.b && !S.up.spanners ? 1.35 : 0.8;
  const rust = 1 + 1.8 * f.rust * (S.up.oil ? 0.35 : 1);
  return base * rust / driverSpeed(S) * (S.ev?.id === 'rust' ? 1.5 : 1);
}
// Turn fastener i of part pid for dt seconds. Returns 'out' when it comes out, 'blocked', or null.
export function turn(S, pid, i, dt) {
  const m = cur(S); if (!m) return null;
  const p = m.parts[pid], f = p?.fast[i];
  if (!f || p.gone || f.out >= 1) return null;
  if (blockerOf(m, p, f)) return 'blocked';
  f.out = Math.min(1, f.out + dt / turnTime(S, f));
  if (f.out >= 1) { S.screws++; return 'out'; }
  return null;
}
// Lift a part off the machine. Without force, a part that is still fastened or trapped stays put and
// the result says why. With force it comes out anyway, bent (fastened) or cracked (trapped).
// Anything loose resting on it falls (a collapse); a fall may break it.
export function lift(S, pid, { force = false } = {}) {
  const m = cur(S); if (!m) return null;
  const p = m.parts[pid]; if (!p || p.gone) return null;
  const nf = fastened(p), over = coverOf(m, p);
  if ((nf || over) && !force) return { stuck: true, fastened: nf, over: over?.id ?? null };
  let how = null;
  if (nf) { p.grade = Math.max(0.1, p.grade - 0.24 * nf); how = 'bent'; for (const f of p.fast) f.out = 1; }
  if (over) { p.grade *= 0.4; how = 'cracked'; }
  if (how) { S.forced++; m.forced++; }
  p.gone = true; S.partsOut++;
  const fell = [];
  dropFrom(m, p, fell);
  if (fell.length) { S.collapses++; m.collapses++; S.lastCollapse = S.t; }
  const res = { part: p, how, fell, tray: toTray(S, m, p) };
  if (!present(m).length) res.done = finishMachine(S, m);
  return res;
}
// Whatever loose rests on p falls to the bench (and whatever rests on that, in turn).
function dropFrom(m, p, fell) {
  for (const q of restingOn(m, p)) {
    if (!loose(q) || q.fallen) continue;
    q.fallen = true; q.rests = []; q.fromY = q.y;
    q.y = m.floor - q.h; q.d = 6 + fell.length * 0.01;
    for (const f of q.fast) f.y += q.y - q.fromY;
    const broke = R() < 0.55;
    if (broke) { q.grade *= 0.45; m.broke++; }
    fell.push({ id: q.id, broke });
    dropFrom(m, q, fell);
  }
}
// Where a lifted part goes: sound, ordered kinds to the shelf; everything else to the scrap bins.
export function toTray(S, m, p) {
  if (m.finale) { m.saved = (m.saved || 0) + (p.grade >= SOUND ? 1 : 0); return { to: 'engine' }; }
  if (orderable(p.k) && p.grade >= SOUND) { const bumped = addStock(S, p.k); return { to: 'shelf', bumped }; }
  const mat = KINDS[p.k].mat, q = p.s * Math.max(0.25, p.grade) * scrapMult(S);
  S.inv[mat] += q;
  return { to: 'scrap', mat, q };
}
// The shelf holds so many parts; past that, the part nobody's asking for goes to scrap.
export const stockTotal = S => Object.values(S.stock).reduce((a, n) => a + n, 0);
export function wanted(S) { const w = {}; for (const o of S.orders) for (const [k, n] of Object.entries(o.want)) w[k] = (w[k] || 0) + n; return w; }
export function addStock(S, k) {
  S.stock[k] = (S.stock[k] || 0) + 1;
  let bumped = null;
  while (stockTotal(S) > shelfCap(S)) {
    const w = wanted(S);
    let worst = null, ws = -Infinity;
    for (const [j, n] of Object.entries(S.stock)) { if (!n) continue; const sur = n - (w[j] || 0) + (j === k ? -0.5 : 0) - KINDS[j].v / 1e4; if (sur > ws) { ws = sur; worst = j; } }
    S.stock[worst]--; if (!S.stock[worst]) delete S.stock[worst];
    const mat = KINDS[worst].mat; S.inv[mat] += KINDS[worst].v * 0.1 / MATS[mat].base * scrapMult(S);
    bumped = worst;
  }
  return bumped;
}
// Sweep whatever's left on the bench into the scrap bins (about half the metal, at its grade).
export function binRest(S) {
  const m = S.bench; if (!m || m.finale) return null;
  let n = 0;
  for (const p of m.parts) if (!p.gone) { p.gone = true; n++; const mat = KINDS[p.k].mat; S.inv[mat] += p.s * 0.55 * Math.max(0.25, p.grade) * scrapMult(S); }
  return { binned: n, done: finishMachine(S, m) };
}
function finishMachine(S, m) {
  if (m.finale) return 'engine';
  S.bench = null; S.machines++;
  return m.collapses ? 'collapsed' : 'clean';
}
export function loadMachine(S, i = 0) {
  if (S.bench || S.show || !S.yard[i] || (S.ended && !S.post)) return null;
  const type = S.yard.splice(i, 1)[0];
  S.bench = makeMachine(S, type);
  return S.bench;
}

// ---------- The yard: deliveries ----------
export const yardCap = S => 3 + S.yardLv;
export const deliverEvery = S => 15 * Math.pow(0.86, S.yardLv) / (S.up.whistle ? 1.5 : 1);
export function machineWeights(S) {
  const out = [];
  for (const k of MACHINE_IDS) { const t = TPL[k].tier; if (t > S.tier) continue; out.push([k, t === S.tier ? 4 : t === S.tier - 1 ? 2.4 : 1]); }
  return out;
}
export const deliver = S => { const k = pickWeighted(machineWeights(S)); S.yard.push(k); return k; };

// ---------- Orders ----------
export const slots = S => 2 + S.pegs;
export const orderEvery = S => 13;
const WHO = ['Mrs Pell', 'Haberdasher Lune', 'The Signal Box', 'Tinspar Laundry', 'Dr Hobb', 'Mr Quill', 'The Clocktower', 'The Gasworks',
  'Widow Brannock', 'The Mill on the Weir', 'Pumphouse No. 3', 'The Post Office', 'Ferris & Daughter', 'Mr Odd', 'The Bandstand Committee',
  'Canon Fettle', 'The Tram Depot', 'Miss Ambry', 'The Lock-keeper', 'Bellweather’s Bakery'];
// Kinds a customer might ask for: the parts of every machine the Works takes in.
export function orderWeights(S) {
  const by = {};
  for (const k of KIND_IDS) {
    if (!orderable(k)) continue;
    const t = KINDS[k].tier; if (t > S.tier) continue;
    if (!MACHINE_IDS.some(mk => TPL[mk].tier <= S.tier && TPL[mk].parts.some(p => p.k === k))) continue;
    const g = t === S.tier ? 0 : t === S.tier - 1 ? 1 : 2;
    (by[g] ||= []).push(k);
  }
  // half the orders are for the newest machines' parts, a third for the last lot's, the rest older
  const share = [0.5, 0.3, 0.2], tot = Object.keys(by).reduce((a, g) => a + share[g], 0), out = [];
  for (const [g, ks] of Object.entries(by)) for (const k of ks) out.push([k, share[g] / tot / ks.length]);
  return out;
}
export const orderMult = S => S.up.directory ? 1.25 : 1;
export function newOrder(S, { rush = false } = {}) {
  const lines = 1 + (R() < 0.45 ? 1 : 0) + (R() < 0.2 ? 1 : 0), want = {}, wts = orderWeights(S);
  for (let i = 0; i < lines; i++) { const k = pickWeighted(wts); want[k] = (want[k] || 0) + (KINDS[k].v > 100 ? 1 : 1 + Math.floor(R() * 2.2)); }
  const v = Object.entries(want).reduce((a, [k, n]) => a + KINDS[k].v * n, 0);
  const price = +(v * (1.7 + R() * 0.6) * orderMult(S) * (rush ? 2.2 : 1)).toFixed(2);
  const secs = rush ? 75 : 110 + 40 * Object.keys(want).length + R() * 80;
  const o = { id: S.nextOrder++, who: WHO[Math.floor(R() * WHO.length)], want, price, until: S.t + secs, len: secs, rush };
  S.orders.push(o);
  return o;
}
export const canFill = (S, o) => Object.entries(o.want).every(([k, n]) => (S.stock[k] || 0) >= n);
export function fill(S, id) {
  const o = S.orders.find(o => o.id === id);
  if (!o || !canFill(S, o) || (S.ended && !S.post)) return null;
  for (const [k, n] of Object.entries(o.want)) { S.stock[k] -= n; if (!S.stock[k]) delete S.stock[k]; }
  S.orders = S.orders.filter(x => x !== o);
  S.cash += o.price; S.earned += o.price; S.fromOrders += o.price; S.filled++;
  return o;
}

// ---------- Apprentices: automation ----------
// Dormice in overalls. Each takes an easy machine from the yard and strips it, slowly, and not
// perfectly: some parts break. Sound ordered kinds go on the shelf; the rest to scrap.
export const easyTier = S => Math.max(0, S.tier - 2) + (S.up.manual ? 1 : 0);
export const apprSpeed = S => Math.sqrt(driverSpeed(S)) * (S.up.manual ? 1.5 : 1);
export const breakRate = S => S.up.manual ? 0.1 : 0.2;
export function apprWork(type) {
  const t = TPL[type]; let f = 0, n = 0;
  for (const p of t.parts) { const o = p.opt || 1; n += o; f += (p.p ? p.p.length : p.f) * o; }
  return f * 2.6 + n * 1.8;
}
export function apprStrip(S, type) {
  const m = makeMachine(S, type), got = { shelf: 0, scrap: 0, broke: 0 };
  for (const p of m.parts) {
    if (R() < breakRate(S)) { p.grade = 0.3 + R() * 0.3; got.broke++; } else p.grade = 0.8 + R() * 0.2;
    p.gone = true;
    const r = toTray(S, m, p); got[r.to === 'shelf' ? 'shelf' : 'scrap']++;
  }
  S.machines++; S.apprMachines = (S.apprMachines || 0) + 1;
  return got;
}

// ---------- Events ----------
export const EVENTS = {
  rush:     { name: 'Rush Order', secs: 20 },
  lorry:    { name: 'A Lorry-load', secs: 12 },
  rust:     { name: 'Rust Storm', secs: 40 },
  buyer:    { name: 'A Buyer in Town', secs: 45 },
  foundry:  { name: 'Foundry Glut', secs: 45 },
};
export const evGap = () => 75 + R() * 55;
export function eventPool(S) {
  const p = ['rush', 'lorry', 'rust'];
  if (S.tier >= 1) p.push('buyer', 'foundry');
  return p;
}
export function startEvent(S, id) {
  const pool = eventPool(S);
  if (!id) { const opts = pool.filter(e => e !== S.lastEv); id = opts[Math.floor(R() * opts.length)]; }
  const ev = { id, until: S.t + EVENTS[id].secs, mat: null };
  if (id === 'buyer' || id === 'foundry') {
    const mats = MAT_IDS.filter(m => MATS[m].tier <= S.tier);
    ev.mat = id === 'buyer' && mats.includes('brass') ? 'brass' : mats[Math.floor(R() * mats.length)];
    S.mk[ev.mat].shock = id === 'buyer' ? 1.8 : 0.55;
  }
  if (id === 'rush') ev.order = newOrder(S, { rush: true }).id;
  if (id === 'lorry') { const tops = MACHINE_IDS.filter(k => TPL[k].tier === S.tier); for (let i = 0; i < 4; i++) S.yard.push(i === 0 ? tops[0] : deliverPick(S)); }
  S.ev = ev; S.evN++; S.evCount[id] = (S.evCount[id] || 0) + 1; S.lastEv = id;
  return ev;
}
const deliverPick = S => pickWeighted(machineWeights(S));
export function endEvent(S) {
  if (S.ev?.mat) S.mk[S.ev.mat].shock = 1;
  S.ev = null; S.nextEv = S.t + evGap();
}

// ---------- Time ----------
// Deliveries arrive, orders come and go, apprentices strip, the clerk fills, the cart sells, weather.
// The page (or the sim) does the Foreman's own turning and lifting.
export function step(S, dt, { background = false } = {}) {
  const out = { delivered: [], orders: [], expired: [], filled: [], appr: [], cart: null, ev: null };
  if (S.ended && !S.post) return out;
  S.t += dt;
  if (!S.show) {
    S.deliverT += dt;
    const every = deliverEvery(S);
    while (S.deliverT >= every) { S.deliverT -= every; if (S.yard.length < yardCap(S)) out.delivered.push(deliver(S)); else { S.deliverT = 0; break; } }
    S.orderT -= dt;
    if (S.orderT <= 0) { if (S.orders.filter(o => !o.rush).length < slots(S)) out.orders.push(newOrder(S)); S.orderT = orderEvery(S) * (0.7 + R() * 0.6); }
    for (const o of S.orders) if (S.t > o.until) out.expired.push(o);
    if (out.expired.length) { S.orders = S.orders.filter(o => !out.expired.includes(o)); S.expired += out.expired.length; }
    // apprentices
    while (S.jobs.length < S.appr) S.jobs.push(null);
    for (let i = 0; i < S.jobs.length; i++) {
      let j = S.jobs[i];
      if (!j) {
        const yi = S.yard.findIndex(k => TPL[k].tier <= easyTier(S));
        if (yi < 0) continue;
        const type = S.yard.splice(yi, 1)[0];
        j = S.jobs[i] = { type, left: apprWork(type), total: apprWork(type) };
      }
      j.left -= dt * apprSpeed(S);
      if (j.left <= 0) { out.appr.push({ type: j.type, i, ...apprStrip(S, j.type) }); S.jobs[i] = null; }
    }
    if (S.up.clerk) {
      S.clerkT += dt;
      if (S.clerkT >= 2.5) {
        S.clerkT = 0;
        for (const o of S.orders.slice().sort((a, b) => b.price - a.price)) if (canFill(S, o)) out.filled.push(fill(S, o.id));
      }
    }
  }
  market.step(S, dt);
  if (S.up.cart) {
    S.cartT += dt;
    if (S.cartT >= 5) {
      S.cartT = 0; const sold = [];
      for (const m of MAT_IDS) {
        if (S.inv[m] <= 0.05 || fair(S, m) < MATS[m].base * 0.97) continue;
        const q = Math.min(S.inv[m], market.headroom(S, m, 0.75));
        if (q > 0.05) sold.push([m, q, sell(S, m, q)]);
      }
      if (sold.length) out.cart = sold;
    }
  }
  if (S.ev) { if (S.t >= S.ev.until) { endEvent(S); out.ev = 'end'; } }
  else if (!S.show && S.t >= S.nextEv) { startEvent(S); out.ev = 'start'; }
  return out;
}

// ---------- Buying ----------
export const shown = (S, id) => UP[id].need <= S.tier;
export function items(S) { return UP_IDS.filter(id => !S.up[id] && shown(S, id)).map(id => ({ id, ...UP[id] })); }
export function bought(S) { return UP_IDS.filter(id => S.up[id]).map(id => ({ id, ...UP[id] })); }
export const canAfford = (S, cost) => S.cash >= cost;
export function buy(S, id) {
  const u = UP[id]; if (!u || S.up[id] || !shown(S, id) || !canAfford(S, u.cost)) return false;
  S.cash -= u.cost; S.up[id] = 1; return true;
}
export function buyLine(S, id) {
  if (lineMax(S, id)) return false;
  const c = lineCostOf(S, id);
  if (!canAfford(S, c)) return false;
  S.cash -= c;
  if (id === 'bay') { S.tier++; S.yard.push(TIER_MACHINE[S.tier]); } else S.lv[id]++;
  return true;
}
export function buyRep(S, k) {
  const c = k === 'appr' ? apprCost(S) : k === 'peg' ? pegCost(S) : yardCost(S);
  if (S.cash < c || (k === 'peg' && S.pegs >= PEG_MAX)) return false;
  S.cash -= c;
  if (k === 'appr') S.appr++; else if (k === 'peg') S.pegs++; else S.yardLv++;
  return true;
}

// ---------- The finale: the Great Engine ----------
export const ready = S => S.earned >= GOAL && S.tier >= MAX_TIER && !S.show && !S.ended;
export function startShowdown(S) {
  if (S.bench) { S.yard.unshift(S.bench.type); S.bench = null; }
  S.show = makeMachine(S, 'engine');
  if (S.ev) endEvent(S);
  return S.show;
}
// Called when the last part of the engine is off the bench.
export function finishShowdown(S) {
  const m = S.show; if (!m) return null;
  const gs = m.parts.map(p => p.grade);
  S.engine = { grade: gs.reduce((a, g) => a + g, 0) / gs.length, saved: m.saved || 0, parts: m.parts.length, collapses: m.collapses, forced: m.forced };
  S.show = null; S.ended = true; S.machines++;
  return S.engine;
}

// ---------- Time away ----------
// The apprentices keep stripping easy machines for up to two hours; the clerk fills what orders it
// can from what they make, and the cart sells the scrap (or it waits in the bins). A small share of
// an attended Works.
export const AWAY_CAP = 2 * 3600, AWAY_SHARE = 0.05;
export function awayRates(S) {
  const types = MACHINE_IDS.filter(k => TPL[k].tier <= easyTier(S));
  const w = machineWeights(S).filter(([k]) => types.includes(k)), tot = w.reduce((a, [, v]) => a + v, 0) || 1;
  let work = 0, parts = 0, scrap = 0;
  for (const [k, v] of w) {
    work += apprWork(k) * v / tot;
    for (const p of TPL[k].parts) {
      const o = p.opt || 1, kd = KINDS[p.k];
      if (kd.v) { parts += o * v / tot; scrap += kd.v * 0.1 * 0.2 * o * v / tot; }
      else scrap += TPL[k].sv / TPL[k].parts.filter(q => !KINDS[q.k].v).length * o * v / tot;
    }
  }
  const mps = Math.min(S.appr * apprSpeed(S) / (work || 1), w.length ? 1 / deliverEvery(S) : 0);
  // the clerk can only fill the orders that come in for parts the apprentices make
  const ow = orderWeights(S), easy = ow.filter(([k]) => KINDS[k].tier <= easyTier(S));
  const share = easy.reduce((a, [, v]) => a + v, 0), avgV = share ? easy.reduce((a, [k, v]) => a + KINDS[k].v * v, 0) / share : 0;
  const ops = Math.min(mps * parts * 0.8 / 2.2, share * slots(S) / 160);   // orders a second: parts to fill them, or orders open for them
  return { mps, ops, order: avgV * 2.2 * 2 * orderMult(S), scrap };
}
export function offline(S, secs) {
  secs = Math.min(secs, AWAY_CAP);
  if (secs < 60 || (S.ended && !S.post) || S.show || !S.appr) return null;
  const { mps, ops, order, scrap } = awayRates(S);
  const n = mps * secs * AWAY_SHARE;
  let cash = (S.up.clerk ? ops * secs * AWAY_SHARE * order : 0) + (S.up.cart ? n * scrap * scrapMult(S) * 0.75 : 0);
  if (!S.up.cart) S.inv.iron += n * scrap * scrapMult(S) / MATS.iron.base;
  cash = +cash.toFixed(2);
  S.cash += cash; S.earned += cash; if (S.up.clerk) S.fromOrders += cash;
  const machines = Math.floor(n);
  S.machines += machines; S.apprMachines = (S.apprMachines || 0) + machines;
  S.orders = S.orders.filter(o => o.until > S.t); for (const o of S.orders) o.until = S.t + o.len;
  while (S.yard.length < yardCap(S)) deliver(S);
  for (const m of MAT_IDS) S.mk[m].sat = 1;
  return { secs, machines, cash };
}
