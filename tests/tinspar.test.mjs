// Scrap Your Way to Success (Tinspar Works): pacing across seeds, and the rules of the bench.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../src/towns/tinspar/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { runScrap } from '../sim/tinspar.mjs';
import { APPS } from '../src/apps.mjs';

const fresh = (seed = 5) => { setRandom(rng(seed)); return E.newState(); };
const byName = (m, n) => m.parts.find(p => p.n === n);
const unscrew = (S, p) => p.fast.forEach((f, i) => { const m = E.cur(S); if (!E.blockerOf(m, p, f)) E.turn(S, p.id, i, 99); });
// A mangle with every optional part, so the tests know what's on the bench.
function mangle(S) {
  setRandom(() => 0.01);   // optional parts present, no jitter surprises, little rust
  const m = E.makeMachine(S, 'mangle'); S.bench = m; return m;
}

for (const seed of [11, 12, 13, 14]) {
  test(`Tinspar paces like a game of its own (seed ${seed})`, () => {
    const r = runScrap({ seed });
    const mins = r.played / 60, max = r.gaps[r.gaps.length - 1];
    assert.ok(r.S.ended, 'reaches the Great Engine and takes it apart');
    assert.ok(mins > 60 && mins < 130, `takes ${mins.toFixed(0)} min (want 60-130 for the sim player)`);
    assert.ok(max < 10 * 60, `longest wait between purchases ${max.toFixed(0)}s (want under 10 min)`);
    assert.ok(r.firstBuy < 90, `first purchase at ${r.firstBuy.toFixed(0)}s (want inside a minute and a half)`);
    const f = r.firstAppr / r.played;
    assert.ok(f > 0.1 && f < 0.32, `first apprentice ${(f * 100).toFixed(0)}% of the way in (want about a fifth)`);
    assert.ok(r.S.fromOrders > r.S.earned * 0.5, 'orders are the main income');
    assert.ok(r.S.collapses > 0 && r.S.forced > 0, 'a human-ish player collapses and bends things now and then');
  });
}

test('the sim is deterministic for a seed', () => {
  const a = runScrap({ seed: 21 }), b = runScrap({ seed: 21 });
  assert.equal(a.summary, b.summary);
});

test('a fresh Works has what the computer needs, and the first order matches the first machine', () => {
  const S = fresh();
  for (const k of ['t', 'cash', 'earned', 'sold', 'seen', 'up', 'ended', 'post', 'show', 'lastSeen', 'lv', 'inv', 'mk']) assert.ok(k in S, k);
  assert.equal(S.cash, 0);
  assert.deepEqual(S.yard, ['mangle', 'mangle']);
  assert.deepEqual(S.orders[0].want, { gear: 2 });
  assert.ok(E.TPL.mangle.parts.filter(p => p.k === 'gear').length >= 2);
  assert.deepEqual(APPS.tinspar.create().yard, ['mangle', 'mangle']);
});

test('reading the machine: what lies in front of a part blocks it, fasteners under a plate are out of reach', () => {
  const S = fresh(), m = mangle(S);
  const crank = byName(m, 'crank'), gear1 = byName(m, 'gear1'), presser = byName(m, 'presser'), spring1 = byName(m, 'spring1');
  assert.equal(E.coverOf(m, gear1), crank, 'the crank handle lies over the top gear');
  assert.equal(E.coverOf(m, crank), null, 'nothing lies over the crank');
  assert.equal(E.blockerOf(m, spring1, spring1.fast[0]), presser, 'the spring’s screw is under the presser plate');
  assert.ok(!E.reachable(m).some(([p]) => p === spring1), 'so it is not in reach');
  unscrew(S, crank);
  assert.ok(E.isFree(m, crank) && E.isSafe(m, crank));
  E.lift(S, crank.id);
  unscrew(S, gear1);
  assert.ok(E.isFree(m, gear1), 'with the crank gone and its nut out, the gear is free');
});

test('lifting a part that is still held does nothing; forcing it bends or cracks it', () => {
  const S = fresh(), m = mangle(S);
  const crank = byName(m, 'crank'), gear1 = byName(m, 'gear1');
  const r = E.lift(S, crank.id);
  assert.ok(r.stuck && r.fastened === 1 && !crank.gone, 'still screwed in: it stays put and says why');
  const r2 = E.lift(S, gear1.id);
  assert.ok(r2.stuck && r2.over === crank.id, 'under the crank: it says so');
  const f = E.lift(S, crank.id, { force: true });
  assert.equal(f.how, 'bent'); assert.ok(crank.gone && crank.grade < 1); assert.equal(S.forced, 1);
  unscrew(S, gear1);
  const before = gear1.grade;
  unscrew(S, byName(m, 'gear2'));
  const g = E.lift(S, byName(m, 'roller1').id, { force: true });
  assert.equal(g.how, 'cracked', 'pulled out from under the gear: cracked');
  assert.equal(gear1.grade, before, 'the gear in front is untouched');
});

