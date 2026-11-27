// What the browser needs for each town: how to make its page, its soundtrack, its road marker, its
// catalogue's elements, and what the welcome-back note says. The headless side (economy, milestones,
// background rules) is in src/towns.mjs.
import { createLowmarsh } from './towns/lowmarsh/page.mjs';
import { createSoundtrack as lowmarshSong } from './towns/lowmarsh/music.mjs';
import { createTanglewake } from './towns/tanglewake/page.mjs';
import { createSoundtrack as tanglewakeSong } from './towns/tanglewake/music.mjs';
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
};
