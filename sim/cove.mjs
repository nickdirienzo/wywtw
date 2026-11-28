// Headless pacing sim for the cove on its own:
//   node sim/cove.mjs [sitting minutes] [hours away] [seed] [-v]
// A reasonable player: every few seconds picks something to sink and a spot for it, by looking at the
// same preview the page shows (where it would land, the nooks and surface it adds, a new kind), and
// weighs that against the price; checks the fish market every ~6 s and sells what's at or above its
// usual price, never all at once (the way sim/lowmarsh.mjs sells); buys the cheapest useful thing in the catalogue (a permit first, when
// it can), saving up for the next one when it's close; and, once the last permit is in, builds up to
// the surface. The physics is the game's own (src/towns/cove/reef.mjs).
// The game stands alone: it starts from $0 and nothing comes in from any other game.
import * as E from '../src/towns/cove/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { money } from '../src/core/fmt.mjs';

// Pass S and onStep / onAway to play it on the world model (other towns keep running in the
// background, but they never touch this game's money).
export function runSink({ sit = 30, away = 3, seed = 11, verbose = false, S: given, onStep, onAway, rnd: r0, until } = {}) {
  const rnd = r0 || rng(seed); if (!r0) setRandom(rnd);
  const S = given || E.newState();
  const log = [];
  const mark = what => log.push([played, what]);
  let played = 0, sitT = 0, sellT = 0, incRate = 0, lastEarn = 0, think = 2 + rnd() * 2, firstAuto = null;
  const DT = 0.1, SIT = sit * 60, AWAY = away * 3600;
  while (!S.ended && played < 6 * 3600 && !until?.(S, played)) {
    const o = E.step(S, DT);
    onStep?.(DT);
    if (o.ev === 'start') mark(`  ~ ${E.EVENTS[S.ev.id].name}${S.ev.moved ? ` (${S.ev.moved} shifted)` : ''}`);
    if (verbose) for (const d of o.crew) mark(`  . crew: ${d.obj.k}`);
    played += DT; sitT += DT; sellT += DT;
    // Selling
    if (sellT >= 6) {
      sellT = 0;
      for (const m of E.unlockedMats(S)) {
        if (S.inv[m] <= 0) continue;
        const good = E.fair(S, m) >= E.MATS[m].base * 0.95 && !(S.ev?.id === 'glut' && S.ev.mat === m);
        const d = E.depth(S, m);
        if (good && S.mk[m].sat > 0.6) E.sell(S, m, Math.min(S.inv[m], d * Math.log(S.mk[m].sat / 0.5)));
        else if (S.inv[m] > 4 * d) E.sell(S, m, S.inv[m] - 3 * d);
      }
    }
    // Buying
    for (let k = 0; k < 20; k++) {
      const opts = shopping(S, incRate);
      if (!opts.length) break;
      if (opts[0].go()) { mark(opts[0].n); if (opts[0].auto && firstAuto == null) firstAuto = played; } else break;
    }
    // Sinking
    think -= DT;
    if (think <= 0) {
      const pick = choose(S, incRate);
      if (pick) {
        const r = E.drop(S, pick.k, pick.centre);
        if (r.ok) { if (verbose) mark(`  . ${pick.k} at ${pick.centre} → top ${r.top} nooks ${r.dNooks >= 0 ? '+' : ''}${r.dNooks}${r.slid ? ' (slid)' : ''}`); played += 2.5; think = 0.6 + rnd() * 1.2; }
        else think = 2;
      } else think = 2 + rnd() * 2;
    }
    if (E.ready(S)) { finale(S); mark(`*** the top: the reef breaks the surface (${S.drops} things sunk) ***`); played += 12 + S.objs.filter(o => o.k === 'keystone').length * 4; break; }
    if (Math.floor(played / 30) !== Math.floor((played - DT) / 30)) { incRate = (S.earned - lastEarn) / 30; lastEarn = S.earned; }
    if (sitT >= SIT && !S.ended) { const got = onAway ? onAway(AWAY) : E.offline(S, AWAY); sitT = 0; mark(`--- away ${away}h: +${money(got ? got.cash : 0)} at the fish market, ${got ? got.drops : 0} dropped by the crews ---`); }
    if (verbose && Math.floor(played / 300) !== Math.floor((played - DT) / 300)) {
      const q = E.grid(S), per = E.yields(S, true);
      mark(`    [${fmtT(played)}] earned ${money(S.earned)} cash ${money(S.cash)} · inc ${money(incRate)}/s rent ${money(E.rentValue(per))}/s · inv ${E.MAT_IDS.filter(m => S.inv[m] > 0).map(m => m + ':' + Math.round(S.inv[m])).join(' ')} · buyers ${S.lv.buyers} · top ${q.top} nooks ${q.nookN} kinds ${q.kinds} fish ${Math.round(S.fish)} life ${(E.lifeAvg(S) * 100).toFixed(0)}% · drops ${S.drops} (crew ${S.crewDrops}) · permit ${S.lv.permit} crane ${S.lv.crane} boats ${S.boats} crews ${S.crews} divers ${S.divers}`);
    }
  }
  let prev = 0; const gaps = [];
  for (const [t, what] of log) if (!/^( {2}[~!.]|---|\*\*\*| {4}\[)/.test(what)) { gaps.push(t - prev); prev = t; }
  gaps.sort((a, b) => a - b);
  const q = E.grid(S);
  return { S, log, played, gaps, firstAuto,
    summary: `ended=${S.ended} played ${fmtT(played)} · ${S.drops} sunk (${S.crewDrops} by crews) · ${gaps.length} purchases · first auto ${firstAuto != null ? fmtT(firstAuto) : '-'} · median gap ${gaps[gaps.length >> 1]?.toFixed(1)}s · 90th ${gaps[Math.floor(gaps.length * .9)]?.toFixed(0)}s · max ${gaps[gaps.length - 1]?.toFixed(0)}s · events ${S.evN} · ${q.nookN} nooks · ${q.kinds} kinds · ${Math.round(S.fish)} fish · earned ${money(S.earned)}` };
}

// The catalogue as the bot sees it: cheapest first, permits ahead of everything when affordable;
// repeatables only while they're cheap next to the next real upgrade; save for a near permit.
function shopping(S, incRate) {
  const opts = [];
  for (const u of E.items(S)) if (E.canAfford(S, u.cost)) opts.push({ c: u.cost, go: () => E.buy(S, u.id), n: u.name });
  for (const id of Object.keys(E.LINES)) if (!E.lineMax(S, id) && E.canAfford(S, E.lineCostOf(S, id)))
    opts.push({ c: E.lineCostOf(S, id), go: () => E.buyLine(S, id), n: id === 'permit' ? `=== ${E.LINES.permit.levels[S.lv.permit + 1]} ===` : E.LINES[id].levels[S.lv[id] + (id === 'crane' ? 1 : 0)], pri: id === 'permit' });
  for (const id of E.CON_IDS) if (!S.con[id] && E.conOpen(S, id) && E.canAfford(S, E.CONTRACTS[id].cost)) opts.push({ c: E.CONTRACTS[id].cost, go: () => E.buyCon(S, id), n: E.CONTRACTS[id].name });
  for (const id of Object.keys(E.REPS)) if (E.repOpen(S, id) && S.cash >= E.repCost(S, id)) opts.push({ c: E.repCost(S, id), go: () => E.buyRep(S, id), n: E.REPS[id].name, rep: 1, auto: id === 'crews' || id === 'boats' });
  const goal = nextGoal(S);
  for (let i = opts.length - 1; i >= 0; i--) if (opts[i].rep && opts[i].c > Math.max(goal * 0.3, 300)) opts.splice(i, 1);
  const pc = E.lineMax(S, 'permit') ? Infinity : E.lineCostOf(S, 'permit');
  if (pc <= incRate * 240 && S.cash < pc) for (let i = opts.length - 1; i >= 0; i--) if (opts[i].c > pc * 0.05) opts.splice(i, 1);
  opts.sort((a, b) => (b.pri ? 1 : 0) - (a.pri ? 1 : 0) || a.c - b.c);
  return opts;
}
function nextGoal(S) {
  let goal = Infinity;
  for (const u of E.items(S)) if (u.kind !== 'odd') goal = Math.min(goal, u.cost);
  for (const id of Object.keys(E.LINES)) if (!E.lineMax(S, id)) goal = Math.min(goal, E.lineCostOf(S, id));
  for (const id of E.CON_IDS) if (!S.con[id] && E.conOpen(S, id)) goal = Math.min(goal, E.CONTRACTS[id].cost);
  return goal;
}

// What to sink, and where: the best value for money among the few dearest things it can afford (and
// anything it hasn't sunk yet), at the best spot along the surface.
export function choose(S, incRate) {
  const goal = nextGoal(S);
  const reserve = goal <= incRate * 150 && goal > S.cash ? Math.min(goal, S.cash) : 0;
  const budget = S.cash - reserve;
  let kinds = E.kindsOpen(S).filter(k => E.costOf(S, k) <= budget);
  if (!kinds.length) return null;
  const fresh = kinds.filter(k => !S.objs.some(o => o.k === k));
  kinds = [...new Set([...kinds.sort((a, b) => E.costOf(S, b) - E.costOf(S, a)).slice(0, 3), ...fresh])];
  const climb = S.lv.permit >= 4 && E.reefTop(S) < E.READY_TOP;   // the last permit: up to the surface
  const [lo, hi] = E.plot(S);
  let best = null;
  for (const k of kinds) {
    const cost = E.costOf(S, k);
    for (let c = lo; c <= hi; c += 2) {
      const p = E.preview(S, k, c);
      if (!p.ok) continue;
      const score = climb ? p.top * 1000 + p.gain / (cost + 1) : (p.gain - (p.slid ? 0.02 * p.gain : 0)) / (cost + incRate * 3 + 1);
      if (!best || score > best.score) best = { k, centre: c, score };
    }
  }
  return best;
}

// The spring low tide: keystones on the highest spot until one clears the water.
export function finale(S) {
  E.startShowdown(S);
  while (S.show.tide < E.TIDE) E.step(S, 0.5);
  for (let i = 0; i < 12 && !S.show.broke; i++) {
    let best = null;
    const [lo, hi] = E.plot(S);
    for (let c = lo; c <= hi; c++) { const p = E.preview(S, 'keystone', c, { free: true }); if (p.ok && (!best || p.top > best.top)) best = { c, top: p.top }; }
    if (!best) break;
    E.dropKeystone(S, best.c);
  }
  E.finish(S);
}
export const fmtT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

if (typeof process !== 'undefined' && import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2).filter(x => !x.startsWith('-'));
  const v = process.argv.includes('-v');
  const r = runSink({ sit: Number(a[0] || 30), away: Number(a[1] || 3), seed: Number(a[2] || 11), verbose: v });
  for (const [t, what] of r.log) if (v || !/^(Crew Barge|Tour Boat|Dive Boat)$/.test(what)) console.log(fmtT(t).padStart(6), what);
  console.log('\n' + r.summary);
}
