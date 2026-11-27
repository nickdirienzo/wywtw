// Tanglewake (the harbour): the rules. The page and the pacing sim (sim/tanglewake.mjs) both import this.
//
// Everything the Lowmarsh valley loses ends up in Tanglewake harbour. A heron on the end of the pier
// fishes it out. Glints on the water mark salvage: tap one to cast, then hold to reel. Holding raises
// the line's tension (heavier things, faster); let go and it eases. Past the red line the catch
// scrapes the harbour wall on the way up and loses grade; at full tension the line snaps, and the
// line is made of Lowmarsh string. Landed salvage is sorted into materials and sold at the Harbour
// Auction, which pays well but has few bidders: prices sag hard and recover slowly.
//
// Cross-town links (see src/world.mjs): S.link gives access to other towns' stock (string for line,
// bamboo for rods, ripstop for nets, gold thread for the best leader), and kelp goes up the coast road
// to feed the Lowmarsh worms.
import { R, pickWeighted } from '../../core/rng.mjs';
import { createMarket } from '../../core/market.mjs';

export const GOAL = 100_000_000;    // dollars earned at the Harbour Auction, all time: nine figures
export const RECOVER = 30;          // the auction has fewer bidders than the Exchange: prices take longer to come back
export const W = 400, H = 260;      // the page's canvas; positions below are in its pixels
export const WATER_TOP = 150, WATER_BOT = 244;

// Numbers follow Lowmarsh's proven ratios at about sixty times the scale (a kite's scrap is worth
// dollars; a bicycle's, thousands), so Tanglewake picks up where Tumble Hill's money leaves off.
export const MATS = {
  glass:  { name: 'Sea glass', unit: 'jars',     base: 60,    depth: 120, tier: 0 },
  rubber: { name: 'Rubber',    unit: 'boots',    base: 90,    depth: 160, tier: 0 },
  iron:   { name: 'Iron',      unit: 'bars',     base: 300,   depth: 80,  tier: 1 },
  copper: { name: 'Copper',    unit: 'coils',    base: 480,   depth: 100, tier: 1 },
  brass:  { name: 'Brass',     unit: 'fittings', base: 2700,  depth: 40,  tier: 3 },
  pearl:  { name: 'Pearls',    unit: 'pearls',   base: 15000, depth: 6,   tier: 4 },
};
export const MAT_IDS = Object.keys(MATS);

// Salvage. w: weight (how fast it builds tension), kelp: strands of kelp that come up with it.
export const ITEMS = {
  bottle:   { name: 'bottle',        tier: 0, w: 1,  yield: { glass: 4 }, kelp: 1 },
  boot:     { name: 'wellington',    tier: 0, w: 2,  yield: { rubber: 3 }, kelp: 2 },
  bicycle:  { name: 'bicycle',       tier: 1, w: 5,  yield: { iron: 4, rubber: 4 }, kelp: 3 },
  kettle:   { name: 'copper kettle', tier: 1, w: 3,  yield: { copper: 3, iron: 1 }, kelp: 1 },
  pot:      { name: 'lobster pot',   tier: 2, w: 7,  yield: { iron: 12, copper: 4, rubber: 6 }, kelp: 6 },
  porthole: { name: 'porthole',      tier: 2, w: 6,  yield: { copper: 8, glass: 30, iron: 4 }, kelp: 2 },
  bell:     { name: "ship's bell",   tier: 3, w: 12, yield: { brass: 6, copper: 10 }, kelp: 3 },
  anchor:   { name: 'anchor',        tier: 3, w: 18, yield: { iron: 60, brass: 1 }, kelp: 8 },
  chest:    { name: 'sea chest',     tier: 4, w: 14, yield: { pearl: 2, brass: 6, copper: 12, glass: 10 }, kelp: 4 },
};
export const ITEM_IDS = Object.keys(ITEMS);

