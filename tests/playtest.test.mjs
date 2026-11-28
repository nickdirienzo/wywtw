// The playtest checkpoints: any town, at any point in its game, built headlessly and repeatably.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld, progress, CHECKPOINT_IDS } from '../src/playtest/checkpoints.mjs';
import { TOWNS, TOWN_IDS } from '../src/towns.mjs';
import * as World from '../src/world.mjs';

test('every town can be reached: the towns before it are finished, the road is open, nothing waits in the post', () => {
  for (const [i, id] of TOWN_IDS.entries()) {
    const { W } = buildWorld(id, 'start');
    assert.equal(W.at, id);
    assert.deepEqual(W.known, TOWN_IDS.slice(0, i + 1));
    for (const before of TOWN_IDS.slice(0, i)) assert.ok(TOWNS[before].milestone(W.towns[before]), `${before} is finished`);
    assert.equal(World.unread(W).length, 0);
    assert.ok(!W.towns[id].ended);
  }
});

test('checkpoints go forward through a town’s game, from the sim’s own play', () => {
  for (const id of TOWN_IDS) {
    const at = cp => progress(id, buildWorld(id, cp).W.towns[id]);
    const mid = at('mid'), late = at('late');
    assert.ok(mid >= 0.3 && mid < late, `${id}: mid ${mid.toFixed(2)}, late ${late.toFixed(2)}`);
    assert.ok(late >= 0.75);
  }
});

test('the finale, the ending and after it', () => {
  for (const id of ['lowmarsh', 'tinspar']) {
    const f = buildWorld(id, 'finale').W.towns[id];
    assert.ok(TOWNS[id].E.ready(f), `${id}: the finale can start`);
    const e = buildWorld(id, 'ending').W.towns[id];
    assert.ok(e.ended && !e.post, `${id}: the ending is showing`);
    assert.ok(buildWorld(id, 'after').W.towns[id].post, `${id}: play goes on`);
  }
});

test('the same seed builds the same save; a checkpoint survives a save round-trip', () => {
  const a = buildWorld('pearlwick', 'mid', { seed: 9 }).W, b = buildWorld('pearlwick', 'mid', { seed: 9 }).W;
  assert.equal(a.towns.pearlwick.earned, b.towns.pearlwick.earned);
  const back = World.loadWorld(World.saveWorld(a));
  assert.equal(back.at, 'pearlwick');
  assert.equal(back.towns.pearlwick.restored, a.towns.pearlwick.restored);
  assert.ok(CHECKPOINT_IDS.includes('mid'));
});
