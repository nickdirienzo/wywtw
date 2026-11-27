// Pearlwick: pacing across seeds, and the shop's rules. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runPolish } from '../sim/pearlwick.mjs';
import * as E from '../src/towns/pearlwick/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { loadPrototype as loadApp } from '../src/towns/prototypes.mjs';

const here = new URL('..', import.meta.url).pathname;
const fresh = (seed = 5) => { setRandom(rng(seed)); return E.newState(); };
const onBench = (S, kind = 'teapot') => { S.bench = E.makeObject(S, kind); return S.bench; };
const mend = (S, o, polish = o.sweet) => { o.shards.forEach((s, k) => { s.rot = 0; const t = E.target(o, s); E.fitShard(S, k, t.x, t.y); }); o.polish = polish; return E.shelve(S); };

for (const seed of [11, 12, 13, 14]) {
  test(`Pearlwick paces like a game (seed ${seed})`, () => {
    const r = runPolish({ seed });
    const mins = r.played / 60, max = r.gaps[r.gaps.length - 1];
    assert.ok(r.S.ended, 'restores the ballroom mirror');
    assert.ok(mins > 60 && mins < 130, `takes ${mins.toFixed(0)} min (want 60-130 for the sim player)`);
    assert.ok(max < 10 * 60, `longest wait between purchases ${max.toFixed(0)}s (want under 10 min)`);
    assert.ok(r.firstBuy < 90, `something to buy inside the first minute and a half (${r.firstBuy?.toFixed(0)}s)`);
    const auto = Math.min(r.firstAppr, r.firstAuction) / r.played;
    assert.ok(auto > 0.1 && auto < 0.32, `automation arrives about a fifth of the way in (${(auto * 100).toFixed(0)}%)`);
    assert.ok(r.S.recycled > 50 && r.S.restored > 200, 'the bot both restores and recycles');
    assert.ok(r.S.apprMade > 0 && r.S.brokered > 0, 'apprentices and the auctioneer both do work');
  });
}

test('over-polishing strips the patina and lowers the value', () => {
  const S = fresh(), o = onBench(S);
  o.polish = 0; const plain = E.finish(o, S).mult;
  o.polish = o.sweet; const right = E.finish(o, S).mult;
  o.polish = o.sweet + 0.3; const over = E.finish(o, S);
  assert.equal(plain, 1, 'no polish: the value as it is');
  assert.ok(right > 1.2, `polished to the line: worth more (×${right.toFixed(2)})`);
  assert.ok(over.mult < plain && over.patina < 0.2, `polished past it: worth less than not polishing at all (×${over.mult.toFixed(2)})`);
  // polishing speeds up the longer the cloth is held
  o.phase = 'polish'; o.polish = 0; o.holdT = 0;
  E.polishStep(S, 0.5, true); const a = o.polish; E.polishStep(S, 0.5, true); const b = o.polish - a;
  assert.ok(b > a, 'holding longer polishes faster: stopping in time is the skill');
  E.polishStep(S, 0.5, false); assert.equal(o.holdT, 0, 'letting go resets the cloth');
});

test('over-polishing means fewer units of stock; careful work means more', () => {
  const S = fresh();
  const units = (polish, misfit) => { setRandom(rng(9)); const s2 = E.newState(); const o = onBench(s2, 'vase'); E.restore(s2); if (misfit) o.grade -= 0.2; return mend(s2, o, polish === 'sweet' ? o.sweet : polish).units; };
  const right = units('sweet'), over = units(1.5), crooked = units('sweet', true);
  assert.ok(over < right * 0.7, `over-polished: ${over.toFixed(2)} vs ${right.toFixed(2)} pieces`);
  assert.ok(crooked < right, 're-glued shards: fewer units');
  void S;
});

test('income comes only from the market: restoring and recycling make stock, selling makes money', () => {
  const S = fresh(), o = onBench(S, 'teapot');
  E.appraise(S); const q = E.recycle(S);
  assert.ok(q > 0 && S.inv.oddments === q && S.cash === 0, 'recycling makes oddments, not money');
  const o2 = onBench(S, 'cup'); E.restore(S); const pc = mend(S, o2);
  assert.ok(pc.units > 0 && S.inv.bricabrac === pc.units && S.cash === 0, 'restoring makes stock of its category');
  const got = E.sell(S, 'bricabrac');
  assert.ok(got > 0 && S.cash === got && S.earned === got && S.inv.bricabrac === 0);
  void o;
});