export const LINES = {
  pier:   { name: 'Extend the Pier', costs: [18000, 300000, 3_600_000, 26_000_000] },
  reel:   { name: 'Reel', costs: [4800, 108000, 1_080_000, 8_400_000, 48_000_000], speed: [45, 58, 74, 92, 115, 140],
            levels: ['Cotton Reel', 'Bicycle Wheel', 'Kettle Winch', 'Capstan', 'Steam Winch'] },
  line:   { name: 'Line', costs: [8400, 180000, 1_920_000, 14_400_000, 72_000_000],
            strength: [1, 1.3, 1.7, 2.2, 2.8, 3.6],
            yards: [4000, 20000, 60000, 150000, 0], gold: [0, 0, 0, 0, 300],
            levels: ['Doubled String', 'Braided String', 'Waxed Cord', 'Plaited Hawser', 'Gold-Thread Leader'] },
  lots:   { name: 'Auction Lots', costs: [36000, 600000, 6_000_000, 36_000_000], depth: [1, 2.5, 6, 15, 40],
            levels: ['Chalkboard', 'Printed Catalogue', 'Telegraph Bids', 'Wireless Hour'] },
};
export const PIER_NAMES = ['stub', 'jetty', 'pier', 'long pier', 'breakwater'];
export const PIER_X = [330, 300, 268, 236, 204];   // where the pier ends: the line goes from here

// One-time upgrades. kind: 'odd' does very little. need: pier tier to show. mats: also costs stock
// from another town (paid through S.link), shown with the price.
export const UP = {
  souwester: { name: "Sou'wester", cost: 3000, kind: 'odd', need: 0,
               desc: 'A yellow oilskin hat, for the heron. It is not raining. Does nothing.' },
  ledger:    { name: 'Auction Ledger', cost: 7200, need: 0,
               desc: 'A damp notebook of every winning bid. Every lot gets a two-minute price chart, so you can sell at the top.' },
  bucket:    { name: 'Glass-Bottom Bucket', cost: 12000, need: 0,
               desc: 'Look through it and see what each glint is before you cast.' },
  net:       { name: 'Ripstop Net', cost: 26000, need: 0, mats: { ripstop: 300 },
               desc: 'A landing net sewn from Lowmarsh ripstop. Whatever comes up the harbour wall in it scrapes half as badly.' },
  rod:       { name: 'Bamboo Rod', cost: 24000, need: 0, mats: { bamboo: 400 },
               desc: 'Split Lowmarsh bamboo, whipped with string. Casts land closer to where you aim, and catch from a little further.' },
  kelpcart:  { name: 'Kelp Cart', cost: 40000, need: 1,
               desc: 'A donkey and a cart up the coast road. The kelp you haul up goes to Tumble Hill as mulch: while there is mulch, the earthworms clean twice as fast.' },
  forge:     { name: 'Harbour Forge', cost: 54000, need: 1,
               desc: 'A brazier on the quay. Melt the rust off: +50% iron from everything.' },
  postcard:  { name: 'Postcard Home', cost: 96000, kind: 'odd', need: 1,
               desc: 'A postcard of the harbour, for the flower on Tumble Hill. "Weather: fair. Wish you were here. You cannot be, you are rooted." Does nothing.' },
  sardines:  { name: 'Sardine Barrel', cost: 144000, need: 1,
               desc: 'A barrel of sardines at the end of the pier. Well-fed cormorants dive twice as often.' },
  bootpress: { name: 'Boot Press', cost: 264000, need: 1,
               desc: 'Flatten the wellingtons before they go to auction: +50% rubber from everything.' },
  magnet:    { name: 'Horseshoe Magnet', cost: 180000, need: 2,
               desc: 'Tied above the hook. Anything with iron in it is easier to hook: a much bigger target.' },
  gull:      { name: 'Gull Auctioneer', cost: 780000, need: 2,
               desc: 'A herring gull with a gavel. Every few seconds it sells the easy part of any lot that is at or above its usual price, and keeps going while you are away.' },
  coiler:    { name: 'Wire Coiler', cost: 960000, need: 2,
               desc: 'Strip the copper out of the kettles and pipes and wind it tight: +50% copper from everything.' },
  barometer: { name: 'Barometer', cost: 1_080_000, need: 2,
               desc: 'A brass barometer from a porthole frame. Weather comes in about half as often again.' },
  shanty:    { name: 'Shanty Songbook', cost: 600000, kind: 'odd', need: 2,
               desc: 'For the cormorants. They do not sing. They do look at the pictures. Does nothing.' },
  divingbell:{ name: 'Diving Bell', cost: 3_600_000, need: 3,
               desc: 'An upturned copper tub on a rope. The cormorants rest in it between dives: they dive twice as often again, and can bring up anchors.' },
  polish:    { name: 'Brass Polish', cost: 4_200_000, need: 3,
               desc: 'A tin of the good stuff. Polished brass fetches more bidders: +50% brass from everything.' },
  lighthouse:{ name: 'Tiny Lighthouse', cost: 3_000_000, kind: 'odd', need: 3,
               desc: 'A lighthouse for the end of the pier, knee-high to a heron. It warns no ships. Does nothing.' },
  plaque:    { name: 'Brass Plaque', cost: 2_400_000, kind: 'odd', need: 3,
               desc: '"Wilt Your Way to Wealth · Tanglewake Branch · Est. This Year." Screwed to the pier. Does nothing.' },
  oyster:    { name: 'Oyster Knife', cost: 14_400_000, need: 4,
               desc: 'The sea chests are crusted with oysters. Open them: +50% pearls from every chest.' },
  deckchairs:{ name: 'Forty Deck Chairs', cost: 10_800_000, kind: 'odd', need: 4,
               desc: 'Striped, in rows along the breakwater, for the seminar’s seaside session. Does nothing.' },
};
export const UP_IDS = Object.keys(UP);

