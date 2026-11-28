// One currency, one table of values: every town's market prices come from src/goods.mjs, so the same
// material is worth about the same along the coast, with local differences kept small.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GOODS, LOCAL_RANGE, worth } from '../src/goods.mjs';
import { TOWNS, TOWN_IDS } from '../src/towns.mjs';
import { LINKS } from '../src/links.mjs';
import * as T from '../src/towns/tanglewake/economy.mjs';

test('every town’s market is priced from the coast’s table of goods', () => {
  for (const id of TOWN_IDS) {
    for (const [m, M] of Object.entries(TOWNS[id].E.MATS)) {
      assert.ok(GOODS[M.good], `${id}.${m} names a good on the table`);
      assert.equal(M.base, worth(M.good, M.per, M.local), `${id}.${m}'s price is the table's`);
      assert.ok(M.local >= LOCAL_RANGE[0] && M.local <= LOCAL_RANGE[1], `${id}.${m}: local ${M.local} is within range`);
    }
  }
});

test('the same material fetches about the same anywhere on the coast', () => {
  const where = {};
  for (const id of TOWN_IDS) for (const M of Object.values(TOWNS[id].E.MATS)) (where[M.good] ||= []).push({ id, per: M.base / M.per });
  const shared = Object.entries(where).filter(([, xs]) => new Set(xs.map(x => x.id)).size > 1);
  assert.deepEqual(shared.map(([g]) => g).sort(), ['brass', 'copper', 'iron', 'pearl']);
  for (const [g, xs] of shared) {
    const lo = Math.min(...xs.map(x => x.per)), hi = Math.max(...xs.map(x => x.per));
    assert.ok(hi / lo <= LOCAL_RANGE[1] / LOCAL_RANGE[0], `${g}: ${lo.toFixed(2)}–${hi.toFixed(2)} a ${GOODS[g].ref}`);
  }
});

test('one currency: no town counts in anything but dollars, and nothing is priced off the table', () => {
  assert.equal(T.GOAL, 3_000_000, 'the heron wants seven figures, not nine');
  assert.equal(T.CHANDLER, GOODS.line.value);
  assert.equal(LINKS.kelp.price(), GOODS.kelp.value);
});
