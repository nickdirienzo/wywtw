// Scrap Your Way to Success (Tinspar Works): pacing across seeds, and the rules of the bench.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../src/towns/tinspar/economy.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import { runScrap } from '../sim/tinspar.mjs';
import { TOWNS as APPS } from '../src/towns.mjs';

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
    assert.equal(r.S.sold, r.S.earned, 'every dollar came from selling materials on the market');
    assert.ok(r.S.collapses > 0 && r.S.forced > 0, 'a human-ish player collapses and bends things now and then');
  });
}

test('the sim is deterministic for a seed', () => {
  const a = runScrap({ seed: 21 }), b = runScrap({ seed: 21 });
  assert.equal(a.summary, b.summary);
});

test('a fresh Works has what the computer needs, and a market for its materials', () => {
  const S = fresh();
  for (const k of ['t', 'cash', 'earned', 'sold', 'seen', 'up', 'ended', 'post', 'show', 'lastSeen', 'lv', 'inv', 'mk']) assert.ok(k in S, k);
  assert.equal(S.cash, 0);
  assert.deepEqual(S.yard, ['mangle', 'mangle']);
  assert.deepEqual(Object.keys(S.inv), E.MAT_IDS); assert.deepEqual(Object.keys(S.mk), E.MAT_IDS);
  assert.ok(E.MAT_IDS.length >= 6 && E.MAT_IDS.every(m => E.MATS[m].base > 0 && E.MATS[m].depth > 0));
  assert.deepEqual(E.unlockedMats(S), ['tin', 'iron', 'smalls'], 'three to start; the rest come with the bays');
  for (const k of E.KIND_IDS) assert.ok(E.MATS[E.KINDS[k].mat], k);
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

test('gravity doesn’t wait: a part left hanging over a gap falls when its last fastener comes out', () => {
  setRandom(() => 0.4);
  const S = E.newState(); S.yard = ['mangle']; E.loadMachine(S);
  const m = S.bench, part = n => m.parts.find(p => p.n === n);
  // clear the front, then take the bottom roller out from under the top one, which is still screwed in
  for (const n of ['crank', 'gear1', 'gear2', 'presser']) { const p = part(n); if (p) { unscrew(S, p); assert.ok(!E.lift(S, p.id).stuck, n); } }
  const r1 = part('roller1'), r2 = part('roller2');
  unscrew(S, r2);
  assert.ok(E.isFree(m, r2) && !E.isSafe(m, r2), 'free, but not safe: the top roller rests on it');
  const res = E.lift(S, r2.id);
  assert.equal(res.fell.length, 0, 'the top roller holds, by its screws');
  assert.ok(E.hanging(m, r1) && !r1.fallen);
  // every screw but the last: still hanging
  r1.fast.slice(0, -1).forEach((f, i) => assert.equal(E.turn(S, r1.id, i, 99), 'out'));
  assert.ok(!r1.fallen);
  const last = E.turn(S, r1.id, r1.fast.length - 1, 99);
  assert.ok(last.out && last.fell.some(f => f.id === r1.id), 'the last screw out: it falls');
  assert.ok(r1.fallen && r1.y + r1.h === m.floor, 'to the bench');
  const spring = part('spring1');
  assert.ok(!spring.fallen && E.hanging(m, spring), 'the spring on top is still screwed in: now it hangs, in its turn');
  assert.ok(E.turn(S, spring.id, 0, 99).fell.some(f => f.id === spring.id), 'and falls when its screw comes out');
  assert.equal(S.collapses, 2);
  assert.ok(!E.unsupported(m, r1), 'on the bench now: it can be lifted');
  setRandom(Math.random);
});

test('the right order strips a machine cleanly: everything into the stores at full grade', () => {
  const S = fresh(); const m = mangle(S);
  for (let n = 0; n < 200 && E.present(m).length; n++) {
    const safe = E.present(m).filter(p => E.isSafe(m, p)).sort((a, b) => b.d - a.d)[0];
    if (safe) { E.lift(S, safe.id); continue; }
    const [p, i] = E.reachable(m).sort((a, b) => b[0].d - a[0].d)[0];
    E.turn(S, p.id, i, 99);
  }
  assert.equal(S.bench, null, 'the bench is clear');
  assert.equal(S.collapses, 0); assert.equal(S.forced, 0);
  const full = m.parts.reduce((a, p) => ({ ...a, [E.KINDS[p.k].mat]: (a[E.KINDS[p.k].mat] || 0) + p.s }), {});
  for (const [mat, q] of Object.entries(full)) assert.ok(Math.abs(S.inv[mat] - q) < 1e-6, `${mat}: every unit there`);
  assert.ok(S.inv.iron > 0 && S.inv.tin > 0 && S.inv.smalls > 0);
  assert.equal(S.machines, 1);
});

test('turning takes longer for rusty bolts, shorter with better tools, oil and spanners', () => {
  const S = fresh(), clean = { b: 0, rust: 0 }, rusty = { b: 1, rust: 1 };
  assert.ok(E.turnTime(S, rusty) > 3 * E.turnTime(S, clean));
  const t0 = E.turnTime(S, rusty);
  S.up.oil = 1; const t1 = E.turnTime(S, rusty); S.up.spanners = 1; const t2 = E.turnTime(S, rusty); S.lv.driver = 5; const t3 = E.turnTime(S, rusty);
  assert.ok(t0 > t1 && t1 > t2 && t2 > t3);
});

test('grade scales what a part yields: careful disassembly pays', () => {
  const S = fresh(), a = mangle(S), crank = byName(a, 'crank');
  unscrew(S, crank); const clean = E.lift(S, crank.id).tray.q;
  const S2 = fresh(), b = mangle(S2);
  const bent = E.lift(S2, byName(b, 'crank').id, { force: true }).tray.q;
  assert.ok(bent < clean * 0.8, `a bent crank is ${bent.toFixed(2)} lb against ${clean.toFixed(2)}`);
});

test('the market: you are the only seller, so selling sags the price and it climbs back', () => {
  const S = fresh(); S.inv.iron = 300;
  const p0 = E.price(S, 'iron'), first = E.quote(S, 'iron', 100);
  const got = E.sell(S, 'iron', 100);
  assert.equal(got, first); assert.equal(S.cash, got); assert.equal(S.earned, got); assert.equal(S.sold, got);
  assert.ok(E.price(S, 'iron') < p0 * 0.9, 'the price sagged');
  assert.ok(E.quote(S, 'iron', 100) < first, 'the next hundred fetch less');
  for (let i = 0; i < 1200; i++) E.market.step(S, 0.1);
  assert.ok(E.price(S, 'iron') > p0 * 0.8, 'and it came back');
  const d0 = E.depth(S, 'iron'); S.lv.buyers = 2;
  assert.ok(E.depth(S, 'iron') >= d0 * 5, 'more buyers: a deeper market');
  assert.equal(E.buyLine(fresh(), 'buyers'), false, 'no money, no adverts');
});

test('the sales clerk sells only at or above the usual price, and keeps it at three quarters', () => {
  const S = fresh(); S.up.clerk = 1; S.inv.iron = 1000; S.inv.tin = 1000;
  S.mk.tin.drift = -0.3;   // tin is cheap today: the clerk leaves it
  S.mk.iron.drift = 0.1;
  const out = E.step(S, 4.01);
  assert.ok(out.clerk && out.clerk.every(([m]) => m === 'iron'), 'it sold iron, not cheap tin');
  assert.ok(S.mk.iron.sat >= 0.749, 'and not below three quarters');
  assert.ok(S.inv.iron > 0, 'never all at once');
  let n = 0; for (let i = 0; i < 400; i++) if (APPS.tinspar.background(S, 0.1).clerk) n++;
  assert.ok(n > 0, 'it keeps selling while the window is closed');
});

test('rumour and glut move one material’s price', () => {
  const S = fresh(); S.tier = 2;
  const ev = E.startEvent(S, 'rumour');
  assert.ok(ev.mat && S.mk[ev.mat].shock === 1.8);
  E.endEvent(S); assert.equal(S.mk[ev.mat].shock, 1);
  const g = E.startEvent(S, 'glut'); assert.equal(S.mk[g.mat].shock, 0.55);
  const y = S.yard.length; E.endEvent(S); E.startEvent(S, 'lorry'); assert.equal(S.yard.length, y + 4);
});

test('scrap the rest: what is left goes to the bins at about half', () => {
  const S = fresh(), m = mangle(S);
  const r = E.binRest(S);
  assert.equal(r.binned, m.parts.length); assert.equal(S.bench, null);
  const full = m.parts.filter(p => E.KINDS[p.k].mat === 'iron').reduce((a, p) => a + p.s, 0);
  assert.ok(Math.abs(S.inv.iron - full * 0.5) < 1e-6, 'half the iron');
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

test('time away: nothing without apprentices, capped at two hours, half price or three quarters through the clerk', () => {
  const S = fresh();
  assert.equal(E.offline(S, 3600), null);
  Object.assign(S, { tier: 3, appr: 8, yardLv: 6 }); S.up.manual = 1;
  const half = E.offline(structuredClone(S), 2 * 3600);
  S.up.clerk = 1;
  const a = E.offline(structuredClone(S), 2 * 3600), b = E.offline(structuredClone(S), 10 * 3600);
  assert.ok(a.cash > 0 && a.machines > 0);
  assert.ok(Math.abs(a.cash / half.cash - 1.5) < 1e-6, 'the clerk sells at three quarters, not half');
  assert.equal(a.cash, b.cash, 'capped at two hours');
  const T = structuredClone(S); E.offline(T, 3600); assert.equal(T.earned, T.sold, 'away money is sales too');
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
  assert.ok(APPS.tinspar.milestone(S));
});


test('nobody at the bench: a yard full of machines too hard for the apprentices doesn’t stop the Works', () => {
  setRandom(rng(3));
  const S = E.newState(); S.post = true; S.ended = true; S.tier = E.MAX_TIER; S.appr = 6; S.yardLv = 4; S.up.clerk = 1;
  const top = E.TIER_MACHINE[E.MAX_TIER];
  assert.ok(E.TPL[top].tier > E.easyTier(S), 'the newest machines are beyond the apprentices');
  S.yard = Array(E.yardCap(S)).fill(top);
  const before = S.earned, m0 = S.machines;
  for (let i = 0; i < 36000; i++) APPS.tinspar.background(S, 0.1);   // an hour
  assert.ok(S.machines > m0 + 20, `the apprentices kept working (${S.machines - m0} machines)`);
  assert.ok(S.earned > before, 'and the clerk kept selling');
  assert.ok(S.yard.length <= E.yardCap(S));
  setRandom(Math.random);
});
