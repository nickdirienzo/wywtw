// Sink Your Way to the Top, set in the cove: the rules. The page and the pacing sim (sim/cove.mjs)
// both import this.
//
// Everyone else spends their time getting things out of the water. A crab estate agent, who speaks only
// in property listings, puts things *in*: bathtubs, cars, a tram, a lighthouse lamp, sunk on purpose
// from a barge to make a reef. Choose what goes on the barge, move the drop point along the surface and
// let go. It sinks, drifts on the current, and settles (src/towns/cove/reef.mjs has the physics).
//
// Life moves in slowly. Every surface open to the water grows a crust of weed and coral; every nook
// (an open cell with something close over it) fills with fish as the reef around it matures. Visitors
// pay to look: snorkellers from the beach, glass-bottom tour boats, dive boats. Income grows with the
// reef's quality (surface, shelter, variety, height) and with its age: it pays slowly and compounds.
//
// The goal is the top: the reef breaking the surface. The Harbour Board's permits set the plot (how far
// along the cove the barge may drop) and how close to the surface the reef may come; each one raises
// the stamp duty on every thing sunk, so later levels are built with fewer, bigger, more charming
// things. The last permit allows an island, at a spring low tide, with a keystone.
//
// Number scale: the goal is a height, not a sum. Eighteen fathoms (two rows of cells each) from the
// seabed to the surface. Money starts small on purpose (a bathtub is six dollars) and ends around a
// million earned from visitors over the whole game.
import { R, pickWeighted } from '../../core/rng.mjs';
import * as Reef from './reef.mjs';

export const { CELL, COLS, ROWS, GR, BED_Y, SURF_Y, ZL, ZR, ROCK } = Reef;
export { Reef };
export const W = 400, H = 260;
export const FATHOM = 2;                      // rows per fathom
export const GOAL = ROWS;                     // the reef's top at the surface: 18 fathoms
export const TIDE = 3;                        // rows the spring low tide uncovers
export const TAU = 260;                       // seconds for life to cover most of a new surface

