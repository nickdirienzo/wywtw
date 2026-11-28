// Letters between the towns. PROVISIONAL TEXT: written to make the structure work, awaiting the
// editorial pass. Keep them short and plain; not every letter needs to be funny or to ask for anything.
//
// Each letter: { who (writes it), when (it arrives), from (the town on the envelope), title,
// body: [paragraphs], sign }. A letter with an `offer` proposes a standing
// arrangement between two businesses (see src/links.mjs); the player can agree, or not yet.

export const CAST = {
  flower: 'Lowmarsh: the flower on Tumble Hill.',
  heron: 'Tanglewake: the heron at the end of the pier.',
  mole: 'Tinspar: the Foreman of Tinspar Works.',
  tortoise: 'Pearlwick: the tortoise in the shop on the promenade.',
  crab: 'Wrack Cove: the crab on the barge.',
};

// In the order a player receives them, roughly: each town's invitation comes after the town before it,
// and proposals come once both businesses are on the road.
export const LETTERS = {
  // Lowmarsh's milestone: the road to Tanglewake opens.
  'invite:tanglewake': {
    who: 'heron', when: "after the flower's ending, once the player has chosen to keep playing",
    from: 'Tanglewake',
    title: 'A letter from Tanglewake',
    body: [
      'I was at the back of the seminar. I took notes.',
      'I fish salvage out of Tanglewake harbour: bicycles, kettles, anything the river brings down. I do it badly. The line parts, the good things sink back, and I have no idea what anything is worth.',
      'If you are ever down the coast, I could use a pair of hands that knows what it is doing.',
    ],
    sign: 'The heron, end of the pier',
    reveals: 'tanglewake',
  },
  // The heron needs better line; the flower has more string than its market wants.
  'offer:string': {
    who: 'heron', when: "once the heron has a jetty and has fished 60 things",
    from: 'Tanglewake',
    title: 'About the line',
    body: [
      'Tanglewake, pier head. Line parted again this morning. Third time this week.',
      'The flower up at Lowmarsh sorts string from every kite that lands on the hill, more than the Exchange can take. Good string, braided, makes good line.',
      'If the flower would sell me some each week, at a fair price, I would pay it gladly.',
    ],
    sign: 'The heron',
    offer: 'string',
  },
  // Kelp piles up on the pier and nobody bids for it; the flower's worms would love it.
  'offer:kelp': {
    who: 'flower', when: "once kelp has piled up on the pier and the flower has worms",
    from: 'Lowmarsh',
    title: 'A note from Tumble Hill',
    body: [
      'I hear the heron has kelp by the cartload, piled on the pier, that no one will buy.',
      'My worms would work twice as hard for a mulch like that. Well, half again.',
      'I’d pay a little for it, honestly. Business is business, and it is good business.',
    ],
    sign: 'The flower, Tumble Hill',
    offer: 'kelp',
  },
  // Tanglewake's milestone: the traction engine was Tinspar's. The Works writes back.
  'invite:tinspar': {
    who: 'mole', when: "after the heron's ending: the Works answers the heron's letter about the engine",
    from: 'Tinspar',
    title: 'A reply from Tinspar Works',
    body: [
      'We have the heron’s letter, and the photograph of the engine. Yes, it is ours. We would like it back, eventually. Keep it for now: we have nowhere to put it.',
      'The yard is full. Everything that broke in Tinspar for twenty years is stacked in it, because nobody here can take a machine apart without it falling on them.',
      'If the heron’s friend could come upriver and show us how, we would be very glad.',
    ],
    sign: 'The Foreman, Tinspar Works',
    reveals: 'tinspar',
  },
  // Tinspar's milestone: the Works can mend things again; a clockmaker's friend on the promenade.
  'invite:pearlwick': {
    who: 'tortoise', when: "after Tinspar's ending",
    from: 'Pearlwick',
    title: 'A letter from the promenade',
    body: [
      'The clockmaker who buys from Tinspar says you can tell what a thing is by how it comes apart. I have been telling what things are for sixty years, and putting them back together for most of them.',
      'The house clearances come in faster than I can mend them now. The boxes are up to the ceiling.',
      'There is tea, and a spare stool at the bench, if you are passing.',
    ],
    sign: 'The tortoise, Pearlwick promenade',
    reveals: 'pearlwick',
  },
  // Pearlwick's milestone: somewhere that wants the things nobody can mend.
  'invite:cove': {
    who: 'crab', when: "after Pearlwick's ending",
    from: 'Wrack Cove',
    title: 'A letter, smelling of the sea',
    body: [
      'The tortoise says you have helped every business on this coast that gets things out of the water, or off the hill, or out of a box.',
      'I put things in. Bathtubs, mostly, to start with. Down in the cove they become a reef, and the reef becomes a living.',
      'The plot is cheap. The view is wet. Come and see.',
    ],
    sign: 'The crab, the barge, Wrack Cove',
    reveals: 'cove',
  },
  // The heron's reels; Tinspar's stores are full of springs.
  'offer:springs': {
    who: 'heron', when: "once the mole has taken 8 machines apart",
    from: 'Tanglewake',
    title: 'Springs, please',
    body: [
      'Tanglewake, pier head. The reels are slow and they squeak.',
      'Tinspar sells gears and springs by the piece, I hear, more than its market wants. A good spring makes a good reel.',
      'I would buy them, steadily, at the going rate.',
    ],
    sign: 'The heron',
    offer: 'springs',
  },
  // The tortoise's apprentices are short of fittings.
  'offer:brass': {
    who: 'tortoise', when: "once the tortoise has an apprentice and Tinspar has brass",
    from: 'Pearlwick',
    title: 'About hinges',
    body: [
      'My apprentices are good, but half of what they mend is waiting on a hinge, a foot or a brass bush for a clock.',
      'The Works at Tinspar pulls brass out of every machine it opens. I should be glad to buy a little each day.',
    ],
    sign: 'The tortoise',
    offer: 'brass',
  },
  // The oddments the tortoise can't sell are exactly what the reef wants.
  'offer:oddments': {
    who: 'crab', when: "once the crab has sunk 6 things and Pearlwick has recycled 10",
    from: 'Wrack Cove',
    title: 'Gaps in the reef',
    body: [
      'The big things settle and leave gaps between them. Small broken things fill the gaps, and life takes hold quicker.',
      'The tortoise in Pearlwick has boxes of oddments nobody will buy. I would pay for them. Not much. But more than nobody.',
    ],
    sign: 'The crab',
    offer: 'oddments',
  },
  // ---- Community projects (src/community.mjs). PLACEHOLDERS: the projects themselves, and these
  // letters, are for the editorial pass. ----
  // The flower has its seven figures and starts spending them on the town.
  'community:lowmarsh': {
    who: 'flower', when: "once the flower's business has settled, after its ending, once the player has moved on: its first project begins",
    from: 'Lowmarsh',
    title: 'What I’m doing with it',
    body: [
      'I have my seven figures. I counted them twice, and then I wondered what they were for.',
      'The Kite Club meets on the hill in all weathers, so I am building them a clubhouse. It wants glass for the windows and iron for the stove, and the heron lands both. I’ll pay the heron properly for them.',
      'You needn’t do anything. I only thought you’d like to know.',
    ],
    sign: 'The flower, Tumble Hill',
  },
  'built:clubhouse': {
    who: 'flower', when: 'the clubhouse is paid for and its glass and iron have come from Tanglewake',
    from: 'Lowmarsh',
    title: 'The clubhouse is up',
    body: [
      'The Kite Club has a roof. They have hung their worst kites from the rafters and put the kettle on the heron’s stove.',
      'Next I am digging a garden on the lee side of the hill, for anyone who wants a row. It needs boots, and pipe for the water.',
    ],
    sign: 'The flower',
  },
  'built:garden': {
    who: 'flower', when: 'the garden is paid for and its boots and copper have come from Tanglewake',
    from: 'Lowmarsh',
    title: 'Come and see the garden',
    body: [
      'The garden is planted. Half the town has a row. Somebody has grown a marrow already and will not say how.',
      'None of it is for sale. It turns out I like that.',
    ],
    sign: 'The flower',
  },
  // Just a postcard: after the traction engine is landed.
  'postcard:engine': {
    who: 'flower', when: "after the heron's ending, with the Tinspar letter",
    from: 'Lowmarsh',
    title: 'A postcard',
    body: [
      'The Kite Club read about the engine in the Gazette. They are building a kite in the shape of it for next year.',
      'It will not fly. They know. They are building it anyway.',
    ],
    sign: 'The flower',
  },
};
