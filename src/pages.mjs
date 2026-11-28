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
import { TEXT as LT } from './towns/lowmarsh/text.mjs';
import { TEXT as TT } from './towns/tanglewake/text.mjs';
import { TEXT as ST } from './towns/tinspar/text.mjs';
import { TEXT as PT } from './towns/pearlwick/text.mjs';
import { TEXT as CT } from './towns/cove/text.mjs';
import { line } from './text/line.mjs';

// The words (the catalogue button, the proprietor's welcome-back line) are in each town's text.mjs.
const words = T => ({ shopLabel: line(T.interface.shopButton), awayQuote: line(T.away.quote) });

export const PAGES = {
  lowmarsh: {
    ...words(LT), make: createLowmarsh, song: lowmarshSong, marker: MARKERS.lowmarsh,
    stage: 'stage', shop: { btn: 'shopBtn', pop: 'cwin' },
  },
  tanglewake: {
    ...words(TT), make: createTanglewake, song: tanglewakeSong, marker: MARKERS.tanglewake,
    stage: 'tw-stage', shop: { btn: 'tw-shopBtn', pop: 'tw-cwin' },
  },
  // Provisional towns: their pages build their own panels (the shell gives them a heading, a body and a
  // catalogue). No music yet.
  tinspar: { built: true, ...words(ST), make: createScrap, marker: MARKERS.tinspar },
  pearlwick: { built: true, ...words(PT), make: createPolish, marker: MARKERS.pearlwick },
  cove: { built: true, ...words(CT), make: createSink, marker: MARKERS.cove },
};
