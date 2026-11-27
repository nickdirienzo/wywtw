// Headless pacing sim for the computer so far: node sim/campaign.mjs [seed] [-v]
// Wilt Your Way to Wealth is played the way sim/lowmarsh.mjs plays it (the original's reasonable
// player) until the Tremendous. Finishing it makes the fishing game available; it's installed and
// played the way sim/tanglewake.mjs plays it, from $0, while the hill keeps running in the background
// on worms and the magpie. The two games never share money or stock.
import * as Computer from '../src/computer.mjs';
import * as E from '../src/towns/lowmarsh/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { money } from '../src/core/fmt.mjs';
import { runTanglewake, fmtT } from './tanglewake.mjs';

export function playLowmarsh(C, rnd, { sit = 30, away = 3, log = [] } = {}) {
  const S = C.apps.wilt, SIT = sit * 60, AWAY = away * 3600, DT = 0.1;
  let incRate = 0, lastEarn = 0, played = 0, sitT = 0, sellT = 0;
  const mark = what => log.push([played, 'lowmarsh', what]);
  E.nextKite(S);
  while (!S.ended && played < 6 * 3600) {
    E.step(S, DT);
    played += DT; sitT += DT; sellT += DT;
    if (S.cur) {
      const rate = 2 * E.radius(S) * 0.8 * E.tearSpeed(S) * 0.45 * 0.75;
      S.cur.clean += rate * DT / E.kiteArea(S.cur);
      if (rnd() < DT * 0.08) E.tear(S);
      if (S.cur.clean >= E.DONE) { E.recycle(S); played += 0.6; }
    }
    if (!S.cur) E.nextKite(S);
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
    if (E.ready(S)) { mark('*** the Tremendous ***'); played += 120; S.ended = true; break; }
    for (let k = 0; k < 20; k++) {
      const opts = [];
      for (const u of E.items(S)) if (S.cash >= u.cost) opts.push({ c: u.cost, go: () => E.buy(S, u.id) });
      for (const id of Object.keys(E.LINES)) if (!E.lineMax(S, id) && S.cash >= E.lineCostOf(S, id)) opts.push({ c: E.lineCostOf(S, id), go: () => E.buyLine(S, id), pri: id === 'stalk' });
      if (E.wormsOpen(S) && S.cash >= E.wormCost(S)) opts.push({ c: E.wormCost(S), go: () => E.buyWorm(S) });
      if (E.snagOpen(S) && S.cash >= E.lineCost(S)) opts.push({ c: E.lineCost(S), go: () => E.buySnag(S) });
      const sc = E.lineMax(S, 'stalk') ? Infinity : E.lineCostOf(S, 'stalk');
      if (sc <= incRate * 300 && S.cash < sc) for (let i = opts.length - 1; i >= 0; i--) if (opts[i].c > sc * 0.04) opts.splice(i, 1);
      if (!opts.length) break;
      opts.sort((a, b) => (b.pri ? 1 : 0) - (a.pri ? 1 : 0) || a.c - b.c);
      if (!opts[0].go()) break;
    }
    if (Math.floor(played / 30) !== Math.floor((played - DT) / 30)) { incRate = (S.earned - lastEarn) / 30; lastEarn = S.earned; }
    if (sitT >= SIT && !S.ended) { Computer.away(C, AWAY); sitT = 0; }
  }
  return played;
}

export function runCampaign({ seed = 7, verbose = false } = {}) {
  const rnd = rng(seed); setRandom(rnd);
  const C = Computer.loadComputer(null);
  Computer.launch(C, 'wilt');
  const log = [];
  const tLow = playLowmarsh(C, rnd, { log });
  const t0 = Computer.tick(C, 0);                     // the computer notices: finished, and a disk turns up
  const lm = C.apps.wilt;
  lm.post = true;                                     // "same again next year?"
  Computer.install(C, 'tanglewake');
  Computer.launch(C, 'tanglewake');
  const tw = C.apps.tanglewake;
  const arrive = { lowCash: lm.cash, fishCash: tw.cash };
  let bgT = 0, bgStart = lm.earned, samples = [];
  const r = runTanglewake({
    S: tw, rnd, verbose,
    onStep: dt => {
      Computer.tick(C, dt, 'tanglewake');
      bgT += dt;
      if (Math.floor(bgT / 600) !== Math.floor((bgT - dt) / 600)) samples.push([bgT, lm.earned, lm.cash]);
    },
    onAway: secs => Computer.away(C, secs).tanglewake,
  });
  return { C, log, tLow, tTangle: r.played, total: tLow + r.played, arrive, unlocked: t0.unlocked, tangle: r,
    lowBg: (lm.earned - bgStart) / Math.max(1, bgT), samples };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const seed = Number(process.argv.slice(2).find(x => !x.startsWith('-')) || 7);
  const c = runCampaign({ seed, verbose: process.argv.includes('-v') });
  console.log(`Wilt Your Way to Wealth: ${fmtT(c.tLow)} to the Tremendous. Unlocked: ${c.unlocked.join(', ')}. The fishing game starts with ${money(c.arrive.fishCash)}; the flower keeps ${money(c.arrive.lowCash)}.`);
  for (const [t, w] of c.tangle.log) if (/^(===|\*\*\*|---)/.test(w) || process.argv.includes('-v') && w.startsWith('    [')) console.log(fmtT(t).padStart(7), w);
  for (const [t, e, cash] of c.samples) console.log(`  bg ${fmtT(t)}: the hill has earned ${money(e)} · its cash ${money(cash)}`);
  console.log(`\nFishing game: ${c.tangle.summary}`);
  console.log(`The hill in the background: ${money(c.lowBg)}/s on average (its own money, never the heron's)`);
  console.log(`Both games: ${fmtT(c.total)} of play`);
}