export const EVENTS = {
  squall:  { name: 'Squall', secs: 30 },        // glints wash in three times as fast
  shoal:   { name: 'Mackerel Shoal', secs: 40 },// the cormorants dive twice as often
  slack:   { name: 'Slack Water', secs: 30 },   // tension builds half as fast
  rumour:  { name: 'Collector in Town', secs: 45 }, // one lot's price x1.8
  glut:    { name: 'Glut', secs: 45 },          // one lot's price x0.55
  regatta: { name: 'Regatta', secs: 15 },       // the kite club capsizes: six glints at once
};

// ---------- Market ----------
export const depthMult = S => LINES.lots.depth[S.lv.lots];
export const market = createMarket({ table: MATS, recover: RECOVER, depthMult: S => depthMult(S) });
export const { fair, price, depth, quote, sell } = market;

export function newState() {
  return {
    t: 0, cash: 0, earned: 0, sold: 0, catches: 0, snaps: 0, scrapes: 0, kelpSent: 0, yardsUsed: 0,
    tier: 0, lv: { line: 0, reel: 0, lots: 0 }, corm: 0, buoys: 0,
    up: {}, inv: Object.fromEntries(MAT_IDS.map(m => [m, 0])), kelp: 0, mk: market.newBook(),
    glints: [], spawn: 0, nextId: 1, cast: null, cormT: 0,
    ev: null, nextEv: 90, evN: 0, evCount: {}, lastEv: null,
    seen: [], show: null, ended: false, post: false, gullT: 0, histT: 0,
    lastSeen: Date.now(),
  };
}

