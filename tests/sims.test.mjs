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
    assert.ok(max < 8 * 60, `longest wait between purchases ${max.toFixed(0)}s (want under 8 min)`);
    assert.ok(r.used.string > 0 && r.used.bamboo > 0 && r.used.ripstop > 0, 'uses Lowmarsh stock');
  });
}

test('the milestone campaign: Lowmarsh, then Tanglewake, linked', () => {
  const c = runCampaign({ seed: 7 });
  const { W } = c;
  assert.ok(W.towns.lowmarsh.ended && W.towns.lowmarsh.post, 'Tumble Hill is finished and still running');
  assert.ok(W.towns.tanglewake.ended, 'Tanglewake is finished');
  assert.ok(c.total / 60 > 120 && c.total / 60 < 240, `campaign ${Math.round(c.total / 60)} min (want 120-240)`);
  assert.ok(c.lowBg > 50, `Lowmarsh earns in the background (${c.lowBg.toFixed(0)}/s)`);
  assert.ok(c.lowBg < 0.2 * 100e6 / c.tTangle, 'but stays a side income next to Tanglewake');
  assert.ok(c.mulchShare > 0.3, 'kelp mulch reaches the worms');
  assert.ok(W.towns.tanglewake.lv.line >= 3, 'line upgrades bought with Lowmarsh string');
});
