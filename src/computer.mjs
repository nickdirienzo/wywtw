// The computer: which games are installed, which are waiting to be installed, which are finished, which
// one is open, and every game's own save. This is the player's meta-progression.
//
// Rules this module keeps:
//   - Every game owns its economy. No shared wallet: a game's money is its protagonist's.
//   - Finishing a game is the prestige: it makes the next game available to install (a disk turns up).
//     Nothing resets, nothing multiplies. Finished games stay installed and can be reopened.
//   - Installed games that aren't open keep running on their own automation, by their own rules.
//   - Time away (the page closed) runs each installed game's own offline rules.
import { APPS, APP_IDS, FIRST_APP } from './apps.mjs';

export const VERSION = 2;

export function newComputer() {
  return {
    v: VERSION,
    installed: [FIRST_APP],   // in the order they were installed (the desktop's order)
    available: [],            // found but not installed yet: a disk on the desktop
    completed: {},            // id -> when it was finished
    focus: null,              // the open game, or null for the desktop
    lastSeen: Date.now(),
    apps: { [FIRST_APP]: APPS[FIRST_APP].create() },
  };
}

// Merge a saved game over a fresh one, so new fields get defaults and old saves keep working.
export function loadApp(id, got = {}) {
  const E = APPS[id].E;
  const S = Object.assign(APPS[id].create(), got);
  const fresh = E.newState();
  // Nested records get merged so new fields get defaults (games that have them).
  if (fresh.lv) S.lv = Object.assign(fresh.lv, got.lv || {});
  if (fresh.inv) S.inv = Object.assign(fresh.inv, got.inv || {});
  S.up = Object.assign({}, got.up || {});
  if (E.market?.loadBook) S.mk = E.market.loadBook(got.mk);
  if (typeof S.cash !== 'number' || !isFinite(S.cash)) S.cash = 0;
  return S;
}

// ---------- Loading, with migrations ----------
// v0: a save of Incremendle's original game (one hill, its own cash).
// v1: milestone 1's coast (towns: { lowmarsh, tanglewake }, one shared wallet W.cash, travel via W.open/W.at,
//     kelp mulch W.mulch). The shared wallet is split between the games in proportion to what each had
//     earned (there's no record of who earned which dollar still unspent); mulch is dropped (the games no
//     longer feed each other); an opened coast road means the fishing game was installed.
export function migrate(got) {
  if (!got || typeof got !== 'object') return newComputer();
  if (got.v === VERSION) return got;
  const C = newComputer();
  if (got.towns == null && got.mk && got.kites != null) {          // v0
    C.apps.wilt = got;
    if (got.ended) markComplete(C, 'wilt');
    C.lastSeen = got.lastSeen || Date.now();
    C.migratedFrom = 0;
    return C;
  }
  if (got.towns) {                                                 // v1
    const lm = got.towns.lowmarsh || {}, tw = got.towns.tanglewake;
    const wallet = Math.max(0, Number(got.cash) || 0);
    const eL = Math.max(0, lm.earned || 0), eT = Math.max(0, tw?.earned || 0);
    const shareT = tw ? (eL + eT > 0 ? eT / (eL + eT) : 0.5) : 0;
    C.apps.wilt = { ...lm, cash: wallet * (1 - shareT) };
    if (lm.ended) markComplete(C, 'wilt');
    if (tw || got.open?.includes('tanglewake')) {
      C.apps.tanglewake = { ...(tw || APPS.tanglewake.create()), cash: wallet * shareT };
      C.available = C.available.filter(id => id !== 'tanglewake');
      if (!C.installed.includes('tanglewake')) C.installed.push('tanglewake');
      if (tw?.ended) markComplete(C, 'tanglewake');
    }
    C.focus = got.at === 'tanglewake' && C.installed.includes('tanglewake') ? 'tanglewake' : 'wilt';
    C.lastSeen = got.lastSeen || Date.now();
    C.migratedFrom = 1;
    return C;
  }
  return C;
}

export function loadComputer(raw) {
  let got = null;
  try { got = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null; } catch (e) { got = null; }
  const C = Object.assign(newComputer(), migrate(got));
  C.installed = C.installed.filter(id => APPS[id]);
  if (!C.installed.includes(FIRST_APP)) C.installed.unshift(FIRST_APP);
  C.available = (C.available || []).filter(id => APPS[id] && !C.installed.includes(id));
  C.completed = C.completed || {};
  const apps = {};
  for (const id of C.installed) apps[id] = loadApp(id, C.apps?.[id]);
  C.apps = apps;
  if (C.focus && !C.installed.includes(C.focus)) C.focus = null;
  // A save can predate a rule: anything finished unlocks what it unlocks.
  for (const id of C.installed) if (APPS[id].complete(C.apps[id])) markComplete(C, id);
  return C;
}

export function saveComputer(C) {
  C.lastSeen = Date.now();
  return JSON.stringify(C);
}

// ---------- Progression ----------
// Finishing a game: remember when, and make what it unlocks available (once).
export function markComplete(C, id) {
  if (!C.completed[id]) C.completed[id] = Date.now();
  const next = APPS[id]?.unlocks;
  if (next && !C.installed.includes(next) && !C.available.includes(next)) { C.available.push(next); return next; }
  return null;
}
export function install(C, id) {
  if (!APPS[id] || C.installed.includes(id) || !C.available.includes(id)) return false;
  C.available = C.available.filter(x => x !== id);
  C.installed.push(id);
  C.apps[id] = C.apps[id] ? loadApp(id, C.apps[id]) : APPS[id].create();
  return true;
}
export const isInstalled = (C, id) => C.installed.includes(id);
export function launch(C, id) { if (!isInstalled(C, id)) return false; C.focus = id; return true; }
export function closeApp(C) { C.focus = null; }

// ---------- Time ----------
// Every installed game except the open one runs on its own automation. Returns what happened, and any
// game newly finished this tick ({ completed: [id], unlocked: [id] }).
export function tick(C, dt, active = C.focus) {
  const out = { completed: [], unlocked: [] };
  for (const id of C.installed) {
    const S = C.apps[id];
    if (id !== active) out[id] = APPS[id].background(S, dt);
    if (!C.completed[id] && APPS[id].complete(S)) {
      out.completed.push(id);
      const next = markComplete(C, id);
      if (next) out.unlocked.push(next);
    }
  }
  return out;
}
// Time away: each game's own offline rules.
export function away(C, secs) {
  const got = {};
  for (const id of C.installed) got[id] = APPS[id].E.offline(C.apps[id], secs);
  return got;
}

export const earned = (C, id) => C.apps[id]?.earned || 0;
