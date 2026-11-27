// Headless pacing sim for Tinspar Works on its own:
//   node sim/tinspar.mjs [sitting minutes] [hours away] [-v] [--seed=N]
// A reasonable player: fills any order the shelf covers; picks the machine in the yard that best
// matches the open orders; strips it by reading it (turns out what it can reach, lifts the top of each
// stack first), but now and then lifts a part with something loose on it (a collapse) or yanks one
// with a screw still in (bent); sweeps the frames into the bins once the useful parts are off; sells
// scrap when the price is fair; buys the cheapest affordable thing (another bay first, when it can).
// Every action takes time on the world's clock: turning a fastener takes the tools' turning time.
// The game stands alone: it starts from $0 and nothing comes in from any other game.
import * as E from '../src/towns/tinspar/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { money } from '../src/core/fmt.mjs';

export function runScrap({ sit = 30, away = 3, seed = 11, verbose = false, S: given, onStep, onAway, rnd: r0 } = {}) {
  const rnd = r0 || rng(seed); if (!r0) setRandom(rnd);
  const S = given || E.newState();
  const log = [];
  const mark = what => log.push([played, what]);
  const incHist = [];
  let played = 0, sitT = 0, sellT = 0, busy = 0, act = null, incRate = 0, lastEarn = 0, firstAppr = null;
  const DT = 0.1, SIT = sit * 60, AWAY = away * 3600;
  const later = (secs, f) => { busy = secs; act = f; };

  // How much a machine in the yard is worth stripping now: what the open orders still need from it,
  // plus a little for everything else in it.
  function score(type) {
    const need = E.wanted(S); for (const [k, n] of Object.entries(S.stock)) need[k] = (need[k] || 0) - n;
    let s = 0;
    for (const p of E.TPL[type].parts) {
      const kd = E.KINDS[p.k], o = p.opt || 1;
      if (!kd.v) continue;
      s += kd.v * o * (need[p.k] > 0 ? 2 : 0.35);
      if (need[p.k] > 0) need[p.k] -= o;
    }
    return s / E.apprWork(type);
  }
  function foreman() {
    const m = E.cur(S);
    // fill whatever the shelf covers
    if (!S.show) { const o = S.orders.find(o => E.canFill(S, o)); if (o) return later(0.5, () => E.fill(S, o.id)); }
    if (!m) {
      if (!S.yard.length) return later(0.5, null);
      let bi = 0, bs = -1; S.yard.forEach((k, i) => { const s = score(k); if (s > bs) { bs = s; bi = i; } });
      return later(1.5, () => E.loadMachine(S, bi));
    }
    const live = E.present(m);
    // only frames and panels left (or nothing useful): sweep it into the bins
    if (!m.finale && !live.some(p => E.orderable(p.k))) return later(0.8, () => E.binRest(S));
    const done = () => { if (m.finale && !E.present(m).length) { E.finishShowdown(S); } };
    const free = live.filter(p => E.isFree(m, p)), safe = free.filter(p => E.isSafe(m, p));
    // a slip: lift something with a loose part resting on it
    const unsafe = free.filter(p => !E.isSafe(m, p));
    if (unsafe.length && rnd() < 0.08) return later(0.5, () => { const r = E.lift(S, unsafe[0].id); if (r?.fell.length) mark(`  ! collapse on the ${E.TPL[m.type].name} (${r.fell.length} fell)`); done(); });
    // half the time a player turns out everything in reach before lifting anything
    if (m.style == null) m.style = rnd() < 0.5 ? 'unscrew' : 'greedy';
    const reach0 = m.style === 'unscrew' ? E.reachable(m) : [];
    if (safe.length && !reach0.length) { safe.sort((a, b) => (E.orderable(b.k) ? 1 : 0) - (E.orderable(a.k) ? 1 : 0) || b.d - a.d); return later(0.5, () => { E.lift(S, safe[0].id); done(); }); }
    const reach = E.reachable(m);
    // impatience: yank a part with one screw left in
    const yank = live.filter(p => E.fastened(p) === 1 && !E.coverOf(m, p));
    if (yank.length && rnd() < 0.012) return later(0.5, () => { E.lift(S, yank[0].id, { force: true }); mark('  ! bent a ' + E.KINDS[yank[0].k].name); done(); });
    if (reach.length) {
      reach.sort((a, b) => b[0].d - a[0].d);
      const [p, i] = reach[0], f = p.fast[i];
      return later(E.turnTime(S, f) * (1 - f.out) + 0.3, () => { E.turn(S, p.id, i, 99); });
    }
    // stuck: lift something free even if it drops what's on it, or force the frontmost part
    if (free.length) return later(0.5, () => { E.lift(S, free[0].id); done(); });
    const front = live.sort((a, b) => b.d - a.d)[0];
    return later(0.6, () => { E.lift(S, front.id, { force: true }); done(); });
  }

  while (!S.ended && played < 8 * 3600) {
    const o = E.step(S, DT);
    onStep?.(DT);
    played += DT; sitT += DT; sellT += DT;
    if (o.ev === 'start') mark(`  ~ ${E.EVENTS[S.ev.id].name}${S.ev.mat ? ' (' + S.ev.mat + ')' : ''}`);
    if (busy > 0) { busy -= DT; if (busy <= 0 && act) { const f = act; act = null; f(); } }
    if (busy <= 0 && !S.ended) foreman();
    // Selling scrap
    if (sellT >= 8) {
      sellT = 0;
      for (const m of E.MAT_IDS) {
        if (S.inv[m] <= 0.05) continue;
        const good = E.fair(S, m) >= E.MATS[m].base * 0.95 && !(S.ev?.id === 'foundry' && S.ev.mat === m);
        const d = E.depth(S, m);
        if (good && S.mk[m].sat > 0.6) E.sell(S, m, Math.min(S.inv[m], d * Math.log(S.mk[m].sat / 0.5)));
        else if (S.inv[m] > 4 * d) E.sell(S, m, S.inv[m] - 3 * d);
      }
    }
    if (E.ready(S)) { mark('*** $100,000 earned: the Great Engine (showdown) ***'); E.startShowdown(S); busy = 0; act = null; }
    // Buying
    for (let k = 0; k < 20 && !S.show; k++) {
      const opts = [];
      for (const u of E.items(S)) if (E.canAfford(S, u.cost)) opts.push({ c: u.cost, go: () => E.buy(S, u.id), n: u.name });
      for (const id of Object.keys(E.LINES)) if (!E.lineMax(S, id) && E.canAfford(S, E.lineCostOf(S, id)))
        opts.push({ c: E.lineCostOf(S, id), go: () => E.buyLine(S, id), n: id === 'bay' ? `=== BAY ${S.tier + 1} (${E.TPL[E.TIER_MACHINE[S.tier + 1]].pl}) ===` : `${E.LINES[id].levels[S.lv[id]]}`, pri: id === 'bay' });
      if (E.apprOpen(S) && S.cash >= E.apprCost(S)) opts.push({ c: E.apprCost(S), go: () => E.buyRep(S, 'appr'), n: 'apprentice', rep: 1 });
      if (E.pegOpen(S) && S.pegs < E.PEG_MAX && S.cash >= E.pegCost(S)) opts.push({ c: E.pegCost(S), go: () => E.buyRep(S, 'peg'), n: 'order peg', rep: 1 });
      if (E.yardOpen(S) && S.cash >= E.yardCost(S)) opts.push({ c: E.yardCost(S), go: () => E.buyRep(S, 'yard'), n: 'yard space', rep: 1 });
      let goal = Infinity;
      for (const u of E.items(S)) if (u.kind !== 'odd') goal = Math.min(goal, u.cost);
      for (const id of Object.keys(E.LINES)) if (!E.lineMax(S, id)) goal = Math.min(goal, E.lineCostOf(S, id));
      for (let i = opts.length - 1; i >= 0; i--) if (opts[i].rep && opts[i].c > Math.max(goal * 0.25, 30)) opts.splice(i, 1);
      const bc = E.lineMax(S, 'bay') ? Infinity : E.lineCostOf(S, 'bay');
      if (bc <= incRate * 300 && S.cash < bc) for (let i = opts.length - 1; i >= 0; i--) if (opts[i].c > bc * 0.05) opts.splice(i, 1);
      if (!opts.length) break;
      opts.sort((a, b) => (b.pri ? 1 : 0) - (a.pri ? 1 : 0) || a.c - b.c);
      if (opts[0].go()) { mark(opts[0].n); if (opts[0].n === 'apprentice' && firstAppr == null) firstAppr = played; } else break;
    }
    if (Math.floor(played / 30) !== Math.floor((played - DT) / 30)) { incHist.push(S.earned); if (incHist.length > 5) incHist.shift(); incRate = (S.earned - incHist[0]) / (30 * Math.max(1, incHist.length - 1)); }
    if (sitT >= SIT && !S.ended && !S.show) { const got = onAway ? onAway(AWAY) : E.offline(S, AWAY); sitT = 0; mark(`--- away ${away}h: ${got ? got.machines : 0} machines, +${money(got ? got.cash : 0)} (attended ~${money(incRate * 3600)}/h) ---`); }
    if (verbose && Math.floor(played / 300) !== Math.floor((played - DT) / 300)) mark(`    [${fmtT(played)}] earned ${money(S.earned)} cash ${money(S.cash)} orders ${S.filled}/${S.expired} machines ${S.machines} collapses ${S.collapses} appr ${S.appr} pegs ${S.pegs} yard ${S.yard.length}/${E.yardCap(S)} inc ${money(incRate)}/s shelf ${E.stockTotal(S)}/${E.shelfCap(S)} inv ${Object.entries(S.inv).filter(([, q]) => q > 0.5).map(([m, q]) => m + ':' + Math.round(q)).join(' ')}`);
  }
  let prev = 0; const gaps = [];
  for (const [t, what] of log) if (!/^( {2}[~!]|---|\*\*\*| {4}\[)/.test(what) && !what.startsWith('===')) { gaps.push(t - prev); prev = t; }
  gaps.sort((a, b) => a - b);
  const firstBuy = log.find(([, w]) => !/^( {2}[~!]|---|\*\*\*| {4}\[)/.test(w))?.[0];
  return { S, log, played, gaps, firstAppr, firstBuy,
    summary: `ended=${S.ended} played ${fmtT(played)} · ${S.machines} machines (${S.apprMachines || 0} by apprentices) · ${S.filled} orders filled, ${S.expired} expired · ${S.collapses} collapses · ${S.forced} forced · ${gaps.length} purchases · first ${firstBuy?.toFixed(0)}s · apprentice at ${firstAppr ? fmtT(firstAppr) : '-'} · median gap ${gaps[gaps.length >> 1]?.toFixed(1)}s · 90th ${gaps[Math.floor(gaps.length * .9)]?.toFixed(0)}s · max ${gaps[gaps.length - 1]?.toFixed(0)}s · events ${S.evN} · orders ${Math.round(S.fromOrders / Math.max(1, S.earned) * 100)}% of income · engine ${S.engine ? Math.round(S.engine.grade * 100) + '%' : '-'}` };
}
export const fmtT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2).filter(x => !x.startsWith('-'));
  const seed = Number((process.argv.find(x => x.startsWith('--seed=')) || '--seed=11').slice(7));
  const r = runScrap({ seed, sit: Number(a[0] || 30), away: Number(a[1] || 3), verbose: process.argv.includes('-v') });
  for (const [t, what] of r.log) if (process.argv.includes('-v') || !/^(apprentice|order peg|yard space)$/.test(what)) console.log(fmtT(t).padStart(6), what);
  console.log('\n' + r.summary);
}
