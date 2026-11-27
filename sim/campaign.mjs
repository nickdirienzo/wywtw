// Headless pacing sim for the coast: node sim/campaign.mjs [seed] [-v] [--no-links]
// Lowmarsh is played the way sim/lowmarsh.mjs plays it (the original's reasonable player) until the
// Tremendous. The heron's letter opens Tanglewake; the tinkerer travels there and helps the heron the
// way sim/tanglewake.mjs plays it, from $0, while the hill keeps running on its own automation. When a
// letter proposes an arrangement between the two businesses, the bot agrees (unless --no-links).
// Each business keeps its own money; arrangements move goods one way and money the other.
import * as World from '../src/world.mjs';
import * as E from '../src/towns/lowmarsh/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { money } from '../src/core/fmt.mjs';
import { runTanglewake, fmtT } from './tanglewake.mjs';

export function playLowmarsh(W, rnd, { sit = 30, away = 3, log = [] } = {}) {
  const S = W.towns.lowmarsh, SIT = sit * 60, AWAY = away * 3600, DT = 0.1;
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
    if (sitT >= SIT && !S.ended) { World.away(W, AWAY); sitT = 0; }
  }
  return played;
}

export function runCampaign({ seed = 7, verbose = false, links = true } = {}) {
  const rnd = rng(seed); setRandom(rnd);
  const W = World.loadWorld(null);
  const log = [];
  const tLow = playLowmarsh(W, rnd, { log });
  const t0 = World.tick(W, 0, 'lowmarsh');                 // the milestone is noticed: the heron writes
  const lm = W.towns.lowmarsh;
  lm.post = true;                                           // "same again next year?"
  const letters = t0.letters.map(l => l.id);
  World.travel(W, 'tanglewake');
  const tw = W.towns.tanglewake;
  const arrive = { lowCash: lm.cash, fishCash: tw.cash };
  let bgT = 0, bgStart = lm.earned; const samples = [], agreed = {};
  const r = runTanglewake({
    S: tw, rnd, verbose,
    onStep: dt => {
      const o = World.tick(W, dt, 'tanglewake');
      for (const l of o.letters) { letters.push(l.id); World.markRead(W, l.id); }
      if (links) for (const id of Object.keys(W.links)) if (W.links[id].state === 'offered') { World.setLink(W, id, true); agreed[id] = bgT; }
      bgT += dt;
      if (Math.floor(bgT / 600) !== Math.floor((bgT - dt) / 600)) samples.push([bgT, lm.earned, lm.cash]);
    },
    onAway: secs => World.away(W, secs).tanglewake,
  });
  World.tick(W, 0);
  return { W, log, tLow, tTangle: r.played, total: tLow + r.played, arrive, letters, agreed, tangle: r,
    lowBg: (lm.earned - bgStart) / Math.max(1, bgT), samples };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const seed = Number(process.argv.slice(2).find(x => !x.startsWith('-')) || 7);
  const c = runCampaign({ seed, verbose: process.argv.includes('-v'), links: !process.argv.includes('--no-links') });
  console.log(`Lowmarsh: ${fmtT(c.tLow)} to the Tremendous. Letters: ${c.letters.join(', ')}. The heron starts with ${money(c.arrive.fishCash)}; the flower keeps ${money(c.arrive.lowCash)}.`);
  for (const [t, w] of c.tangle.log) if (/^(===|\*\*\*|---)/.test(w) || process.argv.includes('-v') && w.startsWith('    [')) console.log(fmtT(t).padStart(7), w);
  for (const [id, t] of Object.entries(c.agreed)) { const st = c.W.links[id]; console.log(`  arrangement '${id}' agreed at ${fmtT(t)} in Tanglewake: ${Math.round(st.moved || 0)} moved, ${money(st.paid || 0)} paid`); }
  for (const [t, e, cash] of c.samples) console.log(`  bg ${fmtT(t)}: the flower's business has earned ${money(e)} · its till ${money(cash)}`);
  console.log(`\nTanglewake: ${c.tangle.summary}`);
  console.log(`The hill in the background: ${money(c.lowBg)}/s on average (the flower's own money)`);
  console.log(`Both towns: ${fmtT(c.total)} of play`);
}