// ---------- Things to sink ----------
// mask: rows top-down ('.' is open water). wt: weight class (the crane it needs, and how little the
// current moves it). ch: charm, what visitors make of each bit of it once it's grown over (a tram is
// more of a draw than a bathtub). con: the salvage contract it comes through.
export const KINDS = {
  wreck:    { name: 'old wreck', plural: 'old wrecks', cost: 0, ch: 4, wt: 3, hidden: true,
              mask: ['..########..', '.#..#..#..#.', '############'],
              desc: 'A fishing boat that sank here before anyone can remember. The listing calls it “a period property”.' },
  bathtub:  { name: 'bathtub', plural: 'bathtubs', cost: 6, ch: 1, wt: 1, mask: ['######', '#....#'],
              desc: 'Cast iron, claw feet, upside down. Small fish like the dark under it.' },
  tyres:    { name: 'stack of tyres', plural: 'stacks of tyres', cost: 9, ch: 1, wt: 1, mask: ['###', '#.#', '###'],
              desc: 'Bolted together. A hollow middle, a lobster’s idea of a starter home.' },
  piano:    { name: 'upright piano', plural: 'upright pianos', cost: 16, ch: 1.2, wt: 1, mask: ['#####', '#####', '#...#'],
              desc: 'From a pub that got a jukebox. Room underneath, between the legs.' },
  phonebox: { name: 'phone box', plural: 'phone boxes', cost: 26, ch: 1.5, wt: 1, mask: ['###', '#.#', '#.#', '###'],
              desc: 'Tall and narrow, glass long gone. A tall nook, lovely for an eel.' },
  car:      { name: 'old saloon car', plural: 'old saloon cars', cost: 120, ch: 2, wt: 2, mask: ['.####.', '######', '.#..#.'],
              desc: 'Engine out, oil drained, doors off. Wheels at the corners, shelter underneath.' },
  rowboat:  { name: 'rowing boat', plural: 'rowing boats', cost: 160, ch: 2.2, wt: 2, mask: ['.######.', '##....##'],
              desc: 'Upturned. A long low roof over open water: a whole street of nooks.' },
  shelter:  { name: 'bus shelter', plural: 'bus shelters', cost: 220, ch: 2.5, wt: 2, mask: ['#######', '#.....#', '#.....#'],
              desc: 'The route was cancelled. The shelter is still waiting for something.' },
  boiler:   { name: 'boiler', plural: 'boilers', cost: 320, ch: 2.5, wt: 2, mask: ['.####.', '######', '######', '.####.'],
              desc: 'A big riveted drum, cleaned out. Solid, heavy, and a fine thing to build on.' },
  frame:    { name: 'large festival kite frame, very well cleaned', plural: 'festival frames', short: 'festival frame', cost: 900, ch: 4, wt: 1, con: 'fair',
              mask: ['...#...', '..#.#..', '.#.#.#.', '#.#.#.#', '.#.#.#.', '..#.#..', '...#...'],
              desc: 'A lattice of spars, bound at every joint. Very light: the current takes it a long way.' },
  bell:     { name: 'fog bell', plural: 'fog bells', cost: 1600, ch: 5, wt: 3, con: 'light', mask: ['.##.', '####', '####', '#..#'],
              desc: 'Bronze, heavy, from a lighthouse that went electric. Sinks dead straight.' },
  tram:     { name: 'tramcar', plural: 'tramcars', cost: 5000, ch: 6, wt: 3, con: 'tram',
              mask: ['##########', '#.#.##.#.#', '##########', '.#......#.'],
              desc: 'Double windows down both sides. Every window a nook, and a long dark space under the bogies.' },
  lamp:     { name: 'lighthouse lamp', plural: 'lighthouse lamps', cost: 6000, ch: 8, wt: 3, con: 'light',
              mask: ['.####.', '##..##', '#....#', '##..##', '.####.'],
              desc: 'A great glass lens in a brass cage. Hollow in the middle: a room with a view.' },
  carousel: { name: 'carousel', plural: 'carousels', cost: 11000, ch: 8, wt: 3, con: 'fair',
              mask: ['...###...', '.#######.', '#.#.#.#.#', '#.#.#.#.#', '#########'],
              desc: 'Wooden horses on brass poles, canopy and all. Somebody will love it.' },
  hull:     { name: 'fishing smack hull', plural: 'fishing smack hulls', cost: 24000, ch: 12, wt: 4, con: 'ships',
              mask: ['..########..', '.##......##.', '##........##'],
              desc: 'Upturned, keel to the sky. A cathedral of shelter.' },
  steamer:  { name: 'coaster’s bow', plural: 'coasters’ bows', cost: 60000, ch: 14, wt: 4, con: 'ships',
              mask: ['################', '#..#..#..#..#..#', '##............##'],
              desc: 'The front third of a little cargo ship, cut at the bulkhead, laid down flat. Enormous.' },
  keystone: { name: 'granite keystone', plural: 'granite keystones', cost: 0, ch: 3, wt: 4, hidden: true,
              mask: ['########', '########', '########'],
              desc: 'A block from the old harbour steps, kept for this.' },
};
export const KIND_IDS = Object.keys(KINDS);
export const SINKABLE = KIND_IDS.filter(k => !KINDS[k].hidden);
export const shapeOf = k => Reef.shape(KINDS[k].mask);

// Permits: the plot (how far either side of the middle the barge may drop) and how close to the
// surface the reef may come (the top row it may reach). Cranes: how heavy a thing the barge can take.
export const LINES = {
  permit: { name: 'Permit', costs: [260, 8000, 80000, 170000], clear: [12, 18, 24, 29, ROWS - TIDE], plot: [14, 19, 25, 31, 31],
            levels: ['Seabed Licence', 'Reef Permit', 'Extended Reef Permit', 'Shallows Permit', 'Island Permit'] },
  crane:  { name: 'Crane', costs: [150, 2500, 20000], levels: ['Barge Winch', 'Derrick', 'Steam Crane', 'Floating Sheerlegs'] },
};

// Salvage contracts: bigger and stranger things. need: crane level.
export const CONTRACTS = {
  fair:  { name: 'Fairground Contract', cost: 2000, need: 2, desc: 'The travelling fair’s winter clear-out: a carousel, and some things nobody can account for.' },
  tram:  { name: 'Tramways Contract', cost: 4000, need: 2, desc: 'The Corporation is scrapping its last tramcars. It will deliver.' },
  light: { name: 'Lighthouse Board Contract', cost: 8000, need: 2, desc: 'The lighthouses are going electric. The Board has lamps and fog bells to dispose of.' },
  ships: { name: 'Shipbreakers’ Contract', cost: 30000, need: 3, desc: 'Hulls and bows, cleaned and stripped, from the breakers’ yard up the coast.' },
};
export const CON_IDS = Object.keys(CONTRACTS);

