// Pearlwick: pacing across seeds, and the shop's rules. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runPolish } from '../sim/pearlwick.mjs';
import * as E from '../src/towns/pearlwick/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { loadApp } from '../src/computer.mjs';

const here = new URL('..', import.meta.url).pathname;
const fresh = (seed = 5) => { setRandom(rng(seed)); return E.newState(); };
const onBench = (S, kind = 'teapot') => { S.bench = E.makeObject(S, kind, { noSet: true }); return S.bench; };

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
    assert.ok(r.S.apprMade > 0 && r.S.auctioned > 0, 'apprentices and the evening auction both do work');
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

test('a set is worth more together than its pieces apart', () => {
  const S = fresh();
  const pc = (id, value) => ({ id, lot: id, kind: 'candlestick', set: 99, setSize: 3, value, t: 0 });
  S.shelf = [pc(1, 10), pc(2, 10), pc(3, 10)];
  const apart = 3 * E.fairOf(S, [S.shelf[0]]);
  assert.ok(E.fairOf(S, S.shelf.slice(0, 2)) > 2 * E.fairOf(S, [S.shelf[0]]), 'a pair beats two singles');
  assert.ok(E.fairOf(S, S.shelf) > 1.5 * apart, 'the full set is worth far more');
  // collectors (with a card index) ask for the whole set at once
  S.up.cardindex = 1; S.offers = [];
  const of = E.makeOffer(S);
  assert.equal(of.pieces.length, 3, 'the offer is for the set');
  // the evening auction leaves an unfinished set alone (unless the shelf is full)
  S.shelf = [pc(1, 10), pc(2, 10), { id: 4, lot: 4, kind: 'teapot', set: null, value: 5, t: 0 }]; S.lv.auction = 1; S.shelfLv = 3;
  assert.deepEqual(E.auctionPick(S).map(x => x.id), [4]);
});

test('judging: recycling pays at once; restoring needs shelf room and takes the shards', () => {
  const S = fresh(), o = onBench(S);
  assert.equal(E.appraise(S).known, true);
  const before = S.cash, got = E.recycle(S);
  assert.ok(got > 0 && S.cash === before + got && !S.bench, 'recycled for its materials, instantly');
  onBench(S, 'vase');
  S.shelf = Array.from({ length: E.shelfCap(S) }, (_, i) => ({ id: 1000 + i, kind: 'cup', value: 1, t: 0 }));
  assert.equal(E.restore(S), false, 'a full shelf: no room to restore');
  S.shelf = [];
  assert.equal(E.restore(S), true);
  assert.equal(S.bench.phase, 'fit');
  assert.ok(S.bench.shards.length >= 3, 'broken into shards');
  void o;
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
  assert.ok(pc.value > 0 && S.shelf.includes(pc) && S.restored === 1, 'onto the shelf');
});

test('offers: accept now or wait; they expire', () => {
  const S = fresh();
  S.shelf = [{ id: 1, lot: 1, kind: 'teapot', value: 20, t: 0 }];
  const of = E.makeOffer(S);
  assert.ok(of && of.amt > 0 && of.until > S.t);
  const t = of.until - S.t;
  E.step(S, t + 0.1);
  assert.ok(!S.offers.find(x => x.id === of.id), 'gone once it expires');
  S.offers = [];
  const of2 = E.makeOffer(S), cash = S.cash;
  assert.equal(E.accept(S, of2.id), of2.amt);
  assert.equal(S.cash, cash + of2.amt);
  assert.equal(S.shelf.length, 0, 'the piece leaves the shelf');
});

test('reputation rises with good restorations and lifts offers', () => {
  const S = fresh(), r0 = E.repMult(S);
  for (let i = 0; i < 20; i++) { const o = onBench(S, 'cup'); E.restore(S); o.shards.forEach((s, k) => { s.rot = 0; const t = E.target(o, s); E.fitShard(S, k, t.x, t.y); }); o.polish = o.sweet; E.shelve(S); S.shelf = []; }
  assert.ok(E.repMult(S) > r0, 'good work is talked about');
  const rep = S.rep;
  const o = onBench(S, 'cup'); E.restore(S); o.shards.forEach((s, k) => { s.rot = 0; const t = E.target(o, s); E.fitShard(S, k, t.x, t.y); }); o.polish = 1.5; E.shelve(S);
  assert.ok(S.rep < rep, 'over-polished work lowers it');
});

test('automation: apprentices and the evening auction work on in the background and while away', () => {
  const S = fresh();
  S.appr = 2; S.lv.auction = 1; S.shelfLv = 4;
  for (let i = 0; i < 2000; i++) E.step(S, 0.1, { background: true });
  assert.ok(S.apprMade > 0, 'apprentices restore simple things');
  assert.ok(S.auctioned > 0 && S.earned > 0, 'the auction sells at dusk');
  assert.equal(S.ev, null, 'no new events start while the game is in the background');
  const e0 = S.earned, got = E.offline(S, 10 * 3600);
  assert.ok(got && got.secs === E.AWAY_CAP, 'time away is capped at two hours');
  assert.ok(got.cash > 0 && S.earned === e0 + got.cash);
  // about a thirtieth of an attended shop
  const att = runPolish({ seed: 11 });
  assert.ok(got.cash / got.secs < att.S.earned / att.played / 10, 'away earns a small fraction of attended play');
  assert.equal(E.offline(E.newState(), 3600), null, 'nothing away without apprentices and an auction');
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

test('saves round-trip through the computer', () => {
  const S = fresh(); onBench(S); E.restore(S); S.up.loupe = 1; S.lv.glue = 2;
  const back = loadApp('pearlwick', JSON.parse(JSON.stringify(S)));
  assert.equal(back.bench.shards.length, S.bench.shards.length);
  assert.equal(back.up.loupe, 1); assert.equal(back.lv.glue, 2); assert.equal(back.lv.auction, 0);
});

test('the reveal is protected: Pearlwick names no other game, protagonist or the computer', () => {
  const files = ['src/towns/pearlwick/page.mjs', 'src/towns/pearlwick/economy.mjs', 'src/towns/pearlwick/art.mjs', 'src/towns/pearlwick/icon.mjs'];
  const text = files.map(f => readFileSync(here + f, 'utf8')).join('\n');
  const bad = /Lowmarsh|Tumble Hill|seminar|flower|heron|kite|lanyard|Wilt Your|Reel Your|Scrap Your|Sink Your|Tinspar|Incremendle/i;
  assert.ok(!bad.test(text), `found: ${text.match(bad)?.[0]}`);
  assert.ok((text.match(/Tanglewake/g) || []).length <= 1, 'a neighbouring town comes up once at most');
});
