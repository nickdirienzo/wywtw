// Tanglewake: every word the player reads in the harbour. PROVISIONAL TEXT awaiting the editorial pass.
// The heron speaks like a shipping forecast (a character concept to keep; the lines themselves are drafts).
// Laid out as src/text/README.md describes: CAST, then TEXT in chapters in the order a player meets
// them; every line is a beat { who, when, text }. Nothing here changes how the game plays: page.mjs
// and economy.mjs read their words from here, and this file imports nothing from them (numbers and
// names come in as function arguments).

export const CAST = {
  heron: 'The heron on the end of the pier, in waders and a pink lanyard it never mentions: it fishes out everything the valley loses and speaks only in shipping forecasts (its lines are shown in quotes, after a feather).',
  narrator: 'The plain voice that says what happens: the hints, the first times, the bottles’ messages, the alerts’ explanations and the ending’s prose.',
  ui: 'Labels, buttons, tooltips, market notes and screen-reader labels.',
};

export const TEXT = {
  // ---------- The first minutes ----------
  arrival: {
    intro: {
      who: 'narrator', when: 'the very first line, on a fresh harbour',
      text: 'Tanglewake harbour, where everything the valley loses ends up. Tap a glint on the water to cast. Then hold to reel it in, and ease off when the line sings.',
    },
    castHint: {
      who: 'narrator', when: 'the player taps the sky or the pier instead of the water',
      text: 'Cast at the water: tap a glint. Then hold to reel, and ease off when the line sings.',
    },
    firstHook: {
      who: 'narrator', when: 'the first time something is hooked',
      text: 'Hooked! Hold to reel it in. Let go when the tension gets near the red line, or it scrapes the wall on the way up.',
    },
    firstCatch: {
      who: 'narrator', when: 'the first catch is landed (it names what came up)',
      text: item => `Landed: a ${item}. Sorted, it goes to the Harbour Auction. Sell it there.`,
    },
    firstSnap: {
      who: 'narrator', when: 'the line snaps for the first time',
      text: (yards, item) => `The line parted. The hook and ${yards} yards of line are at the bottom of the harbour. The ${item || 'salvage'} sank back down: it still glints.`,
    },
  },

  // ---------- Fishing, again and again ----------
  playing: {
    salvage: {
      who: 'ui', when: 'what each piece of salvage is called, in lines and tooltips (lower case; the pier reaches the later ones)',
      bottle: 'bottle',
      boot: 'wellington',
      bicycle: 'bicycle',
      kettle: 'copper kettle',
      pot: 'lobster pot',
      porthole: 'porthole',
      bell: "ship's bell",
      anchor: 'anchor',
      chest: 'sea chest',
    },
    miss: {
      who: 'heron', when: 'any one of these, now and then, when a cast misses and the hook comes up bare',
      text: ['Nothing. Sea state: empty. Try a glint.', 'Hook: bare. Mood: undiminished.', 'Missed. Visibility: ample. Aim: poor.'],
    },
    snap: {
      who: 'heron', when: 'any one of these, when the line snaps (every time after the first)',
      text: [
        'Line parted. Visibility: poor. Mood: philosophical.',
        'Snap. Wind: blameless. Heron: responsible. String: gone.',
        'Line gone, salvage gone, hook gone. Outlook: try again, gentler.',
      ],
    },
    scraped: {
      who: 'heron', when: 'now and then, when a catch comes up scraped on the harbour wall (it names the catch and its grade)',
      text: (item, grade, outlook) => `${item}, ${grade}% grade. Scraped on the harbour wall. ${outlook}`,
      outlook: { when: 'any one of these ends that line', text: ['Sea state: rough.', 'Visibility: moderate.', 'Outlook: polish.'] },
    },
    bottles: {
      who: 'narrator', when: 'now and then when a bottle is landed: one each time, in order, until they run out (then the heron gives a forecast about the bottle instead)',
      text: [
        'A message in a bottle: “If found, please return to Tinspar Works. — Foreman.” The heron files it under “later”.',
        'Another bottle: “Second notice. Please return ALL items to Tinspar Works. We know about the bicycles. — Foreman.”',
        'A bottle: “The river carries everything down to you. We are aware. We are working on it. — Tinspar Works.”',
        'A bottle: “Have you seen our traction engine? About the size of a cottage. Answers to nothing. — Foreman.”',
      ],
    },
    forecast: {
      who: 'heron', when: 'the heron’s shipping forecast: now and then after a catch (about what came up), and at the other moments listed under “subjects”',
      text: (wind, force, subject, outlook) => `Tanglewake, pier head. ${wind}, ${force}. ${subject}. ${outlook}`,
      wind: { when: 'any one of these, for the wind', text: ['Northerly', 'Westerly', 'Southwesterly', 'Easterly, backing northerly', 'Variable', 'Cyclonic'] },
      force: { when: 'any one of these, for its strength', text: ['three', 'four', 'four or five', 'moderate', 'light'] },
      outlook: { when: 'any one of these, for the outlook', text: ['Good.', 'Good, occasionally excellent.', 'Profitable.', 'Fair, becoming good.', 'Wet.'] },
      subjects: {
        bottle: { when: 'its subject after a bottle, once the bottles’ messages have run out', text: 'bottle' },
        cormorant: { when: 'its subject, now and then, when another cormorant is hired', text: 'cormorant' },
        quiet: { when: 'any one of these is its subject, now and then, when the cormorants are working and nobody has spoken for a while', text: ['cormorant', 'kettle', 'bicycle', 'wellington'] },
      },
    },
  },

  // ---------- As the harbour grows: helpers, then the pier, tier by tier ----------
  growing: {
    buoy: {
      who: 'ui', when: 'buoys in the catalogue (they turn up after the second catch)',
      text: 'Buoys',
      tipName: { when: 'the buoy’s tooltip: its name', text: 'Buoy' },
      desc: { when: 'the buoy’s tooltip: what it does', text: 'Mark another wreck on the harbour floor: more glints, more often.' },
      foot: {
        when: 'the buoy’s tooltip: the numbers, now → after buying',
        text: (every, every2, room, room2, have, cost) => `a glint every ${every} → ${every2} · room for ${room} → ${room2}\nyou have ${have} · ${cost}`,
      },
      first: { who: 'narrator', when: 'the first buoy is bought', text: 'A buoy over a wreck. More glints will come up around it.' },
    },
    cormorant: {
      who: 'ui', when: 'cormorants in the catalogue (they turn up after the fourth catch)',
      text: 'Cormorants',
      tipName: { when: 'the cormorant’s tooltip: its name', text: 'Cormorant' },
      desc: { when: 'the cormorant’s tooltip: what it does', text: 'Hire one. It sits on a post, dives for glints you leave alone (anything it can lift), and brings them up without a scratch.' },
      foot: {
        when: 'the cormorant’s tooltip: the numbers, now → after hiring',
        text: (dives, dives2, have, cost) => `dives a minute ${dives} → ${dives2}\nyou have ${have} · ${cost}`,
      },
      first: { who: 'narrator', when: 'the first cormorant is hired', text: 'Cormorant hired. Wages: fish. References: excellent. It will dive for glints you leave alone.' },
    },
    pier: {
      title: { who: 'ui', when: 'the pier extensions as a whole (only seen in the pacing sim’s printout)', text: 'Extend the Pier' },
      name: { who: 'ui', when: 'what the pier is at each tier, in order, from the start to the last (shown at the top right of the harbour)', text: ['stub', 'jetty', 'pier', 'long pier', 'breakwater'] },
      build: { who: 'ui', when: 'the catalogue entry for the next extension (it names the next tier)', text: next => `Build a ${next}` },
      desc: {
        who: 'ui', when: 'its tooltip, one per extension, in order',
        text: [
          'A jetty reaches deeper water, where the bicycles and copper kettles lie.',
          'A proper pier: lobster pots and portholes, out in the channel.',
          'A long pier, out to where the ships’ bells and anchors are.',
          'A breakwater, out to the deep: sea chests, pearls, and whatever else is down there.',
        ],
      },
      effect: {
        who: 'ui', when: 'its tooltip’s footer: the new salvage it reaches',
        text: (names, worth) => `new: ${names.map(n => n + 's').join(' and ')}, worth about ${worth} each`,
      },
      built: {
        who: 'heron', when: 'one per pier extension, in order, when it is built',
        text: [
          'Pier: extended to a jetty. Water: deeper. Salvage: bicycles and kettles, by the look of it.',
          'Pier: a proper pier now. Lobster pots and portholes in reach. Gulls: interested.',
          'Pier: long. Ship’s bells and anchors in reach. Tension: expected to rise.',
          'Breakwater: built. Sea chests out in the deep water. Pearls, possibly. Something very large, possibly.',
        ],
      },
    },
  },

  // ---------- The chandlery: everything for sale, in the order it turns up ----------
  catalogue: {
    // Gear that goes up in levels
    reel: {
      who: 'ui', when: 'the reel in the catalogue (from the start)',
      text: 'Reel',
      levels: { when: 'the name of each level, in order', text: ['Cotton Reel', 'Bicycle Wheel', 'Kettle Winch', 'Capstan', 'Steam Winch'] },
      desc: { when: 'its tooltip', text: 'A faster reel brings things up quicker.' },
      effect: { when: 'its tooltip’s footer, now → after buying', text: (now, next) => `reel ${now} → ${next} px/s` },
      bought: {
        who: 'heron', when: 'one per level, in order, when it is bought',
        text: ['Reel: cotton. Winding: brisk.', 'Reel: a bicycle wheel, from the harbour. Recycling: complete.', 'Winch: kettle-built. Steam: optional.', 'Capstan: installed. Pull: considerable.', 'Steam winch: hissing. Heron: unbothered.'],
      },
    },
    line: {
      who: 'ui', when: 'the line in the catalogue (from the start)',
      text: 'Line',
      levels: { when: 'the name of each level, in order', text: ['Doubled Line', 'Braided Line', 'Waxed Cord', 'Plaited Hawser', 'Piano-Wire Leader'] },
      desc: { when: 'its tooltip', text: 'Stronger line: tension builds more slowly, so you can hold longer.' },
      effect: { when: 'its tooltip’s footer, now → after buying', text: (now, next) => `line strength ×${now} → ×${next} (tension builds slower)` },
      bought: {
        who: 'heron', when: 'one per level, in order, when it is bought',
        text: ['Line: doubled. Snap risk: halved, roughly.', 'Line: braided, three strands. Snap risk: further halved.', 'Line: waxed. Sea state: indifferent.', 'Line: plaited hawser. Fit for anchors.', 'Leader: piano wire, from a piano that came up last spring. Unbreakable, or nearly.'],
      },
    },
    lots: {
      who: 'ui', when: 'auction lots in the catalogue (once the jetty is built)',
      text: 'Auction Lots',
      levels: { when: 'the name of each level, in order', text: ['Chalkboard', 'Printed Catalogue', 'Telegraph Bids', 'Wireless Hour'] },
      desc: { when: 'its tooltip', text: 'More bidders at the auction: every price sags less when you sell a lot at once.' },
      effect: {
        when: 'its tooltip’s footer, now → after buying',
        text: (now, next, mult) => `price halves after ${now} → ${next} jars of glass (every lot ×${mult})`,
      },
      bought: {
        who: 'heron', when: 'one per level, in order, when it is bought',
        text: ['Chalkboard up: “LOTS TODAY”. Bidders: more.', 'Catalogue printed. Bidders: arriving by tram.', 'Bids by telegraph, from as far as Pearlwick.', 'The Wireless Hour: “Tanglewake Salvage, live from the pier.”'],
      },
    },
    level: { who: 'ui', when: 'the last line of a gear or pier tooltip: its price and level', text: (effect, cost, lv, of) => `${effect}\n${cost} · level ${lv} of ${of}` },

    // One-time upgrades: the name, its tooltip (desc), and the heron's line when it's bought (also
    // shown in quotes on the shelf of bought things). Grouped by the pier tier that shows them.
    souwester: {
      who: 'ui', when: 'for sale from the start (an oddment: does nothing)',
      text: "Sou'wester",
      desc: { when: 'its tooltip', text: 'A yellow oilskin hat, for the heron. It is not raining. Does nothing.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Tanglewake. Dry. Hat: yellow. Morale: excellent.' },
    },
    ledger: {
      who: 'ui', when: 'for sale from the start',
      text: 'Auction Ledger',
      desc: { when: 'its tooltip', text: 'A damp notebook of every winning bid. Every lot gets a two-minute price chart, so you can sell at the top.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Auction ledger open. Prices: recorded. Bidders: damp but keen.' },
    },
    bucket: {
      who: 'ui', when: 'for sale from the start',
      text: 'Glass-Bottom Bucket',
      desc: { when: 'its tooltip', text: 'Look through it and see what each glint is before you cast.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Visibility under the surface: good, through a bucket. Boots, bottles, and once, a fish.' },
    },
    rod: {
      who: 'ui', when: 'for sale from the start',
      text: 'Bamboo Rod',
      desc: { when: 'its tooltip', text: 'Split bamboo, whipped with twine. Casts land closer to where you aim, and catch from a little further.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Rod: bamboo, whipped with twine. Aim: true, or truer.' },
    },
    net: {
      who: 'ui', when: 'for sale from the start',
      text: 'Landing Net',
      desc: { when: 'its tooltip', text: 'A long-handled net for the last few yards. Whatever comes up the harbour wall in it scrapes half as badly.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Net: long-handled. Wall: gentler. Grade: improving.' },
    },
    forge: {
      who: 'ui', when: 'for sale once the jetty is built',
      text: 'Harbour Forge',
      desc: { when: 'its tooltip', text: 'A brazier on the quay. Melt the rust off: +50% iron from everything.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Quay: warm. Rust: retreating. Iron: plus half.' },
    },
    postcard: {
      who: 'ui', when: 'for sale once the jetty is built (an oddment: does nothing)',
      text: 'Postcard Home',
      desc: { when: 'its tooltip', text: 'A postcard of the harbour, written, stamped, and addressed to nobody in particular. "Weather: fair. Wish you were here." Does nothing.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Postcard: written. Addressee: undecided. Weather: fair. Posted anyway.' },
    },
    sardines: {
      who: 'ui', when: 'for sale once the jetty is built',
      text: 'Sardine Barrel',
      desc: { when: 'its tooltip', text: 'A barrel of sardines at the end of the pier. Well-fed cormorants dive twice as often.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Sardines: one barrel. Cormorants: motivated.' },
    },
    bootpress: {
      who: 'ui', when: 'for sale once the jetty is built',
      text: 'Boot Press',
      desc: { when: 'its tooltip', text: 'Flatten the wellingtons before they go to auction: +50% rubber from everything.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Wellingtons: flattened. Bidders: inexplicably pleased.' },
    },
    magnet: {
      who: 'ui', when: 'for sale once the pier proper is built',
      text: 'Horseshoe Magnet',
      desc: { when: 'its tooltip', text: 'Tied above the hook. Anything with iron in it is easier to hook: a much bigger target.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Magnet: horseshoe, upside down, for luck and for iron.' },
    },
    shanty: {
      who: 'ui', when: 'for sale once the pier proper is built (an oddment: does nothing)',
      text: 'Shanty Songbook',
      desc: { when: 'its tooltip', text: 'For the cormorants. They do not sing. They do look at the pictures. Does nothing.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Songbook distributed. Cormorants: silent. Interest: polite.' },
    },
    gull: {
      who: 'ui', when: 'for sale once the pier proper is built',
      text: 'Gull Auctioneer',
      desc: { when: 'its tooltip', text: 'A herring gull with a gavel. Every few seconds it sells the easy part of any lot that is at or above its usual price, and keeps going while you are away.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Auctioneer appointed. Gavel: borrowed. Commission: one sardine per lot.' },
    },
    coiler: {
      who: 'ui', when: 'for sale once the pier proper is built',
      text: 'Wire Coiler',
      desc: { when: 'its tooltip', text: 'Strip the copper out of the kettles and pipes and wind it tight: +50% copper from everything.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Copper: stripped, coiled, gleaming. Outlook: bright.' },
    },
    barometer: {
      who: 'ui', when: 'for sale once the pier proper is built',
      text: 'Barometer',
      desc: { when: 'its tooltip', text: 'A brass barometer from a porthole frame. Weather comes in about half as often again.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Barometer: installed, falling, rising, falling. Weather: more of it.' },
    },
    plaque: {
      who: 'ui', when: 'for sale once the long pier is built (an oddment: does nothing)',
      text: 'Brass Plaque',
      desc: { when: 'its tooltip', text: '"Tanglewake Salvage · Proprietor: The Heron · Est. This Year." Screwed to the pier. Does nothing.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Plaque: screwed on. Business: official. Proprietor: pleased with itself.' },
    },
    lighthouse: {
      who: 'ui', when: 'for sale once the long pier is built (an oddment: does nothing)',
      text: 'Tiny Lighthouse',
      desc: { when: 'its tooltip', text: 'A lighthouse for the end of the pier, knee-high to a heron. It warns no ships. Does nothing.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Lighthouse: lit. Ships warned: none. Visible from: the heron.' },
    },
    divingbell: {
      who: 'ui', when: 'for sale once the long pier is built',
      text: 'Diving Bell',
      desc: { when: 'its tooltip', text: 'An upturned copper tub on a rope. The cormorants rest in it between dives: they dive twice as often again, and can bring up anchors.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Diving bell: lowered. Cormorants: resting between dives, then diving harder.' },
    },
    polish: {
      who: 'ui', when: 'for sale once the long pier is built',
      text: 'Brass Polish',
      desc: { when: 'its tooltip', text: 'A tin of the good stuff. Polished brass fetches more bidders: +50% brass from everything.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Brass: polished. Reflection in it: a heron, looking prosperous.' },
    },
    deckchairs: {
      who: 'ui', when: 'for sale once the breakwater is built (an oddment: does nothing)',
      text: 'Forty Deck Chairs',
      desc: { when: 'its tooltip', text: 'Striped, in rows along the breakwater, facing the sea, for an audience the heron is sure will come. Does nothing.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Forty deck chairs on the breakwater, in rows, facing the sea. Audience: expected. Shortly. Any minute.' },
    },
    oyster: {
      who: 'ui', when: 'for sale once the breakwater is built',
      text: 'Oyster Knife',
      desc: { when: 'its tooltip', text: 'The sea chests are crusted with oysters. Open them: +50% pearls from every chest.' },
      bought: { who: 'heron', when: 'said when it is bought', text: 'Oysters: opened. Pearls: plus half. Oysters: surprised.' },
    },

    // What an upgrade's tooltip footer says it changes, now → after buying
    effects: {
      who: 'ui',
      yield: { when: 'forge, boot press, wire coiler, brass polish, oyster knife: the material it adds to', text: (unit, name, now, next) => `${unit} of ${name}: ×${now} → ×${next}` },
      dives: { when: 'sardine barrel and diving bell: how often the cormorants dive', text: (now, next) => `cormorant dives every ${now} → ${next} each` },
      lift: { when: 'diving bell: a second line, what the cormorants can lift', text: (now, next) => `\nlift ${now} → ${next} (anchors!)` },
      net: { when: 'landing net', text: (now, next) => `scraping costs ${now}% → ${next}% grade a second` },
      rod: { when: 'bamboo rod', text: (hook, hook2, scatter, scatter2) => `hook catches within ${hook} → ${hook2} px · casts scatter ${scatter} → ${scatter2} px` },
      magnet: { when: 'horseshoe magnet', text: (now, next) => `iron things hook from ${now} → ${next} px` },
      ledger: { when: 'auction ledger', text: 'price charts: none → two minutes of every lot' },
      bucket: { when: 'glass-bottom bucket', text: 'what a glint is: a mystery → plain to see' },
      gull: { when: 'gull auctioneer', text: 'selling while you fish (and while you’re away, at three quarters, not half): no → yes' },
      barometer: { when: 'barometer', text: 'weather about every 95s → 63s' },
    },
    odd: { who: 'ui', when: 'added after the price in an oddment’s tooltip', text: 'does very little' },
    shelf: {
      who: 'ui',
      bought: { when: 'the footer of something on the shelf of bought things', text: 'Bought' },
      boughtOdd: { when: 'the same, for an oddment', text: 'Bought · did very little' },
      empty: { when: 'the shelf of bought things, before anything is bought (once something has been caught)', text: 'Nothing yet. Keep fishing, keep selling.' },
    },
  },

  // ---------- The Harbour Auction ----------
  market: {
    name: { who: 'ui', when: 'the auction’s heading, before your cash (it appears after the first catch)', text: 'Harbour Auction' },
    goods: {
      who: 'ui', when: 'each material’s name at the auction (its unit, e.g. “jars”, comes from the market table)',
      glass: 'Sea glass',
      rubber: 'Rubber',
      iron: 'Iron',
      copper: 'Copper',
      brass: 'Brass',
      pearl: 'Pearls',
    },
    landed: {
      who: 'ui', when: 'floats up from the pier when a catch is landed: what it was sorted into (up to three)',
      text: (q, what) => `+${q} ${what}`,
      names: { when: 'each material’s word in that', glass: 'glass', rubber: 'rubber', iron: 'iron', copper: 'copper', brass: 'brass', pearl: 'pearl' },
    },
    firstSale: {
      who: 'narrator', when: 'the first lot is sold',
      text: 'Going, going, gone: the Harbour Auction takes its first lot. The bidders are mostly gulls, and two humans in very good coats.',
    },
    sell: { who: 'ui', when: 'each material’s sell button, when you have none of it', text: 'Sell' },
    sellFor: { who: 'ui', when: 'each material’s sell button, with what it would fetch', text: got => `Sell ${got}` },
    sellTip: {
      who: 'ui',
      name: { when: 'the sell button’s tooltip: its name', text: name => `Sell ${name}` },
      desc: { when: 'the sell button’s tooltip: how the auction works', text: recover => `Sells all you have. The auction has few bidders: the more you sell at once, the further the price sags, and it takes about ${recover}s to come back.` },
      foot: { when: 'the sell button’s tooltip: the numbers', text: (q, unit, quote, now, usual, half) => `${q} ${unit} → ${quote}\nnow ${now} each · usually ${usual}\nthe price halves after ${half} ${unit}` },
    },
    trend: {
      who: 'ui', when: 'beside each price: why it is where it is',
      collector: { when: 'a collector is in town, buying this', text: '▲ collector' },
      glut: { when: 'a glut of this', text: '▼ glut' },
      high: { when: 'the price is well above usual', text: '▲ high' },
      low: { when: 'the price is well below usual', text: '▼ low' },
      usual: { when: 'otherwise', text: 'usual' },
    },
    sold: { who: 'ui', when: 'the note beside the heading after you sell', text: (q, unit, name, got) => `Sold ${q} ${unit} of ${name} at auction · ${got}` },
    chandler: { who: 'ui', when: 'the note beside the heading after the line snaps', text: (yards, cost) => `The chandler sold you a new hook and ${yards} yards of line · ${cost}` },
    gullSold: { who: 'ui', when: 'the note beside the heading when the gull auctioneer sells something', text: (q, unit, name, got) => `🐦 The gull sold ${q} ${unit} of ${name} · ${got}` },
    kelp: { who: 'ui', when: 'under the auction, once kelp piles up on the pier', text: n => `kelp on the pier: ${n} strands (no bidders)` },
  },

  // ---------- Weather and visitors: one at a time, every minute or two ----------
  // Each has an alert: a title, what's happening, and the heron's line under it. The `name` is the
  // short name the pacing sim prints.
  events: {
    squall: {
      when: 'a squall (any time)',
      name: { who: 'ui', when: 'its short name', text: 'Squall' },
      title: { who: 'ui', when: 'the alert’s title', text: 'Squall' },
      news: { who: 'narrator', when: 'the alert: what it does', text: 'A squall churns the harbour floor. Glints wash in three times as fast for 30 seconds.' },
      heron: { who: 'heron', when: 'the alert: the heron’s line', text: 'Tanglewake. Squally, six. Salvage: plentiful. Heron: soaked.' },
    },
    slack: {
      when: 'slack water (any time)',
      name: { who: 'ui', when: 'its short name', text: 'Slack Water' },
      title: { who: 'ui', when: 'the alert’s title', text: 'Slack water' },
      news: { who: 'narrator', when: 'the alert: what it does', text: 'Between tides the harbour is still: tension builds half as fast for 30 seconds. Reel the heavy things now.' },
      heron: { who: 'heron', when: 'the alert: the heron’s line', text: 'Slack water. Sea state: glass. Opportunity: good.' },
    },
    rumour: {
      when: 'a collector comes to town (any time; it names the material they want)',
      name: { who: 'ui', when: 'its short name', text: 'Collector in Town' },
      title: { who: 'ui', when: 'the alert’s title', text: 'A collector in town' },
      news: { who: 'narrator', when: 'the alert: what it does', text: mat => `A collector from Pearlwick is bidding on ${mat}: 1.8 times the price for 45 seconds.` },
      heron: { who: 'heron', when: 'the alert: the heron’s line', text: 'Collector, Pearlwick, deep pockets. Outlook: sell.' },
    },
    shoal: {
      when: 'a mackerel shoal (once there are cormorants)',
      name: { who: 'ui', when: 'its short name', text: 'Mackerel Shoal' },
      title: { who: 'ui', when: 'the alert’s title', text: 'Mackerel shoal' },
      news: { who: 'narrator', when: 'the alert: what it does', text: 'The cormorants are excited: they dive twice as often for 40 seconds.' },
      heron: { who: 'heron', when: 'the alert: the heron’s line', text: 'Mackerel, inshore. Cormorants: keen. Heron: disapproving.' },
    },
    glut: {
      when: 'a glut (once the jetty is built; it names the material)',
      name: { who: 'ui', when: 'its short name', text: 'Glut' },
      title: { who: 'ui', when: 'the alert’s title', text: 'Glut' },
      news: { who: 'narrator', when: 'the alert: what it does', text: mat => `A boat has come in loaded with ${mat}. Prices are down to about half for 45 seconds. Hold yours.` },
      heron: { who: 'heron', when: 'the alert: the heron’s line', text: 'Glut, temporary. Outlook: patience.' },
    },
    regatta: {
      when: 'the Kite Club’s regatta (after 25 catches)',
      name: { who: 'ui', when: 'its short name', text: 'Regatta' },
      title: { who: 'ui', when: 'the alert’s title', text: 'The Kite Club regatta' },
      news: { who: 'narrator', when: 'the alert: what it does', text: 'The Lowmarsh Kite Club have come down to the harbour with kite-sailed dinghies, and capsized, all of them, as usual. Six glints.' },
      heron: { who: 'heron', when: 'the alert: the heron’s line', text: 'Regatta. Capsizes: all of them. Salvage: generous.' },
    },
  },

  // ---------- Seven figures, and something enormous on the line ----------
  finale: {
    notYet: { who: 'ui', when: 'under the meter, once seven figures are earned but before the breakwater is built', text: 'Seven figures! But the biggest thing in the harbour lies past a breakwater. Extend the pier.' },
    glinting: { who: 'ui', when: 'under the meter, once seven figures are earned and the breakwater is built', text: 'Seven figures. Out past the breakwater, something very large is glinting…' },
    ready: { who: 'narrator', when: 'said once, at that moment', text: 'Seven figures. Out past the breakwater, something very large is glinting. Press “Hook the big one” when you’re ready.' },
    button: { who: 'ui', when: 'the button that starts the finale', text: 'Hook the big one' },
    hooked: { who: 'heron', when: 'the button is pressed', text: 'Tanglewake. Sea state: heaving. Something on the line. Large. Very large. Hold on.' },
    alert: {
      who: 'ui',
      title: { when: 'the alert that explains the finale: its title', text: 'Something enormous' },
      body: { who: 'narrator', when: 'the alert: what to do', text: 'The breakwater hook has caught on something on the harbour floor, and it is coming up. Hold to reel; let go when it surges (the line won’t snap: the hawser holds, but the winch slips and you lose ground). Gently: every scrape on the wall costs it grade.' },
      ok: { when: 'the alert’s button', text: 'Hold on' },
    },
    enormous: { who: 'ui', when: 'what’s on the line during the finale (status line, tooltip, and the pier’s label)', text: 'something enormous' },
    surgeComing: { who: 'ui', when: 'written over the harbour just before it surges', text: 'SURGE INCOMING' },
    surge: { who: 'ui', when: 'written over the harbour while it surges', text: 'SURGE! EASE OFF…' },
    slip: { who: 'heron', when: 'each time the winch slips and ground is lost', text: 'The winch slipped. Ground lost. Sea state: winning, for now.' },
    landed: { who: 'heron', when: 'it comes up at last', text: 'Tanglewake. Traction engine, one. Owner: known. Outlook: a long walk upriver.' },
  },

  // ---------- The ending page ----------
  ending: {
    title: { who: 'ui', when: 'the ending page’s heading', text: 'Read Me' },
    opening: { who: 'narrator', when: 'the ending, first paragraph', text: 'It comes up the harbour wall in a sheet of water and kelp: a steam traction engine, the size of a cottage, barnacled to the chimney. Screwed to its boiler is a brass plate:' },
    plate: { who: 'narrator', when: 'the ending: what the brass plate says (shown large)', text: 'PROPERTY OF TINSPAR WORKS · IF FOUND, PLEASE RETURN' },
    story: { who: 'narrator', when: 'the ending: what it all meant', text: 'Every bottle in the harbour was from the same foreman. Tinspar is upriver, a town of machine yards, and for years everything it couldn\'t fix it rolled into the river, and the river brought it all down to Tanglewake. The bicycles. The kettles. The anchors (somehow). And now this.' },
    rhyme: { who: 'heron', when: 'the ending: the heron’s forecast', text: '“Tanglewake, breakwater. Traction engine, one. Owner: known. Outlook: a long walk upriver.”' },
    closing: { who: 'narrator', when: 'the ending, last paragraph', text: 'The heron has written to Tinspar Works. No reply, yet.' },
    stats: { who: 'ui', when: 'the ending: the run in numbers', text: (time, catches, earned, grade) => `${time} on the pier · ${catches} things fished out · ${earned} at auction · the traction engine at ${grade}% grade` },
    summary: {
      who: 'ui', when: 'the run in numbers, as the game records the town finished',
      time: t => `⏱ ${t}`,
      earned: m => `💰 ${m} at auction`,
      catches: n => `🪝 ${n} catches`,
      engine: g => `🚂 engine at ${g}%`,
    },
    again: { who: 'ui', when: 'the ending’s button', text: 'Keep fishing' },
    resumed: { who: 'narrator', when: 'coming back to the game while the ending is showing', text: 'The traction engine sits on the breakwater, dripping. The heron is writing to Tinspar.' },
  },

  // ---------- After the ending ----------
  after: {
    again: { who: 'heron', when: 'pressing “Keep fishing” on the ending page', text: 'Back to it. Tanglewake, pier head. Wind light. Salvage: still plenty. Reply from Tinspar: none, yet.' },
  },

  // ---------- Coming back ----------
  away: {
    quote: { who: 'heron', when: 'under the welcome-back note, when the player comes back while in this town', text: 'Unattended. Profitable.' },
    forecast: { who: 'heron', when: 'coming back to a harbour already fished: the subject of the heron’s forecast (see playing › forecast)', text: 'everything' },
    note: {
      who: 'narrator', when: 'the welcome-back note, when the cormorants fished while you were away (the gull part only once there is a gull)',
      text: (corm, catches, viaGull, cash) => `Tanglewake: your ${corm} cormorants fished out ${catches} things, and the auction sold them${viaGull ? ' through the gull' : ''}: ${cash}.`,
    },
  },

  // ---------- The harbour's labels, status line, meter, tooltips and buttons ----------
  interface: {
    shopButton: { who: 'ui', when: 'the button at the top of the screen that opens this town’s catalogue', text: 'Chandlery' },
    title: { who: 'ui', when: 'the harbour’s heading', text: 'Tanglewake · the harbour' },
    business: { who: 'ui', when: 'top right, before the pier’s name', text: 'the heron’s salvage' },
    pierEnded: { who: 'ui', when: 'top right, where the pier’s name was, once the engine is landed', text: 'breakwater · engine landed' },
    pierPost: { who: 'ui', when: 'the same, after “Keep fishing”', text: 'breakwater · open for business' },
    stage: { who: 'ui', when: 'the harbour picture, for screen readers', text: 'Tanglewake harbour. Tap a glint on the water to cast, then hold to reel. Keyboard: Space casts, then hold Space to reel.' },
    waiting: { who: 'ui', when: 'written over the water when nothing is glinting', text: 'waiting for a glint…' },
    catch: {
      who: 'ui', when: 'the status line: what’s on the line',
      idle: { when: 'nothing cast', text: 'tap a glint to cast' },
      casting: { when: 'the hook is in the air', text: 'casting…' },
      empty: { when: 'the hook is in but nothing is on it', text: 'nothing on the hook' },
      grade: { when: 'before the catch’s grade', text: 'grade' },
    },
    gauge: {
      who: 'ui', when: 'the line-tension gauge',
      label: { when: 'its label', text: 'line' },
      slack: { when: 'nothing on the line', text: 'slack' },
      easy: { when: 'not reeling', text: 'easy' },
      reeling: { when: 'reeling', text: 'reeling' },
      singing: { when: 'the tension is getting high', text: 'singing' },
      scraping: { when: 'past the red line', text: 'scraping' },
      snap: { when: 'about to snap', text: 'snap!' },
      slipping: { when: 'about to slip, in the finale', text: 'slipping!' },
    },
    glints: { who: 'ui', when: 'the status line, after how many glints there are', text: 'glinting' },
    dives: { who: 'ui', when: 'the status line, after how many dives a minute the cormorants make', text: 'dives/min' },
    meter: {
      who: 'ui', when: 'the meter: either side of the dollars earned',
      before: { text: 'Seven figures for the heron:' },
      after: { text: 'of $3,000,000 at auction' },
    },
    tips: {
      who: 'ui',
      catch: {
        when: 'the tooltip on what’s on the line',
        text: 'On the line',
        desc: { text: 'Tap a glint to cast. Then hold to reel it in. Holding builds tension, faster for heavy things; letting go eases it. Past the red line, the salvage scrapes the harbour wall and loses grade. At the top, the line snaps.' },
        hooked: { when: 'its footer while something is hooked', text: (name, grade, worth) => `${name} · grade ${grade}%\nworth about ${worth} at usual prices` },
        nothingYet: { when: 'its footer while the hook is out with nothing on it', text: 'nothing (yet)' },
        nothing: { when: 'its footer when nothing is cast', text: 'nothing on the line' },
      },
      gauge: {
        when: 'the tooltip on the tension gauge',
        text: 'Line tension',
        desc: { text: 'How hard the line is pulling. Past the red line, the salvage scrapes. At the top, the line snaps, and the chandler charges for new line.' },
        foot: { text: (strength, yards, cost, reel) => `line strength ×${strength} · a snap costs ${yards} yards of line (${cost})\nreel ${reel} px/s` },
      },
      glints: {
        when: 'the tooltip on the glint count',
        text: 'Glints',
        desc: { text: 'Salvage under the surface, catching the light. The tide carries unclaimed ones off after a while. Buoys mark more wrecks.' },
        foot: { text: (every, room, life) => `one every ${every} · room for ${room} · gone after ${life}s` },
      },
      cormorants: {
        when: 'the tooltip on the cormorants (once there are some)',
        text: 'Cormorants',
        desc: { text: 'They dive for glints you leave, anything they can lift, and bring it up undamaged.' },
        foot: { text: (n, dives, lift) => `${n} cormorants · about ${dives} dives a minute · lift up to weight ${lift}` },
      },
      meter: {
        when: 'the tooltip on the meter',
        text: 'Seven figures',
        desc: { text: 'Every dollar the Harbour Auction has paid you. The heron has promised itself seven figures.' },
        foot: { text: earned => `${earned} of $3,000,000` },
        beyond: { when: 'added to its footer before the breakwater is built', text: '\nthe biggest things lie beyond a breakwater' },
      },
    },
    chandlery: {
      who: 'ui', when: 'the chandlery (the catalogue window)',
      title: { when: 'its title', text: 'Chandlery' },
      close: { when: 'its close button, for screen readers', text: 'Close the chandlery' },
      bought: { when: 'the shelf of bought things, before how many', text: 'Bought' },
    },
  },
};
