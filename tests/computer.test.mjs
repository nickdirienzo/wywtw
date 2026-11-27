// The computer: installation, completion, unlocks, per-game economies, saves and migration.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as C_ from '../src/computer.mjs';
import { APPS, APP_IDS } from '../src/apps.mjs';
import * as L from '../src/towns/lowmarsh/economy.mjs';
import * as T from '../src/towns/tanglewake/economy.mjs';

const fresh = () => C_.loadComputer(null);
const finishWilt = C => { const S = C.apps.wilt; S.ended = true; S.tier = 4; S.earned = 1e6; return C_.tick(C, 0); };

test('a fresh computer has one game installed, nothing waiting, the desktop open', () => {
  const C = fresh();
  assert.deepEqual(C.installed, ['wilt']);
  assert.deepEqual(C.available, []);
  assert.equal(C.focus, null);
  assert.deepEqual(Object.keys(C.apps), ['wilt']);
});

test('the library is the five games in order, each unlocking the next; nothing else exists (no Exchange or Mail yet)', () => {
  assert.deepEqual(APP_IDS, ['wilt', 'tanglewake', 'tinspar', 'pearlwick', 'cove']);
  for (let i = 0; i < APP_IDS.length; i++) assert.equal(APPS[APP_IDS[i]].unlocks, APP_IDS[i + 1] ?? null);
});

test('finishing Wilt Your Way to Wealth makes the fishing game available, once', () => {
  const C = fresh();
  assert.equal(C_.install(C, 'tanglewake'), false, 'cannot install what has not turned up');
  const o = finishWilt(C);
  assert.deepEqual(o.completed, ['wilt']); assert.deepEqual(o.unlocked, ['tanglewake']);
  assert.deepEqual(C.available, ['tanglewake']);
  assert.deepEqual(C_.tick(C, 0).unlocked, [], 'no second disk');
  assert.ok(C.completed.wilt);
});

test('install, launch, switch, close', () => {
  const C = fresh(); finishWilt(C);
  assert.equal(C_.launch(C, 'tanglewake'), false, 'not installed yet');
  assert.equal(C_.install(C, 'tanglewake'), true);
  assert.deepEqual(C.installed, ['wilt', 'tanglewake']); assert.deepEqual(C.available, []);
  assert.ok(C.apps.tanglewake.glints.length > 0, 'a fresh harbour has something glinting');
  assert.equal(C_.install(C, 'tanglewake'), false, 'already installed');
  C_.launch(C, 'tanglewake'); assert.equal(C.focus, 'tanglewake');
  C_.launch(C, 'wilt'); assert.equal(C.focus, 'wilt');
  C_.closeApp(C); assert.equal(C.focus, null);
});

test('no shared wallet: each game spends and earns its own money', () => {
  const C = fresh(); finishWilt(C); C_.install(C, 'tanglewake');
  const lm = C.apps.wilt, tw = C.apps.tanglewake;
  lm.cash = 0; tw.cash = 0;
  lm.inv.paper = 50; L.sell(lm, 'paper');
  assert.ok(lm.cash > 0); assert.equal(tw.cash, 0);
  tw.inv.glass = 10; T.sell(tw, 'glass');
  const before = lm.cash; assert.ok(tw.cash > 0); assert.equal(lm.cash, before);
  assert.equal(Object.getOwnPropertyDescriptor(tw, 'cash').get, undefined, 'cash is a plain field, not a shared accessor');
});

test('the fishing game takes nothing from the first game: gear costs only money', () => {
  const C = fresh(); finishWilt(C); C_.install(C, 'tanglewake');
  const tw = C.apps.tanglewake, lm = C.apps.wilt;
  const inv = { ...lm.inv };
  tw.cash = 1e9;
  for (const id of T.UP_IDS) assert.equal(T.UP[id].mats, undefined, id);
  assert.ok(T.buy(tw, 'rod')); assert.ok(T.buy(tw, 'net'));
  while (!T.lineMax(tw, 'line')) assert.ok(T.buyLine(tw, 'line'));
  assert.deepEqual(lm.inv, inv);
});

