// Tanglewake: the heron's words, and the narrator's. PROVISIONAL TEXT awaiting the editorial pass.
// The heron speaks like a shipping forecast (a character concept to keep; the lines themselves are drafts).
// Gameplay code in page.mjs picks from these; nothing here changes how the game plays.
// Not yet moved here: one-off lines inside page.mjs (say(...)), upgrade descriptions (economy.mjs),
// and the ending (index.html, section#tw-ending).
import { MATS } from './economy.mjs';
const T = { MATS };

export const WINDS = ['Northerly', 'Westerly', 'Southwesterly', 'Easterly, backing northerly', 'Variable', 'Cyclonic'];

export const MISS_LINES = ['Nothing. Sea state: empty. Try a glint.', 'Hook: bare. Mood: undiminished.', 'Missed. Visibility: ample. Aim: poor.'];

export const SNAP_LINES = [
  'Line parted. Visibility: poor. Mood: philosophical.',
  'Snap. Wind: blameless. Heron: responsible. String: gone.',
  'Line gone, salvage gone, hook gone. Outlook: try again, gentler.',
];

export const BOTTLES = [
  'A message in a bottle: “If found, please return to Tinspar Works. — Foreman.” The heron files it under “later”.',
  'Another bottle: “Second notice. Please return ALL items to Tinspar Works. We know about the bicycles. — Foreman.”',
  'A bottle: “The river carries everything down to you. We are aware. We are working on it. — Tinspar Works.”',
  'A bottle: “Have you seen our traction engine? About the size of a cottage. Answers to nothing. — Foreman.”',
];

export const BUY_LINES = {
  souwester: 'Tanglewake. Dry. Hat: yellow. Morale: excellent.',
  ledger: 'Auction ledger open. Prices: recorded. Bidders: damp but keen.',
  bucket: 'Visibility under the surface: good, through a bucket. Boots, bottles, and once, a fish.',
  net: 'Net: long-handled. Wall: gentler. Grade: improving.',
  rod: 'Rod: bamboo, whipped with twine. Aim: true, or truer.',
  forge: 'Quay: warm. Rust: retreating. Iron: plus half.',
  postcard: 'Postcard: written. Addressee: undecided. Weather: fair. Posted anyway.',
  sardines: 'Sardines: one barrel. Cormorants: motivated.',
  bootpress: 'Wellingtons: flattened. Bidders: inexplicably pleased.',
  magnet: 'Magnet: horseshoe, upside down, for luck and for iron.',
  gull: 'Auctioneer appointed. Gavel: borrowed. Commission: one sardine per lot.',
  coiler: 'Copper: stripped, coiled, gleaming. Outlook: bright.',
  barometer: 'Barometer: installed, falling, rising, falling. Weather: more of it.',
  shanty: 'Songbook distributed. Cormorants: silent. Interest: polite.',
  divingbell: 'Diving bell: lowered. Cormorants: resting between dives, then diving harder.',
  polish: 'Brass: polished. Reflection in it: a heron, looking prosperous.',
  lighthouse: 'Lighthouse: lit. Ships warned: none. Visible from: the heron.',
  plaque: 'Plaque: screwed on. Business: official. Proprietor: pleased with itself.',
  oyster: 'Oysters: opened. Pearls: plus half. Oysters: surprised.',
  deckchairs: 'Forty deck chairs on the breakwater, in rows, facing the sea. Audience: expected. Shortly. Any minute.',
};

export const PIER_LINES = [
  'Pier: extended to a jetty. Water: deeper. Salvage: bicycles and kettles, by the look of it.',
  'Pier: a proper pier now. Lobster pots and portholes in reach. Gulls: interested.',
  'Pier: long. Ship’s bells and anchors in reach. Tension: expected to rise.',
  'Breakwater: built. Sea chests out in the deep water. Pearls, possibly. Something very large, possibly.',
];

export const LINE_LINES = {
  line: ['Line: doubled. Snap risk: halved, roughly.', 'Line: braided, three strands. Snap risk: further halved.', 'Line: waxed. Sea state: indifferent.', 'Line: plaited hawser. Fit for anchors.', 'Leader: piano wire, from a piano that came up last spring. Unbreakable, or nearly.'],
  reel: ['Reel: cotton. Winding: brisk.', 'Reel: a bicycle wheel, from the harbour. Recycling: complete.', 'Winch: kettle-built. Steam: optional.', 'Capstan: installed. Pull: considerable.', 'Steam winch: hissing. Heron: unbothered.'],
  lots: ['Chalkboard up: “LOTS TODAY”. Bidders: more.', 'Catalogue printed. Bidders: arriving by tram.', 'Bids by telegraph, from as far as Pearlwick.', 'The Wireless Hour: “Tanglewake Salvage, live from the pier.”'],
};

export const EV_TEXT = {
  squall: () => ['Squall', 'A squall churns the harbour floor. Glints wash in three times as fast for 30 seconds.', 'Tanglewake. Squally, six. Salvage: plentiful. Heron: soaked.'],
  shoal: () => ['Mackerel shoal', 'The cormorants are excited: they dive twice as often for 40 seconds.', 'Mackerel, inshore. Cormorants: keen. Heron: disapproving.'],
  slack: () => ['Slack water', 'Between tides the harbour is still: tension builds half as fast for 30 seconds. Reel the heavy things now.', 'Slack water. Sea state: glass. Opportunity: good.'],
  rumour: m => ['A collector in town', `A collector from Pearlwick is bidding on ${T.MATS[m].name.toLowerCase()}: 1.8 times the price for 45 seconds.`, 'Collector, Pearlwick, deep pockets. Outlook: sell.'],
  glut: m => ['Glut', `A boat has come in loaded with ${T.MATS[m].name.toLowerCase()}. Prices are down to about half for 45 seconds. Hold yours.`, 'Glut, temporary. Outlook: patience.'],
  regatta: () => ['The Kite Club regatta', 'The Lowmarsh Kite Club have come down to the harbour with kite-sailed dinghies, and capsized, all of them, as usual. Six glints.', 'Regatta. Capsizes: all of them. Salvage: generous.'],
};

export const PIER_DESC = [
  'A jetty reaches deeper water, where the bicycles and copper kettles lie.',
  'A proper pier: lobster pots and portholes, out in the channel.',
  'A long pier, out to where the ships’ bells and anchors are.',
  'A breakwater, out to the deep: sea chests, pearls, and whatever else is down there.',
];
