// The software library: every game the fictional computer can run, and what each one needs from the
// computer. Headless (no DOM): the computer model, the sims and the tests import it. Each game's page
// and music live beside its economy and are wired up by the shell (src/app.mjs).
//
// The games are a series of slightly ridiculous, aspirational titles, as if from one forgotten 1980s
// publisher's self-help line. They are brainstorming titles, not trademark-cleared names.
// Undecided on purpose (each gets its own creative pass, not an incidental name chosen in code): the
// computer's own name (the shell never shows one) and the publisher's name.
import * as L from './towns/lowmarsh/economy.mjs';
import * as T from './towns/tanglewake/economy.mjs';
import * as Scrap from './towns/tinspar/economy.mjs';
import * as Polish from './towns/pearlwick/economy.mjs';
import * as Sink from './towns/cove/economy.mjs';


export const APPS = {
  wilt: {
    id: 'wilt',
    title: 'Wilt Your Way to Wealth',
    short: 'Wilt',                       // under the icon, where space is tight
    version: '1.0',
    place: 'Lowmarsh',
    E: L,
    unlocks: 'tanglewake',               // finishing it makes this one available to install
    create: () => L.newState(),
    complete: S => !!S.ended,
    // Nobody at the hill: worms clean whatever kite is on the board, the magpie sells. A finished hill
    // waits for "same again next year?" before it runs again.
    background(S, dt) {
      if (S.ended && !S.post) return {};
      const o = L.step(S, dt, { worms: true });
      if (!S.cur) L.nextKite(S);
      if (S.cur && S.cur.clean >= L.DONE) { L.recycle(S); L.nextKite(S); }
      return o;
    },
  },
  tanglewake: {
    id: 'tanglewake',
    title: 'Reel Your Way to Riches',
    short: 'Reel',
    version: '1.0',
    place: 'Tanglewake',
    E: T,
    unlocks: 'tinspar',
    create: () => { const S = T.newState(); for (let i = 0; i < 3; i++) T.addGlint(S); return S; },
    complete: S => !!S.ended,
    // Nobody holding the rod: the line goes slack and the hook comes home; cormorants and the gull work on.
    background(S, dt) {
      if (S.cast) S.cast = null;
      return T.step(S, dt);
    },
  },
  // The three below are wired up with the same shape; each game's economy module provides
  // newState, step (its own automation) and offline.
  tinspar: {
    id: 'tinspar', title: 'Scrap Your Way to Success', short: 'Scrap', version: '1.0', place: 'Tinspar',
    E: Scrap, unlocks: 'pearlwick',
    create: () => Scrap.newState(), complete: S => !!S.ended,
    background: (S, dt) => Scrap.step(S, dt, { background: true }),
  },
  pearlwick: {
    id: 'pearlwick', title: 'Polish Your Way to Prosperity', short: 'Polish', version: '1.0', place: 'Pearlwick',
    E: Polish, unlocks: 'cove',
    create: () => Polish.newState(), complete: S => !!S.ended,
    background: (S, dt) => Polish.step(S, dt, { background: true }),
  },
  cove: {
    id: 'cove', title: 'Sink Your Way to the Top', short: 'Sink', version: '1.0', place: 'the cove',
    E: Sink, unlocks: null,
    create: () => Sink.newState(), complete: S => !!S.ended,
    background: (S, dt) => Sink.step(S, dt, { background: true }),
  },
};
export const APP_IDS = Object.keys(APPS);
export const FIRST_APP = 'wilt';
