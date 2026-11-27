// Lowmarsh: the flower's words, and the narrator's. PROVISIONAL TEXT awaiting the editorial pass.
// The flower speaks in rhyming couplets (a character concept to keep; the lines themselves are drafts).
// Gameplay code in page.mjs picks from these; nothing here changes how the game plays.
// Not yet moved here: one-off lines inside page.mjs (say(...)), upgrade descriptions (economy.mjs),
// and the ending (index.html, section#ending).
import { MATS } from './economy.mjs';
const E = { MATS };

export const TEAR_LINES = [
  'A tear in the sail is a lesson in disguise. / Slow down, little petal. Be gentle. Be wise.',
  'Rrrip. That one’s on me, but I’ll take it in stride: / a tear is just room for the light to get inside.',
  'I’m not clumsy, I’m bold. I just moved with conviction. / (Next time, a bit slower. That’s my one prediction.)',
];

export const RECYCLE_LINES = [
  'Out of the mud and onto the market: / one person’s crash is another’s new target.',
  'Every kite that comes down is a kite I can sell. / That isn’t a setback. That’s business. Oh, well.',
  'Scratch off the failure and what do you find? / Silk, string and profit, and peace of mind.',
  'I don’t see a crash. I see inventory. / And inventory, friends, is the start of a story.',
  'The wind takes it down and I build it back up. / Abundance is simply a well-scratched cup.',
];

export const LKC_LINES = [
  'The buyer on the ticker is L.K.C. again. Every lot, every time.',
  'L.K.C. paid a little over the asking price. No questions asked.',
  'L.K.C. asked for the string in long lengths, if possible.',
  'L.K.C. bought it all and left a thank-you note in crayon. The flower assumes it was for the seminar.',
  'L.K.C. pays in exact change. Lots of small coins.',
];

export const WORM_LINES = [
  'The worms are at it under the mud. You can hear them, if you lean in.',
  'A worm finishes a whole kite on its own and looks very pleased about it.',
  'The worms eat the mud and the mud makes more worms. The flower calls it a pyramid. It is not a pyramid.',
];

export const SNAIL_LINES = [
  'The snail reports: L.K.C. pays in exact change.',
  'The snail reports: L.K.C. smells faintly of glue.',
  'The snail reports: L.K.C. is more than one person. Several. All of them short.',
  'The snail reports: L.K.C. was seen carrying a lot of string down to Lowmarsh. The snail is still on the first hill.',
];

export const BUY_LINES = {
  mirror: 'Mirror, mirror, propped on a stone: / I’m not wilting, I’m resting. I’m in my zone.',
  ticker: 'Buy low and sell high, says the strip on the stalk. / I wrote it myself. I’m a good one to talk.',
  patch: 'A tear’s not a failure, it’s growth in a seam. / Glue it and grade it. That’s living the dream.',
  worms: 'Rest is productive, so give worms a bed: / a well-rested worm cleans twice over instead.',
  press: 'Pressure makes diamonds, and paper as well. / Press it and flatten it, stack it and sell.',
  splitter: 'One cracked spar is two good ones. That’s simply a fact. / I call it division. The bamboo calls it an act.',
  testimonial: '“It changed my whole life,” says a worm, on the record. / It was paid in mud, which is fair, if not stellar.',
  magpie: 'A broker with feathers, a visor, a knack: / it sells what is shiny and never looks back.',
  vane: 'A rooster of tin on my uppermost leaf / brings weather more often. Good weather. Or brief.',
  iron: 'Smooth out the creases in silk and in mind: / a warm stone does both, if you’re patient and kind.',
  vision: 'I’ve pinned up a million and forty full chairs. / If you picture it nightly, the universe shares.',
  compost: 'Mud becomes soil and the soil becomes worms: / a circle of wealth, on extremely good terms.',
  shears: 'Don’t cut through your problems, cut round them instead. / The tear stays a tear, but the ripstop’s ahead.',
  snail: 'Find me L.K.C., Detective. Be discreet. / Report back by Christmas. It’s a very slow beat.',
  lanyard: 'A lanyard for my very first VIP. / There isn’t one yet. But there will be. You’ll see.',
  tweezers: 'Pick out the gold from the knots of the day. / That’s a metaphor. Also, the gold. Either way.',
  chairs: 'Forty chairs on the hilltop, unfolded, in rows. / If you set them, they come. That’s how everyone knows.',
};

