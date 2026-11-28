// The game around the towns: the coast, travel, the post, the arrangements between businesses, saving,
// sound and the about page. PROVISIONAL TEXT, like the interface itself (it's a prototype for the art
// director's review). The format is in src/text/README.md.

export const CAST = {
  ui: 'Labels, buttons and notes: the game talking plainly to the player.',
  narrator: 'Short descriptions of what happens on the road.',
};

export const TEXT = {
  // The game's title, shown at the top.
  title: { who: 'ui', when: 'always, at the top of the screen', text: 'Wilt Your Way to Wealth' },

  // The towns along the coast road, in the order they open up. Their names appear on the road, in
  // panel headings, letters and travel.
  coast: {
    who: 'ui',
    when: 'on the coast road and in headings',
    lowmarsh:   { name: 'Lowmarsh',   place: 'Tumble Hill',   business: 'kite recycling',      proprietor: 'the flower' },
    tanglewake: { name: 'Tanglewake', place: 'the harbour',   business: 'salvage fishing',     proprietor: 'the heron' },
    tinspar:    { name: 'Tinspar',    place: 'the Works',     business: 'machine dismantling', proprietor: 'the mole' },
    pearlwick:  { name: 'Pearlwick',  place: 'the promenade', business: 'antique restoration', proprietor: 'the tortoise' },
    cove:       { name: 'Wrack Cove', place: 'the reef',      business: 'reef building',       proprietor: 'the crab' },   // the name is a placeholder
  },

  road: {
    label: { who: 'ui', when: 'screen readers: the list of towns', text: 'The coast road' },
    townTip: { who: 'ui', when: 'hovering a town on the road', text: (town, proprietor, business) => `${town}: ${proprietor}’s ${business}` },
    beyond: { who: 'ui', when: 'hovering the dots past the last town', text: 'The coast goes on.' },
    travelling: { who: 'narrator', when: 'the moment on the road between two towns', text: (from, to) => `On the coast road, ${from} to ${to}…` },
  },

  controls: {
    who: 'ui',
    when: 'the buttons along the top',
    map: 'Map',
    letters: 'Letters',
    sound: 'Sound',
    save: 'Save',
    about: 'About',
    catalogue: { when: 'a town’s catalogue button, if the town doesn’t name its own', text: 'Catalogue' },
    close: { when: 'screen readers: the close button on a catalogue', text: 'Close' },
    bought: { when: 'the list of things already bought, under a catalogue', text: 'Bought' },
  },

  // The map of the coast (placeholder): the towns the tinkerer knows, drawn as they are now.
  map: {
    who: 'ui',
    title: { when: 'the map’s heading', text: 'The coast' },
    hint: { when: 'under the map', text: 'Each town as it is now. Tap one to go there.' },
    here: { when: 'screen readers: the town the player is in, after its name', text: town => `${town} (you are here)` },
    goTo: { when: 'screen readers: another town on the map', text: (town, proprietor, business) => `Go to ${town}: ${proprietor}’s ${business}` },
    picture: { when: 'screen readers: the map itself', text: 'A map of the coast, with the towns you know.' },
  },

  // Letters: opening one, and the post (everything received, and the arrangements).
  post: {
    who: 'ui',
    title: { when: 'the post’s heading', text: 'Letters' },
    aLetter: { when: 'a letter’s heading before its title is shown', text: 'A letter' },
    from: { when: 'under a letter’s title', text: town => `From ${town}` },
    listed: { when: 'a letter in the post', text: (title, from) => `${title} · from ${from}` },
    none: { when: 'the post, before any letter has come', text: 'No letters yet.' },
    buttons: {
      when: 'the buttons under a letter',
      notNow: 'Not now',
      arrange: 'Arrange it',
      later: 'Later',
      goTo: { when: 'under an invitation', text: town => `Go to ${town}` },
      close: 'Close',
    },
  },

  // The standing arrangements between businesses (src/links.mjs has the numbers).
  arrangements: {
    who: 'ui',
    when: 'in the post, and under the letter that proposes it',
    offer: { when: 'under a letter that proposes an arrangement', text: (buyer, goods, seller, effect) => `If you arrange it: ${buyer} buys ${goods} from ${seller}, at a fair price, from each business's own till. ${effect}` },
    heading: { when: 'an arrangement in the post', text: (goods, from, to) => `${goods}: ${from} → ${to}` },
    supplied: { when: 'an arrangement that’s running', text: 'Supplied' },
    waiting: { when: 'an arrangement that’s on but short of goods or money', text: 'Waiting for supply or payment' },
    progress: { when: 'how much an arrangement has moved', text: (moved, unit, paid) => `${moved} ${unit} so far, ${paid} paid` },
    offered: { when: 'an arrangement proposed but not taken up', text: 'Offered, not yet arranged' },
    off: { when: 'an arrangement that was stopped or turned down', text: 'Not arranged' },
    stop: { when: 'the button to stop one', text: 'Stop' },
    start: { when: 'the button to start one', text: 'Arrange it' },
    // Each arrangement: the goods, their unit, and what it does for the buyer.
    string:   { goods: 'string',            unit: 'yards',  text: 'Tanglewake line is 25% stronger while the flower’s string keeps coming.' },
    kelp:     { goods: 'kelp',              unit: 'strands', text: 'Lowmarsh earthworms clean half as fast again while there’s kelp mulch.' },
    springs:  { goods: 'gears and springs', unit: 'pieces', text: 'Tanglewake reels wind a fifth faster while Tinspar’s springs keep coming.' },
    brass:    { goods: 'brass',             unit: 'lb',     text: 'Pearlwick apprentices mend things nearly a third faster with proper brass fittings.' },
    oddments: { goods: 'oddments',          unit: 'boxes',  text: 'Life grows over the Wrack Cove reef a quarter faster with Pearlwick’s oddments in the gaps.' },
  },

  welcomeBack: {
    who: 'ui',
    title: { when: 'coming back after time away', text: 'While you were away' },
    away: { when: 'how long the player was gone, before each town’s news', text: time => `${time} away.` },
  },

  sound: {
    who: 'ui',
    when: 'the sound settings',
    title: { when: 'the sound settings’ heading', text: 'Sound' },
    effects: 'Effects',
    music: 'Music',
    mute: 'Mute all',
    status: {
      when: 'under the sound settings, saying what the music is doing',
      failed: { text: why => `Music couldn’t start here: ${why}` },
      loading: { text: 'Music is loading…' },
      tap: { text: 'Music starts when you tap the screen.' },
      playing: { text: 'Music: playing.' },
      ios: { when: 'after “playing”, on an iPhone or iPad', text: ' On iPhone or iPad, if you hear nothing, check the ring/silent switch and the volume.' },
      off: { text: 'Music is off.' },
      starting: { text: 'Music: starting…' },
    },
    test: { when: 'a button that plays a short chime, to check sound works', text: 'Play a test sound' },
    // What the browser's audio is doing, for working out why there's no sound.
    state: {
      when: 'under the test button: the browser’s audio, for troubleshooting',
      running: { text: 'Sound is on.' },
      suspended: { text: 'Sound is waiting for a tap.' },
      interrupted: { text: 'Your device paused the sound (a call, the lock screen or another app). Tap to start it again.' },
      none: { text: 'This browser has no sound.' },
      error: { text: why => `Sound couldn’t start: ${why}` },
    },
  },

  save: {
    who: 'ui',
    when: 'the save settings',
    title: { when: 'the save settings’ heading', text: 'Save' },
    about: { when: 'at the top of the save settings', text: 'The game saves itself in this browser every few seconds and works offline. To carry it to another device, copy this code and paste it there.' },
    code: { when: 'screen readers: the save code', text: 'Save code' },
    copy: 'Copy code',
    copied: 'Copied.',
    selectIt: { when: 'copying didn’t work', text: 'Select the code and copy it.' },
    paste: { when: 'above the box for loading a save', text: 'Paste a save code (from this game, or from Incremendle’s Wilt Your Way to Wealth) to load it:' },
    pasteLabel: { when: 'screen readers: the box for loading a save', text: 'Paste a save code' },
    load: 'Load',
    bad: { when: 'a pasted code didn’t load', text: 'That code didn’t load. Check it was copied whole.' },
    reset: { when: 'the start-over button', text: 'Start over…' },
    resetSure: { when: 'the start-over button, after one click', text: 'Really start over?' },
    resetWarn: { when: 'after one click on start over', text: 'Every town, and everything in it, will be gone. Click again to start over.' },
    imported: { when: 'Lowmarsh, after loading a save from the original Incremendle game', text: 'Welcome back to Tumble Hill: your hill came with you.' },
  },

  about: {
    who: 'ui',
    title: { when: 'the about page’s heading', text: 'About' },
    // These two keep their links (<a href>) and bold.
    game: { when: 'the about page', text: '<b>Wilt Your Way to Wealth</b>: a cozy incremental game about finding value in forgotten things. It began as a day of <a href="https://incremendle.com/wilt-your-way-to-wealth/" rel="noopener">Incremendle</a>.' },
    credits: { when: 'the about page', text: 'Free software under the <a href="LICENSE">GNU AGPL 3.0 or later</a>. Built with <a href="https://strudel.cc" rel="noopener">Strudel</a> (AGPL-3.0-or-later); DotGothic16 and Pixelify Sans (SIL OFL 1.1); icons from Material Design Icons and Material Symbols (Apache-2.0) and Fluent Emoji High Contrast (MIT), redrawn in 1-bit; the palette “Blessing” by clarigariccus.' },
    prototype: { when: 'the about page', text: 'This interface is a prototype for review. Its look is not final.' },
    playtest: { when: 'the about page: opens the testing tools, on a separate save', text: 'Playtest tools…' },
  },
};
