// What the shell needs to run each game in the browser: how to make its page, its soundtrack (if it
// has one yet), its icon, its catalogue's name, the files its installer pretends to copy, and, for games
// whose window the shell builds, its palette. The headless side (economy, unlocks, background rules)
// is in src/apps.mjs.
//
// Two kinds of game page:
//   - static: its window is written into index.html (the first two games, ported as they were);
//   - built: the shell builds the window, the menu-bar catalogue button and the catalogue modal, and
//     hands the page their elements (see docs/game-contract.md).
import { createLowmarsh } from './towns/lowmarsh/page.mjs';
import { createSoundtrack as wiltSong } from './towns/lowmarsh/music.mjs';
import { createTanglewake } from './towns/tanglewake/page.mjs';
import { createSoundtrack as reelSong } from './towns/tanglewake/music.mjs';
import * as Icons from './os/icons.mjs';

export const GAMES = {
  wilt: {
    static: true, make: createLowmarsh, song: wiltSong, icon: Icons.wilt,
    stage: 'stage', shop: { btn: 'shopBtn', pop: 'cwin' },
    awayQuote: 'The secret to wealth is to sleep while you earn. / I nap and they pay me. It’s easy to learn.',
  },
  tanglewake: {
    static: true, make: createTanglewake, song: reelSong, icon: Icons.tanglewake,
    stage: 'tw-stage', shop: { btn: 'tw-shopBtn', pop: 'tw-cwin' },
    files: ['tides.dat', 'harbour wall', 'nine kinds of salvage', 'a heron', 'waders (2)', 'a pink lanyard', 'cormorants', 'the auction', 'kelp', 'a shanty in D'],
    awayQuote: 'Unattended. Profitable.',
  },
};
