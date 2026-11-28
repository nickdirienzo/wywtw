// Lowmarsh (Tumble Hill): every word the player reads in this town. PROVISIONAL TEXT awaiting the
// editorial pass. The flower speaks in rhyming couplets (a character concept to keep; the lines
// themselves are drafts).
//
// How this file is laid out, and how to edit it: src/text/README.md. In short: CAST is who speaks;
// TEXT is the town's words in chapters, in the order a player meets them. Every line says who says it
// and when. Lines written as `(a, b) => \`…${a}…\`` have numbers or names filled in by the game: keep
// the ${…} parts. Lists marked "in order" go one per level: editing a line is safe, adding or removing
// one changes which level gets which.
//
// Gameplay code reads its words from here (page.mjs, and economy.mjs for names and descriptions);
// nothing here changes how the game plays. This file imports nothing.

export const CAST = {
  flower: 'The flower: a wilted rose on Tumble Hill who recycles muddy kites and talks like a self-help guru, always in rhyming couplets.',
  narrator: 'The plain voice that says what happens on the hill: the log under the scene, the alerts, the ending.',
  lkc: 'L.K.C., the mysterious buyer of all the scrap (the Lowmarsh Kite Club); it never speaks, only paints words on the Tremendous.',
  ui: 'Labels, buttons, tooltips and screen-reader text.',
};

