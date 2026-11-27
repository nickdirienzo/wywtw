// The world: towns, travel, milestones, letters, independent finances, arrangements between
// businesses, background and offline, saves and migrations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as World from '../src/world.mjs';
import { TOWNS, TOWN_IDS } from '../src/towns.mjs';
import { LINKS, stepLinks } from '../src/links.mjs';
import * as L from '../src/towns/lowmarsh/economy.mjs';
import * as T from '../src/towns/tanglewake/economy.mjs';

const fresh = () => World.loadWorld(null);
const finishLowmarsh = W => { const S = W.towns.lowmarsh; S.ended = true; S.tier = 4; S.earned = 1e6; return World.tick(W, 0); };
const opened = () => { const W = fresh(); finishLowmarsh(W); W.towns.lowmarsh.post = true; return W; };

test('a fresh world: the player is in Lowmarsh, the only town they know', () => {
  const W = fresh();
  assert.equal(W.at, 'lowmarsh');
  assert.deepEqual(W.known, ['lowmarsh']);
  assert.deepEqual(Object.keys(W.towns), ['lowmarsh']);
  assert.equal(World.travel(W, 'tanglewake'), false, 'nowhere else to go yet');
});

test('the coast in this milestone: Lowmarsh, then Tanglewake', () => {
  assert.deepEqual(TOWN_IDS, ['lowmarsh', 'tanglewake']);
  assert.equal(TOWNS.lowmarsh.opens, 'tanglewake');
  assert.equal(TOWNS.tanglewake.opens, null);
});

test('the flower’s milestone brings the heron’s letter, and Tanglewake opens up (once)', () => {
  const W = fresh();
  const o = finishLowmarsh(W);
  assert.deepEqual(o.letters.map(l => l.id), ['invite:tanglewake']);
  assert.deepEqual(W.known, ['lowmarsh', 'tanglewake']);
  assert.ok(W.milestones.lowmarsh);
  assert.ok(W.towns.tanglewake.glints.length > 0, 'a fresh harbour has something glinting');
  assert.deepEqual(World.tick(W, 0).letters.map(l => l.id).filter(id => id.startsWith('invite')), [], 'no second letter');
  assert.equal(World.unread(W).length, 1);
  World.markRead(W, 'invite:tanglewake'); assert.equal(World.unread(W).length, 0);
});

test('travel there and back; both businesses keep their progress', () => {
  const W = opened();
  W.towns.lowmarsh.kites = 123;
  assert.ok(World.travel(W, 'tanglewake')); assert.equal(W.at, 'tanglewake');
  W.towns.tanglewake.catches = 45;
  assert.ok(World.travel(W, 'lowmarsh')); assert.equal(W.towns.lowmarsh.kites, 123);
  assert.ok(World.travel(W, 'tanglewake')); assert.equal(W.towns.tanglewake.catches, 45);
});

test('each business keeps its own money: no shared wallet', () => {
  const W = opened();
  const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  lm.cash = 0; tw.cash = 0;
  lm.inv.paper = 50; L.sell(lm, 'paper');
  assert.ok(lm.cash > 0); assert.equal(tw.cash, 0);
  tw.inv.glass = 10; T.sell(tw, 'glass');
  const before = lm.cash; assert.ok(tw.cash > 0); assert.equal(lm.cash, before);
  assert.equal(Object.getOwnPropertyDescriptor(tw, 'cash').get, undefined);
  assert.equal(W.cash, undefined, 'no player wallet');
});

test('the heron’s business stands on its own: no gear needs anything from Lowmarsh', () => {
  const W = opened(); const tw = W.towns.tanglewake, inv = { ...W.towns.lowmarsh.inv };
  tw.cash = 1e9;
  assert.ok(T.buy(tw, 'rod')); assert.ok(T.buy(tw, 'net'));
  while (!T.lineMax(tw, 'line')) assert.ok(T.buyLine(tw, 'line'));
  assert.deepEqual(W.towns.lowmarsh.inv, inv);
});

