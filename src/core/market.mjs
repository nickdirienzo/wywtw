// A commodity market, the Scrap Exchange's rules made reusable for every town.
//
// Each material has a base price and a depth (how much the market can absorb). Fair value wanders
// around the base (mean-reverting drift) and can be shocked by events. The town is the only supplier:
// selling q units sags the price by exp(-q / depth), and it recovers toward 1 with time constant
// `recover` seconds. So producing more does not always mean earning more.
//
// State lives in plain JSON on the town state: S.mk[m] = { drift, sat, hist, shock }, plus S.histT.
// Money goes through the town's wallet fields: S.cash (spendable), S.earned (all time), S.sold.
import { R } from './rng.mjs';

export function createMarket({ table, recover = 25, depthScale = 6, depthMult = () => 1,
  histEvery = 2, histLen = 60, driftTau = 80, vol = 0.11, clamp = 0.4 }) {
  const ids = Object.keys(table);
  const M = {
    table, ids, recover,
    newBook() { const mk = {}; for (const m of ids) mk[m] = { drift: 0, sat: 1, hist: [], shock: 1 }; return mk; },
    // Merge a saved book over a fresh one (new materials appear, old fields survive).
    loadBook(saved = {}) { const mk = M.newBook(); for (const m of ids) Object.assign(mk[m], saved[m] || {}); return mk; },
    fair: (S, m) => table[m].base * Math.exp(S.mk[m].drift) * S.mk[m].shock,
    price: (S, m) => M.fair(S, m) * S.mk[m].sat,
    depth: (S, m) => table[m].depth * depthScale * depthMult(S, m),
    // What selling q units brings in (the price sags as you sell).
    quote(S, m, q = S.inv[m]) {
      const d = M.depth(S, m);
      return M.fair(S, m) * d * S.mk[m].sat * (1 - Math.exp(-q / d));
    },
    sell(S, m, q = S.inv[m]) {
      q = Math.min(q, S.inv[m]);
      if (q <= 0) return 0;
      const got = M.quote(S, m, q);
      S.mk[m].sat *= Math.exp(-q / M.depth(S, m));
      S.inv[m] -= q; if (S.inv[m] < 1e-9) S.inv[m] = 0;
      S.cash += got; S.earned += got; S.sold += got;
      return got;
    },
    // How much can be sold right now while keeping the price at `floor` (a fraction of fair) or better.
    headroom: (S, m, floor) => Math.max(0, M.depth(S, m) * Math.log(S.mk[m].sat / floor)),
    // Drift, recovery and the price history (one point every histEvery seconds).
    step(S, dt) {
      for (const m of ids) {
        const k = S.mk[m];
        k.drift = k.drift * Math.exp(-dt / driftTau) + (R() - 0.5) * vol * Math.sqrt(dt);
        k.drift = Math.max(-clamp, Math.min(clamp, k.drift));
        k.sat += (1 - k.sat) * (1 - Math.exp(-dt / recover));
      }
      S.histT += dt;
      if (S.histT >= histEvery) {
        S.histT = 0;
        for (const m of ids) { const h = S.mk[m].hist; h.push(+M.price(S, m).toPrecision(4)); if (h.length > histLen) h.shift(); }
      }
    },
    // What the market would take over `secs` while you're away, at most, per material, keeping the
    // price near `floor`: the sustained rate is about depth * (1 - floor) / recover per second.
    awayCapacity: (S, m, secs, floor = 0.6) => M.depth(S, m) * (1 - floor) / recover * secs,
  };
  return M;
}