// One-time upgrades. kind: 'odd' does very little. need: permit level to show.
export const UP = {
  hardhat:   { name: 'Hard Hat (Crab Size)', cost: 10, kind: 'odd', need: 0,
               desc: 'Yellow, with a tiny brim. Site safety is very important to the agent. Does nothing.' },
  shotline:  { name: 'Shot Line', cost: 45, need: 0,
               desc: 'A weighted line hung from the barge to the seabed. Things follow it down: the current moves them half as far.' },
  snorkel:   { name: 'Snorkel Trail', cost: 90, need: 0,
               desc: 'Numbered posts on the seabed and a laminated map at the beach hut. Snorkellers pay half as much again.' },
  sold:      { name: '“SOLD” Sign', cost: 420, kind: 'odd', need: 1,
               desc: 'On a buoy over the reef. Sold to whom is not stated. Does nothing.' },
  spat:      { name: 'Oyster Spat', cost: 900, need: 1,
               desc: 'Baby oysters by the bucket, sprinkled over the reef. Life covers new surfaces 60% faster.' },
  diveshop:  { name: 'Dive Shop', cost: 2500, need: 1,
               desc: 'A hut on the beach with tanks and wetsuits for hire. Dive boats can run from it, and divers pay for fish. Keeps going while you’re away.' },
  echo:      { name: 'Echo Sounder', cost: 4000, need: 1,
               desc: 'Pings the reef and shows every nook on the scene. Tenants feel noticed: each nook holds 30% more fish.' },
  brochure:  { name: '“View Home” Brochure Stand', cost: 6000, kind: 'odd', need: 2,
               desc: 'On the beach, full of glossy brochures of the reef, printed on waterproof card. Does nothing.' },
  seagrass:  { name: 'Seagrass Meadow', cost: 12000, need: 2,
               desc: 'Planted on the sand around the reef: a nursery for little fish. 30% more fish in every nook.' },
  guide:     { name: 'Field Guide', cost: 20000, need: 2,
               desc: 'A slim book of everything on the reef, with pictures. Visitors care twice as much about variety.' },
  doormat:   { name: 'Welcome Mat', cost: 25000, kind: 'odd', need: 2,
               desc: 'Coir, weighted, on the seabed in front of the wreck. WELCOME, it says, to the fish. Does nothing.' },
  lanterns:  { name: 'Reef Lanterns', cost: 70000, need: 3,
               desc: 'Sealed lamps among the nooks for night dives. Divers pay half as much again; tours a quarter more.' },
  doorbell:  { name: 'Brass Doorbell', cost: 90000, kind: 'odd', need: 3,
               desc: 'Screwed to the old wreck. Underwater, it makes no sound at all. Does nothing.' },
};
export const UP_IDS = Object.keys(UP);

export const EVENTS = {
  storm:  { name: 'Storm', secs: 30 },          // a hard current; unstable things shift; visitors stay in
  whale:  { name: 'Whale', secs: 40 },          // everyone comes to look: income ×2.5
  film:   { name: 'Film Crew', secs: 45 },      // a nature documentary: income ×2
  spawn:  { name: 'Spawning Night', secs: 40 }, // life grows four times as fast; fish move in fast
  bloom:  { name: 'Plankton Bloom', secs: 40 }, // murky water: visitors earn half; life grows twice as fast
};

// ---------- State ----------
export function newState() {
  const S = {
    t: 0, cash: 0, earned: 0, sold: 0, seen: [], up: {}, ended: false, post: false, show: null,
    lv: { permit: 0, crane: 0 }, con: {}, n: {}, objs: [], nextId: 1, rev: 0, free: 3, sel: 'bathtub', aim: 40,
    fish: 0, crews: 0, boats: 0, divers: 0, crewT: 0, drops: 0, crewDrops: 0,
    cur: 1, curT: 30, ev: null, nextEv: 100, evN: 0, evCount: {}, lastEv: null,
    hist: { snork: [], tours: [], dives: [] }, histT: 0, island: null,
    lastSeen: Date.now(),
  };
  // The old wreck: here before anyone, half-grown already.
  const sh = shapeOf('wreck'), g = Reef.build([], KINDS), res = Reef.sink(g, sh, 30, ROWS, 0);
  S.objs.push({ id: S.nextId++, k: 'wreck', c: res.c, r: res.r, g: TAU * 2 });
  S.n.wreck = 1; S.rev++;
  return S;
}