export const STALK_LINES = [
  'Reach for the sky and the sky will reach back: / silk deltas fly higher, and now I’m on track.',
  'Head-high and rising, I’m thinking in cubes: / the box kites are coming, with bamboo in tubes.',
  'As tall as a lamp post, I’ve never been brighter: / the stunt kites are ripstop. The future is lighter.',
  'Up in the clouds where the dragon kites roam, / the gold thread comes down and I carry it home.',
];

export const STALK_DESC = [
  'Silk deltas fly higher than paper diamonds. Grow waist-high and catch them: silk, bamboo and string.',
  'Box kites fly higher still. Head-high catches them: bamboo, paper, silk and string, lots of it.',
  'Stunt kites are made of ripstop and fly where only lamp posts reach.',
  'Dragon kites fly in the clouds, and they are sewn with gold thread.',
];

export const LINE_LINES = {
  scrape: ['A thorn is a file if you hold it with care: / the mud comes off wider. Abundance! Right there.',
    'The edge of a leaf is as sharp as my mind: / it scrapes off the mud and leaves profit behind.',
    'Two leaves are better than one, I have found: / twice the abundance, and half the time round.',
    'An old rake, discarded, abandoned, unused: / I see a scraper. The rake is amused.',
    'A comb made of petals, for mud and for hair. / Exquisite. Expensive. Worth it. I care.'],
  steady: ['A lolly-stick splint, and my stem stands up straight. / Well, straighter. Scratch faster. But not at that rate.',
    'Twine round the stem, like a brace for the soul: / support is a gift, and a gift makes you whole.',
    'A bamboo stake. Posture is everything, friend. / Stand tall and the profit will follow. The end.',
    'A trellis! I’m practically upright today. / Okay, I still droop, but in a confident way.',
    'A posture coach, here for my stem and my mind. / “Lean in,” says the coach. I was already inclined.'],
  advert: ['SCRAP WANTED, says the sign, in the mud, on a stick: / the buyers will come if the lettering’s thick.',
    'An ad in the Gazette, in the classified bit: / “Quality scrap, from a flower. Legit.”',
    'A billboard below me, my face on the hill: / it’s smiling at Lowmarsh. It’s smiling there still.',
    'A newsletter, folded, through every front door: / “Wilt Your Way to Wealth”, issue one. There’ll be more.'],
};

export const EV_TEXT = {
  gust: () => ['The Tramontane is gusting', 'Kites arrive three times as fast for 30 seconds.', 'When life blows a gale, keep your petals spread wide: / the kites come to those who stay on the hillside.'],
  rain: () => ['Drizzle', 'The earthworms come up to the surface: they clean twice as fast for 40 seconds.', 'A little rain falls on every hill. / The worms call it payday. And so do I. Still.'],
  dew: () => ['Heavy dew', 'The mud is soft this morning: your scraper is half again as wide for 30 seconds.', 'The dew is a gift, and the gift is a sign: / scratch while it’s soft, and the profit is mine.'],
  rumour: m => ['Rumour on the Exchange', `${E.MATS[m].name} is in this season. It sells at 1.8 times the price for 45 seconds.`, 'Buy the rumour, sell the news, / or simply sell. I’m spoiled for choose.'],
  glut: m => ['Glut', `A craft shop in Lowmarsh is clearing out its ${E.MATS[m].name.toLowerCase()}. Prices are down to about half for 45 seconds. Hold yours.`, 'When the market is flooded, I simply stay dry. / Patience is profit. Just let it go by.'],
  fireball: () => ['A fireball', 'A slow Taurid fireball crawls across the sky. Down in Lowmarsh everyone looks up, and lets go of their strings. Six kites are on the way.', 'Make a wish on a star as it falls into view. / I wished for more kites. Well. Wishes come true.'],
};
