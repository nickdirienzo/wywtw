// Tinspar: the mole and the Works. PROVISIONAL TEXT for a provisional town: written to make the game
// work, waiting for the editorial pass (see src/text/README.md for how this file is laid out).
// The Foreman speaks in numbered steps ("Step 1. … Step 2. …"); that is a draft habit, kept for now.
// Nothing here changes how the game plays: the gameplay code (page.mjs, economy.mjs) reads these
// words, and any numbers or names in a line come in as the function's arguments.

export const CAST = {
  mole: 'The Foreman: a mole in a flat cap who runs the Works, takes the yard’s broken machines apart in the right order, and speaks only in numbered steps.',
  narrator: 'The plain voice that says what happens: the alerts, the ending page, the note when you come back.',
  ui: 'The Works’ labels, buttons, tooltips, the names of things in the catalogue, and the words painted or chalked in the scene.',
};

export const TEXT = {
  // ---------- The first minutes ----------
  arrival: {
    who: 'mole',
    welcome: {
      when: 'the very first visit, before any machine has gone on the bench',
      text: 'Step 1. Do not panic. Step 2. Tap a mangle in the yard, down by the door, to put it on the bench. Step 3. Take it apart. Step 4. Sell what comes out.',
    },
    pickFromYard: {
      when: 'the bench is empty and the player taps somewhere other than a machine in the yard',
      text: 'Step 1. Pick a machine from the yard, down by the door. Step 2. Tap it.',
    },
    howTo: {
      when: 'the very first machine goes on the bench',
      text: 'Step 1. Find a screw you can reach: they wink. Step 2. Hold it until it comes out. Step 3. Lift whatever comes free. Step 4. Panic later, in your own time.',
    },
    firstScrew: {
      when: 'the first screw or bolt comes out',
      text: 'Step 1. One out. Step 2. Put it in the tray. Step 3. Never, ever lose it.',
    },
    firstStores: {
      when: 'the first part goes into the stores (the part, how much, the unit, the material)',
      text: (part, q, unit, mat) => `Step 1. The ${part} goes in the stores: ${q} ${unit} of ${mat}. Step 2. Sell it at the market below. Step 3. Not all at once.`,
    },
    firstDamaged: {
      when: 'the first time a bent or cracked part goes into the stores (cracked or not, the part)',
      text: (cracked, part) => `Step 1. A ${cracked ? 'cracked' : 'bent'} ${part} is worth less than a sound one. Step 2. Considerably.`,
    },
    firstCollapse: {
      when: 'the very first collapse: something loose was resting on the part just lifted (whether any of it broke)',
      text: broke => `Step 1. Something was resting on that. Step 2. It is now resting on the bench${broke ? ', in pieces' : ''}. Step 3. Read the machine first: what sits on what.`,
    },
  },

  // ---------- At the bench, again and again ----------
  playing: {
    who: 'mole',
    load: {
      when: 'sometimes, as a machine goes on the bench; any one of these (the machine, and the same with a capital letter)',
      text: [
        n => `Step 1. One ${n}. Step 2. Look at it properly. Step 3. Then touch it.`,
        n => `Step 1. A ${n}. Step 2. Someone put this together, in some sequence. Step 3. Find it.`,
        (n, N) => `Step 1. ${N} on the bench. Step 2. Sleeves up.`,
      ],
    },
    finishFirst: {
      when: 'the player taps the yard while a machine is still on the bench',
      text: 'Step 1. Finish the machine on the bench. Step 2. Then the next one. Step 3. Or scrap the rest.',
    },
    stuck: {
      when: 'the player tries to lift a part that will not come',
      covered: {
        when: 'a part is lying in front of it (the part in front, the part)',
        text: (front, part, force) => `Step 1. The ${front} is in front of the ${part}. Step 2. Lift that first.${force}`,
      },
      held: {
        when: 'it is still screwed or bolted in (the part, how many, whether they are bolts)',
        text: (part, n, bolts, force) => `Step 1. The ${part} is still held by ${n} ${bolts ? (n === 1 ? 'bolt' : 'bolts') : (n === 1 ? 'screw' : 'screws')}. Step 2. Turn ${n === 1 ? 'it' : 'them'} out first.${force}`,
      },
      forceHint: {
        when: 'added to the end of the line above, the first time only',
        text: ' Step 3. Or drag it hard and force it, and accept the consequences.',
      },
    },
    bent: {
      when: 'a part is forced out while still screwed in; any one of these (the part)',
      text: [
        n => `Step 1. The ${n} was still screwed in. Step 2. It is now a different shape.`,
        n => `Step 1. Never force it. Step 2. See step 1. Step 3. One bent ${n}.`,
      ],
    },
    cracked: {
      when: 'a part is forced out from under another part; any one of these (the part)',
      text: [
        n => `Step 1. The ${n} was under something. Step 2. It is now in two pieces.`,
        n => `Step 1. Pulled out from underneath. Step 2. Cracked. Step 3. Scrap.`,
      ],
    },
    collapse: {
      when: 'any collapse after the first; any one of these',
      text: [
        'Step 1. Do not panic. Step 2. That was the panic.',
        'Step 1. Read the machine. Step 2. Then take it apart. Step 3. Not the other way round.',
        'Step 1. Pick everything up. Step 2. Count the pieces. Step 3. Try not to count them twice.',
        'Step 1. Reset the sign. Step 2. Yes, again.',
      ],
    },
    clean: {
      when: 'a machine is finished with nothing collapsing; any one of these',
      text: [
        'Step 1. Machine. Step 2. Parts. Step 3. Tea.',
        'Step 1. Bench clear. Step 2. Not a scratch. Step 3. Next.',
        'Step 1. Lefty-loosey. Step 2. Righty-tighty. Step 3. Next machine.',
      ],
    },
    messy: {
      when: 'a machine is finished after something collapsed; any one of these',
      text: ['Step 1. Sweep up. Step 2. Next.', 'Step 1. That could have gone better. Step 2. It could also have gone worse. Step 3. Next.'],
    },
    binned: {
      when: 'the player presses “Scrap the rest” and sweeps the leftovers into the bins; any one of these',
      text: [
        'Step 1. Frames and panels in the bins. Step 2. Half the metal, none of the fuss.',
        'Step 1. Sweep the rest into the bins. Step 2. By the pound is still money.',
      ],
    },
    apprenticeBroke: {
      when: 'now and then, when an apprentice breaks a part',
      text: 'Step 1. The apprentices broke a part. Step 2. They are very sorry. Step 3. They are dormice.',
    },
    chatter: {
      when: 'now and then while working, and on coming back to the Works; any one of these',
      text: [
        'Step 1. Count the screws out. Step 2. Count them back in. Step 3. Accept the difference.',
        'Step 1. Every machine was put together by someone. Step 2. Step by step. Step 3. Find the steps.',
        'Step 1. A place for everything. Step 2. Everything in the tray.',
        'Step 1. Measure twice. Step 2. Unscrew once.',
        'Step 1. If it will not come, it is held. Step 2. Find out by what.',
      ],
    },
  },

  // ---------- What comes in from the yard: machines and parts, by name ----------
  machines: {
    who: 'ui',
    when: 'the name of a machine, one and more than one: on the bench, in the yard, in lines and tooltips',
    mangle: { when: 'the first machines, from the start', one: 'mangle', many: 'mangles' },
    sewing: { when: 'from bay two', one: 'sewing machine', many: 'sewing machines' },
    typewriter: { when: 'from bay three', one: 'typewriter', many: 'typewriters' },
    clock: { when: 'from bay four', one: 'mantel clock', many: 'mantel clocks' },
    telephone: { when: 'from bay five', one: 'telephone', many: 'telephones' },
    pump: { when: 'from the whole Works', one: 'steam pump', many: 'steam pumps' },
    engine: { when: 'the finale', one: 'the Great Engine', many: 'Great Engines' },
    parts: {
      when: 'the name of a kind of part, one and more than one, in the Foreman’s lines',
      frame: { one: 'frame', many: 'frames' },
      body: { one: 'cast body', many: 'cast bodies' },
      cover: { one: 'cover plate', many: 'cover plates' },
      case: { one: 'cabinet', many: 'cabinets' },
      rail: { one: 'carriage rail', many: 'carriage rails' },
      hook: { one: 'hook', many: 'hooks' },
      pipe: { one: 'pipe', many: 'pipes' },
      rod: { one: 'connecting rod', many: 'connecting rods' },
      governor: { one: 'governor', many: 'governors' },
      tinbox: { one: 'tin box', many: 'tin boxes' },
      roller: { one: 'roller', many: 'rollers' },
      crank: { one: 'crank handle', many: 'crank handles' },
      gear: { one: 'iron gear', many: 'iron gears' },
      spring: { one: 'spring', many: 'springs' },
      wheel: { one: 'handwheel', many: 'handwheels' },
      needle: { one: 'needle bar', many: 'needle bars' },
      bobbin: { one: 'bobbin case', many: 'bobbin cases' },
      spool: { one: 'spool', many: 'spools' },
      bgear: { one: 'brass gear', many: 'brass gears' },
      keys: { one: 'key bank', many: 'key banks' },
      typebars: { one: 'set of typebars', many: 'sets of typebars' },
      bell: { one: 'bell', many: 'bells' },
      dial: { one: 'clock dial', many: 'clock dials' },
      hands: { one: 'pair of hands', many: 'pairs of hands' },
      mainspring: { one: 'mainspring', many: 'mainsprings' },
      pendulum: { one: 'pendulum', many: 'pendulums' },
      coil: { one: 'copper coil', many: 'copper coils' },
      receiver: { one: 'receiver', many: 'receivers' },
      rotary: { one: 'telephone dial', many: 'telephone dials' },
      gauge: { one: 'pressure gauge', many: 'pressure gauges' },
      valve: { one: 'valve', many: 'valves' },
      piston: { one: 'piston', many: 'pistons' },
      flywheel: { one: 'flywheel', many: 'flywheels' },
    },
  },

  // ---------- As the Works grows: the bays ----------
  growing: {
    bays: {
      who: 'ui',
      when: 'the name of each stage of the Works, in order (one per bay): in the heading and the catalogue',
      text: ['the kitchen-table end', 'bay two', 'bay three', 'bay four', 'bay five', 'the whole Works'],
    },
    bayCleared: {
      who: 'mole',
      when: 'each new bay is cleared, in order (bay two first)',
      text: [
        'Step 1. Clear the second bay. Step 2. Sewing machines. Step 3. Mind the needles.',
        'Step 1. Clear the third bay. Step 2. Typewriters. Step 3. Do not type anything rude.',
        'Step 1. Clear the fourth bay. Step 2. Mantel clocks. Step 3. They are all wrong. Step 4. Twice a day they are right.',
        'Step 1. Clear the fifth bay. Step 2. Telephones. Step 3. If one rings, do not answer it.',
        'Step 1. Open the big doors. Step 2. Steam pumps. Step 3. Stand well back.',
      ],
    },
  },

  // ---------- The catalogue (the stores), roughly in the order things appear ----------
  // Each entry: its name, its description, what its tooltip says it does, and what the Foreman says
  // when it's bought.
  catalogue: {
    who: 'ui',
    driver: {
      when: 'the screwdriver line, from the start',
      text: 'Screwdriver',
      levels: { when: 'the name of each screwdriver in the catalogue, in order (one per level)', text: ['Proper Screwdriver', 'Ratchet Driver', 'Brace and Bit', 'Wheel Brace', 'Steam Driver'] },
      desc: { when: 'its tooltip', text: 'A better screwdriver: every fastener turns out faster (and the apprentices borrow it).' },
      bought: {
        who: 'mole', when: 'on buying each screwdriver, in order',
        text: ['Step 1. A proper screwdriver. Step 2. Not the bent one. Step 3. Hide the bent one.', 'Step 1. Ratchet. Step 2. Click. Step 3. Click.', 'Step 1. Brace. Step 2. Bit. Step 3. Elbow.', 'Step 1. Wheel brace. Step 2. Spin it. Step 3. Wheee. Step 4. Quietly.', 'Step 1. Connect the steam. Step 2. Point it at a screw. Step 3. Do not point it at an apprentice.'],
      },
    },
    yard: {
      when: 'after the first machine is done',
      text: 'Yard Space',
      desc: { when: 'its tooltip', text: 'Clear another corner of the yard: room for another machine, and the carters come a little more often.' },
      effect: { when: 'its tooltip, what it does (room now and next, delivery time now and next, the price)', text: (a, b, c, d, cost) => `room for ${a} → ${b} · a delivery every ${c} → ${d}\n${cost}` },
      firstBought: { who: 'mole', when: 'the first yard space bought', text: 'Step 1. Clear a corner of the yard. Step 2. Tell the carters. Step 3. Stand back.' },
    },
    oil: {
      when: 'from the start',
      text: 'Penetrating Oil',
      desc: { when: 'its description', text: 'A can with a long spout. Rusty fasteners turn out much more easily.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Oil the rusty ones. Step 2. Wait. Step 3. Turn. Step 4. Marvel.' },
    },
    urn: {
      when: 'from the start',
      text: 'Tea Urn',
      desc: { when: 'its description', text: 'A dented urn on the end of the bench. It is always just about to boil. Does nothing.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Fill the urn. Step 2. Wait for it to boil. Step 3. Keep waiting. Step 4. It is nearly there.' },
    },
    bay: {
      when: 'clearing the next bay, one at a time',
      text: 'Clear a Bay',
      name: { when: 'its name in the catalogue (the next bay’s name)', text: bay => `Clear ${bay}` },
      desc: { when: 'its tooltip (the machines it brings, and any new materials)', text: (machines, mats) => `Room for ${machines}. They start turning up in the yard.${mats ? ` A new material for the market: ${mats}.` : ''}` },
      foot: { when: 'its tooltip, underneath (the machine, its worth, the price, which bay of how many)', text: (machine, worth, cost, n, of) => `a ${machine} is worth about ${worth} at usual prices\n${cost} · bay ${n} of ${of}` },
    },
    buyers: {
      when: 'more buyers for the market, from the start',
      text: 'More Buyers',
      levels: { when: 'the name of each step in the catalogue, in order (one per level)', text: ['Card in the Post Office', 'Advert in the Gazette', 'Trade Directory', 'A Telephone Line'] },
      desc: { when: 'its tooltip', text: 'More buyers at the market: every price sags less when you sell a lot at once.' },
      effect: { when: 'its tooltip, what it does (how much deeper, iron now and next)', text: (x, a, b) => `every market ×${x} deeper: iron halves after ${a} → ${b} lb` },
      bought: {
        who: 'mole', when: 'on buying each, in order',
        text: ['Step 1. A card in the post office window. Step 2. “Tinspar Works. Metal. Parts. Ask.”', 'Step 1. An advert in the Gazette. Step 2. Spelled right, mostly.', 'Step 1. Tinspar Works, under M for Machine Parts. Step 2. And under T, for some reason.', 'Step 1. A telephone line. Step 2. If it rings, answer it. Step 3. It is a buyer.'],
      },
    },
    lamp: {
      when: 'from the start',
      text: 'Inspection Lamp',
      desc: { when: 'its description', text: 'A lamp on a bendy arm. See through cover plates to the fasteners behind them, and which parts rest on which.' },
      effect: { when: 'its tooltip, what it does', text: 'hidden fasteners and what rests on what: guesswork → plain to see' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Switch on the lamp. Step 2. Look through the cover plates. Step 3. See what rests on what.' },
    },
    board: {
      when: 'from the start',
      text: 'Price Board',
      desc: { when: 'its description', text: 'A blackboard by the door where the carters chalk up what everything fetched. Every material gets a two-minute price chart.' },
      effect: { when: 'its tooltip, what it does', text: 'price charts: none → two minutes of every material' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Chalk up the prices. Step 2. Watch them. Step 3. Sell at the top.' },
    },
    spanners: {
      when: 'from bay two',
      text: 'Spanner Set',
      desc: { when: 'its description', text: 'Nine spanners in a roll, one missing. Bolts come out as quickly as screws.' },
      effect: { when: 'its tooltip, what it does (time now and next)', text: (a, b) => `a clean bolt ${a} → ${b}` },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Unroll the spanners. Step 2. Find the one that fits. Step 3. It is the missing one. Step 4. Use the next size.' },
    },
    sign: {
      when: 'from bay two',
      text: '“Days Since Last Collapse” Sign',
      desc: { when: 'its description', text: 'Painted, with a slot for the number. The number is usually 0. Does nothing.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Hang the sign. Step 2. Paint the number. Step 3. Paint it again.' },
    },
    apprentices: {
      when: 'after fourteen machines',
      text: 'Apprentices',
      one: { when: 'its tooltip’s title', text: 'Apprentice' },
      desc: { when: 'its tooltip', text: 'Take on a dormouse. It comes with its own overalls. It strips the easy machines in the yard, slowly, and breaks a few parts.' },
      effect: { when: 'its tooltip, what it does (machines a minute now and next, how many you have, the price)', text: (a, b, n, cost) => `machines a minute ${a} → ${b}\nyou have ${n} · ${cost}` },
      firstBought: { who: 'mole', when: 'the first apprentice taken on', text: 'Step 1. Here are your overalls. Step 2. Start with the easy ones. Step 3. Nobody is cross about the screws.' },
    },
    clerk: {
      when: 'from bay two',
      text: 'Sales Clerk',
      desc: { when: 'its description', text: 'A hedgehog in sleeve garters. Every few seconds it sells the easy part of anything at or above its usual price, and keeps at it while you are away.' },
      effect: { when: 'its tooltip, what it does', text: 'selling while you work (and at three quarters, not half, while you are away): no → yes' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Here is the price book. Step 2. Here are your sleeve garters. Step 3. Never sell cheap.' },
    },
    caps: {
      when: 'from bay two',
      text: 'Tiny Flat Caps',
      desc: { when: 'its description', text: 'One for every apprentice, from a hatter on the high street. They will not take them off. Does nothing.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. One cap each. Step 2. No swapping. Step 3. Very smart.' },
    },
    bins: {
      when: 'from bay three',
      text: 'Sorting Bins',
      desc: { when: 'its description', text: 'Four bins, labelled. Nothing small goes in the sweepings any more: +50% tin and iron from everything.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Tin in the tin bin. Step 2. Iron in the iron bin. Step 3. Do not argue about the bronze.' },
    },
    polish: {
      when: 'from bay three',
      text: 'Brass Polish',
      desc: { when: 'its description', text: 'A tin of the good stuff. Bright brass fetches more: +50% brass from everything.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Polish the brass. Step 2. Admire the brass. Step 3. Sell the brass.' },
    },
    manual: {
      when: 'from bay three',
      text: 'Apprentice’s Manual',
      desc: { when: 'its description', text: 'Written by the Foreman. Three hundred numbered steps. Apprentices work half again as fast, break half as much, and can take on the next kind of machine up.' },
      effect: { when: 'its tooltip, what it does (speed, breakage and machines taken, now and next)', text: (a, b, c, d, e, f) => `apprentices: speed ×${a} → ×${b} · breakage ${c}% → ${d}%\nthey take ${e} → ${f} too` },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Read the manual. Step 2. All of it. Step 3. Step 3 is on page forty.' },
    },
    loupe: {
      when: 'from bay four',
      text: 'Watchmaker’s Loupe',
      desc: { when: 'its description', text: 'A little eyeglass for the Foreman. Nothing in a movement gets lost: +50% clockwork from everything.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Screw in the eyeglass. Step 2. Squint. Step 3. Find the tiny screw.' },
    },
    portrait: {
      when: 'from bay four',
      text: 'Portrait of the Founder',
      desc: { when: 'its description', text: 'A mole in a larger flat cap, in oils, looking at a machine sternly. Hung above the bench. Does nothing.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Hang the Founder. Step 2. Straighten the Founder. Step 3. Do not catch the Founder’s eye.' },
    },
    stripper: {
      when: 'from bay five',
      text: 'Wire Stripper',
      desc: { when: 'its description', text: 'A bench-mounted reel for unwinding coils without kinking them: +50% copper wire from everything.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Unwind the coil. Step 2. Slowly. Step 3. Do not let go.' },
    },
    whistle: {
      when: 'from bay five',
      text: 'Works Whistle',
      desc: { when: 'its description', text: 'A steam whistle on the roof. Deliveries come half again as often, because the carters can hear where the yard is.' },
      effect: { when: 'its tooltip, what it does (delivery time now and next)', text: (a, b) => `a delivery every ${a} → ${b}` },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Pull the cord. Step 2. Cover your ears. Step 3. That was step 2.' },
    },
    bunting: {
      when: 'from bay five',
      text: 'Bunting',
      desc: { when: 'its description', text: 'Forty yards of it, strung across the yard, for no occasion in particular. Does nothing.' },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Hang the bunting. Step 2. Do not ask what for. Step 3. Admire it.' },
    },
    crane: {
      when: 'from bay five',
      text: 'Yard Crane',
      desc: { when: 'its description', text: 'A steam crane over the yard. Machines come off the lorries straight onto stands: room for six more, and the apprentices work half again as fast (they ride it).' },
      effect: { when: 'its tooltip, what it does (room and apprentice speed, now and next)', text: (a, b, c, d) => `room for ${a} → ${b} machines · apprentices ×${c} → ×${d}` },
      bought: { who: 'mole', when: 'on buying it', text: 'Step 1. Raise the crane. Step 2. Let the apprentices ride it. Step 3. Once each. Then work.' },
    },
    // shared by several tooltips
    effects: {
      when: 'a tooltip line saying what something does',
      rustyScrew: { when: 'the oil and the screwdrivers (a rusty screw’s time now and next)', text: (a, b) => `a rusty screw ${a} → ${b}` },
      yieldUp: { when: 'the bins, polish, loupe and wire stripper (the material, now and next, and whether tin too)', text: (mat, a, b, andTin) => `${mat} from every part ×${a} → ×${b}${andTin ? ' (and tin)' : ''}` },
      level: { when: 'under a screwdriver or buyers tooltip (what it does, the price, which level of how many)', text: (fx, cost, n, of) => `${fx}\n${cost} · level ${n} of ${of}` },
    },
    odd: { when: 'after the price of the things that do nothing', text: ' · does very little' },
    boughtFoot: {
      when: 'under something already bought, in the list of what you have',
      text: 'Bought',
      odd: { when: 'the same, for the things that do nothing', text: 'Bought · did very little' },
    },
    empty: { when: 'the catalogue has nothing to show yet', text: 'Nothing yet. Sell something.' },
  },

  // ---------- The Works market ----------
  market: {
    materials: {
      who: 'ui',
      when: 'the name of each material in the stores and on the market, in the order they appear',
      tin: 'Tin',
      iron: 'Iron',
      smalls: 'Gears & Springs',
      brass: 'Brass',
      clockwork: 'Clockwork',
      copper: 'Copper Wire',
      fittings: 'Steam Fittings',
    },
    heading: { who: 'ui', when: 'the market’s heading (the cash in hand)', text: cash => `Works market · ${cash}` },
    sold: { who: 'ui', when: 'the note after a sale, before what sold', text: 'Sold' },
    firstSale: {
      who: 'mole',
      when: 'the first sale at the market',
      text: 'Step 1. Sell. Step 2. Watch the price sag. Step 3. Wait for it to come back. Step 4. Sell again.',
    },
    clerkSold: {
      who: 'ui',
      when: 'the note when the clerk sells something (how much, the unit, the material, the money)',
      text: (q, unit, mat, got) => `🦔 The clerk sold ${q} ${unit} of ${mat} · ${got}`,
    },
  },

  // ---------- Weather in the yard and on the market ----------
  // Each event: its name (in the pacing sim's log), the alert's title and body, and the Foreman's line.
  events: {
    lorry: {
      when: 'a lorry tips four machines into the yard',
      name: { who: 'ui', text: 'A Lorry-load' },
      title: { who: 'ui', text: 'A lorry-load' },
      body: { who: 'narrator', text: 'A lorry has tipped four machines into the yard, one of them from the newest bay.' },
      quote: { who: 'mole', text: 'Step 1. Stand back. Step 2. Count them. Step 3. Rub your hands.' },
    },
    rust: {
      when: 'a rust storm blows in off the old foundry',
      name: { who: 'ui', text: 'Rust Storm' },
      title: { who: 'ui', text: 'Rust storm' },
      body: { who: 'narrator', text: 'Red dust off the old foundry. For 40 seconds everything turns half again as slowly, and new deliveries come in rustier.' },
      quote: { who: 'mole', text: 'Step 1. Shut the window. Step 2. Oil everything. Step 3. Mutter.' },
    },
    rumour: {
      when: 'a buyer comes to town for one material (the material)',
      name: { who: 'ui', text: 'A Buyer in Town' },
      title: { who: 'ui', text: 'A buyer in town' },
      body: { who: 'narrator', text: mat => `A clockmaker up from Pearlwick is buying ${mat}: 1.8 times the usual price for 45 seconds.` },
      quote: { who: 'mole', text: 'Step 1. Sell. Step 2. Do not sell the clockmaker the clock.' },
      label: { who: 'ui', when: 'next to that material on the market while it lasts', text: '▲ buyer' },
    },
    glut: {
      when: 'the foundry floods the market with one material (the material), from bay two',
      name: { who: 'ui', text: 'Foundry Glut' },
      title: { who: 'ui', text: 'Foundry glut' },
      body: { who: 'narrator', text: mat => `The foundry has dumped a load of ${mat} on the market. Prices for it are down to about half for 45 seconds. Hold yours.` },
      quote: { who: 'mole', text: 'Step 1. Wait. Step 2. Wait a bit more.' },
      label: { who: 'ui', when: 'next to that material on the market while it lasts', text: '▼ glut' },
    },
  },

  // ---------- The run-up to the Great Engine, and the Engine itself ----------
  finale: {
    notReady: {
      who: 'ui', when: 'under the meter, once six figures are earned but the last bay is not yet cleared',
      text: 'Six figures! But the Great Engine needs the whole Works: clear the last bay.',
    },
    ready: {
      who: 'mole', when: 'six figures earned and the whole Works cleared: the Great Engine is ready',
      text: 'Step 1. Six figures. Step 2. Now the Great Engine. Step 3. Press “Strip the Great Engine” when you are ready.',
    },
    waiting: {
      who: 'ui', when: 'under the meter while the Great Engine is waiting',
      text: 'Six figures. The Great Engine is waiting at the back of the Works.',
    },
    button: { who: 'ui', when: 'the button under the meter that starts the finale', text: 'Strip the Great Engine' },
    begin: {
      who: 'mole', when: 'the Great Engine comes onto the bench',
      text: 'Step 1. Open the big doors. Step 2. Bring in the Great Engine. Step 3. Read it. Step 4. Read it again. Step 5. Begin.',
    },
    alert: {
      when: 'the alert as the Great Engine comes onto the bench',
      title: { who: 'ui', text: 'The Great Engine' },
      body: { who: 'narrator', text: 'The Works’ own engine, the one that seized: boiler, cylinder, flywheel, governor, gauges and all, laid across the whole bench. Take it apart the same way, all of it, in the right order. Some of it rests on other bits of it.' },
      quote: { who: 'mole', text: 'Step 1. Do not panic.' },
      ok: { who: 'ui', text: 'Begin' },
    },
    onBench: {
      who: 'ui', when: 'under the meter while the Great Engine is on the bench',
      text: 'The Great Engine is on the bench. Every part of it, in order.',
    },
  },

  // ---------- The ending ----------
  ending: {
    done: {
      who: 'mole', when: 'the last part of the Great Engine comes off',
      text: 'Step 1. Open the tin box. Step 2. Read step 1. Step 3. Do not panic.',
    },
    page: {
      who: 'narrator',
      when: 'the ending page, top to bottom',
      title: 'Tinspar Works',
      engine: 'The last bolt comes out of the bedplate, and the Great Engine is in pieces: every part numbered and laid out across the yard in rows, the way the manual says. It drove every lathe in the Works until the winter it seized. After that nobody could fix anything, and the yard filled up.',
      tinBox: 'Inside the boiler, where nobody had looked for forty years, there was a tin box. In it is the first Tinspar Works manual, in pencil, in the Founder’s hand. Step 1 is: <i>Do not panic.</i>',
      sign: 'TINSPAR WORKS · OPEN FOR BUSINESS',
      tomorrow: 'Tomorrow the Foreman will put the Great Engine back together, better, and the lathes will turn again, and the town will bring its broken things to the gate instead of to the river. The market wants everything they can make. The yard is nearly empty. Tonight there is tea.',
      foreman: { who: 'mole', text: '“Step 1. Put it all back together. Step 2. Better. Step 3. Tea.”' },
      stats: {
        who: 'ui', when: 'the ending page’s numbers (time, machines, whether just one, money, how sound the Engine’s parts were)',
        text: (time, n, one, earned, g) => `${time} at the Works · ${n} machine${one ? '' : 's'} taken apart · ${earned} earned · the Great Engine’s parts at ${g}%`,
      },
      again: { who: 'ui', when: 'the button at the bottom of the ending page: it has to say plainly that the game goes on', text: 'Keep dismantling' },
    },
    card: {
      who: 'ui',
      when: 'the town’s line on the finished card (time, money, machines, the Engine’s parts)',
      time: t => `⏱ ${t}`,
      earned: m => `💰 ${m} earned`,
      machines: n => `⚙ ${n} machines`,
      engine: g => `🔩 the Great Engine at ${g}%`,
    },
    resumed: {
      who: 'mole', when: 'coming back to the Works after the ending, before pressing “Keep dismantling”',
      text: 'Step 1. The Great Engine is in rows across the yard. Step 2. Tomorrow it goes back together. Step 3. Tonight, tea.',
    },
  },

  // ---------- After the ending ----------
  after: {
    again: {
      who: 'mole', when: 'the player presses “Keep dismantling” and the Works opens again',
      text: 'Step 1. Next machine, please. Step 2. The market is open. Step 3. The kettle is on.',
    },
  },

  // ---------- Coming back ----------
  away: {
    quote: { who: 'mole', when: 'under the welcome-back note, when the player comes back while in this town', text: 'Step 1. Go home. Step 2. Come back. Step 3. Count the screws.' },
    note: {
      who: 'narrator',
      when: 'the welcome-back note, if the apprentices worked while the player was away (how many apprentices, machines, whether the clerk sold, the money)',
      text: (appr, machines, clerk, cash) => `Tinspar: your ${appr} apprentices took ${machines} machines apart, and ${clerk ? 'the clerk' : 'the market'} sold what came out${clerk ? ' at three quarters of the usual price' : ' at half the usual price'}: ${cash}.`,
    },
  },

  // ---------- The town's labels, meter, status line, tooltips, buttons and screen-reader labels ----------
  interface: {
    shopButton: { who: 'ui', when: 'the button at the top of the screen that opens this town’s catalogue', text: 'Stores' },
    who: 'ui',
    heading: { when: 'the heading at the top of the town (where the Works has got to)', text: where => `Tinspar Works · ${where}` },
    headingEnded: { when: 'that heading, after the ending', text: 'the whole Works' },
    headingEngine: { when: 'that heading, while the Great Engine is on the bench', text: 'the Great Engine' },
    stage: {
      when: 'read by screen readers for the scene',
      text: 'Tinspar Works: a machine on the bench. Hold a screw to turn it out, then tap or drag a free part to lift it. Keyboard: arrow keys choose a screw, a part or a machine in the yard; hold Space or Enter on a screw to turn it out; press it on a part to lift it; F forces a part; X scraps the rest.',
    },
    logMark: { when: 'the little mark before everything the Foreman says, and on the alerts', text: '🔧' },
    status: {
      when: 'the status line under the scene',
      clear: { when: 'the bench is empty and there are machines in the yard', text: 'the bench is clear' },
      carter: { when: 'the bench and the yard are both empty', text: 'waiting for the carter' },
      partsLeft: { when: 'next to the machine on the bench (parts left, of how many)', text: (left, n) => `${left} of ${n} parts left` },
      tapYard: { when: 'next to the empty bench', text: 'tap a machine in the yard' },
      emptyYard: { when: 'next to the empty bench, with nothing in the yard', text: 'nothing in the yard' },
      turn: { when: 'the label on the turning gauge', text: 'turn' },
      idle: { when: 'the gauge, while nothing is turning', text: 'idle' },
      turning: { when: 'the gauge, while a screw turns', text: 'turning' },
      rusty: { when: 'the gauge, while a rusty screw turns', text: 'rusty…' },
      forcing: { when: 'the gauge, and over the part, while a part is being forced', text: 'forcing!' },
      yard: { when: 'how many machines are in the yard (the count, the delivery rate)', text: (n, rate) => `⚙ ${n} in the yard · ${rate}` },
      apprentices: { when: 'how many apprentices, and machines a minute', text: (n, rate) => `🐭 ${n} · ${rate}/min` },
      bin: { when: 'the button that sweeps the rest of the machine into the bins', text: 'Scrap the rest' },
    },
    meter: {
      when: 'the meter under the market',
      text: (earned, goal) => `Six figures: ${earned} of ${goal} earned`,
      rate: { when: 'the money coming in, at the meter’s end', text: r => `${r}/s` },
    },
    tips: {
      when: 'the tooltips on the status line and the meter',
      bench: {
        text: 'On the bench',
        desc: { text: 'Hold a screw or bolt to turn it out: the ones you can reach wink. A part comes free when its fasteners are out and nothing lies in front of it: tap it (or drag it) to lift it. Lifting a part drops anything loose resting on it. Forcing a part that is still held bends or cracks it.' },
        clear: { when: 'underneath, with the bench empty', text: 'the bench is clear: tap a machine in the yard' },
        allClear: { when: 'underneath, with the bench and yard empty', text: 'the bench is clear, and so is the yard: a delivery is on its way' },
        foot: { when: 'underneath, with a machine on the bench', text: (name, left, n, reach, free) => `${name} · ${left} of ${n} parts left\n${reach} fasteners in reach · ${free} parts free to lift` },
      },
      gauge: {
        text: 'Turning',
        desc: { text: 'How far the fastener you are holding has come out. Rust makes them slower; better screwdrivers make them faster.' },
        foot: { when: 'underneath, while turning one (its time, its rust)', text: (t, rust) => `this one: ${t} to turn out · rust ${rust}%` },
        clean: { when: 'underneath, otherwise', text: (screw, bolt) => `a clean screw: ${screw} · a clean bolt: ${bolt}` },
      },
      yard: {
        text: 'The yard',
        desc: { text: 'Machines nobody could fix, waiting by the door. The newer kinds have dearer parts in them. More yard space means more room, and the carters come more often.' },
        foot: { when: 'underneath', text: (n, cap, every) => `${n} waiting · room for ${cap} · a delivery every ${every}` },
      },
      apprentices: {
        text: 'Apprentices',
        desc: { text: 'Dormice in overalls. Each takes an easy machine from the yard and strips it, slowly, breaking a few parts. Everything goes into the stores. They work while you are away.' },
        foot: { when: 'underneath (how many, machines a minute, what they take, how much they break)', text: (n, rate, takes, breaks) => `${n} apprentices · about ${rate} machines a minute\nthey take: ${takes} · they break ${breaks}% of parts` },
      },
      meter: {
        text: 'Six figures',
        desc: { text: 'Every dollar the Works has earned at its market. The Foreman has a figure in mind.' },
        foot: { when: 'underneath (earned, the goal, whether the last bay is still to clear)', text: (earned, goal, notYet) => `${earned} of ${goal}${notYet ? '\nthe biggest machines are in the last bay' : ''}` },
      },
    },
    scene: {
      when: 'words painted, chalked or written in the scene',
      notices: { when: 'the notice board', text: 'NOTICES' },
      yard: { when: 'the floor by the door', text: 'yard' },
      apprentices: { when: 'the floor where the apprentices work', text: 'apprentices' },
      crates: {
        when: 'the labels on the crates in the stores, one per material',
        tin: 'tin', iron: 'iron', smalls: 'gears', brass: 'brass', clockwork: 'clock', copper: 'copper', fittings: 'steam',
      },
      sign: {
        when: 'the “Days Since Last Collapse” sign, two lines (the number)',
        top: 'days since last',
        bottom: n => `collapse: ${n}`,
      },
      bay: { when: 'stencilled on the wall: which bay (its number)', text: n => `bay ${n}` },
      bayEngine: { when: 'stencilled on the wall while the Great Engine is on the bench', text: 'engine' },
      bayEnded: { when: 'stencilled on the wall after the ending', text: 'the works' },
      pick: { when: 'on the empty bench', text: 'pick a machine from the yard' },
      carter: { when: 'on the empty bench, with nothing in the yard', text: 'waiting for the carter...' },
      manual: {
        when: 'the page of the manual pinned up after the ending, line by line',
        title: 'MANUAL',
        lines: ['Step 1.', 'Do not', 'panic.'],
      },
    },
  },
};