// ---------- The reef, read off the grid (cached per state revision) ----------
const cache = new WeakMap();
export function grid(S) {
  let q = cache.get(S);
  if (q && q.rev === S.rev && q.objs === S.objs) return q;
  const g = Reef.build(S.objs, KINDS);
  if (S.island) for (let c = S.island.c; c < S.island.c + S.island.w; c++) for (let r = Reef.ground(g, c); r < islandTop(S, c); r++) g[r * COLS + c] = -1;
  const tops = [], nooks = [];
  let nookN = 0, top = 0;
  for (let c = 0; c < COLS; c++) { const t = Reef.colTop(g, c), k = Reef.colNooks(g, c); tops.push(t); nooks.push(k); nookN += k; top = Math.max(top, t); }
  const exp = S.objs.map(o => Reef.exposed(g, shapeOf(o.k), o.c, o.r));
  const kinds = new Set(S.objs.map(o => o.k).filter(k => k !== 'keystone')).size;
  q = { rev: S.rev, objs: S.objs, g, tops, nooks, nookN, top, exp, kinds };
  cache.set(S, q);
  return q;
}
export const touch = S => { S.rev++; };
export const reefTop = S => grid(S).top;
export const fathoms = rows => rows / FATHOM;
export const life = o => 1 - Math.exp(-o.g / TAU);
export function lifeAvg(S) {
  let a = 0, n = 0;
  for (const o of S.objs) { const m = shapeOf(o.k).n; a += life(o) * m; n += m; }
  return n ? a / n : 0;
}
// The surface open to the water, weighted by how much has grown on it.
export function crust(S) { const q = grid(S); let e = 0; S.objs.forEach((o, i) => { e += q.exp[i] * life(o) * KINDS[o.k].ch; }); return e; }

