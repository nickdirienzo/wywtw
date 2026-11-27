// Letters between the towns. PROVISIONAL TEXT: written to make the structure work, awaiting the
// editorial pass. Keep them short and plain; not every letter needs to be funny or to ask for anything.
//
// Each letter: { from, title, body: [paragraphs], sign }. A letter with an `offer` proposes a standing
// arrangement between two businesses (see src/links.mjs); the player can agree, or not yet.

export const LETTERS = {
  // Lowmarsh's milestone: the road to Tanglewake opens.
  'invite:tanglewake': {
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
  // Just a postcard: after the traction engine is landed.
  'postcard:engine': {
    from: 'Lowmarsh',
    title: 'A postcard',
    body: [
      'The Kite Club read about the engine in the Gazette. They are building a kite in the shape of it for next year.',
      'It will not fly. They know. They are building it anyway.',
    ],
    sign: 'The flower',
  },
};
