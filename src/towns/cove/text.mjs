// Wrack Cove: every word the player reads in this town. See src/text/README.md for the layout.
//
// PROVISIONAL TEXT for a provisional town: written to make the game work, waiting for the editorial
// pass. Even the name "Wrack Cove" is a placeholder. The crab speaks only in property listings; that is
// a draft voice, kept here unchanged until the writers decide what to do with it.
//
// Gameplay code (economy.mjs, page.mjs) reads its words from here. Nothing here changes how the game
// plays: numbers and names come in as function arguments, and this file imports no gameplay code.

export const CAST = {
  crab: 'The estate agent: a crab on the barge with a clipboard, who sinks things on purpose to build a reef and speaks only in property listings.',
  narrator: 'The plain voice that says what happens in the cove: hints, the weather, the ending.',
  ui: 'Labels, buttons, tooltips, the names of things for sale, and screen-reader text.',
};

export const TEXT = {
  // ---------------------------------------------------------------------------------------------
  arrival: {
    welcome: {
      who: 'narrator', when: 'the first time the player opens the cove, before anything is sunk',
      text: 'The cove. Pick something on the dock, then tap or drag along the water to aim the barge, and let go to sink it. Life moves in slowly, and the tenants pay rent in kind: sell it at the fish market below. (Keys: arrows aim, Space sinks.)',
    },
    secondDrop: {
      who: 'crab', when: 'just after the second thing is sunk',
      text: 'Bijou residence. Inverted bath. Sea views throughout. Needs work. Viewing recommended.',
    },
  },

  // ---------------------------------------------------------------------------------------------
  playing: {
    idle: {
      who: 'crab', when: 'every minute or so when nothing else has been said, and on coming back to the cove (any one of these)',
      text: ['Sea views. Needs work. Viewing recommended.', 'Waterfront. Very waterfront. Underwater, in fact.', 'Ripe for development. Bring your own bathtub.', 'Quiet location. Fish neighbours. No chain.', 'Must be seen. By boat. Through glass.'],
    },
    slid: {
      who: 'crab', when: 'sometimes, when something sunk slides off what it landed on (any one of these)',
      text: ['Sloping site. Some settlement. Priced accordingly.', 'Split-level. Not by design. Character abounds.', 'Settled where it liked. Flexible layout.'],
    },
    fish: {
      who: 'crab', when: 'as the reef fills with fish: at 5, 25, 100, 250 and 500 fish (in order, one per milestone)',
      text: ['Now let. Tenants: five small fish. References: excellent.', 'Fully occupied. Waiting list (wrasse).', 'Thriving community. A hundred residents. Low turnover.',
        'Sought-after address. Two hundred and fifty residents. Gated (by an eel).', 'Five hundred residents. Lively neighbourhood. Schools nearby (of fish).'],
    },
    cantSink: {
      who: 'narrator',
      cash: {
        when: 'the player tries to sink something they can’t afford',
        text: (thing, cost, duty) => `Not enough in the till for the ${thing}: ${cost}${duty ? `, with ${duty} stamp duty` : ''}. Sell some of the rent at the fish market.`,
      },
      clearance: {
        when: 'the player tries to sink something that would stand higher than the permit allows',
        text: (permit, fathoms) => `The ${permit} lets the reef rise to ${fathoms} fathoms and no closer to the surface. Build outwards, or buy the next permit.`,
      },
      island: { when: 'after the ending, the player tries to sink something onto the island', text: 'That’s the island. Build round it.' },
      room: { when: 'the player tries to sink something where it won’t fit', text: 'No room there. Try further along.' },
    },
    sank: {
      who: 'ui', when: 'the note above the market after each thing is sunk, e.g. “Sank a bathtub · $6 (with $120 duty) · it slid”',
      text: thing => `Sank ${/^[aeiou]/.test(thing) ? 'an' : 'a'} ${thing}`,
      withDuty: { text: duty => `(with ${duty} duty)` },
      free: { text: 'free' },
      slid: { text: 'it slid' },
    },
  },

  // ---------------------------------------------------------------------------------------------
  // The site office's big purchases, level by level: permits, cranes, buyers, and the boats you hire.
  growing: {
    permit: {
      who: 'ui', when: 'the Harbour Board’s permits, in order',
      text: 'Permit',
      levels: {
        seabed: { when: 'the permit the cove starts with', text: 'Seabed Licence' },
        reef: {
          when: 'the first permit to buy', text: 'Reef Permit',
          desc: { when: 'its description, in its tooltip', text: 'From the Harbour Board: a wider plot, and the reef may come closer to the surface. Stamp duty rises with it.' },
          bought: { who: 'crab', when: 'the Reef Permit is bought', text: 'Planning granted. Larger plot. Higher ambitions.' },
        },
        extended: {
          when: 'the second permit to buy', text: 'Extended Reef Permit',
          desc: { when: 'its description, in its tooltip', text: 'A wider plot again, and the reef may rise further. Duty rises with it.' },
          bought: { who: 'crab', when: 'the Extended Reef Permit is bought', text: 'Extension approved. Room to grow. Upwards, mostly.' },
        },
        shallows: {
          when: 'the third permit to buy', text: 'Shallows Permit',
          desc: { when: 'its description, in its tooltip', text: 'The shallows: the whole cove, and the reef within a few fathoms of the surface.' },
          bought: { who: 'crab', when: 'the Shallows Permit is bought', text: 'Shallows permitted. Penthouse potential. Sea level within reach.' },
        },
        island: {
          when: 'the last permit', text: 'Island Permit',
          desc: { when: 'its description, in its tooltip', text: 'Permission for the reef to break the surface. It needs a spring low tide, and a keystone.' },
          bought: { who: 'crab', when: 'the Island Permit is bought', text: 'Island permit. Surface rights. Waiting on the tide.' },
        },
      },
      foot: {
        when: 'the bottom of a permit’s tooltip',
        text: (plotNow, plotNext, upNow, upNext, dutyNow, dutyNext, cost, n) => `plot ${plotNow} → ${plotNext} columns · reef up to ${upNow} → ${upNext} fathoms\nstamp duty ${dutyNow} → ${dutyNext} a thing\n${cost} · permit ${n} of 4`,
      },
    },
    crane: {
      who: 'ui', when: 'the barge’s cranes, in order',
      text: 'Crane',
      levels: {
        winch: { when: 'the crane the barge starts with', text: 'Barge Winch' },
        derrick: {
          when: 'the first crane to buy', text: 'Derrick',
          desc: { when: 'its description, in its tooltip', text: 'A proper derrick on the barge: it can take cars, boats, shelters and boilers.' },
          bought: { who: 'crab', when: 'the Derrick is bought', text: 'Derrick on site. Heavier lots accepted. Cars, boilers, the odd shelter.' },
        },
        steam: {
          when: 'the second crane to buy', text: 'Steam Crane',
          desc: { when: 'its description, in its tooltip', text: 'A steam crane: heavy enough for anything a salvage contract can send.' },
          bought: { who: 'crab', when: 'the Steam Crane is bought', text: 'Steam crane. Serious lifting. Contracts invited.' },
        },
        sheerlegs: {
          when: 'the last crane', text: 'Floating Sheerlegs',
          desc: { when: 'its description, in its tooltip', text: 'Floating sheerlegs: hulls, and the bows of ships.' },
          bought: { who: 'crab', when: 'the Floating Sheerlegs are bought', text: 'Floating sheerlegs. Nothing too large. Hulls considered.' },
        },
      },
      newOnDock: { when: 'a crane’s tooltip: the things it lets you sink', text: list => `new on the dock: ${list}` },
      letsYouSign: { when: 'a crane’s tooltip: the contracts it lets you sign', text: list => `lets you sign: ${list}` },
      foot: { when: 'the bottom of a crane’s tooltip', text: (cost, n) => `${cost} · crane ${n} of 3` },
    },
    buyers: {
      who: 'ui', when: 'more buyers for the fish market, in order',
      text: 'More Buyers',
      levels: {
        chalkboard: {
          when: 'the first one', text: 'Chalkboard on the Quay',
          desc: { when: 'its description, in its tooltip', text: 'A chalkboard on the quay: FRESH FROM THE REEF. More buyers for everything.' },
          bought: { who: 'crab', when: 'the chalkboard is bought', text: 'Chalkboard up. FRESH FROM THE REEF. Enquiries welcome.' },
        },
        restaurants: {
          when: 'the second', text: 'Restaurant Round',
          desc: { when: 'its description, in its tooltip', text: 'The restaurants along the front take a share of everything, every morning.' },
          bought: { who: 'crab', when: 'the restaurant round is bought', text: 'Restaurant round. Chefs interested. Daily viewings.' },
        },
        van: {
          when: 'the third', text: 'Fish Van',
          desc: { when: 'its description, in its tooltip', text: 'A refrigerated van to the inland towns.' },
          bought: { who: 'crab', when: 'the fish van is bought', text: 'Fish van. Wider market. Refrigerated.' },
        },
        ferry: {
          when: 'the last', text: 'Ferry Freight',
          desc: { when: 'its description, in its tooltip', text: 'Freight on the ferry. Buyers across the water.' },
          bought: { who: 'crab', when: 'ferry freight is bought', text: 'Ferry freight. Buyers overseas. Highly motivated.' },
        },
      },
      foot: {
        when: 'the bottom of a buyers tooltip',
        text: (now, next, x, cost, n) => `the price halves after ${now} → ${next} sacks of mussels (every material ×${x})\n${cost} · level ${n} of 4`,
      },
    },
    helpers: {
      who: 'ui',
      crews: {
        when: 'crew barges: they open with the Reef Permit', text: 'Crew Barge',
        plural: { when: 'more than one, in lists', text: 'Crew Barges' },
        desc: { when: 'its description, in its tooltip', text: 'A barge and a deckhand. Sinks the cheapest thing going, now and then, where it lands lowest. Pays for the thing, never the duty. Keeps going while you’re elsewhere, and while you’re away.' },
        first: { who: 'crab', when: 'the first crew barge is hired', text: 'Crew engaged. Deckhand: reliable. Judgement: adequate. Will sink cheap things where they land lowest.' },
      },
      boats: {
        when: 'harvest dinghies: they open after eight things are sunk', text: 'Harvest Dinghy',
        plural: { when: 'more than one, in lists', text: 'Harvest Dinghys' },
        desc: { when: 'its description, in its tooltip', text: 'A dinghy and a picker, working the reef’s surfaces: more mussels, sponges and coral. Each adds a little less than the last.' },
        first: { who: 'crab', when: 'the first harvest dinghy is hired', text: 'Property management. Picker engaged. Rent collected promptly, in mussels.' },
      },
      divers: {
        when: 'dive boats: they open with the Dive Shop', text: 'Dive Boat',
        plural: { when: 'more than one, in lists', text: 'Dive Boats' },
        desc: { when: 'its description, in its tooltip', text: 'A dive boat from the dive shop, working the nooks and the shallows: more lobsters and urchins. Each adds a little less than the last.' },
        first: { who: 'crab', when: 'the first dive boat is hired', text: 'Full survey of the lower floors. Lobsters collected. Fins provided.' },
      },
      dropEvery: { when: 'a crew barge’s tooltip: how often the crews sink something, now and with one more', text: (now, next) => `a drop every ${now} → ${next}` },
      never: { when: 'a crew barge’s tooltip, before there are any crews', text: 'never' },
      youHave: { when: 'the bottom of a hired boat’s tooltip', text: (n, cost) => `you have ${n} · ${cost}` },
    },
    rentChange: {
      who: 'ui', when: 'in a tooltip: what buying it does to the reef’s rent',
      text: (now, next) => `rent roll ${now} → ${next} a minute at usual prices`,
    },
  },

  // ---------------------------------------------------------------------------------------------
  catalogue: {
    // Things to sink, in the order they turn up on the dock. Each has its name (and plural), its
    // description (in its tooltip) and what the crab says when one is sunk.
    things: {
      who: 'ui',
      wreck: {
        when: 'the old wreck already on the seabed (never for sale)', text: 'old wreck',
        plural: { when: 'more than one, in lists', text: 'old wrecks' },
        desc: { when: 'its description, in its tooltip', text: 'A fishing boat that sank here before anyone can remember. The listing calls it “a period property”.' },
      },
      bathtub: {
        when: 'the bathtub: the first thing on the dock (three are free)', text: 'bathtub',
        plural: { when: 'more than one, in lists', text: 'bathtubs' },
        desc: { when: 'its description, in its tooltip', text: 'Cast iron, claw feet, upside down. Small fish like the dark under it.' },
        sunk: { who: 'crab', when: 'the first bathtub sunk, and now and then after', text: 'Charming bathroom suite. Inverted. Viewing recommended.' },
      },
      tyres: {
        when: 'a stack of tyres: on the dock from the start', text: 'stack of tyres',
        plural: { when: 'more than one, in lists', text: 'stacks of tyres' },
        desc: { when: 'its description, in its tooltip', text: 'Bolted together. A hollow middle, a lobster’s idea of a starter home.' },
        sunk: { who: 'crab', when: 'the first stack of tyres sunk, and now and then after', text: 'Compact starter home. Round. Ideal first-time buyer (lobster).' },
      },
      piano: {
        when: 'an upright piano: on the dock from the start', text: 'upright piano',
        plural: { when: 'more than one, in lists', text: 'upright pianos' },
        desc: { when: 'its description, in its tooltip', text: 'From a pub that got a jukebox. Room underneath, between the legs.' },
        sunk: { who: 'crab', when: 'the first piano sunk, and now and then after', text: 'Characterful property. Musical heritage. Some keys missing.' },
      },
      phonebox: {
        when: 'a phone box: on the dock from the start', text: 'phone box',
        plural: { when: 'more than one, in lists', text: 'phone boxes' },
        desc: { when: 'its description, in its tooltip', text: 'Tall and narrow, glass long gone. A tall nook, lovely for an eel.' },
        sunk: { who: 'crab', when: 'the first phone box sunk, and now and then after', text: 'Tall, narrow, period. Original features. No dialling tone.' },
      },
      car: {
        when: 'an old car: on the dock once the Derrick is bought', text: 'old saloon car',
        plural: { when: 'more than one, in lists', text: 'old saloon cars' },
        desc: { when: 'its description, in its tooltip', text: 'Engine out, oil drained, doors off. Wheels at the corners, shelter underneath.' },
        sunk: { who: 'crab', when: 'the first car sunk, and now and then after', text: 'Detached. Off-road parking. Four wheels, no engine.' },
      },
      rowboat: {
        when: 'a rowing boat: with the Derrick', text: 'rowing boat',
        plural: { when: 'more than one, in lists', text: 'rowing boats' },
        desc: { when: 'its description, in its tooltip', text: 'Upturned. A long low roof over open water: a whole street of nooks.' },
        sunk: { who: 'crab', when: 'the first rowing boat sunk, and now and then after', text: 'Open-plan living. Vaulted ceiling. Generous crawlspace.' },
      },
      shelter: {
        when: 'a bus shelter: with the Derrick', text: 'bus shelter',
        plural: { when: 'more than one, in lists', text: 'bus shelters' },
        desc: { when: 'its description, in its tooltip', text: 'The route was cancelled. The shelter is still waiting for something.' },
        sunk: { who: 'crab', when: 'the first bus shelter sunk, and now and then after', text: 'Covered outdoor space. Timetable sadly out of date.' },
      },
      boiler: {
        when: 'a boiler: with the Derrick', text: 'boiler',
        plural: { when: 'more than one, in lists', text: 'boilers' },
        desc: { when: 'its description, in its tooltip', text: 'A big riveted drum, cleaned out. Solid, heavy, and a fine thing to build on.' },
        sunk: { who: 'crab', when: 'the first boiler sunk, and now and then after', text: 'Solid construction. Excellent foundations. Warm, historically.' },
      },
      frame: {
        when: 'a festival kite frame: from the Fairground Contract (the long name is in its tooltip; the short one on the dock)', text: 'large festival kite frame, very well cleaned',
        plural: { when: 'more than one, in lists', text: 'festival frames' },
        short: { when: 'its short name, on the dock', text: 'festival frame' },
        desc: { when: 'its description, in its tooltip', text: 'A lattice of spars, bound at every joint. Very light: the current takes it a long way.' },
        sunk: { who: 'crab', when: 'the first festival frame sunk, and now and then after', text: 'Light and airy. Unusual frame. Previous owner very thorough.' },
      },
      bell: {
        when: 'a fog bell: from the Lighthouse Board Contract', text: 'fog bell',
        plural: { when: 'more than one, in lists', text: 'fog bells' },
        desc: { when: 'its description, in its tooltip', text: 'Bronze, heavy, from a lighthouse that went electric. Sinks dead straight.' },
        sunk: { who: 'crab', when: 'the first fog bell sunk, and now and then after', text: 'Bronze period feature. Strikingly quiet.' },
      },
      tram: {
        when: 'a tramcar: from the Tramways Contract', text: 'tramcar',
        plural: { when: 'more than one, in lists', text: 'tramcars' },
        desc: { when: 'its description, in its tooltip', text: 'Double windows down both sides. Every window a nook, and a long dark space under the bogies.' },
        sunk: { who: 'crab', when: 'the first tramcar sunk, and now and then after', text: 'Terraced. Twenty windows. Excellent transport links (former).' },
      },
      lamp: {
        when: 'a lighthouse lamp: from the Lighthouse Board Contract', text: 'lighthouse lamp',
        plural: { when: 'more than one, in lists', text: 'lighthouse lamps' },
        desc: { when: 'its description, in its tooltip', text: 'A great glass lens in a brass cage. Hollow in the middle: a room with a view.' },
        sunk: { who: 'crab', when: 'the first lighthouse lamp sunk, and now and then after', text: 'Unique glass residence. Enviable light. Lighthouse provenance.' },
      },
      carousel: {
        when: 'a carousel: from the Fairground Contract', text: 'carousel',
        plural: { when: 'more than one, in lists', text: 'carousels' },
        desc: { when: 'its description, in its tooltip', text: 'Wooden horses on brass poles, canopy and all. Somebody will love it.' },
        sunk: { who: 'crab', when: 'the first carousel sunk, and now and then after', text: 'Entertaining space. Original horses. Goes round.' },
      },
      hull: {
        when: 'a fishing smack hull: from the Shipbreakers’ Contract', text: 'fishing smack hull',
        plural: { when: 'more than one, in lists', text: 'fishing smack hulls' },
        desc: { when: 'its description, in its tooltip', text: 'Upturned, keel to the sky. A cathedral of shelter.' },
        sunk: { who: 'crab', when: 'the first hull sunk, and now and then after', text: 'Cathedral ceiling. Keel exposed. Must be seen.' },
      },
      steamer: {
        when: 'a coaster’s bow: from the Shipbreakers’ Contract', text: 'coaster’s bow',
        plural: { when: 'more than one, in lists', text: 'coasters’ bows' },
        desc: { when: 'its description, in its tooltip', text: 'The front third of a little cargo ship, cut at the bulkhead, laid down flat. Enormous.' },
        sunk: { who: 'crab', when: 'the first coaster’s bow sunk, and now and then after', text: 'Substantial. Ocean-going heritage. Storage throughout.' },
      },
      keystone: {
        when: 'the granite keystone: only at the spring low tide, at the finale', text: 'granite keystone',
        plural: { when: 'more than one, in lists', text: 'granite keystones' },
        desc: { when: 'its description, in its tooltip', text: 'A block from the old harbour steps, kept for this.' },
      },
    },
    // A thing's tooltip on the dock, below its description.
    thingTip: {
      who: 'ui',
      freeBathtub: { when: 'while the free bathtubs last', text: 'free (one of three bathtubs on the dock)' },
      plusDuty: { when: 'its price, once there is stamp duty', text: duty => `+ ${duty} stamp duty` },
      charm: { when: 'how charming it is', text: ch => `charm ×${ch}` },
      weight: {
        when: 'how heavy it is, lightest first (in order, one per weight)',
        text: ['light: the current carries it', 'middling', 'heavy: sinks nearly straight', 'very heavy: sinks straight'],
      },
      sunkSoFar: { when: 'how many have been sunk', text: n => `sunk so far: ${n}` },
      dearer: { when: 'after how many have been sunk', text: 'each one costs a tenth more' },
    },
    // Salvage contracts: they open with the cranes, and bring bigger, stranger things to the dock.
    contracts: {
      who: 'ui',
      fair: {
        when: 'with the Steam Crane', text: 'Fairground Contract',
        desc: { when: 'its description, in its tooltip', text: 'The travelling fair’s winter clear-out: a carousel, and some things nobody can account for.' },
        signed: { who: 'crab', when: 'the Fairground Contract is signed (and in its tooltip afterwards)', text: 'Fairground lots. Carousel included. Other items: as seen.' },
      },
      tram: {
        when: 'with the Steam Crane', text: 'Tramways Contract',
        desc: { when: 'its description, in its tooltip', text: 'The Corporation is scrapping its last tramcars. It will deliver.' },
        signed: { who: 'crab', when: 'the Tramways Contract is signed (and in its tooltip afterwards)', text: 'Tramways surplus. Terraced. Twenty windows apiece.' },
      },
      light: {
        when: 'with the Steam Crane', text: 'Lighthouse Board Contract',
        desc: { when: 'its description, in its tooltip', text: 'The lighthouses are going electric. The Board has lamps and fog bells to dispose of.' },
        signed: { who: 'crab', when: 'the Lighthouse Board Contract is signed (and in its tooltip afterwards)', text: 'Lighthouse fittings. Brass, bronze, glass. Exceptional light.' },
      },
      ships: {
        when: 'with the Floating Sheerlegs', text: 'Shipbreakers’ Contract',
        desc: { when: 'its description, in its tooltip', text: 'Hulls and bows, cleaned and stripped, from the breakers’ yard up the coast.' },
        signed: { who: 'crab', when: 'the Shipbreakers’ Contract is signed (and in its tooltip afterwards)', text: 'Ship sections. Substantial. Previous owners: the sea, briefly.' },
      },
      needs: { when: 'a contract’s tooltip, before the crane it needs', text: crane => `needs the ${crane}` },
    },
    // One-time upgrades, cheapest first within each permit. The “odd” ones do nothing at all.
    upgrades: {
      who: 'ui',
      hardhat: {
        when: 'from the start: an odd one', text: 'Hard Hat (Crab Size)',
        desc: { when: 'its description, in its tooltip', text: 'Yellow, with a tiny brim. Site safety is very important to the agent. Does nothing.' },
        bought: { who: 'crab', when: 'the hard hat is bought (and in its tooltip afterwards)', text: 'Agent on site. Hard hat: compulsory. Small. Very small.' },
      },
      shotline: {
        when: 'from the start', text: 'Shot Line',
        desc: { when: 'its description, in its tooltip', text: 'A weighted line hung from the barge to the seabed. Things follow it down: the current moves them half as far.' },
        effect: { when: 'its tooltip: what it changes', text: 'the current moves things: ×1 → ×0.5' },
        bought: { who: 'crab', when: 'the shot line is bought (and in its tooltip afterwards)', text: 'Guided descent. Arrives where expected. Mostly.' },
      },
      slate: {
        when: 'from the start', text: 'Quayside Slate',
        desc: { when: 'its description, in its tooltip', text: 'A slate on the fish market wall, chalked up every few minutes. Every material gets a two-minute price chart, so you can sell at the top.' },
        effect: { when: 'its tooltip: what it changes', text: 'price charts: none → two minutes of every material' },
        bought: { who: 'crab', when: 'the slate is bought (and in its tooltip afterwards)', text: 'Market report. Chalked hourly. Prices: displayed.' },
      },
      sold: {
        when: 'with the Reef Permit: an odd one', text: '“SOLD” Sign',
        desc: { when: 'its description, in its tooltip', text: 'On a buoy over the reef. Sold to whom is not stated. Does nothing.' },
        bought: { who: 'crab', when: 'the SOLD sign is bought (and in its tooltip afterwards)', text: 'SOLD. Buyer undisclosed. Buyer, between us, the sea.' },
      },
      spat: {
        when: 'with the Reef Permit', text: 'Oyster Spat',
        desc: { when: 'its description, in its tooltip', text: 'Baby oysters by the bucket, sprinkled over the reef. Life covers new surfaces 60% faster, and the old oysters make twice the pearls.' },
        effect: { when: 'its tooltip: what it changes', text: 'life grows ×1 → ×1.6 as fast · pearls ×2' },
        bought: { who: 'crab', when: 'the oyster spat is bought (and in its tooltip afterwards)', text: 'Established planting. Matures quickly. Oysters included.' },
      },
      otter: {
        when: 'with the Reef Permit', text: 'Otter Fishmonger',
        desc: { when: 'its description, in its tooltip', text: 'An otter in a striped apron, behind the fish market counter. Every few seconds it sells the easy part of anything trading at or above its usual price, and keeps going while you are away.' },
        effect: { when: 'its tooltip: what it changes', text: 'selling while you sink (and while you’re away, at three quarters, not half): no → yes' },
        bought: { who: 'crab', when: 'the otter is hired (and in its tooltip afterwards)', text: 'Sales agent appointed. Commission: one mussel per sack. Apron: striped.' },
      },
      diveshop: {
        when: 'with the Reef Permit', text: 'Dive Shop',
        desc: { when: 'its description, in its tooltip', text: 'A hut on the beach with tanks and wetsuits. The divers bring up half as many lobsters and urchins again, and dive boats can run from it.' },
        effect: { when: 'its tooltip: what it changes, after the rent', text: 'and dive boats can run from it' },
        bought: { who: 'crab', when: 'the dive shop is bought (and in its tooltip afterwards)', text: 'Ground-floor retail. Tanks on site. Lobster collection by appointment.' },
      },
      echo: {
        when: 'with the Reef Permit', text: 'Echo Sounder',
        desc: { when: 'its description, in its tooltip', text: 'Pings the reef and shows every nook on the scene. Tenants feel noticed: each nook holds 30% more of them.' },
        effect: { when: 'its tooltip: what it changes', text: (now, next) => `tenants a nook ${now} → ${next}` },
        shown: { when: 'its tooltip: what else it changes', text: 'and every nook shown on the scene' },
        bought: { who: 'crab', when: 'the echo sounder is bought (and in its tooltip afterwards)', text: 'Survey complete. Every nook measured. Tenants notified.' },
      },
      brochure: {
        when: 'with the Extended Reef Permit: an odd one', text: '“View Home” Brochure Stand',
        desc: { when: 'its description, in its tooltip', text: 'On the beach, full of glossy brochures of the reef, printed on waterproof card. Does nothing.' },
        bought: { who: 'crab', when: 'the brochure stand is bought (and in its tooltip afterwards)', text: 'Glossy brochure. Waterproof. Take one. Take two.' },
      },
      seagrass: {
        when: 'with the Extended Reef Permit', text: 'Seagrass Meadow',
        desc: { when: 'its description, in its tooltip', text: 'Planted on the sand around the reef: a nursery for little creatures. 30% more tenants in every nook.' },
        effect: { when: 'its tooltip: what it changes', text: (now, next) => `tenants a nook ${now} → ${next}` },
        bought: { who: 'crab', when: 'the seagrass is planted (and in its tooltip afterwards)', text: 'Mature gardens. Nursery on site. Lawn needs no mowing.' },
      },
      guide: {
        when: 'with the Extended Reef Permit', text: 'Field Guide',
        desc: { when: 'its description, in its tooltip', text: 'A slim book of everything on the reef, with pictures. Every kind of thing sunk adds twice as much to what the reef yields.' },
        effect: { when: 'its tooltip: what it changes', text: (now, next) => `variety: each kind adds ${now}% → ${next}%` },
        bought: { who: 'crab', when: 'the field guide is bought (and in its tooltip afterwards)', text: 'Fully illustrated. Every resident named. Some mis-spelled.' },
      },
      doormat: {
        when: 'with the Extended Reef Permit: an odd one', text: 'Welcome Mat',
        desc: { when: 'its description, in its tooltip', text: 'Coir, weighted, on the seabed in front of the wreck. WELCOME, it says, to the fish. Does nothing.' },
        bought: { who: 'crab', when: 'the welcome mat is bought (and in its tooltip afterwards)', text: 'WELCOME. Front entrance. Wipe your fins.' },
      },
      lanterns: {
        when: 'with the Shallows Permit', text: 'Reef Lanterns',
        desc: { when: 'its description, in its tooltip', text: 'Sealed lamps among the nooks for night harvests. Lobsters and urchins half as many again.' },
        bought: { who: 'crab', when: 'the lanterns are bought (and in their tooltip afterwards)', text: 'Mood lighting throughout. Night harvests welcome.' },
      },
      doorbell: {
        when: 'with the Shallows Permit: an odd one', text: 'Brass Doorbell',
        desc: { when: 'its description, in its tooltip', text: 'Screwed to the old wreck. Underwater, it makes no sound at all. Does nothing.' },
        bought: { who: 'crab', when: 'the doorbell is bought (and in its tooltip afterwards)', text: 'Period doorbell. Rings silently. Nobody answers.' },
      },
      doesLittle: { when: 'the bottom of an odd upgrade’s tooltip', text: 'does very little' },
    },
    // The site office (the catalogue window).
    office: {
      who: 'ui',
      empty: { when: 'the site office, when there is nothing to buy yet', text: 'Nothing yet. Let the reef grow, and sell the rent.' },
      bought: { when: 'the tooltip of something already bought', text: 'Bought' },
      boughtOdd: { when: 'the tooltip of an odd upgrade already bought', text: 'Bought · did very little' },
    },
  },

  // ---------------------------------------------------------------------------------------------
  market: {
    who: 'ui',
    name: { when: 'the market’s heading, next to the money', text: 'Fish Market' },
    buyer: { when: 'the note after a sale: who bought it (“… → the fish market”)', text: 'the fish market' },
    verb: { when: 'the note after a sale: its first word (“Sold 12 sacks of mussels…”)', text: 'Sold' },
    // What the tenants pay the rent in, in the order the permits open them to the market.
    materials: {
      when: 'the name of each kind of rent on the market',
      mussels: { text: 'Mussels' },
      lobsters: { text: 'Lobsters' },
      sponges: { text: 'Sponges' },
      urchins: { text: 'Sea urchins' },
      coral: { text: 'Coral cuttings' },
      pearls: { text: 'Pearls' },
    },
    rentRoll: { when: 'under the market: what the reef pays a minute', text: (list, about) => `Rent roll: ${list} a minute (about ${about} at usual prices)` },
    noRent: { when: 'under the market, before the reef pays anything', text: 'Rent roll: nothing yet. Sink something; life will move in.' },
    firstSale: { who: 'crab', when: 'the first sale at the fish market', text: 'Rent collected, in kind. Sold at the quay. Landlord: delighted.' },
    sold: {
      who: 'crab', when: 'now and then after a sale (any one of these)',
      text: ['Rent: in shellfish. Payable weekly. Collected.', 'Income property. Yield: steady. Smell: considerable.', 'Under offer. Sold. Next.', 'Tenants paid in full. In lobsters.'],
    },
    otterSold: { when: 'the note above the market when the otter sells something', text: (q, unit, mat, cash) => `🦦 The otter sold ${q} ${unit} of ${mat} · ${cash}` },
    critic: { when: 'beside a material’s price while a restaurant critic is in town', text: '▲ critic' },
    trawler: { when: 'beside a material’s price during a trawler glut', text: '▼ trawler' },
  },

  // ---------------------------------------------------------------------------------------------
  // Each event: its name, the alert's heading and text (narrator), and the crab's word on it.
  events: {
    spawn: {
      who: 'narrator', when: 'spawning night: can happen from the start',
      text: 'Under a full moon the reef spawns. For 40 seconds life grows four times as fast, and fish move in quickly.',
      name: { who: 'ui', when: 'its short name, in the game’s records', text: 'Spawning Night' },
      title: { who: 'ui', when: 'the alert’s heading', text: 'Spawning night' },
      crab: { who: 'crab', when: 'the crab’s word on it, under the alert', text: 'Growing family. Room to expand. Nursery on site.' },
    },
    rumour: {
      who: 'narrator', when: 'a restaurant critic: can happen from the start',
      text: mat => `A restaurant critic is in town and has written about the cove's ${mat}. 1.8 times the price for 45 seconds.`,
      name: { who: 'ui', when: 'its short name, in the game’s records', text: 'Restaurant Critic' },
      title: { who: 'ui', when: 'the alert’s heading', text: 'A restaurant critic' },
      crab: { who: 'crab', when: 'the crab’s word on it, under the alert', text: 'Highly recommended. Book early. Sell now.' },
    },
    storm: {
      who: 'narrator', when: 'a storm: can happen once six things are sunk',
      text: n => `A storm churns the cove: a hard current for 30 seconds, and anything loose shifts${n ? ` (${n} thing${n > 1 ? 's' : ''} moved)` : ''}. Half the harvest, till it passes.`,
      name: { who: 'ui', when: 'its short name, in the game’s records', text: 'Storm' },
      title: { who: 'ui', when: 'the alert’s heading', text: 'Storm' },
      crab: { who: 'crab', when: 'the crab’s word on it, under the alert', text: 'Exposed position. Dramatic weather. Some movement in the structure.' },
    },
    bloom: {
      who: 'narrator', when: 'a plankton bloom: can happen once six things are sunk',
      text: 'The water clouds green. The pickers find half as much, but life grows twice as fast, for 40 seconds.',
      name: { who: 'ui', when: 'its short name, in the game’s records', text: 'Plankton Bloom' },
      title: { who: 'ui', when: 'the alert’s heading', text: 'Plankton bloom' },
      crab: { who: 'crab', when: 'the crab’s word on it, under the alert', text: 'Lush grounds. Views temporarily obscured.' },
    },
    glut: {
      who: 'narrator', when: 'a trawler glut: can happen once the Reef Permit is in',
      text: mat => `A trawler has landed a hold full of ${mat}. Prices are down to about half for 45 seconds. Hold yours.`,
      name: { who: 'ui', when: 'its short name, in the game’s records', text: 'Trawler Glut' },
      title: { who: 'ui', when: 'the alert’s heading', text: 'A trawler glut' },
      crab: { who: 'crab', when: 'the crab’s word on it, under the alert', text: 'Buyer’s market. Temporarily. Patience advised.' },
    },
    whale: {
      who: 'narrator', when: 'a whale: can happen after the first few minutes',
      text: 'A whale is passing the mouth of the cove, and a coach party up from Tinspar has stopped on the quay to look. The fish market is mobbed: every price is back to full.',
      name: { who: 'ui', when: 'its short name, in the game’s records', text: 'Whale' },
      title: { who: 'ui', when: 'the alert’s heading', text: 'A whale' },
      crab: { who: 'crab', when: 'the crab’s word on it, under the alert', text: 'Sea views. Occasional whale. Price reflects this.' },
    },
  },

  // ---------------------------------------------------------------------------------------------
  finale: {
    islandPermitIn: {
      who: 'ui', when: 'under the meter, once the Island Permit is in',
      text: top => `The Island Permit is in. Build the reef to ${top} fathoms, then wait for a spring low tide.`,
    },
    nearly: {
      who: 'narrator', when: 'the reef is nearly at the surface and the tide can be called',
      text: 'Nearly at the surface. A spring low tide is due. Press “Wait for the spring low tide” when you’re ready.',
    },
    readyNote: { who: 'ui', when: 'under the meter, when the tide can be called', text: 'The reef is nearly at the surface. A spring low tide is due: when you’re ready, wait for it.' },
    button: { who: 'ui', when: 'the button that starts the finale', text: 'Wait for the spring low tide' },
    tide: {
      who: 'crab', when: 'the player presses the button: the tide starts going out',
      text: 'Spring low tide. Surface rights granted. Keystone on the barge. One careful owner.',
      alert: {
        who: 'narrator', when: 'the alert as the tide goes out',
        text: 'The tide is going out further than it has all year. The barge has a granite keystone from the old harbour steps. Sink it on the highest part of the reef, and break the surface. (Another follows, free, until one does.)',
        title: { who: 'ui', when: 'the alert’s heading', text: 'The spring low tide' },
        ok: { who: 'ui', when: 'the alert’s button', text: 'Ready' },
      },
    },
    goingOut: {
      who: 'ui', when: 'while the tide is still going out',
      text: 'The tide is going out…',
      canvas: { when: 'written across the sky', text: 'the tide is going out…' },
      load: { when: 'the status line, beside the keystone', text: 'tide going out…' },
      wait: { who: 'narrator', when: 'the player tries to sink the keystone too early', text: 'Wait for the tide. It’s still going out.' },
    },
    lowWater: { who: 'ui', when: 'under the meter, once the tide is out', text: 'Low water. Sink the keystone on the highest part of the reef.' },
    keystoneTip: {
      who: 'ui', when: 'the barge’s tooltip during the finale',
      text: 'A granite keystone. Sink it on the highest part of the reef to break the surface while the tide is out.',
      tideOut: { when: 'the bottom of it, once the tide is out', text: 'tide out' },
      tideGoing: { when: 'the bottom of it, while the tide goes out', text: 'tide going out…' },
    },
    keystonesSunk: { who: 'ui', when: 'on the keystone’s button on the dock', text: n => `${n} sunk · free` },
    breaks: { who: 'ui', when: 'beside the keystone as you aim it: it would break the surface', text: 'breaks the surface!' },
    notQuite: { who: 'ui', when: 'beside the keystone as you aim it: it wouldn’t', text: 'not quite the surface' },
    broke: { who: 'crab', when: 'a keystone breaks the surface', text: 'Above the waterline. Freehold. Detached. Dry, briefly.' },
    close: { who: 'crab', when: 'a keystone settles just under the surface; another comes', text: 'Close. Very close. Foundations laid. Another keystone on its way.' },
  },

  // ---------------------------------------------------------------------------------------------
  ending: {
    who: 'narrator', when: 'the ending page, in order',
    heading: { who: 'ui', text: 'Wrack Cove' },
    island: { text: 'At the bottom of the spring tide the last granite block settles with its top in the air. Water pours off it. For a minute it is only a wet stone. Then a gull lands on it, and it is an island.' },
    picnics: { text: 'By the next low tide there is sand on it, and by the summer there are picnics: people row out from the beach with rugs and sandwiches and sit on top of a reef they have spent a year looking down into. Under them, in a tram and a bathtub and a lighthouse lamp, the fish carry on.' },
    board: { text: 'The crab has put up a board.' },
    sign: { who: 'crab', when: 'the board, in capitals', text: 'ISLAND · NEVER BEEN LIVED ON · MOTIVATED SELLER' },
    quote: { who: 'crab', text: 'Rare opportunity. Detached. Sea views on all sides. Own reef. Viewing by boat.' },
    stats: { who: 'ui', when: 'the ending page: the run in numbers', text: (time, sunk, fish, earned) => `${time} in the cove · ${sunk} things sunk · ${fish} fish in residence · ${earned} at the fish market` },
    again: { who: 'ui', when: 'the ending page’s button', text: 'Keep sinking' },
    said: { who: 'crab', when: 'in the log at the ending, and on coming back to a finished cove', text: 'Island. Never been lived on. Motivated seller.' },
    badges: {
      who: 'ui', when: 'the town’s line on the map once it’s done',
      time: { text: time => `⏱ ${time}` },
      sunk: { text: n => `⚓ ${n} things sunk` },
      fish: { text: n => `🐟 ${n} fish` },
      island: { text: '🏝 one island' },
    },
  },

  // ---------------------------------------------------------------------------------------------
  after: {
    back: {
      who: 'crab', when: 'the player presses “Keep sinking” after the ending',
      text: 'Back on the market. Island, reef, fish, the lot. The sea is still very large. Room for improvement.',
    },
  },

  // ---------------------------------------------------------------------------------------------
  away: {
    quote: { who: 'crab', when: 'under the welcome-back note, when the player comes back while in this town', text: 'Income property. Fully let. Owner absent.' },
    note: {
      who: 'narrator', when: 'the welcome-back note, after time away: what the cove earned and sank',
      text: (cash, otter, drops) => `The cove: the tenants paid rent in kind, and the fish market bought it${otter ? ' through the otter' : ''}: ${cash}${drops ? `. The crews sank ${drops} thing${drops > 1 ? 's' : ''}` : ''}.`,
    },
  },

  // ---------------------------------------------------------------------------------------------
  interface: {
    shopButton: { who: 'ui', when: 'the button at the top of the screen that opens this town’s catalogue', text: 'Site Office' },
    who: 'ui',
    bar: { when: 'the window’s heading, beside the town’s name: the permit held', text: permit => `the cove · ${permit}` },
    barIsland: { when: 'the window’s heading after the ending', text: 'an island' },
    scene: {
      when: 'screen-reader label for the scene',
      text: 'The cove. Pick something on the dock, then tap or drag along the water to aim the barge and let go to sink it. Keyboard: arrow keys move the barge, Space sinks, up and down change what\'s loaded.',
    },
    // The status line under the scene, left to right.
    status: {
      when: 'the status line under the scene',
      free: { text: 'free' },
      fm: { text: 'fm' },
      nooks: { text: 'nooks' },
      kinds: { text: 'kinds' },
      life: { text: 'life' },
      lifeWords: { when: 'the life gauge, from bare to thriving (in order)', text: ['bare', 'settling', 'growing', 'thriving'] },
      fish: { text: 'fish' },
      current: { text: 'current' },
      slack: { when: 'the current, when there isn’t one', text: 'slack' },
      crews: { text: 'crew barges' },
      same: { when: 'what aiming here would change: nothing', text: 'same' },
    },
    dock: {
      when: 'the row of things to sink',
      label: { text: 'On the dock:' },
      labelDuty: { when: 'its label once there is stamp duty', text: duty => `On the dock (+${duty} duty each):` },
      aria: { when: 'screen-reader label for the row', text: 'On the dock' },
    },
    meter: {
      when: 'the meter under the market',
      text: (top, goal) => `The top: reef at ${top} of ${goal} fathoms`,
      rate: { when: 'beside the meter: what the market is paying', text: m => `${m} a minute` },
    },
    // What aiming a thing at a spot would do, written beside its outline.
    aim: {
      when: 'beside the outline as you aim, e.g. “+1 fm · +3 nooks · new kind”',
      higher: { text: f => `+${f} fm` },
      nooks: { text: n => `${n} nooks` },
      newKind: { text: 'new kind' },
      rent: { text: m => `+${m}/min rent` },
      need: { when: 'when it costs more than the till holds', text: c => `need ${c}` },
      overPermit: { when: 'when it would stand higher than the permit allows', text: 'over the permit' },
      island: { when: 'after the ending, aimed at the island', text: 'that’s the island' },
      permitLine: { when: 'written on the scene beside the dotted line at the permit’s height', text: f => `permit: ${f} fm` },
    },
    // Little signs drawn on the scene. The pixel font only has the letters A D E L O S.
    signs: {
      when: 'painted on the scene',
      sold: { when: 'on the buoy, once the SOLD sign is bought', text: 'SOLD' },
      sale: { when: 'on the crab’s board on the island', text: 'SALE' },
    },
    // Tooltips on the status line and the meter.
    tips: {
      when: 'tooltips on the status line and the meter',
      barge: {
        text: 'On the barge',
        desc: { when: 'its description, in its tooltip', text: 'What goes over the side next. Choose on the dock below. Aim by tapping or dragging along the water, or with the arrow keys; let go (or press Space) to sink it. The dotted outline shows where it will settle.' },
        there: { when: 'what it would do where it’s aimed', text: words => `there: ${words}` },
      },
      reef: {
        text: 'The reef',
        desc: { when: 'its description, in its tooltip', text: 'Height: how far the reef rises from the seabed. Nooks: open water with something close over it, where fish move in. Kinds: variety, which multiplies what the reef yields. Overhangs and hollow things make nooks; open surfaces grow life.' },
        foot: { text: (top, goal, nooks, kinds, v) => `${top} of ${goal} fathoms · ${nooks} nooks · ${kinds} kinds\nvariety: yields ×${v}` },
      },
      life: {
        text: 'Life',
        desc: { when: 'its description, in its tooltip', text: 'How far weed, coral and oysters have grown over the reef. A new thing starts bare and takes a few minutes to grow over; the more grown, the more rent it pays (and the more tenants its nooks hold). Old, fully grown things make pearls.' },
        foot: { text: (pct, g) => `${pct}% grown over · ×${g} growth now` },
      },
      fish: {
        text: 'Fish',
        desc: { when: 'its description, in its tooltip', text: 'Tenants: fish, crabs and lobsters move into the nooks as the reef around them grows over. They pay rent in lobsters.' },
        foot: { text: (n, room, per) => `${n} fish · room for about ${room} when it's all grown\n${per} a nook` },
      },
      current: {
        text: 'The current',
        desc: { when: 'its description, in its tooltip', text: 'It turns every half a minute or so and carries things sideways as they sink: light things a long way, heavy things hardly at all. The dotted line shows the way down. Wait for a better current, or aim upstream.' },
        west: { text: 'westward (left)' },
        east: { text: 'eastward (right)' },
        halved: { when: 'once the shot line is bought', text: 'halved by the shot line' },
        slack: { text: 'slack: things sink straight' },
      },
      crews: {
        text: 'Crew barges',
        desc: { when: 'its description, in its tooltip', text: 'Each has a deckhand who sinks the cheapest thing going, now and then, wherever it lands lowest. They pay for the thing but never the stamp duty, and only when there’s plenty in the till. Sensible. Not clever.' },
        foot: { text: (n, every) => `${n} crew barges · about one drop every ${every}` },
      },
      top: {
        text: 'The top',
        desc: { when: 'its description, in its tooltip', text: 'The reef’s highest point, in fathoms up from the seabed. The surface is eighteen. The Harbour Board’s permits say how close it may come; the last one allows an island, at a spring low tide.' },
        foot: { text: (top, goal, permit) => `${top} of ${goal} fathoms · permit to ${permit}` },
      },
    },
  },
};