// ---------- Derived numbers ----------
export const pierX = S => PIER_X[S.tier];
export const reach = S => [130, 165, 200, 225, 250][S.tier];   // how far out from the pier's end glints lie
export const strength = S => LINES.line.strength[S.lv.line];
export const reelSpeed = S => LINES.reel.speed[S.lv.reel];
export const hookR = (S, item) => (S.up.rod ? 14 : 11) * (item && S.up.magnet && ITEMS[item].yield.iron ? 1.6 : 1);
export const scatter = S => S.up.rod ? 4 : 9;
export const scrapeCost = S => S.up.net ? 0.2 : 0.4;     // grade lost per second in the red
export const spawnEvery = S => 6.5 * Math.pow(0.88, S.buoys) / (S.ev?.id === 'squall' ? 3 : 1);
export const glintCap = S => 3 + Math.floor(S.buoys / 2) + (S.ev?.id === 'regatta' ? 6 : 0);
export const cormEvery = S => 30 / (S.up.sardines ? 2 : 1) / (S.up.divingbell ? 2 : 1) / (S.ev?.id === 'shoal' ? 2 : 1); // seconds per dive, per cormorant
export const cormLift = S => 4 + 3 * S.tier + (S.up.divingbell ? 6 : 0); // heaviest thing a cormorant brings up
export const GLINT_LIFE = 45;      // seconds before the tide carries an unclaimed glint off
export const cormCost = S => Math.round(3000 * Math.pow(1.13, S.corm));
export const buoyCost = S => Math.round(1800 * Math.pow(1.24, S.buoys));
export const snapYards = S => 60 * (1 + S.lv.line);       // string lost with the hook when the line snaps
export const CHANDLER = 4;                                 // dollars a yard for shop line when you have no string
export const lineCostOf = (S, id) => LINES[id].costs[id === 'pier' ? S.tier : S.lv[id]];
export const lineMax = (S, id) => (id === 'pier' ? S.tier : S.lv[id]) >= LINES[id].costs.length;
export const lineMats = (S, id) => id === 'line' ? { string: LINES.line.yards[S.lv.line], gold: LINES.line.gold[S.lv.line] } : {};
export const unlockedMats = S => MAT_IDS.filter(m => MATS[m].tier <= S.tier);
export const yieldMult = (S, m) => (m === 'iron' && S.up.forge) || (m === 'rubber' && S.up.bootpress) || (m === 'copper' && S.up.coiler)
  || (m === 'brass' && S.up.polish) || (m === 'pearl' && S.up.oyster) ? 1.5 : 1;
export const evGap = S => (S.up.barometer ? 0.66 : 1) * (70 + R() * 50);
export const itemValue = (S, id) => Object.entries(ITEMS[id].yield).reduce((a, [m, q]) => a + q * yieldMult(S, m) * MATS[m].base, 0);

// Tension: holding raises it (heavier things, weaker line: faster); letting go eases it.
export const TENSION_UP = 0.16, TENSION_DOWN = 1.1, RED = 0.8;
export const tensionRate = (S, w) => TENSION_UP * w / strength(S) * (S.ev?.id === 'slack' ? 0.5 : 1);
// Reeling speed in px/s while holding: heavy things come up slower.
export const pullSpeed = (S, w) => reelSpeed(S) / (1 + w / (8 * strength(S)));

// ---------- Glints: salvage under the surface ----------
export function itemWeights(S) {
  const out = [];
  for (const k of ITEM_IDS) {
    const t = ITEMS[k].tier;
    if (t > S.tier) continue;
    out.push([k, t === S.tier ? 4 : t === S.tier - 1 ? 2.2 : 1]);
  }
  return out;
}
function placeGlint(S, type) {
  // Better things lie further out; the pier's reach grows with it.
  const lo = 40 + ITEMS[type].tier * 18, hi = Math.min(pierX(S) - 24, reach(S));
  const x = pierX(S) - Math.min(hi, lo + R() * (hi - lo));
  const y = WATER_TOP + 14 + R() * (WATER_BOT - WATER_TOP - 24);
  return { id: S.nextId++, type, x, y, age: 0 };
}
export function addGlint(S, type = pickWeighted(itemWeights(S))) {
  const g = placeGlint(S, type); S.glints.push(g); return g;
}

