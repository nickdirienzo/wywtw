// The coast: the towns, one wallet, the road between them, and what each town does for the others.
//
// Each town keeps its own state (its own economy module's newState), saved under world.towns[id].
// What's shared:
//   - Wealth. Every town's S.cash is the world's wallet (an accessor, not saved per town). Each town
//     still counts its own S.earned, which drives its own goal.
//   - Stock. A town can draw on another town's inventory through S.link (Tanglewake's line is made
//     of Lowmarsh string; its rod of bamboo, its net of ripstop, its best leader of gold thread).
//   - Mulch. Kelp hauled up in Tanglewake goes up the coast road (once the Kelp Cart is bought) and
//     feeds the Lowmarsh worms: twice as fast while there's mulch.
// Towns you're not looking at keep running on their automation (worms and the magpie, cormorants
// and the gull). Time away (tab closed) uses each town's own offline().
import * as L from './towns/lowmarsh/economy.mjs';
import * as T from './towns/tanglewake/economy.mjs';

export const VERSION = 1;
export const TOWNS = {
  lowmarsh:   { id: 'lowmarsh', name: 'Lowmarsh', place: 'Tumble Hill', E: L },
  tanglewake: { id: 'tanglewake', name: 'Tanglewake', place: 'the harbour', E: T },
};
export const ROAD = ['lowmarsh', 'tanglewake', 'tinspar', 'pearlwick'];   // the coast road, in order
export const COMING = { tinspar: 'Tinspar', pearlwick: 'Pearlwick' };    // not built yet

export const MULCH_PER_WORM = 0.04;   // kelp a worm works through per second while it's mulched

export function newWorld() {
  return { v: VERSION, cash: 0, at: 'lowmarsh', open: ['lowmarsh'], mulch: 0, lastSeen: Date.now(),
    towns: { lowmarsh: L.newState(), tanglewake: null } };
}

// Merge a saved town over a fresh one, so new fields get defaults and old saves keep working.
export function loadTown(E, got = {}) {
  const S = Object.assign(E.newState(), got);
  const fresh = E.newState();
  S.lv = Object.assign(fresh.lv, got.lv || {});
  S.inv = Object.assign(fresh.inv, got.inv || {});
  S.up = Object.assign({}, got.up || {});
  S.mk = E.market.loadBook(got.mk);
  return S;
}

export function loadWorld(raw) {
  const W = newWorld();
  if (!raw) return attach(W);
  const got = typeof raw === 'string' ? JSON.parse(raw) : raw;
  // An Incremendle save of the original game (one town, its own cash): carry it over.
  if (got && got.towns == null && got.mk && got.kites != null) {
    W.cash = got.cash || 0;
    W.towns.lowmarsh = loadTown(L, got);
    W.lastSeen = got.lastSeen || Date.now();
    if (W.towns.lowmarsh.ended) openRoad(W);
    return attach(W);
  }
  Object.assign(W, got, { towns: {} });
  W.towns.lowmarsh = loadTown(L, got.towns?.lowmarsh);
  W.towns.tanglewake = got.towns?.tanglewake ? loadTown(T, got.towns.tanglewake) : null;
  if (!W.open.includes(W.at)) W.at = 'lowmarsh';
  return attach(W);
}

export function saveWorld(W) {
  W.lastSeen = Date.now();
  const out = { ...W, towns: {} };
  for (const [id, S] of Object.entries(W.towns)) {
    if (!S) { out.towns[id] = null; continue; }
    const { link, boost, ...rest } = S;  // runtime only
    out.towns[id] = rest;
  }
  return JSON.stringify(out);
}

// Wire up the shared wallet and the links between towns. Idempotent.
export function attach(W) {
  for (const S of Object.values(W.towns)) {
    if (!S) continue;
    if ('cash' in S && !Object.getOwnPropertyDescriptor(S, 'cash').get) { W.cash += S.cash; delete S.cash; }
    Object.defineProperty(S, 'cash', { get: () => W.cash, set: v => { W.cash = v; }, enumerable: false, configurable: true });
  }
  const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  if (tw) {
    tw.link = {
      has: (m, q) => m in lm.inv && lm.inv[m] >= q,
      take: (m, q) => { if (!(m in lm.inv) || lm.inv[m] < q) return false; lm.inv[m] -= q; return true; },
      stock: m => lm.inv[m] || 0,
    };
  }
  lm.boost = { worms: W.mulch > 0 ? 2 : 1 };
  return W;
}

// After the Tremendous: the Kite Club says "same again next year?", Tumble Hill keeps going, and the
// coast road opens to Tanglewake.
export function openRoad(W) {
  if (!W.towns.tanglewake) {
    W.towns.tanglewake = T.newState();
    for (let i = 0; i < 3; i++) T.addGlint(W.towns.tanglewake);
  }
  if (!W.open.includes('tanglewake')) W.open.push('tanglewake');
  W.towns.lowmarsh.post = true;
  return attach(W);
}
export const canTravel = (W, id) => W.open.includes(id);
export function travel(W, id) { if (!canTravel(W, id)) return false; W.at = id; return true; }

// The world's tick, for the towns the page isn't driving. `active` is the town on screen (its page
// does the hands-on part and calls its own step), or null in a headless sim that drives everything.
// Returns per-town events for the page: { lowmarsh: { recycled, magpie }, tanglewake: { dives, gull } }.
export function tick(W, dt, active = W.at) {
  const out = {};
  const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  if (active !== 'lowmarsh' && (!lm.ended || lm.post)) out.lowmarsh = background.lowmarsh(lm, dt);
  if (tw && active !== 'tanglewake') out.tanglewake = background.tanglewake(tw, dt);
  mulchStep(W, dt);
  return out;
}
// Kelp up the coast road, and the worms working through it.
export function mulchStep(W, dt) {
  const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  if (tw?.up.kelpcart && tw.kelp > 0) { W.mulch += tw.kelp; tw.kelpSent += tw.kelp; tw.kelp = 0; }
  if (W.mulch > 0 && lm.wormN) W.mulch = Math.max(0, W.mulch - lm.wormN * MULCH_PER_WORM * dt);
  lm.boost = lm.boost || {};
  lm.boost.worms = W.mulch > 0 ? 2 : 1;
}

// What a town does with nobody minding it: its automation and nothing else.
export const background = {
  lowmarsh(S, dt) {
    const o = L.step(S, dt, { worms: true });
    let recycled = 0;
    if (!S.cur) L.nextKite(S);
    if (S.cur && S.cur.clean >= L.DONE) { L.recycle(S); recycled++; L.nextKite(S); }
    return { recycled, magpie: o.magpie, ev: o.ev };
  },
  tanglewake(S, dt) {
    if (S.cast) S.cast = null;  // nobody holding the rod: the line goes slack and the hook comes home
    return T.step(S, dt);
  },
};

// Time away: each town's own offline rules, plus mulch for the cart's worth of kelp.
export function away(W, secs) {
  const got = {};
  for (const [id, S] of Object.entries(W.towns)) if (S) got[id] = TOWNS[id].E.offline(S, secs);
  mulchStep(W, 0);
  return got;
}

export const earnedAll = W => Object.values(W.towns).reduce((a, S) => a + (S ? S.earned : 0), 0);
