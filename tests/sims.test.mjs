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

test('the whole coast: five towns in turn, each from its own $0, every arrangement trades', () => {
  const c = runCampaign({ seed: 7, towns: 5 });
  for (const id of ['tinspar', 'pearlwick', 'cove']) {
    const f = c.further[id];
    assert.ok(f?.ended, `${id} reaches its milestone`);
    assert.equal(f.startCash, 0, `${id} starts from nothing`);
    assert.ok(f.played / 60 > 40 && f.played / 60 < 170, `${id} takes ${(f.played / 60).toFixed(0)} min`);
  }
  for (const id of ['invite:tinspar', 'invite:pearlwick', 'invite:cove']) assert.ok(c.letters.includes(id), id);
  for (const [id, st] of Object.entries(c.W.links)) assert.ok(st.moved > 0 && st.paid > 0, `'${id}' moved goods and money`);
  assert.equal(Object.keys(c.W.links).length, 5);
});

test('the coast so far: the flower’s milestone opens Tanglewake; both businesses stand on their own', () => {
  const c = runCampaign({ seed: 7 });
  const { W } = c;
  assert.equal(c.letters[0], 'invite:tanglewake', 'the heron writes');
  assert.ok(W.towns.lowmarsh.ended && W.towns.lowmarsh.post, 'the hill is finished and still running');
  assert.ok(W.towns.tanglewake.ended, 'the heron’s business reaches its milestone');
  assert.equal(c.arrive.fishCash, 0, 'the heron starts with its own money, none of the flower’s');
  assert.ok(c.tTangle / 60 > 80 && c.tTangle / 60 < 170, `Tanglewake ${Math.round(c.tTangle / 60)} min`);
  assert.ok(c.total / 60 > 150 && c.total / 60 < 260, `both ${Math.round(c.total / 60)} min`);
  assert.ok(c.lowBg > 50, `the hill keeps earning in the background (${c.lowBg.toFixed(0)}/s, the flower's money)`);
  for (const id of ['kelp', 'string']) assert.ok(W.links[id]?.moved > 0 && W.links[id]?.paid > 0, `the ${id} arrangement moved goods and money`);
});
