// The towns along the coast, each with its own business. Headless: the world model, the sims and the
// tests import it. Each town's page and music are wired up in src/pages.mjs.
//
// Each business keeps its own finances: the Lowmarsh business's money is the flower's, Tanglewake's
// is the heron's. The player, a travelling tinkerer, helps them grow; they don't own them.
import * as L from './towns/lowmarsh/economy.mjs';
import * as T from './towns/tanglewake/economy.mjs';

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
    opens: null,                         // further down the coast: not yet
    create: () => { const S = T.newState(); for (let i = 0; i < 3; i++) T.addGlint(S); return S; },
    milestone: S => !!S.ended,           // the traction engine, landed
    // Nobody holding the rod: the line goes slack and the hook comes home; cormorants and the gull work on.
    background(S, dt) {
      if (S.cast) S.cast = null;
      return T.step(S, dt);
    },
  },
};
export const TOWN_IDS = Object.keys(TOWNS);   // the coast road, in order
export const FIRST = 'lowmarsh';