// ---------- Casting and reeling ----------
// Cast at (x, y): the hook lands near there (scatter) and catches the nearest glint within reach.
// Returns the cast: { x, y, hooked: glint|null, dist, tension, grade, scrape }.
export function castAt(S, x, y) {
  if (S.cast || S.ended && !S.post) return null;
  const a = R() * Math.PI * 2, r = R() * scatter(S);
  const hx = Math.min(pierX(S) - 20, x + Math.cos(a) * r), hy = Math.max(WATER_TOP + 4, Math.min(WATER_BOT, y + Math.sin(a) * r));
  let best = null, bd = Infinity;
  for (const g of S.glints) {
    const d = Math.hypot(g.x - hx, g.y - hy);
    if (d <= hookR(S, g.type) && d < bd) { best = g; bd = d; }
  }
  if (best) S.glints = S.glints.filter(g => g !== best);
  const item = best ? best.type : null;
  S.cast = { x: hx, y: hy, item, dist: pierX(S) - hx + (hy - WATER_TOP) * 0.5, tension: 0, grade: 1, t: 0 };
  return S.cast;
}
// One frame of reeling. Returns 'snap' | 'landed' | 'empty' | null.
export function reelStep(S, dt, holding) {
  const c = S.cast; if (!c) return null;
  c.t += dt;
  const w = c.item ? ITEMS[c.item].w : 0.3;
  if (holding) {
    c.tension += tensionRate(S, w) * dt;
    c.dist -= pullSpeed(S, w) * dt;
  } else {
    c.tension = Math.max(0, c.tension - TENSION_DOWN * dt);
    if (c.item) c.dist += 3 * dt;   // the current takes a little back
  }
  if (c.item && c.tension > RED) { c.grade = Math.max(0.3, c.grade - scrapeCost(S) * dt); c.scrapeT = (c.scrapeT || 0) + dt; }
  if (c.tension >= 1) return snap(S);
  if (c.dist <= 0) return c.item ? land(S) : (S.cast = null, 'empty');
  return null;
}
// A tug on the line (the page fires these at random; heavier things tug harder).
export function tug(S) { const c = S.cast; if (!c?.item) return 0; const k = Math.min(0.25, 0.06 * Math.sqrt(ITEMS[c.item].w) / strength(S) * (0.6 + R() * 0.8)); c.tension += k; return k; }
export const tugEvery = (S, item) => 3.5 / Math.sqrt(ITEMS[item].w);
function snap(S) {
  const c = S.cast;
  S.snaps++;
  const yards = snapYards(S);
  if (S.link?.take('string', yards)) S.yardsUsed += yards;
  else S.cash = Math.max(0, S.cash - yards * CHANDLER);
  if (c.item) S.glints.push(placeGlint(S, c.item));    // it sinks back, and glints again
  S.cast = null;
  return 'snap';
}
function land(S) {
  const c = S.cast, got = {};
  for (const [m, q] of Object.entries(ITEMS[c.item].yield)) { const n = q * yieldMult(S, m) * c.grade; S.inv[m] += n; got[m] = n; }
  S.kelp += ITEMS[c.item].kelp;
  if (c.grade < 0.999) S.scrapes++;
  S.catches++;
  S.cast = null;
  S.lastCatch = { item: c.item, grade: c.grade, got };
  return 'landed';
}

// ---------- Cormorants: automation ----------
// Each brings up something it can lift, now and then, at full grade (they're very careful).
// They take glints off the water like you do (whatever they can lift, the oldest first), so they
// compete with you for the light things and leave you the heavy ones.
export function cormWeights(S) { return itemWeights(S).filter(([k]) => ITEMS[k].w <= cormLift(S)); }
export function cormDive(S) {
  let gi = -1;
  for (let i = 0; i < S.glints.length; i++) if (ITEMS[S.glints[i].type].w <= cormLift(S) && !S.glints[i].taken) { gi = i; break; }
  if (gi < 0) return null;
  const type = S.glints[gi].type; S.glints.splice(gi, 1);
  for (const [m, q] of Object.entries(ITEMS[type].yield)) S.inv[m] += q * yieldMult(S, m);
  S.kelp += ITEMS[type].kelp; S.catches++; S.dives = (S.dives || 0) + 1;
  return type;
}