// ---------- Derived numbers ----------
export const clearance = S => S.show ? GR : S.post || S.ended ? ROWS - 1 : LINES.permit.clear[S.lv.permit];
export const maxWt = S => S.lv.crane + 1;
export const unlocked = (S, k) => !KINDS[k].hidden && KINDS[k].wt <= maxWt(S) && (!KINDS[k].con || !!S.con[KINDS[k].con]);
export const kindsOpen = S => SINKABLE.filter(k => unlocked(S, k));
export const ESC = 1.1;                     // each one of a kind costs this much more than the last
// Stamp duty: the Harbour Board's fee on every object sunk, by permit. Small things stop being worth it.
export const DUTY = [0, 120, 1300, 10000, 20000];
export const duty = S => DUTY[S.lv.permit];
export const priceOf = (S, k) => Math.round(KINDS[k].cost * Math.pow(ESC, S.n[k] || 0));
export const costOf = (S, k) => (k === 'bathtub' && S.free > 0) ? 0 : priceOf(S, k) + duty(S);
export const DRIFT = [0, 0.11, 0.065, 0.035, 0.02];   // columns per row of sinking, per unit of current, by weight class
export const drift = (S, k) => S.cur * DRIFT[KINDS[k].wt] * (S.up.shotline ? 0.5 : 1);
export const growthRate = S => (S.up.spat ? 1.6 : 1) * (S.ev?.id === 'spawn' ? 4 : S.ev?.id === 'bloom' ? 2 : 1);
export const fishPerNook = S => 0.5 * (S.up.echo ? 1.3 : 1) * (S.up.seagrass ? 1.3 : 1);
export const fishTarget = S => grid(S).nookN * fishPerNook(S) * lifeAvg(S);
export const varietyK = S => S.up.guide ? 0.24 : 0.12;
export const appeal = S => (crust(S) + 2 * S.fish) * (1 + varietyK(S) * Math.max(0, grid(S).kinds - 1));
export const evMult = (S, ch) => {
  const id = S.ev?.id;
  if (id === 'whale') return 2.5;
  if (id === 'film') return 2;
  if (id === 'storm') return ch === 'dives' ? 0.3 : 0.5;
  if (id === 'bloom') return 0.5;
  return 1;
};
export const PER_HEAD = { snork: 0.04, tours: 0.12, dives: 0.3 };   // dollars a second each visitor brings
export const SNORK = 0.014, TOUR = 0.006, DIVE = 0.03;
// Boats share the same visitors: each one adds less than the last (at most four boats' worth).
export const fleet = n => (1 - Math.pow(0.75, n)) / 0.25;
// Income per second, by channel. calm: without the current event.
export function income(S, calm = false) {
  const A = appeal(S), q = grid(S), m = ch => calm ? 1 : evMult(S, ch);
  const hk = 0.35 + 0.65 * Math.min(1, q.top / ROWS);
  const snork = A * SNORK * hk * (S.up.snorkel ? 1.5 : 1) * m('snork');
  const tours = fleet(S.boats) * A * TOUR * (S.up.lanterns ? 1.25 : 1) * m('tours');
  const dives = S.up.diveshop ? fleet(S.divers) * (S.fish * 1.2 + q.nookN * 0.3) * DIVE * (S.up.lanterns ? 1.5 : 1) * m('dives') : 0;
  return { snork, tours, dives, total: snork + tours + dives };
}
// What a placement adds once grown: its own surface (times its charm) and the fish in its new nooks,
// times what visitors pay for appeal now; and a new kind lifts the whole reef's variety.
export function perAppeal(S) {
  const hk = 0.35 + 0.65 * Math.min(1, grid(S).top / ROWS);
  return SNORK * hk * (S.up.snorkel ? 1.5 : 1) + fleet(S.boats) * TOUR * (S.up.lanterns ? 1.25 : 1);
}
export function gain(S, k, p) {
  const q = grid(S), vm = 1 + varietyK(S) * Math.max(0, q.kinds - 1);
  const dFish = p.dNooks * fishPerNook(S);
  let dA = (p.surface * KINDS[k].ch + 2 * dFish) * vm;
  if (p.newKind) dA += varietyK(S) * (crust(S) + 2 * S.fish);
  const dives = S.up.diveshop ? fleet(S.divers) * (dFish * 1.2 + p.dNooks * 0.3) * DIVE * (S.up.lanterns ? 1.5 : 1) : 0;
  return dA * perAppeal(S) + dives;
}
export const visitors = (S, inc = income(S)) => ({ snork: Math.round(inc.snork / PER_HEAD.snork), tours: Math.round(inc.tours / PER_HEAD.tours), dives: Math.round(inc.dives / PER_HEAD.dives) });

// ---------- Dropping things ----------
// The plot: the centre columns the barge may drop at. Shapes never start over the cove's rock walls.
export const MID = (ZL + ZR) / 2;
export const plot = S => { const h = S.show || S.ended || S.post ? 31 : LINES.permit.plot[S.lv.permit]; return [Math.max(ZL, Math.ceil(MID - h)), Math.min(ZR, Math.floor(MID + h))]; };
export const startCol = (k, centre) => { const w = shapeOf(k).w; return Math.max(8, Math.min(72 - w, Math.round(centre - w / 2))); };
// Where something dropped at this centre column would come to rest, and what it would do to the reef.
// Doesn't change anything. { ok, why, c, r, path, slid, top, dTop, dNooks, newKind, surface, gain }
// gain: about how much more a second the cove will earn once life has grown over it.
export function preview(S, k, centre, { free = false, crew = false, cur } = {}) {
  const sh = shapeOf(k), q = grid(S);
  const d = cur == null ? drift(S, k) : cur * DRIFT[KINDS[k].wt] * (S.up.shotline ? 0.5 : 1);
  const [lo, hi] = plot(S);
  centre = Math.max(lo, Math.min(hi, centre));
  const res = Reef.sink(q.g, sh, startCol(k, centre), ROWS, d);
  if (!res) return { ok: false, why: 'room' };
  const top = res.r + sh.h, out = { ok: true, ...res, top, cost: free ? 0 : crew ? priceOf(S, k) : costOf(S, k) };
  if (top > clearance(S)) { out.ok = false; out.why = S.post || S.ended ? 'island' : 'clearance'; }
  if (!free && S.cash < out.cost) { out.ok = false; out.why ||= 'cash'; }
  // what it changes: height, nooks in the columns it covers, a new kind, its surface
  Reef.stamp(q.g, sh, res.c, res.r, 32000);
  let dN = 0;
  for (let c = res.c; c < res.c + sh.w; c++) dN += Reef.colNooks(q.g, c) - q.nooks[c];
  out.surface = Reef.exposed(q.g, sh, res.c, res.r);
  Reef.stamp(q.g, sh, res.c, res.r, 0);
  out.dTop = Math.max(0, top - q.top); out.dNooks = dN;
  out.newKind = k !== 'keystone' && !S.objs.some(o => o.k === k);
  out.gain = gain(S, k, out);
  return out;
}
// Drop it. Pays for it, puts it on the reef. Returns the preview (with .obj) or { ok: false, why }.
export function drop(S, k, centre, { free = false, crew = false } = {}) {
  if (S.ended && !S.post) return { ok: false, why: 'ended' };
  if (k === 'keystone' ? !S.show : (!unlocked(S, k) || (S.show && !free))) return { ok: false, why: 'locked' };
  const p = preview(S, k, centre, { free, crew });
  if (!p.ok) return p;
  if (!free) { S.cash -= p.cost; if (k === 'bathtub' && S.free > 0) S.free--; }
  const o = { id: S.nextId++, k, c: p.c, r: p.r, g: 0 };
  S.objs.push(o); S.n[k] = (S.n[k] || 0) + 1; S.drops++; if (crew) S.crewDrops++;
  touch(S);
  p.obj = o;
  return p;
}

