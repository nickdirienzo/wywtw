// Headless pacing sim for Pearlwick on its own:
//   node sim/pearlwick.mjs [sitting minutes] [hours away] [-v] [--seed=N]
// A reasonable player: takes the next thing from the box, turns it over (appraises), then judges:
// restores it when it is worth well over its scrap and there's room on the shelf, recycles it when it
// isn't (or the shelf is full). Fits shards at human speed: a drag takes about a second, a tap turns a
// shard a quarter, and now and then they misjudge which way up it goes and have to re-glue. Polishes
// by holding and lets go near the sweet spot, reacting a little late. Checks the trade every ~6 s
// and sells what's at or above its usual price (not all of it at once), plays rumours and gluts, and
// only dumps stock when it's piling up. Buys the cheapest affordable thing (grander houses first, when it
// can), saving up when the next house is close.
// The game stands alone: it starts from nothing and nothing comes in from any other game.
import * as E from '../src/towns/pearlwick/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';

import { money } from '../src/core/fmt.mjs';
export const gns = money;
export const fmtT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export function runPolish({ sit = 30, away = 3, seed = 11, verbose = false, S: given, onStep, onAway, rnd: r0, until } = {}) {
  const rnd = r0 || rng(seed); if (!r0) setRandom(rnd);
  const S = given || E.newState();
  const log = [];
  let played = 0, sitT = 0, sellT = 0, busy = 0, incRate = 0, lastEarn = 0, stopAt = null;
  const mark = what => log.push([played, what]);
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.4;
  const DT = 0.1, SIT = sit * 60, AWAY = away * 3600;
  let firstAppr = null, firstAuction = null;
  while (!S.ended && played < 8 * 3600 && !until?.(S, played)) {
    const o = E.step(S, DT);
    onStep?.(DT);
    played += DT; sitT += DT; sellT += DT; busy -= DT;
    if (o.ev === 'start') mark(`  ~ ${E.EVENTS[S.ev.id].name}`);
    // ---- the bench ----
    const b = S.bench;
    if (b?.phase === 'polish') {
      // hold the cloth; let go when it looks right (a little late, sometimes early)
      if (stopAt == null) stopAt = b.sweet + gauss() * 0.035 + (S.up.chamois ? 0 : 0.015);
      if (b.polish < stopAt) E.polishStep(S, DT, true);
      else if (busy <= 0) { E.polishStep(S, DT, false); const pc = E.shelve(S); stopAt = null; busy = 0.6; if (pc?.finale) { mark(`*** the great mirror restored, grade ${Math.round(pc.q * 100)}% ***`); break; } }
    } else if (busy <= 0) {
      if (!b) { if (E.takeNext(S)) busy = 0.6; }
      else if (b.phase === 'arrive') { E.appraise(S); busy = E.appraiseTime(S) + 0.4; }
      else if (b.phase === 'judged') {
        if (E.KINDS[b.kind].special) { E.keep(S); busy = 0.5; }
        else {
          const est = E.estValue(S, b), scrap = E.scrapValue(S, b);
          const worth = est > 2.4 * scrap + 0.4 * incRate * b.n;
          if (worth) { E.restore(S); busy = 0.8; }
          else { E.recycle(S); busy = 0.7; }
        }
      } else if (b.phase === 'fit') {
        const i = b.shards.findIndex(s => !s.fit);
        const s = b.shards[i];
        let taps = 0;
        const sees = rnd() < (S.up.loupe ? 0.97 : 0.86);
        if (s.rot !== 0) { taps = sees ? (4 - s.rot) % 4 : 1 + Math.floor(rnd() * 3); if (!sees && (s.rot + taps) % 4 === 0) taps = (taps % 3) + 1; }
        else if (!sees) taps = 1 + Math.floor(rnd() * 3);
        for (let k = 0; k < taps; k++) E.rotate(S, i);
        const tg = E.target(b, s);
        const r = E.fitShard(S, i, tg.x + gauss() * 3.2, tg.y + gauss() * 3.2);
        busy = 1.15 + 0.28 * taps + (r === 'misfit' ? 0.9 : r === 'loose' ? 0.4 : 0);
      }
    }
    // ---- the trade ----
    if (sellT >= 6) {
      sellT = 0;
      for (const m of E.unlockedMats(S)) {
        if (S.inv[m] <= 0) continue;
        const good = E.fair(S, m) >= E.MATS[m].base * 0.95 && !(S.ev?.id === 'dealer' && S.ev.mat === m);
        const d = E.depth(S, m);
        if (good && S.mk[m].sat > 0.6) E.sell(S, m, Math.min(S.inv[m], d * Math.log(S.mk[m].sat / 0.5)));
        else if (S.inv[m] > 4 * d) E.sell(S, m, S.inv[m] - 3 * d);
      }
    }
    if (E.ready(S)) { mark(`*** ${gns(S.earned)}: the Pier Ballroom mirror (finale) ***`); E.startShowdown(S); busy = 3; }
    // ---- buying ----
    for (let k = 0; k < 20 && !S.show; k++) {
      const opts = [];
      for (const u of E.items(S)) if (E.canAfford(S, u.cost)) opts.push({ c: u.cost, go: () => E.buy(S, u.id), n: u.name });
      for (const id of Object.keys(E.LINES)) if (!E.lineMax(S, id) && E.canAfford(S, E.lineCostOf(S, id)))
        opts.push({ c: E.lineCostOf(S, id), go: () => E.buyLine(S, id), n: id === 'houses' ? `=== HOUSES ${S.tier + 1} (${E.TIERS[S.tier + 1]}) ===` : `${E.LINES[id].levels[S.lv[id]]}`, pri: id === 'houses' });
      for (const id of Object.keys(E.REP)) { const R0 = E.REP[id]; if (R0.open(S) && E.repCount(S, id) < R0.max && S.cash >= R0.cost(S)) opts.push({ c: R0.cost(S), go: () => E.buyRep(S, id), n: id, rep: 1, appr: id === 'appr' }); }
      let goal = Infinity;
      for (const u of E.items(S)) if (u.kind !== 'odd') goal = Math.min(goal, u.cost);
      for (const id of Object.keys(E.LINES)) if (!E.lineMax(S, id)) goal = Math.min(goal, E.lineCostOf(S, id));
      for (let i = opts.length - 1; i >= 0; i--) if (opts[i].rep && opts[i].c > Math.max(goal * (opts[i].appr ? 0.5 : 0.3), 12)) opts.splice(i, 1);
      const hc = E.lineMax(S, 'houses') ? Infinity : E.lineCostOf(S, 'houses');
      if (hc <= incRate * 240 && S.cash < hc) for (let i = opts.length - 1; i >= 0; i--) if (opts[i].c > hc * 0.05) opts.splice(i, 1);
      if (!opts.length) break;
      opts.sort((a, b) => (b.pri ? 1 : 0) - (a.pri ? 1 : 0) || a.c - b.c);
      const pick = opts[0];
      if (!pick.go()) break;
      mark(pick.n);
      if (pick.n === 'appr' && firstAppr == null) firstAppr = played;
      if (pick.n === 'The Auctioneer' && firstAuction == null) firstAuction = played;
    }
    if (Math.floor(played / 30) !== Math.floor((played - DT) / 30)) { incRate = (S.earned - lastEarn) / 30; lastEarn = S.earned; }
    if (sitT >= SIT && !S.ended && !S.show) {
      if (S.bench?.phase === 'polish') { E.polishStep(S, 0, false); E.shelve(S); stopAt = null; }
      const got = onAway ? onAway(AWAY) : E.offline(S, AWAY); sitT = 0;
      mark(`--- away ${away}h: ${got ? got.pieces : 0} pieces, +${gns(got ? got.cash : 0)} ---`);
    }
    if (verbose && Math.floor(played / 300) !== Math.floor((played - DT) / 300))
      mark(`    [${fmtT(played)}] earned ${gns(S.earned)} cash ${gns(S.cash)} restored ${S.restored} (appr ${S.apprMade}) recycled ${S.recycled} misfits ${S.misfits} rep ${S.rep.toFixed(0)} box ${S.box.length} inv ${E.MAT_IDS.filter(m => S.inv[m] > 0.5).map(m => m + ':' + Math.round(S.inv[m])).join(' ')} inc ${gns(incRate)}/s`);
  }
  if (S.show && !S.ended) { /* ran out of time mid-finale */ }
  let prev = 0; const gaps = [];
  for (const [t, what] of log) if (!/^( {2}[~!$]|---|\*\*\*| {4}\[)/.test(what)) { gaps.push(t - prev); prev = t; }
  gaps.sort((a, b) => a - b);
  const purchases = log.filter(([, w]) => !/^( {2}[~!$]|---|\*\*\*| {4}\[)/.test(w));
  return { S, log, played, gaps, firstAppr, firstAuction, firstBuy: purchases[0]?.[0],
    summary: `ended=${S.ended} played ${fmtT(played)} · first buy ${fmtT(purchases[0]?.[0] ?? 0)} · apprentice ${firstAppr != null ? fmtT(firstAppr) : '-'} · auctioneer ${firstAuction != null ? fmtT(firstAuction) : '-'} · ${S.restored} restored (${S.apprMade} by apprentices) · ${S.recycled} recycled · auctioneer sales ${S.brokered} · misfits ${S.misfits} · overpolished ${S.overpolished} · rep ${S.rep.toFixed(0)} · ${gaps.length} purchases · median gap ${gaps[gaps.length >> 1]?.toFixed(1)}s · max ${gaps[gaps.length - 1]?.toFixed(0)}s · events ${S.evN}` };
}

if (typeof process !== 'undefined' && import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2).filter(x => !x.startsWith('-'));
  const sd = process.argv.find(x => x.startsWith('--seed='));
  const v = process.argv.includes('-v');
  const r = runPolish({ sit: Number(a[0] || 30), away: Number(a[1] || 3), seed: sd ? Number(sd.slice(7)) : 11, verbose: v });
  for (const [t, what] of r.log) if (v || !/^(contacts|shelf|appr)$/.test(what)) console.log(fmtT(t).padStart(6), what);
  console.log('\n' + r.summary);
}