// ---------- Time ----------
// One tick: glints wash in, cormorants dive, the auction drifts and recovers, the gull sells,
// weather comes and goes. The page reels (reelStep) itself.
export function step(S, dt) {
  const out = { glints: 0, dives: [], gull: null, ev: null };
  if (S.ended && !S.post) return out;
  S.t += dt;
  if (!S.show) {
    S.spawn += dt;
    const every = spawnEvery(S);
    while (S.spawn >= every) {
      S.spawn -= every;
      if (S.glints.length < glintCap(S)) { addGlint(S); out.glints++; } else S.spawn = 0;
    }
    for (const g of S.glints) g.age += dt;
    if (S.glints.some(g => g.age > GLINT_LIFE)) S.glints = S.glints.filter(g => g.age <= GLINT_LIFE);
  }
  if (S.corm && !S.show) {
    S.cormT = Math.min(S.cormT + dt * S.corm / cormEvery(S), Math.max(1, S.corm / 4));
    while (S.cormT >= 1) { const d = cormDive(S); if (!d) break; S.cormT -= 1; out.dives.push(d); }
  }
  market.step(S, dt);
  if (S.up.gull) {
    S.gullT += dt;
    if (S.gullT >= 4) {
      S.gullT = 0; const sold = [];
      for (const m of unlockedMats(S)) {
        if (S.inv[m] <= 0 || fair(S, m) < MATS[m].base * 0.98) continue;
        const q = Math.min(S.inv[m], market.headroom(S, m, 0.75));
        if (q > 0.05) sold.push([m, q, sell(S, m, q)]);
      }
      if (sold.length) out.gull = sold;
    }
  }
  if (S.ev) {
    if (S.t >= S.ev.until) { endEvent(S); out.ev = 'end'; }
  } else if (!S.show && S.t >= S.nextEv) { startEvent(S); out.ev = 'start'; }
  return out;
}

export function eventPool(S) {
  const p = ['squall', 'slack', 'rumour'];
  if (S.corm > 0) p.push('shoal');
  if (S.tier >= 1) p.push('glut');
  if (S.catches >= 25) p.push('regatta');
  return p;
}
export function startEvent(S, id) {
  const pool = eventPool(S);
  if (!id) {
    const opts = pool.filter(e => e !== S.lastEv);
    id = !S.evCount.regatta && pool.includes('regatta') && S.evN >= 2 ? 'regatta' : opts[Math.floor(R() * opts.length)];
  }
  const mats = unlockedMats(S);
  const ev = { id, until: S.t + EVENTS[id].secs, mat: null };
  if (id === 'rumour' || id === 'glut') { ev.mat = mats[Math.floor(R() * mats.length)]; S.mk[ev.mat].shock = id === 'rumour' ? 1.8 : 0.55; }
  S.ev = ev;
  if (id === 'regatta') for (let i = 0; i < 6 && S.glints.length < glintCap(S); i++) addGlint(S);
  S.evN++; S.evCount[id] = (S.evCount[id] || 0) + 1; S.lastEv = id;
  return ev;
}
export function endEvent(S) {
  if (S.ev?.mat) S.mk[S.ev.mat].shock = 1;
  S.ev = null; S.nextEv = S.t + evGap(S);
}

// ---------- Buying ----------
const hasMats = (S, mats = {}) => Object.entries(mats).every(([m, q]) => !q || (S.link?.has(m, q) ?? false));
const takeMats = (S, mats = {}) => { for (const [m, q] of Object.entries(mats)) if (q) S.link.take(m, q); };
export const shown = (S, id) => UP[id].need <= S.tier;
export function items(S) { return UP_IDS.filter(id => !S.up[id] && shown(S, id)).map(id => ({ id, ...UP[id] })); }
export function bought(S) { return UP_IDS.filter(id => S.up[id]).map(id => ({ id, ...UP[id] })); }
export const canAfford = (S, cost, mats) => S.cash >= cost && hasMats(S, mats);
export function buy(S, id) {
  const u = UP[id]; if (!u || S.up[id] || !shown(S, id) || !canAfford(S, u.cost, u.mats)) return false;
  S.cash -= u.cost; takeMats(S, u.mats); S.up[id] = 1; return true;
}
export function buyLine(S, id) {
  if (lineMax(S, id)) return false;
  const c = lineCostOf(S, id), mats = lineMats(S, id);
  if (!canAfford(S, c, mats)) return false;
  S.cash -= c; takeMats(S, mats);
  if (id === 'pier') S.tier++; else S.lv[id]++;
  return true;
}
export function buyCorm(S) { const c = cormCost(S); if (S.cash < c) return false; S.cash -= c; S.corm++; return true; }
export function buyBuoy(S) { const c = buoyCost(S); if (S.cash < c) return false; S.cash -= c; S.buoys++; return true; }
export const cormOpen = S => S.catches >= 4 || S.corm > 0;
export const buoyOpen = S => S.catches >= 2 || S.buoys > 0;