// ---------- The crew barges: automation ----------
// Sensible, not clever: they take the cheapest thing going, try three spots, and drop it where it
// lands lowest (filling hollows). They only spend when there's plenty in the till.
export const CREW_EVERY = 80;
export const crewRate = S => S.crews ? Math.sqrt(S.crews) / CREW_EVERY : 0;   // drops a second, all crews together
export function crewPick(S) {
  let k = null, best = Infinity;
  for (const id of kindsOpen(S)) { const c = priceOf(S, id); if (c < best) { best = c; k = id; } }
  return k;
}
export function crewDrop(S) {
  const k = crewPick(S);
  if (!k || S.cash < Math.max(priceOf(S, k) * 4, 1)) return null;
  let bestP = null;
  for (let i = 0; i < 3; i++) {
    const [lo, hi] = plot(S), centre = lo + Math.floor(R() * (hi - lo + 1));
    const p = preview(S, k, centre, { crew: true });
    if (p.ok && (!bestP || p.r < bestP.r)) { bestP = p; bestP.centre = centre; }
  }
  if (!bestP) return null;
  const res = drop(S, k, bestP.centre, { crew: true });   // crews pay for the thing, not the duty
  return res.ok ? res : null;
}

// ---------- Storms: unstable things shift ----------
// Support: the share of an object's underside that is resting on something.
export function support(S, i) {
  const q = grid(S), o = S.objs[i], sh = shapeOf(o.k);
  let n = 0; for (const b of sh.bottoms) if (Reef.at(q.g, o.c + b.dx, o.r + b.dy - 1) !== 0) n++;
  return n / sh.bottoms.length;
}
// Let everything settle again (after something moved). Returns [{ id, from, to }].
export function settleAll(S, nudge = []) {
  const g = grid(S).g, moved = new Map();
  const shift = (o, i, c, r) => { if (!moved.has(o.id)) moved.set(o.id, { id: o.id, from: [o.c, o.r] }); o.c = c; o.r = r; moved.get(o.id).to = [c, r]; Reef.stamp(g, shapeOf(o.k), c, r, i + 1); };
  for (const [i, d] of nudge) {
    const o = S.objs[i], sh = shapeOf(o.k);
    Reef.stamp(g, sh, o.c, o.r, 0);
    if (Reef.fits(g, sh, o.c + d, o.r)) shift(o, i, o.c + d, o.r); else Reef.stamp(g, sh, o.c, o.r, i + 1);
  }
  for (let pass = 0; pass < 10; pass++) {
    let any = false;
    const order = S.objs.map((o, i) => i).sort((a, b) => S.objs[a].r - S.objs[b].r);
    for (const i of order) {
      const o = S.objs[i], sh = shapeOf(o.k);
      Reef.stamp(g, sh, o.c, o.r, 0);
      const res = Reef.sink(g, sh, o.c, o.r, 0);
      if (res && (res.c !== o.c || res.r !== o.r)) { shift(o, i, res.c, res.r); any = true; }
      else Reef.stamp(g, sh, o.c, o.r, i + 1);
    }
    if (!any) break;
  }
  touch(S);
  return [...moved.values()];
}
export function storm(S, dir) {
  const cand = S.objs.map((o, i) => [i, support(S, i)]).filter(([i, s]) => s < 0.5 && S.objs[i].k !== 'wreck' && S.objs[i].k !== 'keystone')
    .sort((a, b) => S.objs[b[0]].r - S.objs[a[0]].r).slice(0, 3);
  return settleAll(S, cand.map(([i]) => [i, dir]));
}

