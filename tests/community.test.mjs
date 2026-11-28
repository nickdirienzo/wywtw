// Community development: a finished business settles, and its surplus goes into its town (the Lowmarsh
// prototype). The proprietor decides; the player comes back and finds it done.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as World from '../src/world.mjs';
import { TOWNS } from '../src/towns.mjs';
import { PROJECTS, SETTLED_PACE, current, built, ordersFrom, settled } from '../src/community.mjs';
import { LETTERS } from '../src/text/letters.mjs';
import { TEXT as CT } from '../src/text/community.mjs';
import { buildWorld } from '../src/playtest/checkpoints.mjs';

// A world with Lowmarsh finished by the sim's bot (stock, worms, a magpie) and the player in Tanglewake.
const away = () => { const { W } = buildWorld('lowmarsh', 'after'); World.travel(W, 'tanglewake'); World.tick(W, 0); for (const l of W.letters) l.read = true; return W; };
const run = (W, secs, active = W.at) => { const letters = []; for (let t = 0; t < secs; t += 0.5) letters.push(...World.tick(W, 0.5, active).letters); return letters; };

test('nothing happens until the business has reached its milestone and carried on', () => {
  const W = World.loadWorld(null);
  run(W, 60, null);
  assert.equal(current(W, 'lowmarsh'), null); assert.ok(!settled(W, 'lowmarsh'));
  W.towns.lowmarsh.ended = true; World.tick(W, 0);
  assert.equal(current(W, 'lowmarsh'), null, 'the ending is still on screen');
  assert.ok(!W.letters.some(l => l.id === 'community:lowmarsh'));
});

test('a finished business settles to a steady pace when the player is elsewhere', () => {
  const W = away(), S = W.towns.lowmarsh, t0 = S.t;
  run(W, 100);
  assert.ok(Math.abs((S.t - t0) - 100 * SETTLED_PACE) < 0.5, `ran ${(S.t - t0).toFixed(1)}s of business in 100s`);
  // an unfinished business doesn't slow down
  const tw = W.towns.tanglewake, u0 = tw.t; run(W, 50, 'lowmarsh');
  assert.ok(tw.t - u0 > 49);
});

test('the flower tells you what it’s doing, then builds it: its own money, the heron’s goods at the heron’s price', () => {
  const W = away(), lm = W.towns.lowmarsh, tw = W.towns.tanglewake;
  assert.ok(W.letters.some(l => l.id === 'community:lowmarsh'), 'a letter when the first project begins');
  const p = current(W, 'lowmarsh');
  assert.equal(p.id, PROJECTS.lowmarsh[0].id);
  assert.deepEqual(ordersFrom(W, 'tanglewake').map(o => o.mat), ['glass', 'iron'], 'the heron has an order');
  // money first: the building gets paid for from the flower's surplus, but the goods aren't there yet
  run(W, 3 * 3600);
  assert.ok(current(W, 'lowmarsh').paid >= p.build - 1, 'the building is paid for');
  assert.deepEqual(built(W, 'lowmarsh'), [], 'but it waits for the heron’s glass and iron');
  // the heron lands some: the flower buys it as it comes, at the auction's fair price, no sag
  const e0 = tw.earned, c0 = lm.cash, fairGlass = TOWNS.tanglewake.E.fair(tw, 'glass');
  tw.inv.glass = 500;
  World.tick(W, 0.5);
  assert.equal(tw.inv.glass, 0); assert.ok(Math.abs((tw.earned - e0) - 500 * fairGlass) < 1e-6, 'paid in full, into the heron’s own till');
  assert.ok(lm.cash < c0, 'out of the flower’s');
  assert.equal(tw.boost?.line ?? 1, 1, 'and nothing is multiplied');
  tw.inv.glass = 5000; tw.inv.iron = 5000;
  const letters = run(W, 5);
  assert.ok(tw.inv.glass > 4000, 'the order takes what it needs and no more');
  assert.deepEqual(built(W, 'lowmarsh'), ['clubhouse']);
  assert.ok(letters.some(l => l.id === 'built:clubhouse'), 'a letter says so');
  assert.equal(current(W, 'lowmarsh').id, 'garden', 'and the flower goes on to the next thing it chose');
});

test('the proprietor doesn’t spend the till while the player is working in the town', () => {
  const W = away(); World.travel(W, 'lowmarsh');
  const lm = W.towns.lowmarsh; lm.cash = 500000; W.towns.tanglewake.inv.glass = 9999;
  const paid0 = current(W, 'lowmarsh').paid;
  run(W, 60, 'lowmarsh');
  assert.equal(lm.cash, 500000); assert.equal(current(W, 'lowmarsh').paid, paid0);
  // and it doesn't start on anything until the player has moved on
  const fresh = buildWorld('lowmarsh', 'after').W; run(fresh, 30, 'lowmarsh');
  assert.equal(current(fresh, 'lowmarsh'), null); assert.ok(!fresh.letters.some(l => l.id === 'community:lowmarsh'));
  run(W, 5, 'tanglewake');
  assert.ok(current(W, 'lowmarsh')?.paid > paid0 || built(W, 'lowmarsh').length, 'it starts again when they leave');
});

test('nothing is missed by closing the game: time away builds the same as time in another town', () => {
  const a = away(), b = away();
  for (const W of [a, b]) Object.assign(W.towns.tanglewake.inv, { glass: 99999, iron: 99999, rubber: 99999, copper: 99999 });
  run(a, 6 * 3600);                       // six hours in Tanglewake, the tab open
  const got = World.away(b, 6 * 3600);    // six hours with the game closed
  assert.deepEqual(built(a, 'lowmarsh'), ['clubhouse', 'garden']);
  assert.deepEqual(built(b, 'lowmarsh'), ['clubhouse', 'garden']);
  assert.ok(got.lowmarsh.cash > 0);
  assert.deepEqual(World.unread(b).map(l => l.id).sort(), ['built:clubhouse', 'built:garden'], 'the letters are waiting');
  const ea = a.towns.lowmarsh.earned, eb = b.towns.lowmarsh.earned;
  assert.ok(Math.abs(ea - eb) / ea < 0.25, `the flower earned about the same either way (${Math.round(ea)} vs ${Math.round(eb)})`);
  // and it survives a save
  const back = World.loadWorld(World.saveWorld(b));
  assert.deepEqual(built(back, 'lowmarsh'), ['clubhouse', 'garden']);
});

test('every project has its words and its letter; costs are in keeping with the business', () => {
  for (const [town, list] of Object.entries(PROJECTS)) {
    assert.ok(LETTERS['community:' + town], `${town}: a letter when it begins`);
    for (const p of list) {
      assert.ok(CT.projects[p.id]?.name && CT.projects[p.id]?.built, `${p.id} has a name`);
      assert.ok(LETTERS['built:' + p.id], `${p.id} has a letter`);
      assert.ok(p.build <= TOWNS[town].E.GOAL, `${p.id} costs no more than the business's own milestone`);
      for (const n of p.needs) assert.ok(TOWNS[n.from].E.MATS[n.mat], `${p.id} needs ${n.mat} from ${n.from}`);
    }
  }
});
