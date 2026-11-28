// Pearlwick: every word the player reads in the tortoise's antique restoration shop.
//
// PROVISIONAL TEXT for a provisional town: written to make the game work, waiting for the editorial
// pass. The tortoise speaks only in auction-lot descriptions ("Lot. …"); that voice is a placeholder
// too, kept as it is for now.
//
// How to read and edit this file: src/text/README.md. In short: chapters run in the order the player
// meets them; each line says who says it and when. Lines written as `(a, b) => \`…${a}…\`` have numbers
// or names filled in by the game: keep the ${…} parts. Nothing here changes how the game plays: the
// rules (src/towns/pearlwick/economy.mjs) and the page (page.mjs) read their words from here.

// "a teapot" / "an épergne", with a capital: for the tortoise's lot descriptions.
const A = s => ((/^[aeiouéAEIOU]/.test(s) ? 'an ' : 'a ') + s).replace(/^./, c => c.toUpperCase());
const Cap = s => s[0].toUpperCase() + s.slice(1);

export const CAST = {
  tortoise: 'An elderly tortoise in spectacles who keeps the antiques shop on Pearlwick promenade, and speaks only in auction-lot descriptions.',
  narrator: 'The plain voice that tells the player what is happening and what to try next.',
  ui: 'Labels, buttons, tooltips and the words painted in the scene.',
};

