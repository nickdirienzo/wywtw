// Community development: what a business does once it has reached its milestone.
//
// The proprietor has what they wanted. The business settles to a steady pace, and its surplus goes
// back into the town: a few projects, one at a time, in an order the proprietor chose. The player
// doesn't choose or manage them; they come back and find the town changed, and get a letter.
//
// A project needs two things: the building of it (money spent in the town), and goods from a
// neighbouring business, bought at that business's fair price from the proprietor's own till. Those
// orders are real demand for the neighbour: a buyer who takes the goods as they're made, with no sag.
// Nothing here multiplies anything.
//
// PROTOTYPE: Lowmarsh only, two placeholder projects. The projects, their letters and how they look
// are for the editorial and art passes (src/text/community.mjs has the words).
import { TOWNS } from './towns.mjs';
import { autoSell } from './core/exchange.mjs';

// A finished business runs at this fraction of its full automation when the player is elsewhere: it
// ticks over at a level a business could keep up, where before it grew without limit.
export const SETTLED_PACE = 0.08;
// What the proprietor keeps in the till for the business itself, as a share of its milestone.
export const FLOAT_SHARE = 0.005;
// Longest stretch of closed-game time a settled town catches up on.
export const AWAY_CAP = 24 * 3600;

// build: dollars spent in the town. needs: goods from a neighbour, at the neighbour's fair price.
export const PROJECTS = {
  lowmarsh: [
    { id: 'clubhouse', build: 150_000, needs: [{ from: 'tanglewake', mat: 'glass', q: 1200 }, { from: 'tanglewake', mat: 'iron', q: 200 }] },
    { id: 'garden', build: 450_000, needs: [{ from: 'tanglewake', mat: 'rubber', q: 2000 }, { from: 'tanglewake', mat: 'copper', q: 1500 }] },
  ],
};

// A business that has reached its milestone and carries on.
export const settled = (W, id) => !!W.towns[id] && TOWNS[id].milestone(W.towns[id]) && !!W.towns[id].post;
export const pace = (W, id) => (settled(W, id) ? SETTLED_PACE : 1);
const float = id => Math.max(1000, (typeof TOWNS[id].E.GOAL === 'number' ? TOWNS[id].E.GOAL : 0) * FLOAT_SHARE);

const stateOf = (W, id) => ((W.community ||= {})[id] ||= { i: 0, paid: 0, got: {}, spent: 0, done: [] });
// The project a town is on now (or null), with its progress.
export function current(W, id) {
  const list = PROJECTS[id]; if (!list || !settled(W, id)) return null;
  const st = stateOf(W, id), p = list[st.i]; if (!p || !st.begun) return null;
  return { ...p, paid: st.paid, got: p.needs.map((n, k) => st.got[k] || 0), spent: st.spent, n: st.i, of: list.length };
}
export const built = (W, id) => (W.community?.[id]?.done || []).map(d => d.id);
// Orders other towns' projects have placed with this business: [{ town, project, mat, q, got }].
export function ordersFrom(W, id) {
  const out = [];
  for (const town of Object.keys(PROJECTS)) {
    const p = current(W, town); if (!p) continue;
    p.needs.forEach((n, k) => { if (n.from === id && p.got[k] < n.q) out.push({ town, project: p.id, mat: n.mat, q: n.q, got: p.got[k] }); });
  }
  return out;
}

// A settled proprietor sells its own stock when the player isn't there (the easy part, at or above the
// usual price), whether or not the business ever took on a broker. Called by the world every few seconds.
export function sellUnattended(W, id) {
  const E = TOWNS[id].E, S = W.towns[id];
  if (!PROJECTS[id] || !settled(W, id) || !E.market || !E.unlockedMats) return [];
  return autoSell(E.market, S, E.unlockedMats(S));
}

// One step. `active` is the town on screen (its proprietor doesn't spend the till while the player is
// working there). Returns { started: [{town, project}], done: [{town, project}], bought: [...] }.
export function stepCommunity(W, active = W.at) {
  const out = { started: [], done: [], bought: [] };
  for (const id of Object.keys(PROJECTS)) {
    if (!settled(W, id)) continue;
    const list = PROJECTS[id], st = stateOf(W, id), p = list[st.i];
    if (!p) continue;
    if (!st.begun) {
      if (id === active) continue;   // the proprietor starts on it once the player has moved on
      st.begun = st.i + 1; out.started.push({ town: id, project: p.id });
    }
    const S = W.towns[id];
    // goods first: the neighbour's stock, as it's there, at the neighbour's fair price
    p.needs.forEach((n, k) => {
      const seller = W.towns[n.from]; if (!seller) return;
      const E = TOWNS[n.from].E, want = n.q - (st.got[k] || 0);
      if (want <= 0) return;
      const price = E.fair(seller, n.mat), can = id === active ? 0 : Math.max(0, S.cash - float(id));
      const q = Math.min(want, seller.inv[n.mat] || 0, price > 0 ? can / price : want);
      if (q <= 0) return;
      const paid = q * price;
      seller.inv[n.mat] -= q; seller.cash += paid; seller.earned += paid; seller.sold = (seller.sold || 0) + paid;
      S.cash -= paid; st.got[k] = (st.got[k] || 0) + q; st.spent += paid;
      out.bought.push({ town: id, from: n.from, mat: n.mat, q, paid });
    });
    // then the building of it, from whatever the till can spare
    if (id !== active && st.paid < p.build) {
      const x = Math.min(p.build - st.paid, Math.max(0, S.cash - float(id)));
      if (x > 0) { S.cash -= x; st.paid += x; st.spent += x; }
    }
    if (st.paid >= p.build - 1e-6 && p.needs.every((n, k) => (st.got[k] || 0) >= n.q - 1e-6)) {
      st.done.push({ id: p.id, at: Date.now(), spent: st.spent });
      st.i++; st.paid = 0; st.got = {}; st.spent = 0; st.begun = 0;
      out.done.push({ town: id, project: p.id });
    }
  }
  return out;
}

// Closed-game time for a settled town with projects: it carries on exactly as it does when the player
// is in another town (the same steady pace, the same projects), for up to a day.
export function awaySettled(W, id, secs, onStep) {
  const S = W.towns[id], T = TOWNS[id];
  const e0 = S.earned, dt = 0.5, n = Math.floor(Math.min(secs, AWAY_CAP) * SETTLED_PACE / dt);
  for (let i = 0; i < n; i++) { T.background(S, dt); if (i % 8 === 0) sellUnattended(W, id); if (i % 20 === 0) onStep(); }
  onStep();
  return { secs: Math.min(secs, AWAY_CAP), cash: S.earned - e0, settled: true };
}