// ---------- Time ----------
// One tick: life grows, fish move in, visitors pay, the crews work, the current turns, weather.
export function step(S, dt, opts = {}) {
  const out = { crew: [], ev: null, moved: null, cur: false };
  if (S.ended && !S.post) return out;
  S.t += dt;
  const gr = growthRate(S) * dt;
  for (const o of S.objs) o.g += gr;
  const target = fishTarget(S), fr = S.ev?.id === 'spawn' ? 4 : 1;
  S.fish += (target - S.fish) * (1 - Math.exp(-dt * fr / 45));
  const inc = income(S);
  S.cash += inc.total * dt; S.earned += inc.total * dt;
  S.histT += dt;
  if (S.histT >= 2) { S.histT = 0; for (const ch of ['snork', 'tours', 'dives']) { const h = S.hist[ch]; h.push(+inc[ch].toPrecision(4)); if (h.length > 60) h.shift(); } }
  if (S.show) { S.show.t += dt; S.show.tide = Math.min(TIDE, S.show.t / 8 * TIDE); return out; }
  // the current turns now and then
  S.curT -= dt;
  if (S.curT <= 0 && S.ev?.id !== 'storm') { S.cur = Math.floor(R() * 5) - 2; S.curT = 25 + R() * 30; out.cur = true; }
  if (S.crews) {
    S.crewT = Math.min(S.crewT + dt * crewRate(S), 1.5);
    while (S.crewT >= 1) { S.crewT -= 1; const d = crewDrop(S); if (d) out.crew.push(d); else break; }
  }
  if (S.ev) { if (S.t >= S.ev.until) { endEvent(S); out.ev = 'end'; } }
  else if (S.t >= S.nextEv) { out.ev = 'start'; out.moved = startEvent(S); }
  return out;
}

export function eventPool(S) {
  const p = ['spawn'];
  if (S.drops >= 6) p.push('storm', 'bloom');
  if (S.t > 400) p.push('whale');
  if (grid(S).kinds >= 5) p.push('film');
  return p;
}
export function startEvent(S, id) {
  if (!id) { const pool = eventPool(S), opts = pool.filter(e => e !== S.lastEv); id = opts[Math.floor(R() * opts.length)] || pool[0]; }
  const ev = { id, until: S.t + EVENTS[id].secs };
  let moved = null;
  if (id === 'storm') { ev.dir = R() < 0.5 ? -1 : 1; ev.was = S.cur; S.cur = 4 * ev.dir; moved = storm(S, ev.dir); ev.moved = moved.length; }
  S.ev = ev; S.evN++; S.evCount[id] = (S.evCount[id] || 0) + 1; S.lastEv = id;
  return moved;
}
export function endEvent(S) {
  if (S.ev?.id === 'storm') { S.cur = S.ev.was ?? 0; S.curT = 20; }
  S.ev = null; S.nextEv = S.t + 80 + R() * 60;
}

