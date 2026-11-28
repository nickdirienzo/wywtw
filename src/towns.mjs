// The towns along the coast, each with its own business. Headless: the world model, the sims and the
// tests import it. Each town's page and music are wired up in src/pages.mjs.
//
// Each business keeps its own finances: the Lowmarsh business's money is the flower's, Tanglewake's
// is the heron's. The player, a travelling tinkerer, helps them grow; they don't own them.
import * as L from './towns/lowmarsh/economy.mjs';
import * as T from './towns/tanglewake/economy.mjs';
import * as Tin from './towns/tinspar/economy.mjs';
import * as P from './towns/pearlwick/economy.mjs';
import * as C from './towns/cove/economy.mjs';

export const TOWNS = {
  lowmarsh: {
    id: 'lowmarsh',
    name: 'Lowmarsh',
    place: 'Tumble Hill',
    business: 'kite recycling',
    proprietor: 'the flower',
    E: L,
    opens: 'tanglewake',                 // reaching this business's milestone opens the road onward
    create: () => L.newState(),
    milestone: S => !!S.ended,           // the Tremendous, cleaned
    // Nobody at the hill: worms clean whatever kite is on the board, the magpie sells. After the
    // milestone the hill waits for "same again next year?" before it runs again.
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
    name: 'Tanglewake',
    place: 'the harbour',
    business: 'salvage fishing',
    proprietor: 'the heron',
    E: T,
    opens: 'tinspar',
    create: () => { const S = T.newState(); for (let i = 0; i < 3; i++) T.addGlint(S); return S; },
    milestone: S => !!S.ended,           // the traction engine, landed
    // Nobody holding the rod: the line goes slack and the hook comes home; cormorants and the gull work on.
    background(S, dt) {
      if (S.cast) S.cast = null;
      return T.step(S, dt);
    },
  },
  // PROVISIONAL TOWNS: prototyped under the previous direction and brought onto the coast road. Their
  // mechanics and economies stand; their names, characters, text and art await the editorial and art
  // passes.
  tinspar: {
    id: 'tinspar',
    name: 'Tinspar',
    place: 'the Works',
    business: 'machine dismantling',
    proprietor: 'the mole',
    E: Tin,
    opens: 'pearlwick',
    create: () => Tin.newState(),
    milestone: S => !!S.ended,           // the Great Engine, stripped
    // Nobody at the bench: the apprentices strip the easy machines, the clerk sells.
    background: (S, dt) => Tin.step(S, dt, { background: true }),
  },
  pearlwick: {
    id: 'pearlwick',
    name: 'Pearlwick',
    place: 'the promenade',
    business: 'antique restoration',
    proprietor: 'the tortoise',
    E: P,
    opens: 'cove',
    create: () => P.newState(),
    milestone: S => !!S.ended,           // the Hall's great piece, restored
    background: (S, dt) => P.step(S, dt, { background: true }),
  },
  cove: {
    id: 'cove',
    name: 'Wrack Cove',                  // PROVISIONAL name
    place: 'the reef',
    business: 'reef building',
    proprietor: 'the crab',
    E: C,
    opens: null,                         // further down the coast: not yet
    create: () => C.newState(),
    milestone: S => !!S.ended,           // the reef breaks the surface: an island
    background: (S, dt) => C.step(S, dt, { background: true }),
  },
};
export const TOWN_IDS = Object.keys(TOWNS);   // the coast road, in order
export const FIRST = 'lowmarsh';