test('lift a part with something loose resting on it and it falls: a collapse', () => {
  const S = fresh(), m = mangle(S);
  for (const n of ['crank', 'gear1', 'gear2', 'presser']) { unscrew(S, byName(m, n)); E.lift(S, byName(m, n).id); }
  const r1 = byName(m, 'roller1'), r2 = byName(m, 'roller2');
  unscrew(S, r1); unscrew(S, r2);
  for (const n of ['spring1', 'spring2']) unscrew(S, byName(m, n));
  assert.ok(E.isFree(m, r2) && !E.isSafe(m, r2), 'the bottom roller is free, but the top one rests on it, loose');
  setRandom(() => 0.1);   // the drop breaks it
  const res = E.lift(S, r2.id);
  assert.ok(res.fell.some(f => f.id === r1.id), 'the top roller fell');
  assert.ok(res.fell.length >= 2, 'and the springs resting on it fell with it');
  assert.equal(S.collapses, 1); assert.ok(r1.fallen && r1.grade < E.SOUND, 'it broke');
  assert.equal(r1.y + r1.h, m.floor, 'it lies on the bench');
});

test('the right order strips a machine cleanly: every orderable part to the shelf, nothing broken', () => {
  const S = fresh(); S.lv.shelf = 3; const m = mangle(S);
  for (let n = 0; n < 200 && E.present(m).length; n++) {
    const safe = E.present(m).filter(p => E.isSafe(m, p)).sort((a, b) => b.d - a.d)[0];
    if (safe) { E.lift(S, safe.id); continue; }
    const [p, i] = E.reachable(m).sort((a, b) => b[0].d - a[0].d)[0];
    E.turn(S, p.id, i, 99);
  }
  assert.equal(S.bench, null, 'the bench is clear');
  assert.equal(S.collapses, 0); assert.equal(S.forced, 0);
  const want = m.parts.filter(p => E.orderable(p.k)).length;
  assert.equal(E.stockTotal(S), want, 'every orderable part is on the shelf');
  assert.ok(S.inv.iron > 0 && S.inv.tin > 0, 'the frame and the plate went for scrap');
  assert.equal(S.machines, 1);
});

test('turning takes longer for rusty bolts, shorter with better tools, oil and spanners', () => {
  const S = fresh(), clean = { b: 0, rust: 0 }, rusty = { b: 1, rust: 1 };
  assert.ok(E.turnTime(S, rusty) > 3 * E.turnTime(S, clean));
  const t0 = E.turnTime(S, rusty);
  S.up.oil = 1; const t1 = E.turnTime(S, rusty); S.up.spanners = 1; const t2 = E.turnTime(S, rusty); S.lv.driver = 5; const t3 = E.turnTime(S, rusty);
  assert.ok(t0 > t1 && t1 > t2 && t2 > t3);
});

test('orders: fill from the shelf for the price; missing parts or a missed deadline, no money', () => {
  const S = fresh();
  const o = S.orders[0];
  assert.equal(E.fill(S, o.id), null, 'nothing on the shelf yet');
  S.stock.gear = 2;
  assert.equal(E.fill(S, o.id), o);
  assert.equal(S.cash, o.price); assert.equal(S.earned, o.price); assert.equal(S.fromOrders, o.price);
  assert.equal(S.stock.gear, undefined); assert.equal(S.orders.length, 0); assert.equal(S.filled, 1);
  const o2 = E.newOrder(S); S.t = o2.until + 1;
  const out = E.step(S, 0.1);
  assert.ok(out.expired.includes(o2) && !S.orders.includes(o2)); assert.equal(S.expired, 1);
});

test('the shelf holds so many parts; past that, the one nobody ordered goes for scrap', () => {
  const S = fresh(); S.orders = [{ id: 9, who: 'x', want: { gear: 3 }, price: 1, until: 999, len: 999 }];
  for (let i = 0; i < 6; i++) E.addStock(S, 'roller');
  E.addStock(S, 'gear'); E.addStock(S, 'gear');
  assert.equal(E.stockTotal(S), 8);
  const iron = S.inv.iron;
  const bumped = E.addStock(S, 'gear');
  assert.equal(bumped, 'roller', 'a roller nobody asked for made room for a gear somebody did');
  assert.equal(S.stock.gear, 3); assert.equal(E.stockTotal(S), E.shelfCap(S));
  assert.ok(S.inv.iron > iron);
});