// ---------- Buying ----------
export const shown = (S, id) => UP[id].need <= S.lv.permit;
export function items(S) { return UP_IDS.filter(id => !S.up[id] && shown(S, id)).map(id => ({ id, ...UP[id] })); }
export function bought(S) {
  return [...UP_IDS.filter(id => S.up[id]).map(id => ({ id, ...UP[id] })),
    ...CON_IDS.filter(id => S.con[id]).map(id => ({ id: 'con:' + id, ...CONTRACTS[id], kind: 'contract' }))];
}
export const canAfford = (S, cost) => S.cash >= cost;
export function buy(S, id) {
  const u = UP[id]; if (!u || S.up[id] || !shown(S, id) || !canAfford(S, u.cost)) return false;
  S.cash -= u.cost; S.up[id] = 1; return true;
}
export const lineCostOf = (S, id) => LINES[id].costs[S.lv[id]];
export const lineMax = (S, id) => S.lv[id] >= LINES[id].costs.length;
export function buyLine(S, id) {
  if (lineMax(S, id) || !canAfford(S, lineCostOf(S, id))) return false;
  S.cash -= lineCostOf(S, id); S.lv[id]++; return true;
}
export const conShown = (S, id) => S.lv.crane >= CONTRACTS[id].need - 1 && !S.con[id];
export const conOpen = (S, id) => S.lv.crane >= CONTRACTS[id].need;
export function buyCon(S, id) {
  const c = CONTRACTS[id]; if (!c || S.con[id] || !conOpen(S, id) || !canAfford(S, c.cost)) return false;
  S.cash -= c.cost; S.con[id] = 1; return true;
}
// Repeatables: crew barges (they drop the cheap things for you), tour boats, dive boats.
export const REPS = {
  crews:  { name: 'Crew Barge', base: 400, grow: 1.6 },
  boats:  { name: 'Tour Boat', base: 250, grow: 1.35 },
  divers: { name: 'Dive Boat', base: 3000, grow: 1.35 },
};
export const repCost = (S, id) => Math.round(REPS[id].base * Math.pow(REPS[id].grow, S[id]));
export const repOpen = (S, id) => id === 'divers' ? !!S.up.diveshop : id === 'crews' ? S.lv.permit >= 1 || S.crews > 0 : S.drops >= 8 || S.boats > 0;
export function buyRep(S, id) { const c = repCost(S, id); if (!repOpen(S, id) || S.cash < c) return false; S.cash -= c; S[id]++; return true; }

// ---------- The finale: a spring low tide, and the keystone ----------
export const READY_TOP = ROWS - 4;
export const ready = S => S.lv.permit >= 4 && reefTop(S) >= READY_TOP && !S.show && !S.ended;
export const surfaceRow = S => ROWS - (S.show ? S.show.tide : 0);
export function startShowdown(S) {
  if (S.ev) endEvent(S);
  S.show = { t: 0, tide: 0, keys: 0, broke: false };
  return S.show;
}
// Drop a keystone (free) during the low tide. Breaks the surface if its top clears the water.
export function dropKeystone(S, centre) {
  if (!S.show || S.show.tide < TIDE || S.show.broke) return { ok: false, why: 'tide' };
  const p = drop(S, 'keystone', centre, { free: true });
  if (!p.ok) return p;
  S.show.keys++;
  if (p.top > ROWS - TIDE) { S.show.broke = true; S.show.at = { c: p.c, top: p.top }; }
  return p;
}
// The island: sand and shingle over the keystone, high enough to stay dry at any tide.
export const islandTop = (S, c) => { const i = S.island; if (!i || c < i.c || c >= i.c + i.w) return 0; const e = Math.min(c - i.c, i.c + i.w - 1 - c); return i.top - Math.max(0, 2 - e); };
export function finish(S) {
  const at = S.show?.at || { c: Math.round(COLS / 2) - 4, top: ROWS };
  S.island = { c: Math.max(2, at.c - 2), w: 12, top: ROWS + 2 };
  S.show = null; S.ended = true; touch(S);
}

// ---------- Time away ----------
// Tour boats, the dive shop and the crews keep going for up to two hours, at about a fortieth of an
// attended cove. Life keeps growing at the same fraction.
export const AWAY_CAP = 2 * 3600, AWAY_SHARE = 0.025;
export function offline(S, secs) {
  secs = Math.min(secs, AWAY_CAP);
  if (secs < 60 || (S.ended && !S.post) || S.show || !(S.boats || S.divers || S.crews)) return null;
  const e = secs * AWAY_SHARE;
  const inc = income(S, true);
  const cash = (inc.tours + inc.dives) * e;
  S.cash += cash; S.earned += cash;
  for (const o of S.objs) o.g += e * (S.up.spat ? 1.6 : 1);
  let drops = 0;
  const n = Math.min(12, Math.floor(e * crewRate(S)));
  for (let i = 0; i < n; i++) if (crewDrop(S)) drops++;
  S.fish = Math.max(S.fish, fishTarget(S) * 0.9);
  return { secs, cash, drops };
}