export const TEXT = {
  // ---------------------------------------------------------------------------------------------
  arrival: {
    welcome: { who: 'narrator', when: 'the very first time the shop opens', text: 'A shop on Pearlwick promenade, and a box from a house clearance. Take the first thing out, turn it over, and judge it: restore it, or recycle it.' },
    firstTake: { who: 'narrator', when: 'the first few things taken out of the box, before anything is restored or recycled', text: 'Out of the box: tap it to turn it over and read the marks underneath. Then restore it or recycle it.' },
    firstRestore: { who: 'narrator', when: 'the first time the player restores something (after turning it over)', text: 'Drag each shard into the outline. It snaps in near its spot if it’s the right way up: tap a shard to turn it. A wrong fit has to be re-glued, and that costs grade.' },
    firstWhole: { who: 'narrator', when: 'the first mended piece is whole again, ready to polish', text: 'Whole again. Now a light polish: hold on it, and stop at the line on the patina gauge. Too much takes the patina off, and the value with it.' },
    firstStock: { who: 'narrator', when: 'the first restored piece goes into stock', text: (n, unit, good) => `Into stock: ${n} ${unit} of ${good}. Sell it on the trade below. Sell a lot at once and the price sags; it climbs back in a while.` },
    firstSale: { who: 'narrator', when: 'the first sale on the trade', text: 'Sold. A man in a boater takes the lot, and the price dips: sell a little at a time, or wait for it to climb back.' },
    firstRecycle: { who: 'narrator', when: 'the first time the player recycles something', text: (material, n) => `Recycled, for its ${material}: ${n} boxes of oddments, at once. Restoring takes longer and makes far finer stock, if the piece is worth it.` },
  },

  // ---------------------------------------------------------------------------------------------
  // What comes out of the boxes. These names turn up on the bench, in the tortoise's lot
  // descriptions, on the lot ticket and in the tooltips.
  things: {
    objects: {
      who: 'ui',
      bungalows: { when: 'the things in bungalow clearances (from the start)', teapot: 'teapot', cup: 'cup and saucer', candlestick: 'candlestick', frame: 'picture frame', jug: 'milk jug' },
      villas: { when: 'the things in villa clearances', vase: 'vase', carriageclock: 'carriage clock', cruet: 'cruet', figurine: 'china dog' },
      rectory: { when: 'the things in the rectory', urn: 'tea urn', tureen: 'soup tureen', barometer: 'barometer', oillamp: 'oil lamp' },
      manor: { when: 'the things in the manor', punchbowl: 'punch bowl', clockface: 'longcase dial', epergne: 'épergne' },
      hall: { when: 'the things in the Hall', mirror: 'Venetian mirror', globe: 'library globe', harp: 'gilded harp' },
      others: { when: 'two things that come only once: a reel of string in an early box, and the finale’s mirror', string: 'reel of string', ballroom: 'the great ballroom mirror' },
    },
    materials: {
      who: 'ui', when: 'what a thing is made of: said when it is recycled',
      porcelain: 'porcelain', silver: 'silver', brass: 'brass', wood: 'wood', glass: 'glass', none: 'string',
    },
    makers: {
      who: 'ui', when: 'the maker’s name read off the underside; one of four, at random. Keep four in each list: the last one is a famous name and fetches half as much again',
      porcelain: ['Hartwell', 'Prowse & Daughters', 'Bellingham', 'Royal Pearlwick'],
      silver: ['Ashby & Lane', 'J. Merriman', 'Coombe Bros.', 'Hester Vane'],
      brass: ['Tolley', 'Gage & Wren', 'Pound Foundry', 'Arbuthnot'],
      wood: ['Sefton', 'Mallory', 'Cotter & Son', 'Quennell'],
      glass: ['Fairlie', 'Ostrander', 'Lisle', 'Murano (perhaps)'],
    },
    eras: { who: 'ui', when: 'a thing’s era, read off the underside. In order, youngest (least valuable) to oldest; keep four', text: ['Edwardian', 'Victorian', 'Regency', 'Georgian'] },
    rarities: { who: 'ui', when: 'how rare a thing is, read off the underside. In order: common, then rarer and rarer, and last a fake. Keep five', text: ['common', 'uncommon', 'rare', 'very rare', 'a reproduction'] },
  },

  // ---------------------------------------------------------------------------------------------
  playing: {
    // turning a thing over
    appraised: {
      who: 'tortoise',
      lot: { when: 'each time a thing is turned over and its marks are read (the condition, rarity and provenance below fill it in)', text: (lot, thing, maker, era, condition, rarity, provenance) => `Lot ${lot}. ${A(thing)}, ${maker}, ${era}. ${condition} ${rarity ? rarity + ' ' : ''}Provenance: ${provenance}.` },
      condition: { when: 'the condition, in the lot description: in order, best to worst', text: ['Fine.', 'Good. Chipped, a little.', 'Chipped. Charming.', 'In pieces. Promising.', 'Shattered. Hopeful.'] },
      rarity: {
        when: 'the rarity, in the lot description (a common thing gets nothing)',
        reproduction: 'A reproduction. Regrettable.',
        plate: 'Silver plate, not silver. Disappointing.',
        veryRare: 'Very rare. Ahem.',
        rare: 'Rare.',
        uncommon: 'Uncommon.',
      },
      provenance: { when: 'where it came from, in the lot description: any one of these', text: ['optimistic', 'a bungalow', 'a cupboard under the stairs', 'a vicar, allegedly', 'unclear', 'a great-aunt', 'disputed', 'the seaside', 'impeccable (unverified)', 'a hatbox', 'a sea captain, possibly', 'a very long story'] },
    },
    whichOne: { who: 'narrator', when: 'the player presses Space on a thing already turned over (keyboard play)', text: 'Restore it (R) or recycle it (X)?' },
    sightUnseen: { who: 'narrator', when: 'the player restores a thing without turning it over first', text: (lot, maker, era, rarity) => `Restored sight unseen. Lot ${lot}: ${maker}, ${era}, ${rarity}. A gamble.` },
    // recycling
    recycled: { who: 'tortoise', when: 'now and then, when something is recycled', text: (lot, thing, material) => `Lot ${lot}. ${A(thing)}. Recycled. ${Cap(material)}: boxed, as oddments. Sentiment: none.` },
    // fitting the shards
    misfit: { who: 'tortoise', when: 'a shard is glued wrong (the first time, then now and then): any one of these', text: [lot => `Lot ${lot}. Glued. Crooked. Unglued. Regrettable.`, 'Re-glued. Grade: diminished. Dignity: intact.', lot => `Lot ${lot}. Fitted, wrongly. Estimate: revised downward.`] },
    // the polish, and onto the shelf
    shelved: {
      who: 'tortoise',
      overpolished: { when: 'a piece is finished after polishing too far: any one of these', text: [lot => `Lot ${lot}. Polished. Overpolished. Patina: departed. Estimate: lower.`, lot => `Lot ${lot}. Shiny. Too shiny. Collectors: suspicious.`] },
      justSo: { when: 'a piece is finished polished just right (often, early on): any one of these', text: [lot => `Lot ${lot}. Polished. Just so. Patina: present. Estimate: pleasing.`, lot => `Lot ${lot}. Mended. Gleaming, modestly. Provenance: this bench.`] },
      dull: { when: 'now and then, a piece is finished with too little polish', text: lot => `Lot ${lot}. Mended. A little dull. Honest, though.` },
    },
    // the shelf of stock
    onTheShelf: { who: 'tortoise', when: 'the player taps a piece on the shelf; also, now and then, when the shop is quiet', text: (good, n, unit, estimate) => `Lot. ${good}. ${n} ${unit}, mended, on the shelf. Estimate: ${estimate} the lot.` },
    // the reel of string, which comes in an early box and is never explained
    string: {
      who: 'tortoise',
      appraised: { when: 'the reel of string is turned over', text: 'Lot 0. A reel of string. Unopened. Very good. Provenance: none given.' },
      kept: { when: 'the reel of string is kept', text: 'Lot 0. A reel of string. Kept. On the windowsill. Not for sale.' },
      notForScrap: { who: 'narrator', when: 'the player tries to recycle the reel of string', text: 'Not that. Not for scrap.' },
    },
  },

  // ---------------------------------------------------------------------------------------------
  // The repeat purchases and the levels, in roughly the order they open in the catalogue.
  growing: {
    contacts: {
      who: 'ui',
      name: { when: 'in the catalogue: one more house-clearance man', text: 'Clearance Contacts' },
      desc: { when: 'its description', text: 'Another house-clearance man with your card in his pocket. Boxes come sooner, and the box holds more.' },
      foot: { when: 'its tooltip’s numbers', text: (every, next, room, nextRoom, have, cost) => `one every ${every}s → ${next}s · room for ${room} → ${nextRoom}\nyou have ${have} · ${cost}` },
      bought: { who: 'tortoise', when: 'when the first is bought, and now and then after', text: 'Lot. A calling card, from a clearance man. Boxes: more, sooner.' },
    },
    cabinets: {
      who: 'ui',
      name: { when: 'in the catalogue: one more display cabinet (opens after the first restoration)', text: 'Display Cabinets' },
      desc: { when: 'its description', text: 'Another glazed cabinet. Restored stock shows better in it: every piece you mend counts for a little more.' },
      foot: { when: 'its tooltip’s numbers', text: (now, next, have, cost) => `stock from each piece ×${now} → ×${next}\nyou have ${have} · ${cost}` },
      bought: { who: 'tortoise', when: 'when the first is bought, and now and then after', text: 'Lot. A display cabinet, glazed. Everything in it looks dearer.' },
    },
    glue: {
      who: 'ui',
      name: { when: 'the glue, as a whole (not shown at present)', text: 'Glue' },
      desc: { when: 'the description of each better glue in the catalogue', text: 'Better glue: a wrong fit costs less grade to put right, and shards take from a little further off.' },
      foot: { when: 'its tooltip’s numbers', text: (cost, next, snap, nextSnap, price) => `a wrong fit costs ${cost}% → ${next}% grade · snaps within ${snap} → ${nextSnap} px\n${price}` },
      // in order; the first letter of each is painted on the glue pot
      hide: { name: { when: 'the first better glue, in the catalogue (its first letter goes on the glue pot)', text: 'Hide Glue' }, bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. Hide glue, in a pot. Smells. Holds.' } },
      fish: { name: { when: 'the second better glue (its first letter goes on the glue pot)', text: 'Fish Glue' }, bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. Fish glue. Smells worse. Holds better.' } },
      museum: { name: { when: 'the third and best glue (its first letter goes on the glue pot)', text: 'Museum Glue' }, bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. Museum glue. Odourless. Invisible. Worth it.' } },
    },
    buyers: {
      who: 'ui',
      name: { when: 'more buyers, as a whole (not shown at present)', text: 'More Buyers' },
      desc: { when: 'the description of each step in the catalogue', text: 'More buyers on the Pearlwick trade: every market is deeper, so prices sag less when you sell a lot at once.' },
      foot: { when: 'its tooltip’s numbers', text: (now, next, mult, cost) => `price halves after ${now} → ${next} pieces of bric-à-brac (every line ×${mult})\n${cost}` },
      // in order
      catalogue: { name: { when: 'the first step, in the catalogue', text: 'Printed Catalogue' }, bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. A printed catalogue. Typeset. Misprints: charming. Buyers: more.' } },
      saleroom: { name: { when: 'the second step', text: 'Gaslit Saleroom' }, bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. A gaslit saleroom. Ambience: considerable. Bidders: more.' } },
      telephone: { name: { when: 'the third step', text: 'Telephone Bidders' }, bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. Telephone bidders. Disembodied. Generous.' } },
      overseas: { name: { when: 'the fourth and last step', text: 'Overseas Agents' }, bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. Agents, overseas. Cables: frequent. Buyers: everywhere.' } },
    },
    houses: {
      who: 'ui',
      name: { when: 'grander houses, as a whole (not shown at present)', text: 'Grander Houses' },
      foot: { when: 'the tooltip’s numbers for the next house: what’s new in it, and what a typical piece is worth', text: (things, from, to, cost) => `new: ${things}\na typical piece ${from} → ${to}\n${cost}` },
      // in order: the shop starts on bungalows and works up to the Hall
      bungalows: {
        tier: { when: 'the first houses, in a word (the pacing report)', text: 'bungalows' },
        status: { when: 'in the heading, while the shop clears bungalows', text: 'bungalow clearances' },
        box: { when: 'painted on the clearance box, while the shop clears bungalows', text: 'BUNGALOW' },
      },
      villas: {
        name: { when: 'in the catalogue: the first grander house', text: 'Villa Clearances' },
        desc: { when: 'its description', text: 'Clear the villas along the cliff road: vases, carriage clocks, cruets, china dogs.' },
        bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. A villa, cleared. Vases. Clocks. Cruets. A dog, china, unimpressed.' },
        tier: { when: 'in a word (the pacing report)', text: 'villas' },
        status: { when: 'in the heading, from then on', text: 'villa clearances' },
        box: { when: 'painted on the clearance box, from then on', text: 'VILLA' },
      },
      rectory: {
        name: { when: 'in the catalogue: the next house', text: 'The Rectory' },
        desc: { when: 'its description', text: 'Clear the old rectory: silver tea urns, tureens, barometers, oil lamps.' },
        bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. The rectory, cleared. Urns. Tureens. A barometer, insisting on rain.' },
        tier: { when: 'in a word (the pacing report)', text: 'the rectory' },
        status: { when: 'in the heading, from then on', text: 'the rectory' },
        box: { when: 'painted on the clearance box, from then on', text: 'RECTORY' },
      },
      manor: {
        name: { when: 'in the catalogue: the next house', text: 'The Manor' },
        desc: { when: 'its description', text: 'Clear the manor: punch bowls, longcase dials, épergnes.' },
        bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. The manor, cleared. Punch bowls. Dials. An épergne, which nobody can spell.' },
        tier: { when: 'in a word (the pacing report)', text: 'the manor' },
        status: { when: 'in the heading, from then on', text: 'the manor' },
        box: { when: 'painted on the clearance box, from then on', text: 'MANOR' },
      },
      hall: {
        name: { when: 'in the catalogue: the last and grandest house', text: 'The Hall' },
        desc: { when: 'its description', text: 'Clear the Hall itself: Venetian mirrors, library globes, a gilded harp. And the keys to something.' },
        bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot. The Hall, cleared at last. Mirrors. Globes. A harp. Estimate: considerable.' },
        tier: { when: 'in a word (the pacing report)', text: 'the Hall' },
        status: { when: 'in the heading, from then on', text: 'the Hall' },
        box: { when: 'painted on the clearance box, from then on', text: 'THE HALL' },
      },
    },
    apprentices: {
      who: 'ui',
      name: { when: 'in the catalogue (opens after five restorations)', text: 'Apprentices' },
      tipName: { when: 'the heading of its tooltip', text: 'Apprentice' },
      desc: { when: 'its description', text: max => `A young apprentice in a flat cap. Takes simple things out of the box (up to ${max} shards) and restores them, slowly and not quite straight; recycles junk. Works on when you’re away.` },
      foot: { when: 'its tooltip’s numbers', text: (have, secs, cost) => `you have ${have} · each takes about ${secs}s over a three-shard teapot\n${cost}` },
      bought: { who: 'tortoise', when: 'when the first is bought, and now and then after', text: 'Lot. An apprentice, in a flat cap. Keen. Glues, mostly straight. Provenance: a nephew.' },
      first: { who: 'narrator', when: 'right after the first apprentice is hired', text: 'An apprentice, in a flat cap, at the end of the bench. It will take the simple things out of the box and mend them, slowly and not quite straight, and recycle the junk. It keeps working while you’re away.' },
      firstMended: { who: 'narrator', when: 'the first piece an apprentice finishes', text: 'Your apprentice has mended something and put it in stock. Not quite straight. The trade doesn’t seem to mind much.' },
    },
  },

  // ---------------------------------------------------------------------------------------------
  // Everything else in the catalogue, cheapest first. A few "do nothing".
  catalogue: {
    bell: {
      who: 'ui',
      name: { when: 'its name in the catalogue', text: 'Bell over the Door' },
      desc: { when: 'its description', text: 'A brass bell on a curl of spring. It rings when a buyer comes in. It rang before, too, in a sense. Does nothing.' },
      bought: { who: 'tortoise', when: 'when it is bought (and in the tooltip once bought)', text: 'Lot 1. A bell, brass, over a door. Rings. Estimate: one ring per collector.' },
    },
    loupe: {
      who: 'ui',
      name: { when: 'its name in the catalogue', text: 'Jeweller’s Loupe' },
      desc: { when: 'its description', text: 'Turn a piece over and read its marks at a glance. Every shard shows a tiny maker’s mark on its top edge, so you can see which way up it goes.' },
      effect: { when: 'what it changes, in its tooltip', text: (now, next) => `turning it over ${now}s → ${next}s · marks on every shard` },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 2. A loupe. Small. Sees everything. Provenance: a jeweller, retired.' },
    },
    touch: {
      who: 'ui',
      name: { when: 'its name in the catalogue', text: '“Please Do Not Touch”' },
      desc: { when: 'its description', text: 'A hand-lettered card for the shelf. Everyone touches it. Does nothing.' },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 3. A card. “Please Do Not Touch.” Touched already. Estimate: futile.' },
      touched: { who: 'tortoise', when: 'the first time the player taps the card on the shelf', text: 'Lot 3. A card. “Please Do Not Touch.” Touched. By you. Estimate: hypocritical.' },
      touchedAgain: { who: 'narrator', when: 'each time after that', text: n => `“Please Do Not Touch.” Touched ${n} times now.` },
    },
    lamp: {
      who: 'ui',
      name: { when: 'its name in the catalogue', text: 'Anglepoise Lamp' },
      desc: { when: 'its description', text: 'A good light over the mat. You can see where each shard goes: it snaps in from further away.' },
      effect: { when: 'what it changes, in its tooltip', text: (now, next) => `shards snap within ${now} → ${next} px · the seams show in the outline` },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 4. A lamp, anglepoise. Bends. Illuminating. Provenance: a dentist.' },
    },
    ledger: {
      who: 'ui',
      name: { when: 'its name in the catalogue', text: 'Dealer’s Price Ledger' },
      desc: { when: 'its description', text: 'Every price the trade has paid, written down in pencil. Each line of stock gets a two-minute price chart, so you can sell near the top.' },
      effect: { when: 'what it changes, in its tooltip', text: 'price charts: none → two minutes of every line' },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 9. A ledger, of prices. Pencil. Smudged. Indispensable.' },
    },
    chamois: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the villas on)', text: 'Chamois Leather' },
      desc: { when: 'its description', text: 'A soft leather for the finish. It slows down as you near the sweet spot, and the shine is worth a little more.' },
      effect: { when: 'what it changes, in its tooltip', text: 'the shine is worth up to +25% → +30% · slows near the line' },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 5. A chamois leather. Soft. Discreet. Knows when to stop.' },
    },
    turntable: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the villas on)', text: 'Turntable' },
      desc: { when: 'its description', text: 'A cake stand that spins. Turn the whole piece instead of every shard: shards come out of the box the right way up far more often.' },
      effect: { when: 'what it changes, in its tooltip', text: (now, next) => `shards the right way up ${now}% → ${next}%` },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 6. A cake stand. Revolves. Cakeless. Provenance: a tea room, closed.' },
    },
    window: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the villas on)', text: 'Window Display' },
      desc: { when: 'its description', text: 'A velvet cushion in the window, and one good piece on it. More buyers come in: every market is a quarter deeper.' },
      effect: { when: 'what it changes, in its tooltip', text: (now, next) => `every market ×${now} → ×${next} deep` },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 7. A cushion, velvet, in a window. Admired from the promenade. Estimate: footfall.' },
    },
    broker: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the villas on)', text: 'The Auctioneer' },
      desc: { when: 'its description', text: 'A retired auctioneer with a gavel and a good voice. Every few seconds he sells the easy part of any stock that is fetching its usual price or better, and keeps going while you are away.' },
      effect: { when: 'what it changes, in its tooltip', text: 'selling while you mend (and while you’re away, at three quarters, not half): no → yes' },
      bought: { who: 'tortoise', when: 'when he is hired', text: 'Lot. An auctioneer, retired, unretiring. Gavel: his own. Voice: carries.' },
      arrives: { who: 'narrator', when: 'right after the auctioneer is hired', text: 'The auctioneer takes a stool by the door. Every few seconds he sells the easy part of anything fetching its usual price or better, and he keeps at it while you’re away.' },
    },
    aspidistra: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the villas on)', text: 'Aspidistra' },
      desc: { when: 'its description', text: 'In a brass pot by the door. It has been in every antiques shop since antiques shops began. Does nothing.' },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 8. An aspidistra. Indestructible. Obligatory. Provenance: every shop, ever.' },
    },
    manual: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the rectory on)', text: 'Apprentice’s Manual' },
      desc: { when: 'its description', text: 'Written by the tortoise, slowly, in longhand. Apprentices take on things in up to five pieces, work faster, and glue straighter.' },
      effect: { when: 'what it changes, in its tooltip', text: (now, next) => `apprentices take up to ${now} → ${next} shards · a quarter faster · straighter` },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 10. A manual, handwritten. Chapter one: patience. Chapter two: more patience.' },
    },
    telescope: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the rectory on)', text: 'Brass Telescope' },
      desc: { when: 'its description', text: 'On the windowsill, pointed at the pier. The Pier Ballroom has been shut for years. Does nothing.' },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 11. A telescope, brass. Pointed at the pier. The ballroom: shut. Estimate: wistful.' },
    },
    sign: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the manor on)', text: 'Gilt Shop Sign' },
      desc: { when: 'its description', text: 'Painted over the door in gold leaf. Good work is talked about: reputation (which brings buyers) climbs half as fast again.' },
      effect: { when: 'what it changes, in its tooltip', text: 'reputation from good work ×1 → ×1.5' },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 12. A sign, gilt. Visible from the bandstand. Provenance: us.' },
      painted: { when: 'painted over the shop, once it is bought', text: 'ANTIQUES & RESTORATIONS' },
    },
    cosy: {
      who: 'ui',
      name: { when: 'its name in the catalogue (from the manor on)', text: 'Tea Cosy' },
      desc: { when: 'its description', text: 'Knitted, for the teapot. Worn by the tortoise. Does nothing.' },
      bought: { who: 'tortoise', when: 'when it is bought', text: 'Lot 13. A tea cosy. Knitted. Worn as a hat. Condition: snug.' },
    },
    // the catalogue's own words
    odd: { who: 'ui', when: 'in the tooltip of the things that do nothing, after the price', text: 'does very little' },
    bought: { who: 'ui', when: 'the tooltip of something already bought', text: 'Bought' },
    boughtOdd: { who: 'ui', when: 'the tooltip of something already bought that does nothing', text: 'Bought · did very little' },
    empty: { who: 'ui', when: 'the catalogue has nothing to show yet', text: 'Nothing yet. Keep judging, keep mending.' },
  },

  // ---------------------------------------------------------------------------------------------
  market: {
    title: { who: 'ui', when: 'the heading of the market panel (it opens once there is something to sell)', text: 'The Pearlwick Trade' },
    goods: {
      who: 'ui', when: 'the lines of stock the trade buys, in the order they open: oddments from recycling, then one per kind of restored piece',
      oddments: 'Oddments', bricabrac: 'Bric-à-brac', china: 'Fine China', silver: 'Silver & Brass', clocks: 'Clocks', glass: 'Glassware', objets: "Objets d'Art",
    },
    sold: { who: 'ui', when: 'the note after a sale, before the amount', text: 'Sold' },
    soldLot: { who: 'tortoise', when: 'now and then, after a sale', text: (good, n, unit, got) => `Lot. ${good}, ${n} ${unit}. Sold. ${got}. Wrapped in newspaper.` },
    auctioneer: {
      who: 'ui',
      note: { when: 'under the market, once the auctioneer is hired', text: 'The auctioneer sells the easy part of anything fetching its usual price or better.' },
      sold: { when: 'the market’s note each time the auctioneer sells', text: (n, unit, good, got) => `🔨 The auctioneer sold ${n} ${unit} of ${good} · ${got}` },
    },
  },

  // ---------------------------------------------------------------------------------------------
  // Each event: its name (the alert's title), the announcement, and the tortoise's lot.
  events: {
    collector: {
      name: { who: 'ui', when: 'a famous collector comes to town (one line of stock sells high)', text: 'A famous collector in town' },
      announce: { who: 'narrator', when: 'the announcement', text: good => `Word on the promenade: a famous collector is in Pearlwick, buying ${good}. It fetches 1.8 times the usual price for 45 seconds. Sell.` },
      quote: { who: 'tortoise', when: 'the tortoise’s lot, under the announcement', text: 'Lot. A famous collector. Monocled. Solvent. Estimate: high.' },
      label: { who: 'ui', when: 'beside that line in the market, while it lasts', text: '▲ collector' },
    },
    dealer: {
      name: { who: 'ui', when: 'a dealer dumps stock on the trade (one line sells low; from the villas on)', text: 'A dealer clearing stock' },
      announce: { who: 'narrator', when: 'the announcement', text: good => `A dealer from out of town is dumping ${good} on the trade. The price is down to about half for 45 seconds. Hold yours.` },
      quote: { who: 'tortoise', when: 'the tortoise’s lot', text: 'Lot. A dealer, in a hurry. Stock: excessive. Outlook: patience.' },
      label: { who: 'ui', when: 'beside that line in the market, while it lasts', text: '▼ glut' },
    },
    grand: {
      name: { who: 'ui', when: 'a grand house clearance: three fine things at once (after a few restorations)', text: 'A grand house clearance' },
      first: {
        announce: { who: 'narrator', when: 'the announcement, the first time', text: 'The old harbourmaster’s house up the coast at Tanglewake has been cleared at last. Three fine things come down in one box, a cut above the usual.' },
        quote: { who: 'tortoise', when: 'the tortoise’s lot, the first time', text: 'Lot. Three items, fine. Smell faintly of the sea. Provenance: a harbourmaster.' },
      },
      later: {
        announce: { who: 'narrator', when: 'the announcement, every time after', text: 'A house on the cliffs has been cleared. Three fine things arrive in one box, a cut above the usual.' },
        quote: { who: 'tortoise', when: 'the tortoise’s lot, every time after', text: 'Lot. Three items, fine. Provenance: the cliffs.' },
      },
    },
    mist: {
      name: { who: 'ui', when: 'a sea mist (the glue won’t take)', text: 'Sea mist' },
      announce: { who: 'narrator', when: 'the announcement', text: 'A sea mist rolls up the promenade. The glue won’t take: shards have to go in closer to snap, and the apprentices work slowly, for 40 seconds.' },
      quote: { who: 'tortoise', when: 'the tortoise’s lot', text: 'Lot. A sea mist. Damp. Glue: reluctant. Estimate: patience.' },
    },
    rain: {
      name: { who: 'ui', when: 'rain (boxes come faster)', text: 'Rain on the promenade' },
      announce: { who: 'narrator', when: 'the announcement', text: 'Everybody clears their attic when it rains: boxes come twice as fast, for 35 seconds.' },
      quote: { who: 'tortoise', when: 'the tortoise’s lot', text: 'Lot. Rain. Persistent. Attics: emptied.' },
    },
    scrapman: {
      name: { who: 'ui', when: 'the scrap man comes by (oddments sell high)', text: 'The scrap man' },
      announce: { who: 'narrator', when: 'the announcement', text: 'The scrap man’s cart is on the promenade and he’s paying double for oddments, for 40 seconds. Sell the boxes now.' },
      quote: { who: 'tortoise', when: 'the tortoise’s lot', text: 'Lot. A scrap man, with cart. Pays double. Asks no questions.' },
      label: { who: 'ui', when: 'beside oddments in the market, while it lasts', text: '▲ scrap man' },
    },
  },

  // ---------------------------------------------------------------------------------------------
  // The Pier Ballroom's great mirror.
  finale: {
    notYet: { who: 'ui', when: 'under the meter, once a quarter of a million is taken but the Hall isn’t cleared yet', text: 'A quarter of a million! But the finest things, and a certain set of keys, are in the Hall. Clear it.' },
    meterHint: { who: 'ui', when: 'in the meter’s tooltip, until the Hall is cleared', text: 'the finest things come from the Hall' },
    ready: { who: 'narrator', when: 'a quarter of a million taken, and the Hall cleared', text: 'A quarter of a million dollars. And in the Hall’s last box, wrapped in a duster: the keys to the Pier Ballroom. Press “Open the Pier Ballroom” when you’re ready.' },
    readyNote: { who: 'ui', when: 'under the meter, from then on', text: 'A quarter of a million. And the keys to the Pier Ballroom have come with the Hall’s last box…' },
    button: { who: 'ui', when: 'the button under the meter that starts the finale', text: 'Open the Pier Ballroom' },
    opened: { who: 'tortoise', when: 'the finale begins', text: 'Lot 1. A mirror. The Pier Ballroom’s own. Fourteen pieces. Provenance: the storm of ’09.' },
    alert: {
      who: 'ui', when: 'the notice that opens the finale',
      title: 'The Pier Ballroom',
      body: { who: 'narrator', text: 'The town has sent round the keys to the Pier Ballroom. Its great mirror came down in the storm years ago and has lain in a crate since: fourteen pieces, and nobody would touch it. Fit them, the right way up. Then the lightest of polishes, and no more.' },
      ok: { when: 'its button', text: 'Begin' },
    },
    status: { who: 'ui', when: 'in the heading, during the finale', text: 'the Pier Ballroom' },
    bench: { who: 'ui', when: 'the name on the bench, during the finale', text: 'the ballroom mirror' },
    mirror: {
      who: 'ui', when: 'the great mirror’s marks (it is never turned over, so these are not shown at present)',
      maker: 'unknown, Venice', era: 'Regency', rarity: 'unique',
    },
    whole: { who: 'narrator', when: 'the last shard of the mirror goes in', text: 'Whole. Every seam in gold. Now the lightest of polishes, and no more.' },
    done: { who: 'ui', when: 'the button that finishes the mirror', text: 'Done: hang it' },
  },

  // ---------------------------------------------------------------------------------------------
  ending: {
    said: { who: 'tortoise', when: 'the mirror is hung', text: 'Lot 1. A mirror. Whole. Condition: reflective. Provenance: Pearlwick.' },
    // the ending page, top to bottom
    heading: { who: 'ui', when: 'the ending page’s title', text: 'Pearlwick · the promenade' },
    whole: { who: 'narrator', when: 'the ending page, first paragraph', text: 'Fourteen pieces, and the last one goes in with a click you feel in your shell. The tortoise steps back. The great mirror of the Pier Ballroom is whole again, gold in every seam, and for the first time in years the ballroom can see itself.' },
    lot: { who: 'narrator', when: 'the ending page, set large', text: 'LOT 1 · A MIRROR · WHOLE · PROVENANCE: PEARLWICK' },
    dance: { who: 'narrator', when: 'the ending page, the dance', text: 'They rehang it that same evening. The band remembers the old tunes. Mrs Fennimore dances with the Colonel; the Misses Pell dance with each other; the very quiet man dances, very quietly, with nobody, and seems content. Everybody who ever bought a teapot from the shop is there, and every one of them, sooner or later, touches the mirror, though there is a card beside it that asks them not to.' },
    rhyme: { who: 'tortoise', when: 'the ending page, the tortoise’s last lot', text: '“Lot 1. A mirror. Whole. Condition: reflective. Estimate: beyond. Provenance: Pearlwick.”' },
    string: { who: 'narrator', when: 'the ending page, last paragraph', text: 'Somebody asks whether the reel of string on the shop windowsill is for sale. It is not.' },
    stats: { who: 'ui', when: 'the ending page: how it went', text: (time, restored, recycled, taken, grade) => `${time} on the promenade · ${restored} pieces restored · ${recycled} recycled · ${taken} taken · the mirror at ${grade}%` },
    again: { who: 'ui', when: 'the ending page’s button, to carry on', text: 'Keep restoring' },
    card: {
      who: 'ui', when: 'the town’s line on the coast road’s record of endings',
      time: time => `⏱ ${time}`, taken: taken => `💰 ${taken} taken`, restored: n => `🏺 ${n} restored`, mirror: grade => `🪞 the mirror at ${grade}%`,
    },
    status: { who: 'ui', when: 'in the heading, on the ending page', text: 'the ballroom, reopened' },
    bench: { who: 'ui', when: 'the name on the bench, on the ending page', text: 'the great mirror' },
    hint: { who: 'ui', when: 'where the buttons were, on the ending page', text: 'The ballroom is open.' },
    resumed: { who: 'narrator', when: 'coming back to the game on the ending page', text: 'The ballroom is open on Saturdays now. The tortoise goes, and does not dance, and enjoys it enormously.' },
  },

  // ---------------------------------------------------------------------------------------------
  after: {
    reopened: { who: 'tortoise', when: 'the player presses “Keep restoring”', text: 'Lot. A shop, reopened. Boxes: arriving. Teapots: chipped, as ever. Estimate: more of the same, gladly.' },
    status: { who: 'ui', when: 'in the heading, from then on', text: 'open, and the ballroom too' },
  },

  // ---------------------------------------------------------------------------------------------
  away: {
    quote: { who: 'tortoise', when: 'under the welcome-back note, when the player comes back while in this town', text: 'Lot. A shop, shut. Apprentices: diligent. Estimate: modest.' },
    note: { who: 'narrator', when: 'coming back after time away, if the apprentices mended anything (it joins the other towns’ notes)', text: (appr, pieces, auctioneer, got) => `Pearlwick: your ${appr} apprentice${appr > 1 ? 's' : ''} mended ${pieces} small thing${pieces > 1 ? 's' : ''}, and the trade bought them${auctioneer ? ' through the auctioneer' : ''}: ${got}.` },
    back: { who: 'tortoise', when: 'every time the game is opened again on the shop (after the first visit)', text: 'Lot. A shop. Open. Boxes: waiting. Proprietor: present, eventually.' },
  },

  // ---------------------------------------------------------------------------------------------
  interface: {
    shopButton: { who: 'ui', when: 'the button at the top of the screen that opens this town’s catalogue', text: 'Catalogue' },
    heading: { who: 'ui', when: 'the window’s heading, before the current house', text: 'the promenade' },
    stage: { who: 'ui', when: 'read aloud by screen readers for the shop scene', text: 'The shop on Pearlwick promenade. Tap the object on the bench to turn it over, then Restore or Recycle. Drag shards into the outline; tap a shard to turn it. Hold on the mended piece to polish, and stop in time. Keyboard: Space takes, turns over or places; R restores, X recycles; arrow keys pick and turn a shard; hold Space to polish, D when done.' },
    // the status row under the scene
    status: {
      who: 'ui',
      bench: { when: 'the bench, before anything is on it', text: 'the bench' },
      clear: { when: 'the bench, when nothing is on it', text: 'the bench is clear' },
      next: { when: 'beside it, when the box has something in it', text: 'next from the box' },
      waiting: { when: 'beside it, when the box is empty', text: 'waiting for the carter' },
      turning: { when: 'beside the thing, while it is being turned over', text: 'turning it over…' },
      unseen: { when: 'beside the thing, before it is turned over', text: 'not yet appraised' },
      notForSale: { when: 'beside the reel of string', text: 'not for sale' },
      judged: { when: 'beside the thing, once turned over', text: (est, scrap) => `est ~${est} · scrap ~${scrap}` },
      fitting: { when: 'beside the thing, while fitting shards', text: (fitted, of, grade) => `${fitted}/${of} fitted · grade ${grade}%` },
      grade: { when: 'beside the thing, while polishing', text: grade => `grade ${grade}%` },
      patina: { when: 'the polishing gauge’s label', text: 'patina' },
      gauge: {
        when: 'the polishing gauge’s word, as the polish goes on',
        dull: 'dull', gleaming: 'gleaming', justSo: 'just so', tooMuch: 'too much', stripped: 'stripped!',
        idle: { when: 'the polishing gauge, when nothing is being polished', text: '—' },
      },
      box: { when: 'after the number of things in the clearance box', text: 'in the box' },
      apprentice: { when: 'after the number of apprentices: one', text: 'apprentice' },
      apprentices: { when: 'after the number of apprentices: more than one', text: 'apprentices' },
      repute: { when: 'before the stars for reputation', text: 'repute' },
    },
    meter: { who: 'ui', when: 'the meter at the bottom: the goal', text: (earned, goal) => `A quarter of a million dollars: ${earned} of ${goal} taken` },
    // tooltips on the status row and the meter
    tips: {
      who: 'ui',
      bench: {
        name: { when: 'the bench’s tooltip', text: 'On the bench' },
        desc: { when: 'its description', text: 'One thing at a time. Turn it over to read its marks; restore it (slow, valuable) or recycle it for its materials (instant, modest). Restoring means fitting the shards, then a light polish.' },
        empty: { when: 'its numbers, when the bench is clear', text: n => `${n} in the box` },
        fitting: { when: 'its numbers, while fitting shards', text: (fitted, of, grade, cost, snap) => `${fitted} of ${of} shards fitted · grade ${grade}%\na wrong fit costs ${cost}% grade · shards snap within ${snap} px` },
        judged: { when: 'its numbers, once the thing is turned over', text: (maker, era, rarity, units, unit, good, est, scrap, scrapValue) => `${maker} · ${era} · ${rarity}\nrestored: about ${units} ${unit} of ${good} (~${est})\nrecycled: ${scrap} boxes of oddments (~${scrapValue})` },
        unseen: { when: 'its numbers, before the thing is turned over', text: 'not appraised yet: turn it over' },
      },
      gauge: {
        name: { when: 'the polishing gauge’s tooltip', text: 'Patina' },
        desc: { when: 'its description', text: 'Polishing raises the shine (worth up to a quarter more), faster the longer you hold. Past the line it strips the patina, and an old thing without its patina is worth half. Stop at the line.' },
        polishing: { when: 'its numbers, while polishing', text: (shine, patina, mult) => `shine ${shine}% · patina ${patina}% · value ×${mult}` },
        idle: { when: 'its numbers, otherwise', text: 'nothing to polish' },
      },
      box: {
        name: { when: 'the clearance box’s tooltip', text: 'The clearance box' },
        desc: { when: 'its description', text: 'House clearances arrive here, one thing at a time. Contacts bring them sooner; grander houses bring finer things.' },
        foot: { when: 'its numbers', text: (every, room) => `one every ${every}s · room for ${room}` },
      },
      apprentices: {
        name: { when: 'the apprentices’ tooltip', text: 'Apprentices' },
        desc: { when: 'its description', text: max => `They take the simple things out of the box (up to ${max} shards), and restore them slowly and not quite straight. Junk they recycle. They keep working when the shop is shut.` },
        foot: { when: 'its numbers', text: (n, made) => `${n} apprentices · ${made} pieces restored so far` },
      },
      repute: {
        name: { when: 'the reputation tooltip', text: 'Reputation' },
        desc: { when: 'its description', text: 'Good restorations get talked about on the promenade. Reputation brings buyers: every market is deeper, so prices sag less when you sell. Over-polished or crooked work lowers it.' },
        foot: { when: 'its numbers', text: (rep, mult) => `${rep} of 100 · markets ×${mult} deeper` },
      },
      meter: {
        name: { when: 'the meter’s tooltip', text: 'A quarter of a million dollars' },
        desc: { when: 'its description', text: 'Every dollar the shop has taken. The tortoise has promised itself a quarter of a million, and then something rather grander than a teapot.' },
        foot: { when: 'its numbers', text: (earned, goal) => `${earned} of ${goal}` },
      },
    },
    // the row of buttons under the scene
    buttons: {
      who: 'ui',
      next: { when: 'the bench is clear', text: 'Next from the box' },
      empty: { when: 'the bench is clear and the box is empty', text: 'The box is empty: the carter is on his way.' },
      turning: { when: 'while a thing is being turned over', text: 'Turning it over…' },
      turnOver: { when: 'a thing on the bench, not yet turned over', text: 'Turn it over' },
      keep: { when: 'the reel of string is on the bench', text: 'Keep it' },
      restore: { when: 'a thing on the bench, before it is turned over', text: 'Restore' },
      restoreFor: { when: 'a thing on the bench, once turned over: what restoring it should fetch', text: est => `Restore · ~${est}` },
      recycle: { when: 'a thing on the bench: what recycling it gives', text: n => `Recycle · ${n} boxes` },
      prevShard: { when: 'fitting with the keyboard: choose the previous shard', text: '◂ Shard' },
      nextShard: { when: 'fitting with the keyboard: choose the next shard', text: 'Shard ▸' },
      turn: { when: 'fitting with the keyboard: turn the shard', text: 'Turn ↻' },
      place: { when: 'fitting with the keyboard: put the shard in its place', text: 'Place' },
      dragTouch: { when: 'fitting, on a touch screen', text: 'Drag each shard into the outline. Tap a shard to turn it.' },
      dragMouse: { when: 'fitting, with a mouse', text: 'Drag each shard into the outline. Click (or right-click while dragging, or scroll) to turn it.' },
      polish: { when: 'a mended piece, ready to polish', text: 'Polish (hold)' },
      done: { when: 'beside “Polish (hold)”: finish the piece', text: 'Done' },
      doneFor: { when: 'the same button, while polishing: how much stock it will make', text: (n, unit) => `Done · ${n} ${unit}` },
    },
    // words drawn in the scene itself
    scene: {
      who: 'ui',
      waiting: { when: 'on the bench, when the box is empty', text: 'waiting for the carter…' },
      tapBox: { when: 'on the bench, when it is clear', text: 'tap the box for the next thing' },
      tapBroken: { when: 'under a broken thing, before it is turned over', text: n => `in ${n} pieces · tap to turn it over` },
      tap: { when: 'under a whole thing, before it is turned over', text: 'tap to turn it over' },
      tooMuch: { when: 'under the piece, polishing too far', text: 'too much! the patina is going' },
      polishing: { when: 'under the piece, while polishing', text: 'polishing…' },
      hold: { when: 'under the piece, before polishing', text: 'hold to polish · stop at the line' },
      recycled: { when: 'floats up when something is recycled', text: n => `+${n} boxes of oddments` },
      misfit: { when: 'floats up when a shard is glued wrong', text: pct => `re-glued −${pct}%` },
      shelved: { when: 'floats up when a piece goes into stock', text: (n, unit, good) => `+${n} ${unit} of ${good}` },
      auction: { when: 'the bill on the door, once the auctioneer is hired (two lines)', text: ['AUCTION', 'DAILY'] },
      // the lot ticket beside a thing once it is turned over
      ticket: {
        lot: { when: 'the lot ticket: its first line', text: n => `LOT ${n}` },
        reproduction: { when: 'the lot ticket, for a fake', text: 'REPRODUCTION' },
        plate: { when: 'the lot ticket, for silver plate', text: 'silver plate' },
        cond: { when: 'the lot ticket: condition', text: pct => `cond. ${pct}%` },
        est: { when: 'the lot ticket: what restoring should fetch', text: est => `est ~${est}` },
        scrap: { when: 'the lot ticket: what recycling should fetch', text: scrap => `scrap ~${scrap}` },
        string: { when: 'the lot ticket for the reel of string, line by line', text: ['LOT 0', 'string, reel', 'unopened', 'very good', 'not for sale'] },
      },
      // marks on the underside, when a thing is turned over (with its maker and era)
      underside: {
        reproduction: { when: 'stamped underneath a fake', text: 'REPRO' },
        plate: { when: 'stamped underneath silver plate', text: 'E.P.N.S.' },
      },
    },
  },
};