test('towns you’re not in keep working; a finished hill waits for “same again next year?”', () => {
  const W = fresh(); finishLowmarsh(W); World.travel(W, 'tanglewake');
  const lm = W.towns.lowmarsh; lm.wormN = 20; lm.queue = 3; const k0 = lm.kites;
  for (let i = 0; i < 600; i++) World.tick(W, 0.1);
  assert.equal(lm.kites, k0, 'resting until the flower says same again');
  lm.post = true;
  for (let i = 0; i < 3000; i++) World.tick(W, 0.1);
  assert.ok(lm.kites > k0 + 5, `worms recycled ${lm.kites - k0} kites while the player was away fishing`);
  const tw = W.towns.tanglewake; tw.corm = 5; World.travel(W, 'lowmarsh');
  const c0 = tw.catches; for (let i = 0; i < 3000; i++) World.tick(W, 0.1);
  assert.ok(tw.catches > c0, 'cormorants dive while the player is in Lowmarsh');
});

test('time away: each town by its own rules', () => {
  const W = opened(); W.towns.lowmarsh.wormN = 10; W.towns.tanglewake.corm = 10;
  const got = World.away(W, 3600);
  assert.ok(got.lowmarsh?.cash > 0 && got.tanglewake?.cash > 0);
});

// ---------- Arrangements between businesses ----------
test('arrangements are offered by letter, only when they make sense, and are optional', () => {
  const W = opened();
  assert.equal(W.links.kelp, undefined);
  W.towns.tanglewake.kelp = 50; W.towns.lowmarsh.wormN = 5;
  const o = World.tick(W, 0);
  assert.ok(o.letters.some(l => l.id === 'offer:kelp'));
  assert.equal(W.links.kelp.state, 'offered');
  World.tick(W, 1);
  assert.equal(W.towns.lowmarsh.boost?.worms ?? 1, 1, 'nothing happens until the player agrees');
});

test('kelp for the worms: kelp moves to Lowmarsh, money moves to the heron, the worms work faster', () => {
  const W = opened(); const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  tw.kelp = 500; lm.wormN = 10; lm.cash = 1000; tw.cash = 0; World.tick(W, 0);
  const base = L.wormRate(lm), e0 = tw.earned;
  World.setLink(W, 'kelp', true);
  World.tick(W, 1);
  assert.ok(tw.kelp < 500 && lm.cash < 1000);
  assert.ok(tw.cash > 0 && tw.earned > e0, 'the heron is paid, into its own till');
  assert.equal(L.wormRate(lm), base * 1.5);
  World.setLink(W, 'kelp', false); World.tick(W, 1);
  assert.equal(L.wormRate(lm), base, 'stopped: back to normal');
});

test('string for the line: the flower sells string at its fair price; the heron’s line is stronger', () => {
  const W = opened(); const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  tw.tier = 1; tw.catches = 60; World.tick(W, 0);
  assert.equal(W.links.string?.state, 'offered');
  lm.inv.string = 1000; tw.cash = 1000; const s0 = T.strength(tw), e0 = lm.earned;
  World.setLink(W, 'string', true); World.tick(W, 1);
  assert.ok(lm.inv.string < 1000 && lm.earned > e0, 'the flower sells string and earns');
  assert.ok(tw.cash < 1000);
  assert.ok(Math.abs(T.strength(tw) - s0 * 1.25) < 1e-9);
});

test('an arrangement pauses when the seller runs out or the buyer can’t pay', () => {
  const W = opened(); const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  tw.kelp = 0; lm.wormN = 10; lm.cash = 1000;
  W.links.kelp = { state: 'on', buf: 0 };
  for (let i = 0; i < 10; i++) World.tick(W, 1);
  assert.equal(lm.boost.worms, 1, 'no kelp, no mulch');
  tw.kelp = 500; lm.cash = 0;
  for (let i = 0; i < 10; i++) World.tick(W, 1);
  assert.equal(lm.boost.worms, 1, 'the flower can’t pay: nothing moves');
  assert.equal(tw.kelp, 500);
});

test('the heron’s milestone sends a postcard (some letters ask for nothing)', () => {
  const W = opened(); const tw = W.towns.tanglewake; tw.ended = true;
  const o = World.tick(W, 0);
  assert.ok(o.letters.some(l => l.id === 'postcard:engine'));
  assert.ok(W.milestones.tanglewake);
});