test('scrap the rest: what is left goes to the bins at about half', () => {
  const S = fresh(), m = mangle(S);
  const r = E.binRest(S);
  assert.equal(r.binned, m.parts.length); assert.equal(S.bench, null); assert.ok(S.inv.iron > 0);
});

test('apprentices take only easy machines from the yard, and keep working in the background', () => {
  const S = fresh(); S.tier = 3; S.appr = 2; S.yard = ['clock', 'typewriter', 'mangle', 'sewing'];
  E.step(S, 0.1, { background: true });
  assert.deepEqual(S.jobs.map(j => j.type).sort(), ['mangle', 'sewing'], 'tier 3: they take mangles and sewing machines');
  assert.deepEqual(S.yard, ['clock', 'typewriter']);
  const before = S.machines;
  for (let i = 0; i < 2000; i++) APPS.tinspar.background(S, 0.1);
  assert.ok(S.machines > before, 'they finished some while the window was closed');
  S.up.manual = 1;
  assert.equal(E.easyTier(S), 2, 'the manual lets them take the next kind up');
});

test('the clerk fills what the shelf can cover', () => {
  const S = fresh(); S.up.clerk = 1; S.stock.gear = 2;
  let filled = 0;
  for (let i = 0; i < 40; i++) filled += E.step(S, 0.1).filled.length;
  assert.equal(filled, 1); assert.ok(S.cash > 0);
});

test('time away: nothing without apprentices, capped at two hours, a small share of an attended Works', () => {
  const S = fresh();
  assert.equal(E.offline(S, 3600), null);
  Object.assign(S, { tier: 3, appr: 8, yardLv: 6 }); S.up.clerk = 1; S.up.cart = 1; S.up.manual = 1;
  const a = E.offline(structuredClone(S), 2 * 3600), b = E.offline(structuredClone(S), 10 * 3600);
  assert.ok(a.cash > 0 && a.machines > 0);
  assert.equal(a.cash, b.cash, 'capped at two hours');
  assert.equal(E.offline(S, 30), null, 'under a minute is not away');
  const ended = fresh(); Object.assign(ended, { appr: 3, ended: true });
  assert.equal(E.offline(ended, 3600), null);
});

test('a finished Works stands still until "next machine, please"', () => {
  const S = fresh(); S.ended = true;
  const t = S.t; E.step(S, 5);
  assert.equal(S.t, t);
  S.post = true; E.step(S, 5);
  assert.equal(S.t, t + 5);
});

test('the finale: six figures and the last bay bring in the Great Engine; stripping all of it ends the game', () => {
  const S = fresh();
  assert.ok(!E.ready(S));
  S.earned = E.GOAL; S.tier = E.MAX_TIER; S.bench = E.makeMachine(S, 'pump');
  assert.ok(E.ready(S));
  const m = E.startShowdown(S);
  assert.equal(S.bench, null); assert.equal(S.yard[0], 'pump', 'the pump on the bench went back to the yard');
  assert.ok(m.finale && m.parts.length >= 20);
  assert.ok(byName(m, 'box') && E.coverOf(m, byName(m, 'box')), 'the tin box is inside, behind the boiler');
  S.lv.driver = 5;
  let done = null;
  for (let n = 0; n < 1000 && !done; n++) {
    const safe = E.present(m).filter(p => E.isSafe(m, p)).sort((a, b) => b.d - a.d)[0];
    if (safe) { done = E.lift(S, safe.id).done; continue; }
    const r = E.reachable(m).sort((a, b) => b[0].d - a[0].d)[0];
    if (r) { E.turn(S, r[0].id, r[1], 99); continue; }
    const free = E.present(m).find(p => E.isFree(m, p));
    done = E.lift(S, (free || E.present(m)[0]).id, { force: !free }).done;
  }
  assert.equal(done, 'engine');
  const eng = E.finishShowdown(S);
  assert.ok(S.ended && !S.show); assert.ok(eng.grade > 0.9, 'read carefully, it comes apart nearly whole');
  assert.ok(APPS.tinspar.complete(S));
});

test('spoiler guard: Tinspar never names another game, its world or the computer', () => {
  const dir = new URL('../src/towns/tinspar/', import.meta.url);
  const text = fs.readdirSync(dir).map(f => fs.readFileSync(new URL(f, dir), 'utf8')).join('\n');
  const bad = /Lowmarsh|Tumble Hill|seminar|flower|kites?\b|Kite Club|heron|wader|Tanglewake|lanyard|Wilt Your Way|Reel Your Way|Polish Your Way|Sink Your Way|Wealth|Riches|Prosperity|cove\b/i;
  const m = text.match(bad);
  assert.equal(m, null, `mentions ${m?.[0]}`);
  assert.ok((text.match(/Pearlwick/g) || []).length <= 1, 'a neighbouring town comes up once, at most');
});