test('the market sags as you sell and climbs back; more buyers deepen it', () => {
  const S = fresh();
  S.inv.bricabrac = 200;
  const p0 = E.price(S, 'bricabrac');
  E.sell(S, 'bricabrac', 40);
  assert.ok(E.price(S, 'bricabrac') < p0 * 0.6, 'selling a lot at once sags the price');
  for (let i = 0; i < 1200; i++) E.step(S, 0.1, { background: true });
  assert.ok(S.mk.bricabrac.sat > 0.95, 'it climbs back');
  const d0 = E.depth(S, 'bricabrac'); S.cash = 1e6; E.buyLine(S, 'buyers');
  assert.ok(E.depth(S, 'bricabrac') > 2 * d0, 'More Buyers deepens the market');
  assert.deepEqual(E.unlockedMats(E.newState()), ['oddments', 'bricabrac'], 'finer lines unlock with grander houses');
});

test('the auctioneer sells only at or above the usual price, keeping it at three quarters or better', () => {
  const S = fresh(); S.up.broker = 1; S.inv.bricabrac = 500;
  for (const m of E.MAT_IDS) S.mk[m].drift = 0;
  const o = E.step(S, 4.01, { background: true });
  assert.ok(o.broker && S.inv.bricabrac < 500 && S.cash > 0, 'sells the easy part');
  assert.ok(S.mk.bricabrac.sat >= 0.74, 'never below three quarters');
  S.mk.bricabrac.shock = 0.55; const c = S.cash; S.brokerT = 0;
  for (let i = 0; i < 50; i++) E.step(S, 0.1, { background: true });
  assert.equal(S.cash, c, 'holds when the price is low');
});

test('a famous collector is a rumour (one category ×1.8); a dealer clearing stock is a glut', () => {
  const S = fresh(); S.tier = 2;
  const ev = E.startEvent(S, 'collector');
  assert.ok(ev.mat && ev.mat !== 'oddments' && S.mk[ev.mat].shock === 1.8);
  E.endEvent(S); assert.equal(S.mk[ev.mat].shock, 1);
  const g = E.startEvent(S, 'dealer'); assert.equal(S.mk[g.mat].shock, 0.55);
  E.endEvent(S); assert.equal(S.mk[g.mat].shock, 1);
});

test('judging: a fake makes little stock; a fine rare piece makes a lot', () => {
  const S = fresh(); let fake, rare;
  for (let i = 0; i < 400 && !(fake && rare); i++) { const o = E.makeObject(S, 'vase'); if (o.fake) fake = o; if (o.rarity === 'rare' || o.rarity === 'very rare') rare = o; }
  assert.ok(E.estUnits(S, fake) < E.estUnits(S, rare) / 5, 'appraisal matters');
  assert.ok(E.estValue(S, fake) < 2.4 * E.scrapValue(S, fake) || E.estValue(S, fake) < E.estValue(S, rare) / 5);
});

test('fitting: a shard snaps when near its spot and the right way up; a wrong fit costs grade', () => {
  const S = fresh(), o = onBench(S, 'vase');
  E.restore(S);
  const s = o.shards[0], tg = E.target(o, s);
  s.rot = 1;
  assert.equal(E.fitShard(S, 0, tg.x + 2, tg.y), 'misfit', 'the wrong way round: glued crooked');
  assert.ok(o.grade < 1 && S.misfits === 1, 're-gluing costs grade');
  assert.ok(!s.fit && Math.hypot(s.x - tg.x, s.y - tg.y) > 10, 'it comes back off the outline');
  E.rotate(S, 0); E.rotate(S, 0); E.rotate(S, 0);
  assert.equal(s.rot, 0);
  assert.equal(E.fitShard(S, 0, tg.x + 60, tg.y), 'loose', 'far away: just put down');
  assert.equal(E.fitShard(S, 0, tg.x + 3, tg.y - 2), 'fit');
  for (let i = 1; i < o.shards.length; i++) { o.shards[i].rot = 0; const t = E.target(o, o.shards[i]); E.fitShard(S, i, t.x, t.y); }
  assert.equal(o.phase, 'polish', 'whole again: on to the polish');
  o.polish = o.sweet;
  const pc = E.shelve(S);
  assert.ok(pc.units > 0 && S.inv.china === pc.units && S.restored === 1, 'into stock');
});

