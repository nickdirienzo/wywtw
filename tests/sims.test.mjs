// Seeded simulation and pacing tests. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { runTanglewake } from '../sim/tanglewake.mjs';
import { runCampaign } from '../sim/campaign.mjs';

const here = new URL('..', import.meta.url).pathname;
const run = (...args) => execFileSync(process.execPath, ['sim/lowmarsh.mjs', ...args], { cwd: here, encoding: 'utf8' });

test('Lowmarsh reproduces the original game exactly (seeded sim, line for line)', () => {
  assert.equal(run(), readFileSync(here + 'tests/golden/lowmarsh-30-3.txt', 'utf8'));
  assert.equal(run('20', '1', '-v'), readFileSync(here + 'tests/golden/lowmarsh-20-1-v.txt', 'utf8'));
});

for (const seed of [11, 12, 13]) {
  test(`Tanglewake alone paces like a town (seed ${seed})`, () => {
    const r = runTanglewake({ seed });
    const mins = r.played / 60, max = r.gaps[r.gaps.length - 1];
    assert.ok(r.S.ended, 'reaches the Leviathan');
    assert.ok(mins > 80 && mins < 170, `takes ${mins.toFixed(0)} min (want 80-170 for the sim player)`);
    assert.ok(max < 10 * 60, `longest wait between purchases ${max.toFixed(0)}s (want under 10 min)`);
    assert.ok(r.log.find(([t]) => t > 0)[0] < 90, 'something to buy inside the first minute and a half');
  });
}

test('the whole computer: each finished game turns up the next; all five stand on their own', () => {
  const c = runCampaign({ seed: 7 });
  const { C } = c;
  assert.deepEqual(c.unlocked, ['tanglewake'], 'finishing the first game turns up the second');
  assert.ok(C.apps.wilt.ended && C.apps.wilt.post, 'the hill is finished and still running');
  assert.ok(C.apps.tanglewake.ended, 'the fishing game is finished');
  assert.equal(c.arrive.fishCash, 0, 'the fishing game starts with nothing from the hill');
  assert.ok(c.tTangle / 60 > 80 && c.tTangle / 60 < 170, `fishing game ${Math.round(c.tTangle / 60)} min`);
  for (const x of c.later) assert.ok(!x.missing && x.played > 0, `${x.id} turned up and was played`);
  assert.deepEqual(C.installed, ['wilt', 'tanglewake', 'tinspar', 'pearlwick', 'cove']);
  assert.deepEqual(Object.keys(C.completed).sort(), ['cove', 'pearlwick', 'tanglewake', 'tinspar', 'wilt']);
  assert.ok(c.total / 60 > 300 && c.total / 60 < 540, `all five ${Math.round(c.total / 60)} min`);
  assert.ok(c.lowBg > 50, `the hill keeps earning in the background (${c.lowBg.toFixed(0)}/s, its own money)`);
});
