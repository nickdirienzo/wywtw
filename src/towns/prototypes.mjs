// Provisional towns, prototyped under the previous direction (docs/revision-audit.md): Tinspar,
// Pearlwick and the cove. They are NOT on the coast road and not reachable in the game. This registry
// keeps their headless tests running, as reference for when those towns are designed again.
import * as Scrap from './tinspar/economy.mjs';
import * as Polish from './pearlwick/economy.mjs';
import * as Sink from './cove/economy.mjs';

const entry = E => ({ E, create: () => E.newState(), complete: S => !!S.ended, background: (S, dt) => E.step(S, dt, { background: true }) });
export const PROTOTYPES = { tinspar: entry(Scrap), pearlwick: entry(Polish), cove: entry(Sink) };

// A save round-trip, the way the world loads a town: merged over a fresh state.
export function loadPrototype(id, got = {}) {
  const { E } = PROTOTYPES[id], S = Object.assign(E.newState(), got), fresh = E.newState();
  if (fresh.lv) S.lv = Object.assign(fresh.lv, got.lv || {});
  if (fresh.inv) S.inv = Object.assign(fresh.inv, got.inv || {});
  S.up = Object.assign({}, got.up || {});
  if (E.market?.loadBook) S.mk = E.market.loadBook(got.mk);
  return S;
}