// ---------- Saves ----------
test('saves round-trip; boosts are not saved', () => {
  const W = opened(); World.travel(W, 'tanglewake');
  W.towns.lowmarsh.cash = 1234; W.towns.tanglewake.cash = 99; W.towns.tanglewake.tier = 2;
  W.links.kelp = { state: 'on', buf: 10, moved: 5 }; W.towns.lowmarsh.boost = { worms: 1.5 };
  const raw = World.saveWorld(W);
  assert.ok(!raw.includes('"boost"'));
  const W2 = World.loadWorld(raw);
  assert.deepEqual(W2.known, ['lowmarsh', 'tanglewake']); assert.equal(W2.at, 'tanglewake');
  assert.equal(W2.towns.lowmarsh.cash, 1234); assert.equal(W2.towns.tanglewake.cash, 99); assert.equal(W2.towns.tanglewake.tier, 2);
  assert.equal(W2.links.kelp.state, 'on'); assert.ok(W2.milestones.lowmarsh);
});

test('migration from the fictional computer (v2): apps become towns; other games are shelved, not lost', () => {
  const v2 = { v: 2, installed: ['wilt', 'tanglewake', 'tinspar'], available: ['pearlwick'], completed: { wilt: 1, tanglewake: 2 }, focus: 'tanglewake',
    apps: { wilt: { ...L.newState(), kites: 900, cash: 10, ended: true, post: true }, tanglewake: { ...T.newState(), catches: 77, cash: 20 }, tinspar: { cash: 5, earned: 50 } } };
  const W = World.loadWorld(JSON.stringify(v2));
  assert.deepEqual(W.known, ['lowmarsh', 'tanglewake']);
  assert.equal(W.at, 'tanglewake');
  assert.equal(W.towns.lowmarsh.kites, 900); assert.equal(W.towns.tanglewake.catches, 77);
  assert.equal(W.towns.lowmarsh.cash, 10); assert.equal(W.towns.tanglewake.cash, 20);
  assert.ok(W.milestones.lowmarsh && W.milestones.tanglewake);
  assert.deepEqual(Object.keys(W.shelved), ['tinspar']);
  assert.equal(World.unread(W).filter(l => l.id === 'invite:tanglewake').length, 0, 'no fresh invitation for a town already visited');
});

test('migration from the desktop (v2, nothing open) and before the second game', () => {
  const W = World.loadWorld(JSON.stringify({ v: 2, installed: ['wilt'], available: [], completed: {}, focus: null, apps: { wilt: { ...L.newState(), kites: 3 } } }));
  assert.equal(W.at, 'lowmarsh'); assert.deepEqual(W.known, ['lowmarsh']); assert.equal(W.towns.lowmarsh.kites, 3);
});

test('migration from milestone 1 (v1): the shared wallet is split by earnings', () => {
  const v1 = { v: 1, cash: 1000, at: 'tanglewake', open: ['lowmarsh', 'tanglewake'], mulch: 50,
    towns: { lowmarsh: { ...L.newState(), earned: 3e6, ended: true, post: true, wormN: 30 }, tanglewake: { ...T.newState(), earned: 1e6, tier: 2 } } };
  delete v1.towns.lowmarsh.cash; delete v1.towns.tanglewake.cash;
  const W = World.loadWorld(JSON.stringify(v1));
  assert.deepEqual(W.known, ['lowmarsh', 'tanglewake']); assert.equal(W.at, 'tanglewake');
  assert.equal(Math.round(W.towns.lowmarsh.cash), 750); assert.equal(Math.round(W.towns.tanglewake.cash), 250);
  assert.equal(W.towns.lowmarsh.wormN, 30); assert.equal(W.mulch, undefined);
});

test('an Incremendle save of the original game carries over; a finished hill opens the road', () => {
  const old = L.newState(); old.cash = 500; old.earned = 2e6; old.kites = 4000; old.tier = 4; old.ended = true;
  const W = World.loadWorld(JSON.stringify(old));
  assert.equal(W.towns.lowmarsh.cash, 500); assert.equal(W.towns.lowmarsh.kites, 4000);
  assert.ok(W.known.includes('tanglewake'));
});

test('a broken save starts a fresh world instead of crashing', () => {
  assert.deepEqual(World.loadWorld('{not json').known, ['lowmarsh']);
});

test('reeling: holding builds tension; a snap costs the chandler money and the salvage sinks back', () => {
  const S = TOWNS.tanglewake.create(); S.cash = 10000;
  S.glints = [{ id: 1, type: 'boot', x: 40, y: 200, age: 0 }];
  const c = T.castAt(S, 40, 200);
  assert.equal(c.item, 'boot');
  let r = null; for (let i = 0; i < 200 && !r; i++) r = T.reelStep(S, 0.1, true);
  assert.equal(r, 'snap'); assert.equal(S.cash, 10000 - T.snapYards(S) * T.CHANDLER);
});