export const TEXT = {
  // ======================= The first minutes =======================
  arrival: {
    welcome: {
      who: 'narrator', when: 'the very first time on the hill, before any kite is clean',
      text: 'Kites keep landing on Tumble Hill, all caked in mud. Drag across the kite to scratch the mud off. Gently.',
    },
    firstClean: {
      who: 'narrator', when: 'the first kite comes clean (the kite’s name is filled in)',
      text: kite => `Clean! The ${kite} goes in the scrap pile. Sell it on the Exchange.`,
    },
    firstSale: {
      who: 'narrator', when: 'the first time anything is sold on the Exchange',
      text: 'Sold to someone called L.K.C. The flower is delighted to have a client.',
    },
    thirdKite: {
      who: 'flower', when: 'the third kite comes clean',
      text: 'A kite in the mud is a gift in disguise. / Scratch off the failure, and money will rise.',
    },
  },

  // ======================= Again and again, while working =======================
  playing: {
    kites: {
      who: 'ui', when: 'the kites’ names, in the status line, tooltips and log (smallest to biggest)',
      diamond: 'paper diamond',
      delta: 'silk delta',
      box: 'box kite',
      stunt: 'stunt kite',
      dragon: 'dragon kite',
    },
    tear: {
      who: 'flower', when: 'a kite tears (always the first time, then about one tear in seven): any one of these',
      text: [
        'A tear in the sail is a lesson in disguise. / Slow down, little petal. Be gentle. Be wise.',
        'Rrrip. That one’s on me, but I’ll take it in stride: / a tear is just room for the light to get inside.',
        'I’m not clumsy, I’m bold. I just moved with conviction. / (Next time, a bit slower. That’s my one prediction.)',
      ],
    },
    recycled: {
      who: 'flower', when: 'any one of these, sometimes after each recycled kite (when the log has been quiet for a while)',
      text: [
        'Out of the mud and onto the market: / one person’s crash is another’s new target.',
        'Every kite that comes down is a kite I can sell. / That isn’t a setback. That’s business. Oh, well.',
        'Scratch off the failure and what do you find? / Silk, string and profit, and peace of mind.',
        'I don’t see a crash. I see inventory. / And inventory, friends, is the start of a story.',
        'The wind takes it down and I build it back up. / Abundance is simply a well-scratched cup.',
      ],
    },
    worms: {
      who: 'narrator', when: 'any one of these, now and then while earthworms are working (and sometimes when another is bought)',
      text: [
        'The worms are at it under the mud. You can hear them, if you lean in.',
        'A worm finishes a whole kite on its own and looks very pleased about it.',
        'The worms eat the mud and the mud makes more worms. The flower calls it a pyramid. It is not a pyramid.',
      ],
    },
  },

  // ======================= As the business grows =======================
  // The four lines in the catalogue that go up in levels. Each has a name, a name per level, a
  // description, a tooltip line saying what the next level changes, and what's said when it's bought.
  growing: {
    stalk: {
      heights: {
        who: 'ui', when: 'how tall the flower is, in order, from the start to the top: shown beside the town’s name and in the catalogue (“Grow waist-high”)',
        text: ['knee-high', 'waist-high', 'head-high', 'lamp-post-high', 'cloud-high'],
      },
      name: {
        who: 'ui', when: 'the catalogue’s name for growing to the next height (the height comes from the list above)',
        text: height => `Grow ${height}`,
      },
      line: {
        who: 'ui', when: 'the name of this line of upgrades in the game’s notes (the catalogue shows “Grow waist-high” and so on instead)',
        text: 'Grow Taller',
      },
      desc: {
        who: 'ui', when: 'one per Grow Taller level, in order: its description in the catalogue',
        text: [
          'Silk deltas fly higher than paper diamonds. Grow waist-high and catch them: silk, bamboo and string.',
          'Box kites fly higher still. Head-high catches them: bamboo, paper, silk and string, lots of it.',
          'Stunt kites are made of ripstop and fly where only lamp posts reach.',
          'Dragon kites fly in the clouds, and they are sewn with gold thread.',
        ],
      },
      effect: {
        who: 'ui', when: 'the Grow Taller tooltip: the new kite it brings, and what one is worth',
        text: (kite, worth) => `new: ${kite}s, worth about ${worth} each`,
      },
      grown: {
        who: 'flower', when: 'one per Grow Taller level, in order: as the flower grows',
        text: [
          'Reach for the sky and the sky will reach back: / silk deltas fly higher, and now I’m on track.',
          'Head-high and rising, I’m thinking in cubes: / the box kites are coming, with bamboo in tubes.',
          'As tall as a lamp post, I’ve never been brighter: / the stunt kites are ripstop. The future is lighter.',
          'Up in the clouds where the dragon kites roam, / the gold thread comes down and I carry it home.',
        ],
      },
    },
    scrape: {
      name: { who: 'ui', when: 'the catalogue’s name for this line of upgrades', text: 'Scraper' },
      levels: {
        who: 'ui', when: 'one per Scraper level, in order: the tooltip’s name for the next one',
        text: ['Thorn File', 'Leaf Edge', 'Second Leaf', 'Old Rake', 'Petal Comb'],
      },
      desc: { who: 'ui', when: 'its description in the catalogue, at every level', text: 'A wider scraper takes more mud off with every stroke.' },
      effect: {
        who: 'ui', when: 'the tooltip: how wide the scraper is now, and after',
        text: (now, next) => `scraper ${now} → ${next} px wide`,
      },
      bought: {
        who: 'flower', when: 'one per Scraper level, in order: when it’s bought',
        text: [
          'A thorn is a file if you hold it with care: / the mud comes off wider. Abundance! Right there.',
          'The edge of a leaf is as sharp as my mind: / it scrapes off the mud and leaves profit behind.',
          'Two leaves are better than one, I have found: / twice the abundance, and half the time round.',
          'An old rake, discarded, abandoned, unused: / I see a scraper. The rake is amused.',
          'A comb made of petals, for mud and for hair. / Exquisite. Expensive. Worth it. I care.',
        ],
      },
    },
    steady: {
      name: { who: 'ui', when: 'the catalogue’s name for this line of upgrades', text: 'Steady Stem' },
      levels: {
        who: 'ui', when: 'one per Steady Stem level, in order: the tooltip’s name for the next one',
        text: ['Lolly Stick', 'Twine Brace', 'Bamboo Stake', 'Trellis', 'Posture Coach'],
      },
      desc: { who: 'ui', when: 'its description in the catalogue, at every level', text: 'A steadier stem: you can scratch faster before the petal tears the sail.' },
      effect: {
        who: 'ui', when: 'the tooltip: the tearing speed now, and after',
        text: (now, next) => `tears above ${now} → ${next} px/s`,
      },
      bought: {
        who: 'flower', when: 'one per Steady Stem level, in order: when it’s bought',
        text: [
          'A lolly-stick splint, and my stem stands up straight. / Well, straighter. Scratch faster. But not at that rate.',
          'Twine round the stem, like a brace for the soul: / support is a gift, and a gift makes you whole.',
          'A bamboo stake. Posture is everything, friend. / Stand tall and the profit will follow. The end.',
          'A trellis! I’m practically upright today. / Okay, I still droop, but in a confident way.',
          'A posture coach, here for my stem and my mind. / “Lean in,” says the coach. I was already inclined.',
        ],
      },
    },
    advert: {
      name: { who: 'ui', when: 'the catalogue’s name for this line of upgrades (for sale once the flower is waist-high)', text: 'Advertise' },
      levels: {
        who: 'ui', when: 'one per Advertise level, in order: the tooltip’s name for the next one',
        text: ['SCRAP WANTED sign', 'Classified ad', 'Billboard', 'Newsletter'],
      },
      desc: { who: 'ui', when: 'its description in the catalogue, at every level', text: 'More buyers for scrap: every price sags less when you sell a lot at once.' },
      effect: {
        who: 'ui', when: 'the tooltip: how much paper the market takes before its price halves, now and after',
        text: (now, next, times) => `price halves after ${now} → ${next} sheets of paper (every scrap ×${times})`,
      },
      bought: {
        who: 'flower', when: 'one per Advertise level, in order: when it’s bought',
        text: [
          'SCRAP WANTED, says the sign, in the mud, on a stick: / the buyers will come if the lettering’s thick.',
          'An ad in the Gazette, in the classified bit: / “Quality scrap, from a flower. Legit.”',
          'A billboard below me, my face on the hill: / it’s smiling at Lowmarsh. It’s smiling there still.',
          'A newsletter, folded, through every front door: / “Wilt Your Way to Wealth”, issue one. There’ll be more.',
        ],
      },
    },
    levelFoot: {
      who: 'ui', when: 'the last line of any of these four tooltips: the price, and which level it is',
      text: (cost, level, of) => `${cost} · level ${level} of ${of}`,
    },
  },

  // ======================= The catalogue =======================
  // In the order things turn up: the two you can buy again and again, then the one-off upgrades by the
  // height they need. An upgrade marked "does nothing" is one of the flower's silly purchases.
  catalogue: {
    snag: {
      who: 'ui', when: 'for sale after the second kite, again and again: its name in the catalogue',
      text: 'Snag Lines',
      tipName: { who: 'ui', when: 'its name on the tooltip', text: 'Snag Line' },
      desc: { who: 'ui', when: 'its description', text: 'Another length of recycled string between the leaves. It catches more of the kites the wind blows past.' },
      foot: {
        who: 'ui', when: 'its tooltip footer: how often kites come and how many wait, now and after; how many you have and the price',
        text: (every, next, room, roomNext, have, cost) => `a kite every ${every} → ${next} · room for ${room} → ${roomNext}\nyou have ${have} · ${cost}`,
      },
      first: { who: 'narrator', when: 'the first one is bought', text: 'A line of old string, tied from leaf to leaf. It catches the next kite that blows past.' },
    },
    worm: {
      who: 'ui', when: 'for sale after the fourth kite, again and again: its name in the catalogue',
      text: 'Earthworms',
      tipName: { who: 'ui', when: 'its name on the tooltip', text: 'Earthworm' },
      desc: { who: 'ui', when: 'its description', text: 'Dig one up and put it to work. It eats the mud off the kite on the board, all on its own, and never tears anything.' },
      foot: {
        who: 'ui', when: 'its tooltip footer: kites the worms clean a minute, now and after; how many you have and the price',
        text: (now, next, have, cost) => `the worms clean ${now} → ${next} kites a minute\nyou have ${have} · ${cost}`,
      },
      first: { who: 'flower', when: 'the first one is bought', text: 'Earthworm, my friend, here’s the mud. Eat your fill. / You’re not an employee. You’re a guru-in-skill.' },
    },

    // From the start (knee-high)
    mirror: {
      who: 'ui', when: 'for sale from the start: its name',
      text: 'Affirmation Mirror',
      desc: { who: 'ui', when: 'its description', text: 'A shard of mirror propped against a stone, for morning affirmations. Does nothing to the economy.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Mirror, mirror, propped on a stone: / I’m not wilting, I’m resting. I’m in my zone.' },
    },
    ticker: {
      who: 'ui', when: 'for sale from the start: its name',
      text: 'Ticker Tape',
      desc: { who: 'ui', when: 'its description', text: 'A strip of kite paper that remembers prices. Every scrap gets a two-minute price chart, so you can sell at the top.' },
      effect: { who: 'ui', when: 'its tooltip: what it changes', text: 'price charts: none → two minutes of every scrap' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Buy low and sell high, says the strip on the stalk. / I wrote it myself. I’m a good one to talk.' },
    },
    patch: {
      who: 'ui', when: 'for sale from the start: its name',
      text: 'Patch Kit',
      desc: { who: 'ui', when: 'its description', text: 'Glue and offcuts. A tear costs the kite 4% of its grade instead of 7%.' },
      effect: { who: 'ui', when: 'its tooltip: what a tear costs now, and after', text: (now, next) => `a tear costs ${now}% → ${next}% of the grade` },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'A tear’s not a failure, it’s growth in a seam. / Glue it and grade it. That’s living the dream.' },
    },

    // Once the flower is waist-high
    press: {
      who: 'ui', when: 'for sale once the flower is waist-high: its name',
      text: 'Sail Press',
      desc: { who: 'ui', when: 'its description', text: 'Two flat stones. Flattened paper goes further: +50% paper from every kite.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Pressure makes diamonds, and paper as well. / Press it and flatten it, stack it and sell.' },
    },
    testimonial: {
      who: 'ui', when: 'for sale once the flower is waist-high: its name',
      text: 'Worm Testimonial',
      desc: { who: 'ui', when: 'its description', text: 'A satisfied customer, on the record. Pinned to the stalk. Does nothing.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: '“It changed my whole life,” says a worm, on the record. / It was paid in mud, which is fair, if not stellar.' },
    },
    worms: {
      who: 'ui', when: 'for sale once the flower is waist-high: its name',
      text: 'Worm Hotel',
      desc: { who: 'ui', when: 'its description', text: 'A cosy layer of leaf litter. Every earthworm cleans twice as fast.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Rest is productive, so give worms a bed: / a well-rested worm cleans twice over instead.' },
    },
    splitter: {
      who: 'ui', when: 'for sale once the flower is waist-high: its name',
      text: 'Bamboo Splitter',
      desc: { who: 'ui', when: 'its description', text: 'Split a cracked spar into two good ones: +50% bamboo from every kite.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'One cracked spar is two good ones. That’s simply a fact. / I call it division. The bamboo calls it an act.' },
    },

    // Once the flower is head-high
    vision: {
      who: 'ui', when: 'for sale once the flower is head-high: its name',
      text: 'Vision Board',
      desc: { who: 'ui', when: 'its description', text: 'Kite paper, glue and a dream: a picture of a million dollars, and forty folding chairs, full. Does nothing.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'I’ve pinned up a million and forty full chairs. / If you picture it nightly, the universe shares.' },
    },
    magpie: {
      who: 'ui', when: 'for sale once the flower is head-high: its name',
      text: 'Magpie Broker',
      desc: { who: 'ui', when: 'its description', text: 'A magpie in a little visor. Every few seconds it sells the easy part of any scrap that is trading at or above its usual price, and keeps going while you are away.' },
      effect: { who: 'ui', when: 'its tooltip: what it changes', text: 'selling while you scratch (and while you’re away, at three quarters, not half): no → yes' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'A broker with feathers, a visor, a knack: / it sells what is shiny and never looks back.' },
    },
    iron: {
      who: 'ui', when: 'for sale once the flower is head-high: its name',
      text: 'Silk Iron',
      desc: { who: 'ui', when: 'its description', text: 'A warm flat stone for the creases: +50% silk from every kite.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Smooth out the creases in silk and in mind: / a warm stone does both, if you’re patient and kind.' },
    },
    vane: {
      who: 'ui', when: 'for sale once the flower is head-high: its name',
      text: 'Weathervane',
      desc: { who: 'ui', when: 'its description', text: 'A tin rooster on the top leaf. Sky events blow in about half as often again.' },
      effect: { who: 'ui', when: 'its tooltip: what it changes', text: 'a sky event about every 100s → 66s' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'A rooster of tin on my uppermost leaf / brings weather more often. Good weather. Or brief.' },
    },

    // Once the flower is lamp-post-high
    lanyard: {
      who: 'ui', when: 'for sale once the flower is lamp-post-high: its name',
      text: 'VIP Lanyard',
      desc: { who: 'ui', when: 'its description', text: 'Woven from the best string. For the first attendee of the seminar. Does nothing (yet).' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'A lanyard for my very first VIP. / There isn’t one yet. But there will be. You’ll see.' },
    },
    snail: {
      who: 'ui', when: 'for sale once the flower is lamp-post-high: its name',
      text: 'Detective Snail',
      desc: { who: 'ui', when: 'its description', text: 'Hire a snail to find out who L.K.C. is. Does nothing, slowly.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Find me L.K.C., Detective. Be discreet. / Report back by Christmas. It’s a very slow beat.' },
      reports: {
        who: 'narrator', when: 'after the snail is hired, one every minute and a half or so, in order, until they run out',
        text: [
          'The snail reports: L.K.C. pays in exact change.',
          'The snail reports: L.K.C. smells faintly of glue.',
          'The snail reports: L.K.C. is more than one person. Several. All of them short.',
          'The snail reports: L.K.C. was seen carrying a lot of string down to Lowmarsh. The snail is still on the first hill.',
        ],
      },
    },
    compost: {
      who: 'ui', when: 'for sale once the flower is lamp-post-high: its name',
      text: 'Compost Heap',
      desc: { who: 'ui', when: 'its description', text: 'The worms eat the mud and make more soil, which makes more worms happy. Every earthworm cleans twice as fast again.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Mud becomes soil and the soil becomes worms: / a circle of wealth, on extremely good terms.' },
    },
    shears: {
      who: 'ui', when: 'for sale once the flower is lamp-post-high: its name',
      text: 'Ripstop Shears',
      desc: { who: 'ui', when: 'its description', text: 'Cut round the tears instead of through them: +50% ripstop from every kite.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Don’t cut through your problems, cut round them instead. / The tear stays a tear, but the ripstop’s ahead.' },
    },

    // Once the flower is cloud-high
    chairs: {
      who: 'ui', when: 'for sale once the flower is cloud-high: its name',
      text: 'Forty Folding Chairs',
      desc: { who: 'ui', when: 'its description', text: 'Set out on the hilltop for the seminar, in rows. For the attendees. Who will come. Does nothing.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Forty chairs on the hilltop, unfolded, in rows. / If you set them, they come. That’s how everyone knows.' },
    },
    tweezers: {
      who: 'ui', when: 'for sale once the flower is cloud-high: its name',
      text: 'Gold Tweezers',
      desc: { who: 'ui', when: 'its description', text: 'Pick the gold thread out of the knots: +50% gold thread from every dragon kite.' },
      bought: { who: 'flower', when: 'when it’s bought, and on its tooltip on the Bought shelf', text: 'Pick out the gold from the knots of the day. / That’s a metaphor. Also, the gold. Either way.' },
    },

    // Tooltip lines shared by several upgrades
    shared: {
      who: 'ui',
      yieldEffect: {
        when: 'the tooltip of the Sail Press, Bamboo Splitter, Silk Iron, Ripstop Shears and Gold Tweezers: how much of that scrap one kite gives, now and after',
        text: (unit, scrap, kite, now, next) => `${unit} of ${scrap} from a ${kite}: ${now} → ${next}`,
      },
      wormEffect: {
        when: 'the tooltip of the Worm Hotel and Compost Heap: kites the worms clean a minute, now and after',
        text: (now, next) => `the worms clean ${now} → ${next} kites a minute`,
      },
      oddFoot: {
        when: 'the last line of a silly upgrade’s tooltip, after its price',
        text: cost => `${cost} · does very little`,
      },
    },
    nothingYet: {
      who: 'ui', when: 'in the catalogue when there is nothing to show yet',
      text: 'Nothing yet. Keep scratching, keep selling.',
    },
    newTag: { who: 'ui', when: 'a tag on things that have just appeared in the catalogue', text: 'new' },
    shelf: {
      who: 'ui', when: 'the Bought shelf under the catalogue',
      summary: { when: 'its heading (the count is filled in)', text: 'Bought · <span id="boughtN"></span>' },
      foot: { when: 'the footer of a bought upgrade’s tooltip', text: 'Bought' },
      oddFoot: { when: 'the footer of a bought silly upgrade’s tooltip', text: 'Bought · did very little' },
    },
  },

  // ======================= Selling =======================
  market: {
    name: {
      who: 'ui', when: 'the market’s heading, over the prices (the flower’s cash is filled in)',
      text: 'Scrap Exchange · <span id="cash"></span>',
    },
    scrap: {
      who: 'ui', when: 'the names of the kinds of scrap, as the Exchange lists them (in the order they unlock)',
      paper: 'Paper',
      string: 'String',
      silk: 'Silk',
      bamboo: 'Bamboo',
      ripstop: 'Ripstop',
      gold: 'Gold thread',
    },
    trend: {
      who: 'ui', when: 'beside each price: which way it’s going',
      rumour: '▲ rumour',
      glut: '▼ glut',
      high: '▲ high',
      low: '▼ low',
      usual: 'usual',
    },
    sell: {
      who: 'ui', when: 'the sell button on each row of the Exchange (with what it would fetch, when there is something to sell)',
      text: 'Sell',
      amount: { when: 'the sell button when there is something to sell', text: amount => `Sell ${amount}` },
    },
    sellTip: {
      who: 'ui', when: 'the tooltip on a sell button',
      name: { when: 'its name (the scrap is filled in, in lower case)', text: scrap => `Sell ${scrap}` },
      desc: { when: 'its description', text: secs => `Sells all you have. You are the Exchange’s only supplier: the more you sell at once, the further the price sags, and it climbs back in about ${secs}s.` },
      foot: {
        when: 'its footer: what you hold, what it would fetch, the price now and usually, and how much sale halves the price',
        text: (held, unit, total, now, usual, halves) => `${held} ${unit} → ${total}\nnow ${now} each · usually ${usual}\nthe price halves after ${halves} ${unit}`,
      },
    },
    sold: {
      who: 'ui', when: 'under the Exchange’s heading, after you sell',
      text: (amount, unit, scrap, paid) => `Sold ${amount} ${unit} of ${scrap} → L.K.C. · ${paid}`,
    },
    lkc: {
      who: 'narrator', when: 'any one of these, now and then when you sell (after the first sale)',
      text: [
        'The buyer on the ticker is L.K.C. again. Every lot, every time.',
        'L.K.C. paid a little over the asking price. No questions asked.',
        'L.K.C. asked for the string in long lengths, if possible.',
        'L.K.C. bought it all and left a thank-you note in crayon. The flower assumes it was for the seminar.',
        'L.K.C. pays in exact change. Lots of small coins.',
      ],
    },
    magpie: {
      sold: {
        who: 'ui', when: 'under the Exchange’s heading, when the Magpie Broker sells',
        text: (amount, unit, scrap, paid) => `🐦 The magpie sold ${amount} ${unit} of ${scrap} → L.K.C. · ${paid}`,
      },
      aside: {
        who: 'narrator', when: 'once in a while (one time in twenty) when the magpie sells',
        text: 'The magpie sells a little of everything, at the top, and keeps a shiny coin for itself.',
      },
    },
  },

  // ======================= Sky events =======================
  // Each comes as an alert over the hill: a title, what's happening, and the flower's couplet.
  events: {
    gust: {
      when: 'a sky event: the wind gusts (from the start)',
      name: { who: 'ui', when: 'its short name, in the game’s notes', text: 'Gust' },
      title: { who: 'ui', text: 'The Tramontane is gusting' },
      says: { who: 'narrator', text: 'Kites arrive three times as fast for 30 seconds.' },
      rhyme: { who: 'flower', text: 'When life blows a gale, keep your petals spread wide: / the kites come to those who stay on the hillside.' },
    },
    rain: {
      when: 'a sky event: drizzle (once you have an earthworm)',
      name: { who: 'ui', when: 'its short name, in the game’s notes', text: 'Drizzle' },
      title: { who: 'ui', text: 'Drizzle' },
      says: { who: 'narrator', text: 'The earthworms come up to the surface: they clean twice as fast for 40 seconds.' },
      rhyme: { who: 'flower', text: 'A little rain falls on every hill. / The worms call it payday. And so do I. Still.' },
    },
    dew: {
      when: 'a sky event: heavy dew (from the start)',
      name: { who: 'ui', when: 'its short name, in the game’s notes', text: 'Heavy Dew' },
      title: { who: 'ui', text: 'Heavy dew' },
      says: { who: 'narrator', text: 'The mud is soft this morning: your scraper is half again as wide for 30 seconds.' },
      rhyme: { who: 'flower', text: 'The dew is a gift, and the gift is a sign: / scratch while it’s soft, and the profit is mine.' },
    },
    rumour: {
      when: 'a sky event: a rumour sends one scrap’s price up (from the start; the scrap is filled in)',
      name: { who: 'ui', when: 'its short name, in the game’s notes', text: 'Rumour' },
      title: { who: 'ui', text: 'Rumour on the Exchange' },
      says: { who: 'narrator', text: Scrap => `${Scrap} is in this season. It sells at 1.8 times the price for 45 seconds.` },
      rhyme: { who: 'flower', text: 'Buy the rumour, sell the news, / or simply sell. I’m spoiled for choose.' },
    },
    glut: {
      when: 'a sky event: a glut sends one scrap’s price down (once the flower is waist-high; the scrap is filled in, in lower case)',
      name: { who: 'ui', when: 'its short name, in the game’s notes', text: 'Glut' },
      title: { who: 'ui', text: 'Glut' },
      says: { who: 'narrator', text: scrap => `A craft shop in Lowmarsh is clearing out its ${scrap}. Prices are down to about half for 45 seconds. Hold yours.` },
      rhyme: { who: 'flower', text: 'When the market is flooded, I simply stay dry. / Patience is profit. Just let it go by.' },
    },
    fireball: {
      when: 'a sky event: a fireball (after 20 kites; the first comes early)',
      name: { who: 'ui', when: 'its short name, in the game’s notes', text: 'Fireball' },
      title: { who: 'ui', text: 'A fireball' },
      says: { who: 'narrator', text: 'A slow Taurid fireball crawls across the sky. Down in Lowmarsh everyone looks up, and lets go of their strings. Six kites are on the way.' },
      rhyme: { who: 'flower', text: 'Make a wish on a star as it falls into view. / I wished for more kites. Well. Wishes come true.' },
    },
    ok: { who: 'ui', when: 'the button that closes an alert', text: 'OK' },
  },

  // ======================= The Tremendous =======================
  finale: {
    notTall: {
      who: 'ui', when: 'under the meter, once the hill has earned a million but the flower isn’t cloud-high yet',
      text: 'Seven figures! But the biggest kite of all only flies cloud-high. Grow taller.',
    },
    ready: {
      who: 'ui', when: 'under the meter, once the hill has earned a million and the flower is cloud-high',
      text: 'Seven figures. The wind is picking up…',
    },
    readySay: {
      who: 'narrator', when: 'at the same moment, once',
      text: 'A million! The wind is picking up. Something very big is on its way. Press “Face the gale” when you’re ready.',
    },
    face: { who: 'ui', when: 'the button that starts the showdown', text: 'Face the gale' },
    begin: {
      who: 'flower', when: 'the player faces the gale',
      text: 'You’ve huffed and you’ve puffed and you’ve brought me your best. / Now bring me the big one. I’m ready. I’m blessed.',
    },
    alert: {
      when: 'the alert as the showdown begins',
      title: { who: 'ui', text: 'The Tremendous' },
      says: { who: 'narrator', text: 'The Tramontane’s last gale brings the Lowmarsh festival kite, the biggest kite in the valley, down on the hill. Scratch it clean. In a gust, hold still or go very gently: the wind makes the sail tear easily, and blows mud back on. The earthworms have gone underground until it passes.' },
      ok: { who: 'ui', text: 'Ready' },
    },
    kite: {
      who: 'ui', when: 'the Tremendous’s name: in the status line, and as its tooltip’s name',
      text: 'the Tremendous',
      tipName: { text: 'The Tremendous' },
    },
    height: { who: 'ui', when: 'beside the town’s name during the showdown', text: 'the last gale' },
    gustIncoming: { who: 'ui', when: 'over the scene, just before a gust in the showdown', text: 'GUST INCOMING' },
    gusting: { who: 'ui', when: 'over the scene, during a gust in the showdown', text: 'GUST! GENTLY…' },
    sail: {
      who: 'lkc', when: 'painted on the Tremendous, three lines, seen as the last mud comes off and on the ending’s picture',
      text: ['THANK YOU, FLOWER!', 'SAME AGAIN NEXT YEAR?', '· L.K.C. ·'],
    },
    done: {
      who: 'flower', when: 'the Tremendous comes clean',
      text: 'I knew they would come. It was all in my vision. / Take notes, little ones: wilting’s a decision.',
    },
  },

  // ======================= The ending page =======================
  // Shown below the hill once the Tremendous is clean. Paragraphs in order.
  ending: {
    title: { who: 'ui', when: 'the ending page’s heading', text: 'Read Me' },
    found: { who: 'narrator', when: 'the ending page, first paragraph', text: 'Under the last of the mud, painted across the Tremendous in letters a yard high:' },
    sail: { who: 'lkc', when: 'the ending page: what’s painted on the sail', text: 'THANK YOU, FLOWER! SAME AGAIN NEXT YEAR? · L.K.C.' },
    club: {
      who: 'narrator', when: 'the ending page: who L.K.C. is',
      text: '<b>L.K.C.</b> is the Lowmarsh Kite Club. Every autumn they fly their old kites at Tumble Hill on purpose, because the Tramontane always carries them up, and buy the clean scrap back off the Exchange to build new ones. New silk is expensive. Recycled silk, graded by a flower, is not.',
    },
    coming: {
      who: 'narrator', when: 'the ending page: the Kite Club comes up the hill (the chairs are filled in from below)',
      text: 'All of them are coming up the hill now, with this year\'s kites, to sit in <span id="chairWord"></span>. They would like to hear the seminar.',
    },
    chairs: {
      who: 'narrator', when: 'filled into the paragraph above: which chairs they sit in',
      bought: { when: 'if the Forty Folding Chairs were bought', text: 'the forty folding chairs' },
      none: { when: 'if they weren’t', text: 'chairs they brought themselves' },
    },
    rhyme: { who: 'flower', when: 'the ending page: the flower’s couplet', text: '“I knew they would come. It was all in my vision. / Take notes, little ones: wilting\'s a decision.”' },
    waders: { who: 'narrator', when: 'the ending page: last paragraph', text: 'Somebody tall stands at the back, in waders, taking notes.' },
    stats: {
      who: 'ui', when: 'the ending page: the run in numbers (time on the hill, kites, money, the Tremendous’s grade)',
      text: (time, kites, earned, grade) => `${time} on the hill · ${kites} kites recycled · ${earned} earned · the Tremendous at ${grade}% grade`,
    },
    record: {
      who: 'ui', when: 'the run in numbers, as the game keeps it for the coast (four short lines)',
      time: { text: time => `⏱ ${time}` },
      earned: { text: earned => `💰 ${earned} earned` },
      kites: { text: kites => `🪁 ${kites} kites` },
      grade: { text: grade => `🌬 Tremendous at ${grade}%` },
    },
    again: { who: 'ui', when: 'the button at the end of the ending page: it has to say plainly that the game goes on', text: 'Keep playing' },
    more: { who: 'ui', when: 'under that button, so nobody takes the ending for the end of the game', text: 'The hill carries on, and there’s more of the coast to see.' },
    resumed: {
      who: 'narrator', when: 'coming back to the hill while the ending is showing',
      text: 'The Lowmarsh Kite Club, all of them, in the folding chairs. The seminar is going very well.',
    },
    height: { who: 'ui', when: 'beside the town’s name while the ending is showing', text: 'cloud-high · seminar in session' },
  },

  // ======================= Season two =======================
  after: {
    again: {
      who: 'flower', when: 'the player presses “Keep playing” (answering the Kite Club’s banner)',
      text: 'Same again next year? Of course. / The hill keeps on turning. So does the course.',
    },
    height: { who: 'ui', when: 'beside the town’s name in season two', text: 'cloud-high · season two' },
  },

  // ======================= Coming back =======================
  away: {
    quote: { who: 'flower', when: 'under the welcome-back note, when the player comes back while in this town', text: 'The secret to wealth is to sleep while you earn. / I nap and they pay me. It’s easy to learn.' },
    back: { who: 'narrator', when: 'coming back to the hill (reloading the game or returning from another town)', text: 'Back on the hill. The wind has been busy.' },
    backSeasonTwo: { who: 'narrator', when: 'the same, in season two', text: 'Back on Tumble Hill. The worms have been busy, and the Kite Club waves.' },
    note: {
      who: 'ui', when: 'the welcome-back note, after time away, when the worms cleaned kites (number of worms, kites, money)',
      text: (worms, kites, cash) => `Tumble Hill: your ${worms} earthworms cleaned ${kites} kites, and L.K.C. bought the scrap: ${cash}.`,
    },
    noteMagpie: {
      who: 'ui', when: 'the same, once the Magpie Broker is bought',
      text: (worms, kites, cash) => `Tumble Hill: your ${worms} earthworms cleaned ${kites} kites, and L.K.C. bought the scrap from the magpie: ${cash}.`,
    },
  },

  // ======================= The town's labels =======================
  interface: {
    shopButton: { who: 'ui', when: 'the button at the top of the screen that opens this town’s catalogue', text: 'Catalogue' },
    heading: { who: 'ui', when: 'the town’s heading', text: 'Lowmarsh · Tumble Hill' },
    business: {
      who: 'ui', when: 'beside the heading (how tall the flower is is filled in)',
      text: 'the flower’s kite recycling · <span id="stalkLbl"></span>',
    },
    stage: {
      who: 'ui', when: 'what a screen reader says for the scene',
      text: 'A muddy kite on the hilltop. Drag across it to scratch the mud off.',
    },
    waiting: { who: 'ui', when: 'over the scene, when there’s no kite on the board', text: 'waiting for the wind…' },
    status: {
      who: 'ui', when: 'the status line under the scene',
      kite: { when: 'the kite on the board: its name, how clean, its grade (filled in)', text: '<b id="kiteName"></b> · <span id="kiteClean"></span> · grade <span id="kiteGrade"></span>' },
      noKite: { when: 'in place of the kite’s name when there’s none on the board', text: 'waiting for the wind' },
      clean: { when: 'how clean the kite is', text: pct => `${pct}% clean` },
      gauge: { when: 'the label of the scratching-speed gauge', text: 'scratch' },
      speed: {
        when: 'the word beside the gauge, by how fast you scratch',
        steady: 'steady',
        careful: 'careful',
        rip: 'rip!',
      },
      queue: { when: 'kites waiting in the air, and how often one comes (filled in)', text: '🪁 <b id="queueN"></b> waiting · <span id="queueRate"></span>' },
      worms: { when: 'earthworms, and how many kites they clean a minute (filled in)', text: '🪱 <b id="wormN"></b> · <span id="wormRate"></span>/min' },
    },
    meter: {
      who: 'ui', when: 'the meter under the Exchange (the money earned is filled in)',
      text: 'Seven figures for the flower: <b id="earned"></b> of $1,000,000 earned',
    },
    tips: {
      who: 'ui', when: 'tooltips on the status line and the meter',
      kite: {
        when: 'on the kite on the board',
        name: { text: 'The kite on the board' },
        desc: { text: (clean, tear) => `Drag across it to scratch the mud off. At ${clean}% clean it is recycled into scrap, and every tear takes ${tear}% off its grade (and its scrap).` },
        none: { when: 'in its footer, when there’s no kite on the board', text: 'no kite yet' },
        foot: { text: (kite, clean, grade) => `${kite} · ${clean}% clean · grade ${grade}%` },
        worth: { when: 'the footer’s second line, for an ordinary kite', text: value => `worth about ${value} at usual prices` },
      },
      gauge: {
        when: 'on the scratching-speed gauge',
        name: { text: 'Scratching speed' },
        desc: { text: 'How fast your petal is moving. Past the line, a droopy petal goes through the sail. Steady Stem moves the line.' },
        tears: { text: speed => `tears above ${speed} px/s` },
        inGust: { when: 'added during the showdown', text: 'a third of that in a gust' },
        scraper: { text: width => `scraper ${width} px wide` },
        dew: { when: 'added in heavy dew', text: 'dew!' },
      },
      queue: {
        when: 'on the kites waiting in the air',
        name: { text: 'Kites on the wind' },
        desc: { text: 'The Tramontane drops runaway kites on the hill. They wait in the air until the board is free. Snag Lines catch more of them.' },
        foot: { text: (every, room) => `one every ${every} · room for ${room}` },
      },
      worms: {
        when: 'on the earthworms',
        name: { text: 'Earthworms' },
        desc: { text: 'They eat the mud off whatever is on the board, all on their own, and never tear anything.' },
        foot: { text: (worms, rate, kite) => `${worms} worms · about ${rate} ${kite}s a minute` },
        rain: { when: 'added in drizzle', text: 'drizzle: doubled' },
      },
      meter: {
        when: 'on the meter',
        name: { text: 'Seven figures' },
        desc: { text: 'Every dollar the Exchange has ever paid you. The seminar promises a million.' },
        foot: { text: earned => `${earned} of $1,000,000` },
        notTall: { when: 'added until the flower is cloud-high', text: 'the biggest kites fly cloud-high' },
      },
    },
    catalogue: {
      who: 'ui', when: 'the catalogue window',
      title: { text: 'Catalogue' },
      close: { when: 'what a screen reader says for its close button', text: 'Close the catalogue' },
    },
  },
};