// ---------- The finale: something enormous on the line ----------
export const ready = S => S.earned >= GOAL && S.tier >= 4 && !S.show && !S.ended;
// It's heavy to pull (pull) but the breakwater hawser takes the strain, so tension builds like an
// ordinary heavy catch (w) until it surges. About half a minute of holding at full gear.
export const LEVIATHAN = { w: 8, pull: 30, dist: 1800 };
export function startShowdown(S) {
  S.cast = null;
  S.show = { dist: LEVIATHAN.dist, tension: 0, grade: 1, t: 0, item: 'leviathan' };
  S.ev && endEvent(S);
  return S.show;
}
// The showdown reels like any catch, but with surges: the page calls this each frame.
export function showStep(S, dt, holding, surge = 1) {
  const c = S.show; if (!c) return null;
  c.t += dt;
  const w = LEVIATHAN.w * surge;
  if (holding) { c.tension += tensionRate(S, w) * dt; c.dist -= pullSpeed(S, LEVIATHAN.pull) * dt; }
  else { c.tension = Math.max(0, c.tension - TENSION_DOWN * dt); c.dist = Math.min(LEVIATHAN.dist, c.dist + 6 * dt * surge); }
  if (c.tension > RED) c.grade = Math.max(0.3, c.grade - scrapeCost(S) * 0.4 * dt);
  if (c.tension >= 1) { c.tension = 0.2; c.dist = Math.min(LEVIATHAN.dist, c.dist + 120); S.snaps++; return 'slip'; } // it doesn't snap: the hawser holds, the winch slips
  if (c.dist <= 0) return 'landed';
  return null;
}

// ---------- Time away ----------
// The cormorants keep diving for up to two hours, and the auction sells what they bring up: half the
// usual price, or three quarters through the gull. About a thirtieth of an attended harbour, like Lowmarsh.
export const AWAY_CAP = 2 * 3600, AWAY_SHARE = 0.02;
export function cormRates(S) {
  const w = cormWeights(S), tot = w.reduce((a, [, v]) => a + v, 0) || 1;
  const per = Object.fromEntries(MAT_IDS.map(m => [m, 0])); let kelp = 0;
  const calm = { ...S, ev: null };
  const dps = Math.min(S.corm / cormEvery(calm), 1 / spawnEvery(calm));
  for (const [k, v] of w) {
    for (const [m, q] of Object.entries(ITEMS[k].yield)) per[m] += dps * q * yieldMult(S, m) * v / tot;
    kelp += dps * ITEMS[k].kelp * v / tot;
  }
  return { dps, per, kelp };
}
export function offline(S, secs) {
  secs = Math.min(secs, AWAY_CAP);
  if (secs < 60 || (S.ended && !S.post) || S.show || !S.corm) return null;
  const { dps, per, kelp } = cormRates(S);
  const cut = S.up.gull ? 0.75 : 0.5;
  let cash = 0;
  for (const m of MAT_IDS) cash += Math.min(per[m] * secs, market.awayCapacity(S, m, secs)) * AWAY_SHARE * MATS[m].base * cut;
  const n = Math.floor(dps * secs * AWAY_SHARE);
  S.catches += n; S.cash += cash; S.earned += cash; S.sold += cash; S.kelp += kelp * secs * AWAY_SHARE;
  S.glints.length = 0; for (let i = 0; i < glintCap(S); i++) addGlint(S);
  for (const m of MAT_IDS) S.mk[m].sat = 1;
  return { secs, catches: n, cash };
}
