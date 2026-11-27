// The world: the coast road, the towns the player knows, which town they're in, each business's own
// state (its own money), milestones reached, letters, and standing arrangements between businesses.
//
// Rules this module keeps:
//   - Each business owns its finances. There's no shared wallet and no player wealth.
//   - Reaching a business's milestone is the prestige: a letter arrives and a new town opens up along
//     the coast. Nothing resets. Visited towns stay on the road and can be revisited.
//   - Towns the player isn't in keep running on their own automation, by their own rules.
//   - Time away (the page closed) runs each town's own offline rules.
import { TOWNS, TOWN_IDS, FIRST } from './towns.mjs';
import { LINKS, LINK_IDS, stepLinks } from './links.mjs';
import { LETTERS } from './text/letters.mjs';

export const VERSION = 3;

export function newWorld() {
  return {
    v: VERSION,
    at: FIRST,                 // the town on screen
    known: [FIRST],            // towns on the road, in the order they opened up
    milestones: {},            // town -> when its business reached its milestone
    letters: [],               // { id, at, read }
    links: {},                 // arrangement -> { state: 'offered' | 'on' | 'off', buf, moved, paid }
    lastSeen: Date.now(),
    towns: { [FIRST]: TOWNS[FIRST].create() },
  };
}

// Merge a saved business over a fresh one, so new fields get defaults and old saves keep working.
export function loadTown(id, got = {}) {
  const E = TOWNS[id].E;
  const S = Object.assign(TOWNS[id].create(), got);
  const fresh = E.newState();
  if (fresh.lv) S.lv = Object.assign(fresh.lv, got.lv || {});
  if (fresh.inv) S.inv = Object.assign(fresh.inv, got.inv || {});
  S.up = Object.assign({}, got.up || {});
  if (E.market?.loadBook) S.mk = E.market.loadBook(got.mk);
  if (typeof S.cash !== 'number' || !isFinite(S.cash)) S.cash = 0;
  delete S.boost; delete S.link;   // runtime only: arrangements set boosts each tick
  return S;
}

// ---------- Loading, with migrations ----------
// v0: Incremendle's original game (one hill).
// v1: milestone 1, the coast with one shared wallet (towns, cash, open, at).
// v2: milestone 2, the fictional computer (apps, installed, available, completed, focus).
// The fictional computer's other games (tinspar, pearlwick, cove) are out of scope for now: their
// saves are set aside under `shelved`, not deleted.
export function migrate(got) {
  if (!got || typeof got !== 'object') return null;
  if (got.v === VERSION) return got;
  const W = newWorld();
  if (got.towns == null && got.apps == null && got.mk && got.kites != null) {          // v0
    W.towns.lowmarsh = got;
    W.lastSeen = got.lastSeen || Date.now();
    W.migratedFrom = 0;
    return W;
  }
  if (got.v === 2 || got.apps) {                                                        // v2
    W.towns.lowmarsh = got.apps?.wilt || W.towns.lowmarsh;
    if (got.installed?.includes('tanglewake') || got.available?.includes('tanglewake')) {
      W.known.push('tanglewake');
      if (got.apps?.tanglewake) W.towns.tanglewake = got.apps.tanglewake;
      W.letters.push({ id: 'invite:tanglewake', at: Date.now(), read: true });
    }
    for (const id of ['wilt', 'tanglewake']) if (got.completed?.[id]) W.milestones[id === 'wilt' ? 'lowmarsh' : id] = got.completed[id];
    const shelved = {};
    for (const id of ['tinspar', 'pearlwick', 'cove']) if (got.apps?.[id]) shelved[id] = got.apps[id];
    if (Object.keys(shelved).length) W.shelved = shelved;
    W.at = got.focus === 'tanglewake' && W.known.includes('tanglewake') ? 'tanglewake' : 'lowmarsh';
    W.lastSeen = got.lastSeen || Date.now();
    W.migratedFrom = 2;
    return W;
  }
  if (got.towns) {                                                                      // v1
    const lm = got.towns.lowmarsh || {}, tw = got.towns.tanglewake;
    const wallet = Math.max(0, Number(got.cash) || 0);
    const eL = Math.max(0, lm.earned || 0), eT = Math.max(0, tw?.earned || 0);
    const shareT = tw ? (eL + eT > 0 ? eT / (eL + eT) : 0.5) : 0;   // no record of who earned which unspent dollar
    W.towns.lowmarsh = { ...lm, cash: wallet * (1 - shareT) };
    if (tw || got.open?.includes('tanglewake')) {
      W.known.push('tanglewake');
      W.towns.tanglewake = { ...(tw || TOWNS.tanglewake.create()), cash: wallet * shareT };
      W.letters.push({ id: 'invite:tanglewake', at: Date.now(), read: true });
    }
    W.at = got.at === 'tanglewake' && W.known.includes('tanglewake') ? 'tanglewake' : 'lowmarsh';
    W.lastSeen = got.lastSeen || Date.now();
    W.migratedFrom = 1;
    return W;
  }
  return null;
}

