// The software library: every game the fictional computer can run, and what each one needs from the
// computer. Headless (no DOM): the computer model, the sims and the tests import it. Each game's page
// and music live beside its economy and are wired up by the shell (src/app.mjs).
//
// Undecided on purpose (each gets its own creative pass, not an incidental name chosen in code):
//   - the computer's own name: the shell never shows one;
//   - the fishing game's final title: it ships under the working title below, in one place.
import * as L from './towns/lowmarsh/economy.mjs';
import * as T from './towns/tanglewake/economy.mjs';

export const FISHING_WORKING_TITLE = 'Tanglewake';   // TBD: the fishing game's real title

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
    title: FISHING_WORKING_TITLE,
    short: FISHING_WORKING_TITLE,
    workingTitle: true,
    version: '1.0',
    place: 'Tanglewake',
    E: T,
    unlocks: null,
    create: () => { const S = T.newState(); for (let i = 0; i < 3; i++) T.addGlint(S); return S; },
    complete: S => !!S.ended,
    // Nobody holding the rod: the line goes slack and the hook comes home; cormorants and the gull work on.
    background(S, dt) {
      if (S.cast) S.cast = null;
      return T.step(S, dt);
    },
  },
};
export const APP_IDS = Object.keys(APPS);
export const FIRST_APP = 'wilt';
