// Headless pacing sim for Tanglewake on its own:
//   node sim/tanglewake.mjs [sitting minutes] [hours away] [$/s from other towns] [-v]
// A reasonable player: casts at the best glint in reach, reels by holding while the tension is under
// about two thirds and letting go when it climbs (reacting a little late, and tugs catch them out now
// and then), checks the auction every ~6 s and sells what's at or above its usual price, buys the
// cheapest affordable thing (a longer pier first, when it can), and plays the weather.
// Other towns' stock (string for line, bamboo, ripstop, gold thread) comes from a stub supply.
import * as T from '../src/towns/tanglewake/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { money } from '../src/core/fmt.mjs';

// Pass S (with its link and shared wallet already attached) and onStep / onAway to play it inside the
// world (sim/campaign.mjs); otherwise it plays alone against a stub supply of other towns' stock.
export function runTanglewake({ sit = 30, away = 3, bg = 0, seed = 11, verbose = false, start = 0, stock, S: given, onStep, onAway, rnd: r0 } = {}) {
  const rnd = r0 || rng(seed); if (!r0) setRandom(rnd);
  const S = given || T.newState();
  if (!given) S.cash = start;
  const supply = Object.assign({ string: 1e6, bamboo: 1e6, ripstop: 1e6, gold: 1e6 }, stock || {});
  const used = {};
  if (!given) S.link = { has: (m, q) => (supply[m] || 0) >= q, take: (m, q) => { if ((supply[m] || 0) < q) return false; supply[m] -= q; used[m] = (used[m] || 0) + q; return true; } };
  const log = [];
  const mark = what => log.push([played, what]);
  let played = 0, sitT = 0, sellT = 0, incRate = 0, lastEarn = 0, think = 0, tugT = 2, react = 0;
  const DT = 0.1, SIT = sit * 60, AWAY = away * 3600;
  if (!given) for (let i = 0; i < 3; i++) T.addGlint(S);
  while (!S.ended && played < 8 * 3600) {
    const o = T.step(S, DT);
    S.cash += bg * DT; onStep?.(DT);
    if (o.ev === 'start') mark(`  ~ ${T.EVENTS[S.ev.id].name}${S.ev.mat ? ' (' + S.ev.mat + ')' : ''}`);
    played += DT; sitT += DT; sellT += DT;
    // Fishing
    if (!S.cast) {
      think -= DT;
      if (think <= 0 && S.glints.length) {
        const best = S.glints.slice().sort((a, b) => T.itemValue(S, b.type) - T.itemValue(S, a.type))[0];
        // aiming takes a moment; the player taps on the glint (or near it)
        const ax = best.x + (rnd() - 0.5) * 8, ay = best.y + (rnd() - 0.5) * 8;
        const c = T.castAt(S, ax, ay);
        played += 1.0; think = 0.6; tugT = c?.item ? T.tugEvery(S, c.item) * (0.5 + rnd()) : 99;
      }
    } else {
      const c = S.cast;
      // hold while the tension is comfortable; the player reacts ~0.25 s late
      react -= DT;
      if (react <= 0) { c.holding = c.tension < 0.62 - T.tensionRate(S, c.item ? T.ITEMS[c.item].w : 0.3) * 0.25; react = 0.25; }
      if (c.item) { tugT -= DT; if (tugT <= 0) { T.tug(S); tugT = T.tugEvery(S, c.item) * (0.5 + rnd()); } }
      const r = T.reelStep(S, DT, c.holding);
      if (r === 'landed') { played += 0.8; }
      if (r === 'snap') mark('  ! snap ' + (c.item||'-') + ' ' + c.t.toFixed(1));
    }
    // Selling
    if (sellT >= 6) {
      sellT = 0;
      for (const m of T.unlockedMats(S)) {
        if (S.inv[m] <= 0) continue;
        const good = T.fair(S, m) >= T.MATS[m].base * 0.95 && !(S.ev?.id === 'glut' && S.ev.mat === m);
        const d = T.depth(S, m);
        if (good && S.mk[m].sat > 0.6) T.sell(S, m, Math.min(S.inv[m], d * Math.log(S.mk[m].sat / 0.5)));
        else if (S.inv[m] > 4 * d) T.sell(S, m, S.inv[m] - 3 * d);
      }
    }
    if (T.ready(S)) { mark('*** $100M earned: the Leviathan (showdown) ***'); played += 150; S.ended = true; break; }
    // Buying
    for (let k = 0; k < 20; k++) {
      const opts = [];
      for (const u of T.items(S)) if (T.canAfford(S, u.cost, u.mats)) opts.push({ c: u.cost, go: () => T.buy(S, u.id), n: u.name });
      for (const id of Object.keys(T.LINES)) if (!T.lineMax(S, id) && T.canAfford(S, T.lineCostOf(S, id), T.lineMats(S, id)))
        opts.push({ c: T.lineCostOf(S, id), go: () => T.buyLine(S, id), n: id === 'pier' ? `=== PIER ${S.tier + 1} (${T.PIER_NAMES[S.tier + 1]}) ===` : `${T.LINES[id].name} ${S.lv[id] + 1}`, pri: id === 'pier' });
      if (T.cormOpen(S) && S.cash >= T.cormCost(S)) opts.push({ c: T.cormCost(S), go: () => T.buyCorm(S), n: 'cormorant', rep: 1 });
      if (T.buoyOpen(S) && S.cash >= T.buoyCost(S)) opts.push({ c: T.buoyCost(S), go: () => T.buyBuoy(S), n: 'buoy', rep: 1 });
      // Saving up: repeatables only while they're cheap next to the next real upgrade.
      let goal = Infinity;
      for (const u of T.items(S)) if (u.kind !== 'odd') goal = Math.min(goal, u.cost);
      for (const id of Object.keys(T.LINES)) if (!T.lineMax(S, id)) goal = Math.min(goal, T.lineCostOf(S, id));
      for (let i = opts.length - 1; i >= 0; i--) if (opts[i].rep && opts[i].c > Math.max(goal * 0.25, 5000)) opts.splice(i, 1);
      const pc = T.lineMax(S, 'pier') ? Infinity : T.lineCostOf(S, 'pier');
      if (pc <= incRate * 300 && S.cash < pc) for (let i = opts.length - 1; i >= 0; i--) if (opts[i].c > pc * 0.04) opts.splice(i, 1);
      if (!opts.length) break;
      opts.sort((a, b) => (b.pri ? 1 : 0) - (a.pri ? 1 : 0) || a.c - b.c);
      if (opts[0].go()) mark(opts[0].n); else break;
    }
    if (Math.floor(played / 30) !== Math.floor((played - DT) / 30)) { incRate = (S.earned - lastEarn) / 30; lastEarn = S.earned; }
    if (sitT >= SIT && !S.ended) { const got = onAway ? onAway(AWAY) : T.offline(S, AWAY); sitT = 0; mark(`--- away ${away}h: ${got ? got.catches : 0} catches, +${money(got ? got.cash : 0)} ---`); }
    if (verbose && Math.floor(played / 300) !== Math.floor((played - DT) / 300)) mark(`    [${fmtT(played)}] earned ${money(S.earned)} cash ${money(S.cash)} catches ${S.catches} snaps ${S.snaps} corm ${S.corm} buoys ${S.buoys} glints ${S.glints.length} inc ${money(incRate)}/s kelp ${Math.round(S.kelp)} inv ${Object.entries(S.inv).filter(([, q]) => q > 0).map(([m, q]) => m + ':' + Math.round(q)).join(' ')}`);
  }
  let prev = 0; const gaps = [];
  for (const [t, what] of log) if (!/^( {2}[~!]|---|\*\*\*| {4}\[)/.test(what) && !what.startsWith('===')) { gaps.push(t - prev); prev = t; }
  gaps.sort((a, b) => a - b);
  return { S, log, played, gaps, used,
    summary: `ended=${S.ended} played ${fmtT(played)} · ${S.catches} catches · ${S.snaps} snaps · ${gaps.length} purchases · corm ${S.corm} · buoys ${S.buoys} · median gap ${gaps[gaps.length >> 1]?.toFixed(1)}s · 90th ${gaps[Math.floor(gaps.length * .9)]?.toFixed(0)}s · max ${gaps[gaps.length - 1]?.toFixed(0)}s · events ${S.evN} · used ${JSON.stringify(used)}` };
}
export const fmtT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2).filter(x => !x.startsWith('-'));
  const r = runTanglewake({ sit: Number(a[0] || 30), away: Number(a[1] || 3), bg: Number(a[2] || 0), verbose: process.argv.includes('-v') });
  for (const [t, what] of r.log) if (process.argv.includes('-v') || !/^(cormorant|buoy)$/.test(what)) console.log(fmtT(t).padStart(6), what);
  console.log('\n' + r.summary);
}
