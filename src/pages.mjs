// What the browser needs for each town: how to make its page, its soundtrack, its road marker, its
// catalogue's elements, and what the welcome-back note says. The headless side (economy, milestones,
// background rules) is in src/towns.mjs.
import { createLowmarsh } from './towns/lowmarsh/page.mjs';
import { createSoundtrack as lowmarshSong } from './towns/lowmarsh/music.mjs';
import { createTanglewake } from './towns/tanglewake/page.mjs';
import { createSoundtrack as tanglewakeSong } from './towns/tanglewake/music.mjs';
import { createScrap } from './towns/tinspar/page.mjs';
import { createPolish } from './towns/pearlwick/page.mjs';
import { createSink } from './towns/cove/page.mjs';
import { MARKERS } from './ui/markers.mjs';

export const PAGES = {
  lowmarsh: {
    make: createLowmarsh, song: lowmarshSong, marker: MARKERS.lowmarsh,
    stage: 'stage', shop: { btn: 'shopBtn', pop: 'cwin' },
    awayQuote: 'The secret to wealth is to sleep while you earn. / I nap and they pay me. It’s easy to learn.',
  },
  tanglewake: {
    make: createTanglewake, song: tanglewakeSong, marker: MARKERS.tanglewake,
    stage: 'tw-stage', shop: { btn: 'tw-shopBtn', pop: 'tw-cwin' },
    awayQuote: 'Unattended. Profitable.',
  },
  // Provisional towns: their pages build their own panels (the shell gives them a heading, a body and a
  // catalogue). No music yet.
  tinspar: { built: true, make: createScrap, marker: MARKERS.tinspar, shopLabel: 'Stores',
    awayQuote: 'Step 1. Go home. Step 2. Come back. Step 3. Count the screws.' },
  pearlwick: { built: true, make: createPolish, marker: MARKERS.pearlwick, shopLabel: 'Catalogue',
    awayQuote: 'Lot. A shop, shut. Apprentices: diligent. Estimate: modest.' },
  cove: { built: true, make: createSink, marker: MARKERS.cove, shopLabel: 'Site Office',
    awayQuote: 'Income property. Fully let. Owner absent.' },
};
