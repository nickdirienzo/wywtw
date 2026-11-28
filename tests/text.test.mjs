// The content files read as a script: every line says who says it and when, and the speakers are
// introduced. (No check for words left in code: that would be brittle. src/text/README.md is the rule.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { beats } from '../src/text/script.mjs';
import { TOWN_IDS } from '../src/towns.mjs';
import * as Letters from '../src/text/letters.mjs';
import * as UI from '../src/text/interface.mjs';
import * as Comm from '../src/text/community.mjs';

const files = [
  ...await Promise.all(TOWN_IDS.map(async id => [id, await import(`../src/towns/${id}/text.mjs`)])),
  ['letters', { CAST: Letters.CAST, TEXT: Letters.LETTERS }],
  ['interface', UI],
  ['community', Comm],
];

for (const [name, { CAST, TEXT }] of files) {
  test(`${name}: every line has a speaker from the cast and a when`, () => {
    assert.ok(CAST && TEXT, 'exports CAST and TEXT');
    const all = beats(TEXT);
    assert.ok(all.length > 5);
    for (const b of all) {
      assert.ok(b.who && b.who in CAST, `${b.path}: who is ${b.who}`);
      assert.ok(b.when, `${b.path}: when`);
      assert.ok(b.lines.length && b.lines.every(l => typeof l === 'string' && !/undefined|\[object/.test(l)), `${b.path}: lines`);
    }
  });
}

test('the content files import no gameplay code', () => {
  for (const f of TOWN_IDS.map(id => `src/towns/${id}/text.mjs`).concat(['src/text/letters.mjs', 'src/text/interface.mjs', 'src/text/community.mjs'])) {
    const src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.ok(!/^\s*import\s/m.test(src), `${f} imports nothing`);
  }
});

test('the towns’ chapters come in the order a player meets them', () => {
  const order = ['arrival', 'playing', 'growing', 'catalogue', 'market', 'events', 'finale', 'ending', 'after', 'away', 'interface'];
  for (const [name, { TEXT }] of files.slice(0, TOWN_IDS.length)) {
    const seen = Object.keys(TEXT).filter(k => order.includes(k));
    assert.deepEqual(seen, order.filter(k => seen.includes(k)), `${name}: ${seen.join(', ')}`);
  }
});