test('reputation rises with good restorations and brings buyers (a deeper market)', () => {
  const S = fresh(), d0 = E.depth(S, 'bricabrac');
  for (let i = 0; i < 20; i++) { const o = onBench(S, 'cup'); E.restore(S); mend(S, o); }
  assert.ok(E.depth(S, 'bricabrac') > d0, 'good work is talked about');
  const rep = S.rep;
  const o = onBench(S, 'cup'); E.restore(S); o.shards.forEach((s, k) => { s.rot = 0; const t = E.target(o, s); E.fitShard(S, k, t.x, t.y); }); o.polish = 1.5; E.shelve(S);
  assert.ok(S.rep < rep, 'over-polished work lowers it');
});

test('automation: apprentices and the auctioneer work on in the background and while away', () => {
  const S = fresh();
  S.appr = 2; S.up.broker = 1;
  for (let i = 0; i < 2000; i++) E.step(S, 0.1, { background: true });
  assert.ok(S.apprMade > 0, 'apprentices restore simple things');
  assert.ok(S.brokered > 0 && S.earned > 0, 'the auctioneer sells');
  assert.equal(S.ev, null, 'no new events start while the game is in the background');
  const e0 = S.earned, got = E.offline(S, 10 * 3600);
  assert.ok(got && got.secs === E.AWAY_CAP, 'time away is capped at two hours');
  assert.ok(got.cash > 0 && Math.abs(S.earned - e0 - got.cash) < 1e-6);
  const S2 = fresh(); S2.appr = 2; const half = E.offline(S2, 3600).cash;
  const S3 = fresh(); S3.appr = 2; S3.up.broker = 1; const tq = E.offline(S3, 3600).cash;
  assert.ok(Math.abs(tq / half - 1.5) < 1e-6, 'three quarters through the auctioneer, half without');
  const att = runPolish({ seed: 11 });
  assert.ok(got.cash / got.secs < att.S.earned / att.played / 10, 'away earns a small fraction of attended play');
  assert.equal(E.offline(E.newState(), 3600), null, 'nothing away without apprentices');
});

test('the finale, the ending and the postgame', () => {
  const S = fresh();
  S.earned = E.GOAL; S.tier = 4;
  assert.ok(E.ready(S));
  const o = E.startShowdown(S);
  assert.ok(o.finale && o.phase === 'fit' && o.shards.length >= 12, 'the great mirror, in many pieces');
  o.shards.forEach((s, i) => { s.rot = 0; const t = E.target(o, s); E.fitShard(S, i, t.x, t.y); });
  o.polish = o.sweet;
  const r = E.shelve(S);
  assert.ok(r.finale && S.ended && !S.show);
  const t = S.t; E.step(S, 10); assert.equal(S.t, t, 'nothing moves after the ending until "keep going"');
  S.post = true; E.step(S, 10); assert.ok(S.t > t, 'the postgame runs');
});

test('saves round-trip', () => {
  const S = fresh(); onBench(S); E.restore(S); S.up.loupe = 1; S.lv.glue = 2;
  const back = loadApp('pearlwick', JSON.parse(JSON.stringify(S)));
  assert.equal(back.bench.shards.length, S.bench.shards.length);
  assert.equal(back.up.loupe, 1); assert.equal(back.lv.glue, 2); assert.equal(back.lv.buyers, 0);
  assert.equal(back.mk.bricabrac.sat, 1); assert.equal(back.inv.objets, 0);
});

test('the reveal is protected: Pearlwick names no other game, protagonist or the computer', () => {
  const files = ['src/towns/pearlwick/page.mjs', 'src/towns/pearlwick/economy.mjs', 'src/towns/pearlwick/art.mjs', 'src/towns/pearlwick/icon.mjs'];
  const text = files.map(f => readFileSync(here + f, 'utf8')).join('\n');
  const bad = /Lowmarsh|Tumble Hill|seminar|flower|heron|kite|lanyard|Wilt Your|Reel Your|Scrap Your|Sink Your|Tinspar|Incremendle/i;
  assert.ok(!bad.test(text), `found: ${text.match(bad)?.[0]}`);
  assert.ok((text.match(/Tanglewake/g) || []).length <= 1, 'a neighbouring town comes up once at most');
});