export function loadWorld(raw) {
  let got = null;
  try { got = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null; } catch (e) { got = null; }
  const W = Object.assign(newWorld(), migrate(got) || {});
  W.known = (W.known || [FIRST]).filter(id => TOWNS[id]);
  if (!W.known.includes(FIRST)) W.known.unshift(FIRST);
  W.milestones ||= {}; W.letters ||= []; W.links ||= {};
  const towns = {};
  for (const id of W.known) towns[id] = loadTown(id, W.towns?.[id]);
  W.towns = towns;
  if (!W.known.includes(W.at)) W.at = FIRST;
  for (const id of LINK_IDS) if (W.links[id]) W.links[id].buf ||= 0;
  // A save can predate a rule: any milestone reached opens what it opens.
  for (const id of W.known) if (TOWNS[id].milestone(W.towns[id])) reachMilestone(W, id);
  return W;
}
export function saveWorld(W) {
  W.lastSeen = Date.now();
  return JSON.stringify(W, (k, v) => (k === 'boost' ? undefined : v));
}

// ---------- Progression ----------
// A letter arrives (once). Returns it, or null if it already came.
export function deliver(W, id) {
  if (!LETTERS[id] || W.letters.some(l => l.id === id)) return null;
  const letter = { id, at: Date.now(), read: false };
  W.letters.push(letter);
  const L = LETTERS[id];
  if (L.reveals && !W.known.includes(L.reveals)) { W.known.push(L.reveals); W.towns[L.reveals] ||= TOWNS[L.reveals].create(); }
  if (L.offer && !W.links[L.offer]) W.links[L.offer] = { state: 'offered', buf: 0 };
  return letter;
}
// A business reached its milestone: remember when, and send what it opens up.
export function reachMilestone(W, id) {
  const sent = [];
  if (!W.milestones[id]) W.milestones[id] = Date.now();
  const next = TOWNS[id].opens;
  if (next) { const l = deliver(W, 'invite:' + next); if (l) sent.push(l); }
  if (id === 'tanglewake') { const l = deliver(W, 'postcard:engine'); if (l) sent.push(l); }
  return sent;
}
export const markRead = (W, id) => { const l = W.letters.find(x => x.id === id); if (l) l.read = true; };
export const unread = W => W.letters.filter(l => !l.read);
export const isKnown = (W, id) => W.known.includes(id);
export function travel(W, id) { if (!isKnown(W, id)) return false; W.at = id; return true; }
// Agree to an arrangement (or stop / restart it).
export function setLink(W, id, on) {
  const st = W.links[id]; if (!st) return false;
  st.state = on ? 'on' : 'off';
  if (!on) LINKS[id].effect(W, false);
  return true;
}

// ---------- Time ----------
// Every known business except the one on screen runs its automation; arrangements move goods; milestones
// and offers are noticed. Returns { [town]: events, letters: [new letters], links: {moved} }.
export function tick(W, dt, active = W.at) {
  const out = { letters: [] };
  for (const id of W.known) {
    const S = W.towns[id];
    if (id !== active) out[id] = TOWNS[id].background(S, dt);
    if (!W.milestones[id] && TOWNS[id].milestone(S)) out.letters.push(...reachMilestone(W, id));
  }
  for (const id of LINK_IDS) {
    const L = LINKS[id];
    if (!W.links[id] && isKnown(W, L.from) && isKnown(W, L.to) && L.ready(W)) { const l = deliver(W, L.letter); if (l) out.letters.push(l); }
  }
  out.links = stepLinks(W, dt);
  return out;
}
// Time away: each business's own offline rules. Arrangements wait for the player's return.
export function away(W, secs) {
  const got = {};
  for (const id of W.known) got[id] = TOWNS[id].E.offline(W.towns[id], secs);
  return got;
}
