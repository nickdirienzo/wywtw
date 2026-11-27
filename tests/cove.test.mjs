// Sink Your Way to the Top (the cove): pacing across seeds, the physics, and the economy's rules.
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runSink } from '../sim/cove.mjs';
import * as E from '../src/towns/cove/economy.mjs';
import * as Reef from '../src/towns/cove/reef.mjs';
import { rng, setRandom } from '../src/core/rng.mjs';
import * as Computer from '../src/computer.mjs';
import { APPS } from '../src/apps.mjs';

const purchases = r => r.log.filter(([, w]) => !/^( {2}[~!.]|---|\*\*\*| {4}\[)/.test(w));

for (const seed of [11, 12, 13, 14]) {
  test(`the cove paces like a game of the series (seed ${seed})`, () => {
    const r = runSink({ seed });
    const mins = r.played / 60, max = r.gaps[r.gaps.length - 1];
    assert.ok(r.S.ended, 'the reef breaks the surface');
    assert.ok(mins > 60 && mins < 130, `takes ${mins.toFixed(0)} min (want 60-130 for the sim player)`);
    assert.ok(max < 10 * 60, `longest wait between purchases ${max.toFixed(0)}s (want under 10 min)`);
    assert.ok(purchases(r)[0][0] < 90, `something to buy inside the first minute and a half (${purchases(r)[0][0].toFixed(0)}s)`);
    const auto = r.firstAuto / r.played;
    assert.ok(auto > 0.1 && auto < 0.32, `automation arrives ${(auto * 100).toFixed(0)}% of the way in (want about a fifth)`);
    assert.ok(r.S.crewDrops > 10, `the crews sink things too (${r.S.crewDrops})`);
    assert.ok(E.grid(r.S).kinds >= 8, 'a varied reef');
  });
}

// ---------- Physics ----------
const shape = rows => Reef.shape(rows);
test('things sink straight down in still water and land on the seabed', () => {
  const g = Reef.emptyGrid(), sh = shape(['###']);
  const res = Reef.sink(g, sh, 40, Reef.ROWS, 0);
  assert.equal(res.c, 40); assert.equal(res.r, Reef.ROCK[40]);
  assert.deepEqual(res.path[0], [40, Reef.ROWS]);
});
test('settling is deterministic: the same drops give the same reef', () => {
  const play = () => {
    setRandom(rng(5));
    const S = E.newState(); S.cash = 1e6;
    for (let i = 0; i < 25; i++) E.drop(S, ['bathtub', 'tyres', 'piano', 'phonebox'][i % 4], 30 + (i * 7) % 22);
    return S.objs.map(o => [o.k, o.c, o.r]);
  };
  assert.deepEqual(play(), play());
});
test('something mostly off an edge slides off it; something balanced stays', () => {
  const g = Reef.emptyGrid(), post = shape(['#', '#', '#', '#']), plank = shape(['######']);
  Reef.stamp(g, post, 40, Reef.ROCK[40], 1);
  // the plank's centre over the post: it balances on top
  const a = Reef.sink(g, plank, 37, Reef.ROWS, 0);
  assert.equal(a.r, Reef.ROCK[40] + 4); assert.equal(a.slid, 0);
  // hung out to the right, its centre of mass beyond the post: it slides off and falls to the floor
  const b = Reef.sink(g, plank, 40, Reef.ROWS, 0);
  assert.ok(b.slid > 0, 'it slid'); assert.equal(b.r, Reef.ROCK[41]);
});
test('the current carries light things further than heavy ones', () => {
  const S = E.newState(); S.cur = 2; S.cash = 1e6; S.lv.crane = 3;
  const light = E.preview(S, 'bathtub', 45), heavy = E.preview(S, 'bell', 45);
  const shift = (p, k) => p.c - E.startCol(k, 45);
  assert.ok(shift(light, 'bathtub') > shift(heavy, 'bell'), `${shift(light, 'bathtub')} vs ${shift(heavy, 'bell')}`);
  S.cur = 0; assert.equal(shift(E.preview(S, 'bathtub', 45), 'bathtub'), 0);
});
test('overhangs make shelter: an upturned bathtub covers nooks a flat slab does not', () => {
  const g = Reef.emptyGrid(), c = 40, base = Reef.ROCK[c];
  const slab = Reef.emptyGrid(); Reef.stamp(slab, shape(['######', '######']), c, base, 1);
  Reef.stamp(g, shape(['######', '#....#']), c, base, 1);
  let tub = 0, flat = 0;
  for (let x = c; x < c + 6; x++) { tub += Reef.colNooks(g, x); flat += Reef.colNooks(slab, x); }
  assert.equal(flat, 0); assert.equal(tub, 4);
  // and the reef reads it: a placement's preview counts the nooks it adds
  const S = E.newState(); S.cash = 100;
  const p = E.preview(S, 'rowboat', 55);
  assert.ok(p.dNooks >= 4, `an upturned rowing boat adds nooks (${p.dNooks})`);
});
test('a storm shifts unstable things, and everything is still resting on something after', () => {
  setRandom(rng(9));
  const S = E.newState(); S.cash = 1e6; S.lv.permit = 3; S.lv.crane = 1;
  for (let i = 0; i < 60; i++) E.drop(S, ['bathtub', 'tyres', 'piano', 'phonebox', 'rowboat', 'shelter'][i % 6], 15 + (i * 11) % 50);
  E.storm(S, 1);
  const q = E.grid(S);
  S.objs.forEach((o, i) => {
    const sh = E.shapeOf(o.k);
    Reef.stamp(q.g, sh, o.c, o.r, 0);
    const res = Reef.sink(q.g, sh, o.c, o.r, 0);
    Reef.stamp(q.g, sh, o.c, o.r, i + 1);
    assert.deepEqual([res.c, res.r], [o.c, o.r], `${o.k} #${o.id} would still move`);
  });
});

// ---------- Economy ----------
test('income grows with the reef’s age, with nothing new sunk', () => {
  setRandom(rng(3));
  const S = E.newState(); S.cash = 1e4;
  for (let i = 0; i < 8; i++) E.drop(S, ['bathtub', 'tyres', 'piano'][i % 3], 30 + i * 4);
  S.nextEv = 1e9;
  const a = E.income(S, true).total;
  for (let i = 0; i < 3000; i++) E.step(S, 0.1);
  const b = E.income(S, true).total;
  assert.ok(b > a * 1.5, `${a.toFixed(2)}/s → ${b.toFixed(2)}/s after five minutes`);
  assert.ok(S.fish > 5, 'fish have moved into the nooks');
});
test('variety pays: a new kind adds more than another of the same', () => {
  const S = E.newState(); S.cash = 1e4;
  for (let i = 0; i < 6; i++) { const r = E.drop(S, 'bathtub', 25 + i * 5); r.obj.g = E.TAU * 5; }
  S.fish = E.fishTarget(S);
  const same = E.preview(S, 'bathtub', 60), fresh = E.preview(S, 'piano', 60);
  assert.ok(fresh.newKind && !same.newKind);
  assert.ok(fresh.gain > same.gain * 1.5, `${fresh.gain.toFixed(3)} vs ${same.gain.toFixed(3)}`);
});
test('permits limit height and the plot; stamp duty is charged per thing, never by the crews', () => {
  const S = E.newState(); S.cash = 1e6;
  let refused = null;
  for (let i = 0; i < 80 && !refused; i++) { const r = E.drop(S, 'phonebox', 40); if (!r.ok) refused = r.why; }
  assert.equal(refused, 'clearance');
  assert.ok(E.reefTop(S) <= E.clearance(S));
  const [lo, hi] = E.plot(S); E.buyLine(S, 'permit'); const [lo2, hi2] = E.plot(S);
  assert.ok(lo2 < lo && hi2 > hi, 'a wider plot');
  assert.equal(E.costOf(S, 'tyres'), E.priceOf(S, 'tyres') + E.DUTY[1]);
  S.crews = 1; const before = S.cash, k = E.crewPick(S), price = E.priceOf(S, k);
  const d = E.crewDrop(S);
  assert.ok(d?.ok); assert.equal(Math.round(before - S.cash), Math.round(price));
});
test('cranes and contracts gate the bigger, stranger things', () => {
  const S = E.newState(); S.cash = 1e7;
  assert.ok(!E.unlocked(S, 'car') && !E.unlocked(S, 'tram'));
  assert.equal(E.buyCon(S, 'tram'), false, 'a tram contract needs a steam crane');
  E.buyLine(S, 'crane'); assert.ok(E.unlocked(S, 'car'));
  E.buyLine(S, 'crane'); assert.ok(E.buyCon(S, 'tram')); assert.ok(E.unlocked(S, 'tram'));
  assert.ok(!E.unlocked(S, 'hull'));
});
test('the crews, tour boats and dive boats keep going in the background', () => {
  setRandom(rng(4));
  const C = Computer.loadComputer(null);
  C.available.push('cove'); Computer.install(C, 'cove');
  const S = C.apps.cove; S.cash = 5e4; S.lv.permit = 1; S.crews = 3; S.boats = 2; S.drops = 10;
  const d0 = S.drops, e0 = S.earned;
  for (let i = 0; i < 3000; i++) Computer.tick(C, 0.1, 'wilt');
  assert.ok(S.drops > d0, 'the crews sank things');
  assert.ok(S.earned > e0, 'visitors paid');
});
test('time away: only with automation, capped at two hours, a small share of an attended cove', () => {
  const S = E.newState(); S.cash = 0;
  assert.equal(E.offline(S, 3600), null, 'no boats, no crews: nothing');
  S.boats = 3; S.fish = 10;
  for (let i = 0; i < 6; i++) { const r = E.drop(S, 'bathtub', 30 + i * 5, { free: true }); r.obj.g = E.TAU * 4; }
  const rate = E.income(S, true).total;
  const T2 = { ...structuredClone(S) }, got = E.offline(T2, 3 * 3600);
  assert.equal(got.secs, 7200);
  assert.ok(got.cash > 0 && got.cash < rate * 7200 / 20, `${got.cash.toFixed(0)} vs ${(rate * 7200).toFixed(0)} attended`);
});
test('the finale: the island permit, a spring low tide, a keystone through the surface', () => {
  setRandom(rng(2));
  const S = E.newState(); S.cash = 1e7; S.lv.crane = 3;
  for (let i = 0; i < 4; i++) E.buyLine(S, 'permit');
  assert.equal(E.ready(S), false, 'not yet near the surface');
  for (let i = 0; i < 300 && E.reefTop(S) < E.READY_TOP; i++) E.drop(S, 'boiler', E.MID + (i % 7) - 3);
  assert.ok(E.ready(S));
  E.startShowdown(S);
  assert.equal(E.dropKeystone(S, E.MID).ok, false, 'wait for the tide');
  while (S.show.tide < E.TIDE) E.step(S, 0.5);
  let best = null; const [lo, hi] = E.plot(S);
  for (let c = lo; c <= hi; c++) { const p = E.preview(S, 'keystone', c, { free: true }); if (p.ok && (!best || p.top > best.top)) best = { c, top: p.top }; }
  const r = E.dropKeystone(S, best.c);
  assert.ok(r.ok && S.show.broke, 'it breaks the surface');
  E.finish(S);
  assert.ok(S.ended && S.island);
  assert.ok(APPS.cove.complete(S));
  const json = JSON.parse(JSON.stringify(S));
  assert.ok(E.islandTop(json, S.island.c + 4) > E.ROWS, 'the island stays dry at any tide');
});
test('saves round-trip through the computer', () => {
  const S = E.newState(); S.cash = 500;
  E.drop(S, 'bathtub', 40);
  const C = Computer.loadComputer(null); C.available.push('cove'); Computer.install(C, 'cove'); C.apps.cove = S;
  const C2 = Computer.loadComputer(Computer.saveComputer(C)), S2 = C2.apps.cove;
  assert.equal(S2.objs.length, S.objs.length); assert.equal(S2.lv.permit, 0);
  assert.equal(E.grid(S2).nookN, E.grid(S).nookN);
});

// ---------- The reveal ----------
test('spoiler guard: the cove names no other game, no protagonist, no computer; one seed only', () => {
  const bad = /Lowmarsh|Tumble Hill|seminar|flower|heron|Kite Club|L\.K\.C|Wilt Your Way|Reel Your Way|Scrap Your Way|Polish Your Way|waders|lanyard|kite/i;
  const seed = 'large festival kite frame, very well cleaned';
  let seeds = 0;
  for (const f of ['src/towns/cove/page.mjs', 'src/towns/cove/economy.mjs', 'src/towns/cove/art.mjs', 'src/towns/cove/icon.mjs', 'src/towns/cove/reef.mjs']) {
    const src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    const strings = src.match(/(['"`])(?:\\.|(?!\1).)*\1/g) || [];
    for (const s of strings) { if (s.includes(seed)) { seeds++; continue; } assert.ok(!bad.test(s), `${f}: ${s.slice(0, 120)}`); }
  }
  assert.equal(seeds, 1, 'the one unexplained seed');
  const towns = ['Tanglewake', 'Tinspar', 'Pearlwick'].map(t => fs.readFileSync(new URL('../src/towns/cove/page.mjs', import.meta.url), 'utf8').split(t).length - 1);
  assert.ok(towns.reduce((a, b) => a + b, 0) <= 1, 'a neighbouring town comes up once at most');
});