test('installed games not on screen keep working; a finished hill waits for "same again"', () => {
  const C = fresh(); finishWilt(C); C_.install(C, 'tanglewake'); C_.launch(C, 'tanglewake');
  const lm = C.apps.wilt;
  lm.wormN = 20; lm.queue = 3; const k0 = lm.kites;
  for (let i = 0; i < 600; i++) C_.tick(C, 0.1);
  assert.equal(lm.kites, k0, 'finished and not continued: the hill rests');
  lm.post = true;
  for (let i = 0; i < 3000; i++) C_.tick(C, 0.1);
  assert.ok(lm.kites > k0 + 5, `worms recycled ${lm.kites - k0} kites in the background`);
  const tw = C.apps.tanglewake; tw.corm = 5; C_.launch(C, 'wilt');
  const c0 = tw.catches; for (let i = 0; i < 3000; i++) C_.tick(C, 0.1);
  assert.ok(tw.catches > c0, 'cormorants dive while the hill is open');
});

test('time away: each game by its own rules', () => {
  const C = fresh(); finishWilt(C); C_.install(C, 'tanglewake');
  C.apps.wilt.post = true; C.apps.wilt.wormN = 10; C.apps.tanglewake.corm = 10;
  const got = C_.away(C, 3600);
  assert.ok(got.wilt?.cash > 0 && got.tanglewake?.cash > 0);
});

test('saves round-trip', () => {
  const C = fresh(); finishWilt(C); C_.install(C, 'tanglewake'); C_.launch(C, 'tanglewake');
  C.apps.wilt.cash = 1234; C.apps.tanglewake.cash = 99; C.apps.tanglewake.tier = 2;
  const C2 = C_.loadComputer(C_.saveComputer(C));
  assert.deepEqual(C2.installed, ['wilt', 'tanglewake']);
  assert.equal(C2.focus, 'tanglewake');
  assert.equal(C2.apps.wilt.cash, 1234); assert.equal(C2.apps.tanglewake.cash, 99); assert.equal(C2.apps.tanglewake.tier, 2);
  assert.ok(C2.completed.wilt);
});

test('migration from milestone 1: the shared wallet is split by earnings; the road becomes an install', () => {
  const v1 = { v: 1, cash: 1000, at: 'tanglewake', open: ['lowmarsh', 'tanglewake'], mulch: 50,
    towns: { lowmarsh: { ...L.newState(), earned: 3e6, ended: true, post: true, wormN: 30 }, tanglewake: { ...T.newState(), earned: 1e6, tier: 2 } } };
  delete v1.towns.lowmarsh.cash; delete v1.towns.tanglewake.cash;
  const C = C_.loadComputer(JSON.stringify(v1));
  assert.deepEqual(C.installed, ['wilt', 'tanglewake']);
  assert.equal(C.focus, 'tanglewake');
  assert.equal(Math.round(C.apps.wilt.cash), 750); assert.equal(Math.round(C.apps.tanglewake.cash), 250);
  assert.equal(C.apps.wilt.wormN, 30); assert.equal(C.apps.tanglewake.tier, 2);
  assert.ok(C.completed.wilt); assert.equal(C.mulch, undefined);
});

test('migration from milestone 1 before the road opened', () => {
  const v1 = { v: 1, cash: 42, at: 'lowmarsh', open: ['lowmarsh'], towns: { lowmarsh: { ...L.newState(), kites: 9 }, tanglewake: null } };
  const C = C_.loadComputer(JSON.stringify(v1));
  assert.deepEqual(C.installed, ['wilt']); assert.deepEqual(C.available, []);
  assert.equal(C.apps.wilt.cash, 42); assert.equal(C.apps.wilt.kites, 9);
});

test('an Incremendle save of the original game carries over', () => {
  const old = L.newState(); old.cash = 500; old.earned = 2e6; old.kites = 4000; old.tier = 4; old.ended = true;
  const C = C_.loadComputer(JSON.stringify(old));
  assert.equal(C.apps.wilt.cash, 500); assert.equal(C.apps.wilt.kites, 4000);
  assert.deepEqual(C.available, ['tanglewake'], 'a finished hill turns up the disk');
});

