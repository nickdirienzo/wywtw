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
import { PROJECTS, pace, settled, stepCommunity, awaySettled, sellUnattended } from './community.mjs';

export const VERSION = 3;

export function newWorld() {
  return {
    v: VERSION,
    at: FIRST,                 // the town on screen
    known: [FIRST],            // towns on the road, in the order they opened up
    milestones: {},            // town -> when its business reached its milestone
    letters: [],               // { id, at, read }
    links: {},                 // arrangement -> { state: 'offered' | 'on' | 'off', buf, moved, paid }
    community: {},             // town -> its projects: { i, paid, got, spent, done: [{ id, at }] } (src/community.mjs)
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

// ---------- Loading ----------
// The only older save it reads is Incremendle's original game (one hill), which becomes Lowmarsh.
export function migrate(got) {
  if (!got || typeof got !== 'object') return null;
  if (got.v === VERSION) return got;
  if (got.towns == null && got.mk && got.kites != null) {
    const W = newWorld();
    W.towns.lowmarsh = got;
    W.lastSeen = got.lastSeen || Date.now();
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
  W.milestones ||= {}; W.letters ||= []; W.links ||= {}; W.community ||= {};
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
    if (id !== active) out[id] = TOWNS[id].background(S, dt * pace(W, id));   // a finished business ticks over at a steady pace
    if (!W.milestones[id] && TOWNS[id].milestone(S)) out.letters.push(...reachMilestone(W, id));
  }
  for (const id of LINK_IDS) {
    const L = LINKS[id];
    if (!W.links[id] && isKnown(W, L.from) && isKnown(W, L.to) && L.ready(W)) { const l = deliver(W, L.letter); if (l) out.letters.push(l); }
  }
  out.links = stepLinks(W, dt);
  out.community = community(W, active, out.letters, dt);
  return out;
}
// A finished business puts its surplus into its town; a letter says when something starts or is built.
function community(W, active, letters, dt = 0) {
  // every few (settled-pace) seconds, a finished proprietor sells what's in stock
  W.sellT = (W.sellT || 0) + dt;
  if (W.sellT >= 4) { W.sellT = 0; for (const id of W.known) if (id !== active) sellUnattended(W, id); }
  const c = stepCommunity(W, active);
  for (const s of c.started) { const l = deliver(W, 'community:' + s.town); if (l) letters.push(l); }
  for (const d of c.done) { const l = deliver(W, 'built:' + d.project); if (l) letters.push(l); }
  return c;
}
// Time away: each business's own offline rules. A finished business with projects carries on as it
// does when the player is in another town, so nothing is missed by closing the game. Arrangements
// wait for the player's return. Letters that came while away are in the post (unread).
export function away(W, secs) {
  const got = {}, letters = [];
  for (const id of W.known) {
    if (PROJECTS[id] && settled(W, id)) got[id] = awaySettled(W, id, secs, () => community(W, null, letters));
    else got[id] = TOWNS[id].E.offline(W.towns[id], secs);
  }
  community(W, null, letters);
  return got;
}
