import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as World from '../src/world.mjs';
import * as L from '../src/towns/lowmarsh/economy.mjs';
import * as T from '../src/towns/tanglewake/economy.mjs';

test('one wallet: every town spends and earns the same cash', () => {
  const W = World.openRoad(World.loadWorld(null));
  const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  lm.inv.paper = 50; L.sell(lm, 'paper');
  assert.ok(W.cash > 0 && tw.cash === W.cash);
  tw.cash -= 1; assert.equal(lm.cash, W.cash);
  assert.ok(lm.earned > 0 && tw.earned === 0, 'each town counts its own earnings');
});

test('saves round-trip, and per-town cash is not saved', () => {
  const W = World.openRoad(World.loadWorld(null));
  W.cash = 1234; W.towns.tanglewake.tier = 2; W.towns.lowmarsh.wormN = 9; W.mulch = 5;
  const raw = World.saveWorld(W);
  const back = JSON.parse(raw);
  assert.equal(back.towns.lowmarsh.cash, undefined);
  assert.equal(back.towns.tanglewake.link, undefined);
  const W2 = World.loadWorld(raw);
  assert.equal(W2.cash, 1234); assert.equal(W2.towns.tanglewake.tier, 2); assert.equal(W2.towns.lowmarsh.wormN, 9);
  assert.equal(W2.towns.tanglewake.cash, 1234);
  assert.deepEqual(W2.open, ['lowmarsh', 'tanglewake']);
});

test('an Incremendle save of the original game carries over', () => {
  const old = L.newState(); old.cash = 500; old.earned = 2e6; old.kites = 4000; old.tier = 4; old.ended = true;
  const W = World.loadWorld(JSON.stringify(old));
  assert.equal(W.cash, 500); assert.equal(W.towns.lowmarsh.kites, 4000);
  assert.ok(W.open.includes('tanglewake'), 'a finished hill opens the road');
});

test('Tanglewake draws on Lowmarsh stock', () => {
  const W = World.openRoad(World.loadWorld(null));
  const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  W.cash = 1e6;
  assert.equal(T.buy(tw, 'rod'), false, 'no bamboo, no rod');
  lm.inv.bamboo = 500;
  assert.equal(T.buy(tw, 'rod'), true);
  assert.equal(lm.inv.bamboo, 100);
});

test('kelp mulch doubles the worms while it lasts', () => {
  const W = World.openRoad(World.loadWorld(null));
  const lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  lm.wormN = 10; const base = L.wormRate(lm);
  tw.up.kelpcart = 1; tw.kelp = 3;
  World.tick(W, 0.1, null);
  assert.equal(L.wormRate(lm), base * 2);
  World.tick(W, 20, null);
  assert.equal(W.mulch, 0); assert.equal(L.wormRate(lm), base);
});

test('towns in the background keep working', () => {
  const W = World.openRoad(World.loadWorld(null));
  const lm = W.towns.lowmarsh;
  lm.wormN = 20; lm.queue = 3;
  for (let i = 0; i < 3000; i++) World.tick(W, 0.1, 'tanglewake');
  assert.ok(lm.kites > 5, `worms recycled ${lm.kites} kites`);
});

test('reeling: holding builds tension, too much snaps and costs string', () => {
  const W = World.openRoad(World.loadWorld(null));
  const tw = W.towns.tanglewake, lm = W.towns.lowmarsh;
  lm.inv.string = 1000;
  tw.glints = [{ id: 1, type: 'boot', x: 40, y: 200, age: 0 }];
  const c = T.castAt(tw, 40, 200);
  assert.equal(c.item, 'boot');
  let r = null; for (let i = 0; i < 200 && !r; i++) r = T.reelStep(tw, 0.1, true);
  assert.equal(r, 'snap'); assert.equal(lm.inv.string, 1000 - T.snapYards(tw));
  assert.equal(tw.glints.length, 1, 'the boot sinks back and glints again');
});