test('a broken save starts a fresh computer instead of crashing', () => {
  const C = C_.loadComputer('{not json');
  assert.deepEqual(C.installed, ['wilt']);
});

test('reeling: holding builds tension; a snap costs the chandler money and the salvage sinks back', () => {
  const S = APPS.tanglewake.create(); S.cash = 10000;
  S.glints = [{ id: 1, type: 'boot', x: 40, y: 200, age: 0 }];
  const c = T.castAt(S, 40, 200);
  assert.equal(c.item, 'boot');
  let r = null; for (let i = 0; i < 200 && !r; i++) r = T.reelStep(S, 0.1, true);
  assert.equal(r, 'snap'); assert.equal(S.cash, 10000 - T.snapYards(S) * T.CHANDLER);
  assert.equal(S.glints.length, 1);
});

// The reveal: the fishing game's player-facing text never names the first game's world.
test('spoiler guard: the fishing game does not mention the flower’s world', () => {
  const bad = /Lowmarsh|Tumble Hill|seminar|flower|Kite Club|L\.K\.C|Wilt Your Way|string from|bamboo from|coast road/i;
  for (const f of ['src/towns/tanglewake/page.mjs', 'src/towns/tanglewake/economy.mjs']) {
    const src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    const strings = src.match(/(['"`])(?:\\.|(?!\1).)*\1/g) || [];
    for (const s of strings) assert.ok(!bad.test(s), `${f}: ${s.slice(0, 120)}`);
  }
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const fishing = html.slice(html.indexOf('<section data-for="tanglewake">'));
  assert.ok(!/Lowmarsh|Tumble Hill|seminar|flower|Kite Club/i.test(fishing.slice(0, fishing.indexOf('</section>', fishing.indexOf('tw-ending')))), 'index.html fishing section');
});

// The reveal, across the whole series: no game's player-facing text names the series, another game's
// protagonist, or another game's world. Neighbouring towns may come up as ordinary places, and each
// game may carry its one unexplained seed.
test('spoiler guard, every game: no game names another game’s protagonist, title or world', () => {
  const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const strings = f => (read(f).match(/(['"`])(?:\\.|(?!\1).)*\1/g) || []).filter(s => !s.startsWith("'./") && !s.startsWith("'../"));
  const GAMES = {
    wilt:       { files: ['src/towns/lowmarsh/page.mjs'], own: /flower|seminar|Kite Club|L\.K\.C|Tumble Hill|Lowmarsh/i },
    tanglewake: { files: ['src/towns/tanglewake/page.mjs', 'src/towns/tanglewake/economy.mjs'], own: /heron/i },
    tinspar:    { files: ['src/towns/tinspar/page.mjs', 'src/towns/tinspar/economy.mjs'], own: /\bmole\b/i },
    pearlwick:  { files: ['src/towns/pearlwick/page.mjs', 'src/towns/pearlwick/economy.mjs'], own: /tortoise/i },
    cove:       { files: ['src/towns/cove/page.mjs', 'src/towns/cove/economy.mjs'], own: /\bcrab\b/i },
  };
  const TITLES = { wilt: 'Wilt Your Way to Wealth', tanglewake: 'Reel Your Way', tinspar: 'Scrap Your Way', pearlwick: 'Polish Your Way', cove: 'Sink Your Way' };
  const seeds = /festival kite frame|very good string/;   // the cove's kite frame; Pearlwick's reel of string
  for (const [id, g] of Object.entries(GAMES)) {
    for (const f of g.files) for (const s of strings(f)) {
      for (const [other, t] of Object.entries(TITLES)) if (other !== id) assert.ok(!s.includes(t), `${f} names another game, ${t}: ${s.slice(0, 100)}`);
      if (id !== 'wilt') assert.ok(!/Your Way to/.test(s), `${f} names a title from the series: ${s.slice(0, 100)}`);
      for (const [other, o] of Object.entries(GAMES)) if (other !== id && o.own.test(s) && !seeds.test(s))
        assert.fail(`${f} mentions ${other}'s world: ${s.slice(0, 120)}`);
    }
  }
});
