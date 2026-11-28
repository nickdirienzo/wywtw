// Lowmarsh's words (src/towns/lowmarsh/text.mjs): every beat reads as a script line, and the economy
// takes its names and descriptions from there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beats } from '../src/text/script.mjs';
import { CAST, TEXT } from '../src/towns/lowmarsh/text.mjs';
import * as E from '../src/towns/lowmarsh/economy.mjs';

test('lowmarsh text: every beat has a speaker from the cast and a when', () => {
  const b = beats(TEXT);
  assert.ok(b.length > 100);
  for (const x of b) {
    assert.ok(x.who in CAST, `${x.path}: who ${x.who}`);
    assert.ok(x.when, `${x.path}: no when`);
    for (const l of x.lines) assert.ok(l && !/\[object|undefined/.test(l), `${x.path}: ${l}`);
  }
});

test('lowmarsh text: imports nothing, and the economy reads its names from it', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/towns/lowmarsh/text.mjs', import.meta.url), 'utf8'), /^\s*import\s/m);
  for (const id of E.UP_IDS) {
    assert.equal(E.UP[id].name, TEXT.catalogue[id].text);
    assert.equal(E.UP[id].desc, TEXT.catalogue[id].desc.text);
    assert.ok(TEXT.catalogue[id].bought.text, `${id}: no purchase line`);
  }
  for (const id of ['scrape', 'steady', 'advert']) {
    assert.equal(TEXT.growing[id].levels.text.length, E.LINES[id].costs.length, `${id}: one name per level`);
    assert.equal(TEXT.growing[id].bought.text.length, E.LINES[id].costs.length, `${id}: one line per level`);
  }
  for (const k of ['desc', 'grown']) assert.equal(TEXT.growing.stalk[k].text.length, E.LINES.stalk.costs.length);
  assert.equal(E.STALK_NAMES.length, E.LINES.stalk.costs.length + 1);
  for (const id of Object.keys(E.EVENTS)) assert.ok(TEXT.events[id].title && TEXT.events[id].says && TEXT.events[id].rhyme, id);
});
