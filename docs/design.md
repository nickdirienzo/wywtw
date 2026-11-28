# Wilt Your Way to Wealth: design

> Find value in forgotten things. Help good things grow.

This document follows the creative direction revision (the travelling tinkerer). That revision
supersedes the fictional-computer direction. `docs/revision-audit.md` records what was kept, removed
and adapted.

## The idea

A cozy incremental game about finding value in forgotten things and helping small communities
prosper.

- **The player is a travelling tinkerer.** They visit small coastal towns and work alongside local
  characters, helping their salvage and restoration businesses grow.
- **It's an anti-tycoon game.** It keeps the satisfactions of wealth accumulation, optimisation,
  automation and business growth. But the player isn't building a monopoly or acquiring businesses.
  They help independent businesses and local economies thrive.
- **The point shows through play, not preaching.** Each business keeps its own money. Arrangements
  between businesses pay both sides. The tinkerer's success is a coast that doesn't need them.
- **The title.** *Wilt Your Way to Wealth* begins as the flower's slogan in Lowmarsh. It widens as
  the player helps other communities.

## The player

A travelling tinkerer: someone who likes working with their hands, solving problems and helping
people. Not an investor, owner, consultant or tycoon.

- **Undecided:** their appearance, identity, backstory and personal finances. The game refers to
  them as "you" and shows nothing more.
- **What grows:** their progress comes through experience, relationships, tools, knowledge and
  access to new places. For now, that's the towns on the road and the letters they've received. What
  the tinkerer carries between towns is an open question.

## One world, one coast

The towns are real places in one world, joined by the coast road. The player travels between them.
The interface is a title, the road and a few plain controls. There's no operating system, no
desktop, no applications.

| Town | Business | Proprietor | The hands-on part | What it sells |
|---|---|---|---|---|
| **Lowmarsh** (Tumble Hill) | kite recycling | the flower | **Scrub**: drag the mud off runaway kites, under a speed limit, without tearing them | paper, string, silk, bamboo, ripstop, gold thread |
| **Tanglewake** (the harbour) | salvage fishing | the heron | **Hold and release**: cast at glints, reel while managing line tension | sea glass, rubber, iron, copper, brass, pearls |
| Tinspar (the Works) | machine dismantling | the mole | **Sequence**: take machines apart in the right order; mind what rests on what | tin, iron, gears & springs, brass, clockwork, copper wire, steam fittings |
| Pearlwick (the promenade) | antique restoration | the tortoise | **Judge and fit**: appraise, restore or recycle, fit the shards, stop polishing in time | oddments, bric-à-brac, china, silver & brass, clocks, glassware, objets d'art |
| Wrack Cove (the reef) | reef building | the crab | **Place and settle**: sink things on purpose and let life grow over them | mussels, lobsters, sponges, urchins, coral, pearls |

Lowmarsh and Tanglewake are the reviewed towns. **Tinspar, Pearlwick and Wrack Cove are provisional**:
prototyped under the previous direction and brought onto the coast road with their mechanics and
economies intact. Their names (Wrack Cove especially), characters, voices, text and art await the
editorial and art passes. Each was built as a standalone game, so each has its own scale of money.

Every town has:

- a satisfying hands-on activity;
- local supply and demand (the shared commodity market);
- inventory, upgrades and economic progression;
- optional automation;
- its own characters and story;
- a local conclusion;
- play after it.

You can play hands-on or focus on the economy.

### One economy, many ways to work

Every business has the same money side, Lowmarsh's:

- **Bulk materials** go into an inventory and sell on the town's own market (`createMarket` in
  `src/core/market.mjs`). The business is its only seller: each sale sags the price, it climbs back
  with time, and fair value drifts. Producing more doesn't always mean earning more.
- **A broker** (the magpie, the gull) sells the easy part of anything at or above its usual price.
- **A "more buyers" line** (Advertise, Auction Lots) deepens the market.
- **Rumours and gluts** move a single material's price.
- **Time away** sells what was made, at half the usual price or three quarters through the broker.

Shared pieces are in `src/core/exchange.mjs`. A shared money side also means the towns' goods are
comparable, which is what lets them trade.

### One currency, one table of values

- **Dollars everywhere.** Pearlwick no longer counts in guineas.
- **`src/goods.mjs`** holds every material's underlying value, once: iron $0.80/lb, brass $4/lb,
  copper $6/lb, pearls $500, string $1.50/yd, kelp $0.60/strand, and so on. Each town's market is
  built from it: a town sells a good in its own unit (a 10 lb bar of iron, a 2.5 lb coil of copper,
  a 20 lb brass fitting) at a local price that stays within 0.8–1.25 of the coast's, and says why
  (Tanglewake's forge-cleaned iron is a little dear; its river pearls are a little cheaper than the
  reef's). `tests/goods.test.mjs` holds every town to the table.
- **Shared materials today:** iron, brass and copper (Tanglewake and Tinspar), pearls (Tanglewake
  and Wrack Cove). Pearlwick's "silver & brass" is antiques, worth far more than their metal.
- **Scale isn't standardised.** Businesses earn what their goods and volumes earn:

| Business | Its milestone | Why that size |
|---|---|---|
| the flower's kite recycling | $1M | the original's numbers, kept |
| the heron's salvage auction | $3M (was $100M) | a harbour of bicycles, bells and anchors sold at auction: bigger than a hill of kites |
| the mole's Works | $400k | a works rebuilding from a yard nobody could clear; for review |
| the tortoise's shop | $250,000 (was guineas) | one small shop, high-value pieces, few of them |
| the crab's reef | 18 fathoms to the surface | not money: an island (it earns ~$2.7M of rent on the way) |

## Wealth and ownership

- **Each business has its own finances.** The Lowmarsh business's money is the flower's ("Seven
  figures for the flower"). Tanglewake's is the heron's ("Seven figures for the heron").
- **The player helps decide and grow, but owns nothing.**
- **No shared wallet, no player fortune, no leaderboard.**
- **Number-go-up stays,** inside each business.

## Progression: travel is the prestige

- When the player helps a business reach a milestone, a new opportunity opens elsewhere along the
  coast.
- **This milestone:** the flower's seminar ends with the Tremendous. At the back of the seminar,
  someone tall in waders takes notes. Once the ending has been read, a letter arrives from the heron
  in Tanglewake, and Tanglewake appears on the road.
- **What the new town brings:** a new place, new characters, a different mechanic, a new economy.
- **Nothing resets:**
  - previously visited towns stay on the road;
  - established businesses keep running on their automation while the player is elsewhere;
  - the flower's hill goes on after "Same again next year?";
  - the heron's harbour goes on after "Keep fishing";
  - and so on down the coast: the heron's engine was Tinspar's (the Works writes back), Tinspar's
    clockmaker friend is on Pearlwick's promenade, and the tortoise knows a crab who wants the things
    nobody can mend.
- **Benefits from earlier accomplishments** come through relationships, not multipliers. For now
  that means the arrangements below. What else the tinkerer carries (tools, know-how, a reputation)
  is left to deliberate design.

## Interconnection: the foundations

Each local economy is learned alone first. Relationships between businesses come later, one at a
time, through letters, as opportunities the player recognises. There is no regional market to
manage.

Five arrangements exist (`src/links.mjs`). Each is proposed by a letter when it would make sense. It's
optional, it can be stopped or restarted from Letters, and it pays both sides:

| Arrangement | Offered when | Goods → | Money ← | While supplied |
|---|---|---|---|---|
| **String for the line** | the heron has a jetty and some income | the flower's string → Tanglewake (0.4 yd/s × line level) | the heron pays the flower the Exchange's fair price for string (a new buyer; no price sag) | the heron's line is 25% stronger |
| **Kelp for the worms** | kelp piles up on the pier and the flower has worms | Tanglewake's kelp → Lowmarsh (0.04 strand/s per worm) | the flower pays the heron 0.6 a strand (kelp had no other buyer) | the flower's earthworms clean 1.5× as fast |
| **Springs for the reels** | Tinspar has stripped 8 machines | Tinspar's gears & springs → Tanglewake (0.8 piece/s) | the heron pays Tinspar's fair price | the heron's reels wind 1.2× as fast |
| **Brass for the hinges** | Pearlwick has an apprentice and Tinspar has brass | Tinspar's brass → Pearlwick (0.05 lb/s per apprentice, +1) | the tortoise pays Tinspar's fair price | Pearlwick's apprentices mend 1.3× as fast |
| **Oddments for the reef** | the crab has sunk 6 things and Pearlwick has recycled 10 | Pearlwick's oddments → Wrack Cove (0.25 box/s) | the crab pays Pearlwick's fair price (oddments barely sell) | life grows over the reef 1.25× as fast |

The later arrangements mostly give a new town an early buyer (Tinspar) or a modest boost from an
established neighbour. They carry little money next to each business's income.

- **Separate tills.** Money moves between the two businesses' own tills. Neither business owns
  anything of the other's.
- **Supply and payment.** A business that runs out of goods, or can't pay, pauses the arrangement.
  Its effect lasts while up to a minute of supply is in hand.
- **Time away.** Arrangements wait while the player is away (only each town's own offline rules
  run).
- **Where this could go later,** within the world rather than as computer applications: a regional
  exchange, consolidated correspondence, contracts, trade automation, festivals and shortages that
  create demand.

## Letters and the story

- **Letters carry the connections:** each town's invitation, the five proposals, and a postcard from
  the flower after the heron's engine comes up, which asks for nothing. Some content exists for
  delight.
- **Delivery:** they arrive at a quiet moment, never over a town's ending. They're kept under
  Letters, which also lists the arrangements.
- **Text:** `src/text/letters.mjs`.
- **The theme is interconnectedness:** one business's discard is another's resource, and one
  business's success creates another's opportunity.
- **The ending is still undecided.** Tentatively: a thriving network of independent businesses that
  sustain themselves without the tinkerer. After the credits, the world goes on.

## Characters

- **Who lives here:** anthropomorphic plants, animals and other fantastical characters, each with
  their own ambitions, abilities, shortcomings, businesses and relationships. They are participants,
  not people waiting to be rescued.
- **The flower** (Lowmarsh) runs a seminar called Wilt Your Way to Wealth and speaks in rhyming
  couplets.
- **The heron** (Tanglewake) speaks like a shipping forecast. It wears a pink lanyard it never
  mentions: from the flower's seminar.
- **The Lowmarsh Kite Club** fly their kites at the hill on purpose, and capsize at Tanglewake's
  regatta.
- **Tinspar Works' foreman** (the mole) writes the bottles that wash up in Tanglewake, and the river
  brings Tinspar's machines down to the harbour.
- **The tortoise** (Pearlwick) restores antiques on the promenade.
- **The crab** (Wrack Cove) is an estate agent who sinks things to build a reef.
- The provisional towns' characters still speak in their prototype gimmicks (numbered steps, auction
  lots, property listings). Their voices are due an editorial pass.

## Art direction

**Elizabeth is the art director** and has final authority over the visual identity, atmosphere,
character design and presentation.

- **Kept:** 1-bit-inspired pixel art, limited palettes, dithering, expressive sprites,
  anthropomorphic characters, tactile animation, sound.
- **Removed:** the requirement to imitate a vintage Macintosh. There's no operating-system chrome.
- **The current interface is a prototype for review, not a convention.** It has:
  - a title;
  - the coast road with a small marker per town;
  - plain controls (the business's catalogue, Letters, Sound, Save, About);
  - each town's panel with a plain heading (no striped title bars);
  - the catalogue as a modal over the scene;
  - a moment on the road between towns;
  - letters on lined paper.

  Its CSS is marked PROVISIONAL in `src/style.css`.
- **Each town** keeps its palette (Blessing for Lowmarsh; navy and sea-foam for Tanglewake).
- **All art is provisional:** the road markers, the heron, the letters' look.

## Writing

All current dialogue, flavour text and interface copy is provisional and needs a human editorial
pass.

- **Principles:** natural, concise language; distinct voices without giving everyone a gimmick; few
  puns; humour from characters and situations; room for understatement.
- **Where the text lives:**
  - `src/towns/lowmarsh/text.mjs` and `src/towns/tanglewake/text.mjs`: log lines, purchase lines,
    event texts, growth lines;
  - `src/text/letters.mjs`: letters;
  - the endings: `index.html` (`section#ending`, `section#tw-ending`).
- **Not yet extracted:** one-off lines inside each `page.mjs` (`say(...)`) and upgrade descriptions
  (each `economy.mjs`). They are next.
- **New copy in this revision** is limited to what the structure needs: four letters, the travel
  line, arrangement descriptions, and panel headings that name each business and its proprietor.

## Economic balance: changes in this revision

- **One currency and one table of values** (above). Tanglewake was rescaled by ×0.03: every price,
  cost and its goal ($100M → $3M), so its curve is unchanged; its metal prices then moved to the
  table's (iron −2%, copper +4%, brass −1%; pearls exact). Over 16 seeds its sim time went from a
  mean of 106.4 to 108.6 minutes. Lowmarsh, Tinspar, Pearlwick and Wrack Cove kept their prices
  exactly (the golden test still passes); their sims are unchanged. The arrangements matter a
  little more to the heron now: the flower's string costs it about $50k of $3M.
- **The chandler's line** is a good too: cheap cotton at 12¢ a yard, against braided kite string
  at $1.50.

- **Lowmarsh:** unchanged. The golden test still reproduces the original's sim line for line.
- **Tanglewake:**
  - Still self-contained: it starts from $0 and needs nothing from Lowmarsh.
  - The early prices were halved in the previous revision, once it no longer had Lowmarsh's money.
  - Line strength now reads an optional boost (`S.boost.line`) that the string arrangement sets.
- **Pearlwick in the background:** when its box fills with pieces too hard for the apprentices, the
  oldest goes for oddments, so the clearances keep coming while the player is elsewhere.
- **Tanglewake's reels** read an optional boost (`S.boost.reel`, springs); Pearlwick's apprentices and
  the cove's growth read `S.boost.appr` and `S.boost.growth`.
- **The arrangements** are small next to each business's income (about $6k of kelp money to the
  heron and $9k of string money to the flower over a full Tanglewake playthrough). Their value is in
  the effects. Across seeds they shift Tanglewake's time by −13 to +19 minutes, which is ordinary
  seed variation. The sim's bot never snaps a line, so stronger line doesn't help it; people will
  feel it more. **Open question:** should arrangements carry more money, or stay about the effects?

## Pacing (seeded sims, an efficient bot; people take longer)

| | sim minutes | scale |
|---|---|---|
| Lowmarsh | ~79 | $1M (the original's numbers) |
| Tanglewake, alone | ~110 (seeds 11–14; 97–114 over 16 seeds) | $3M |
| Tinspar | ~80–90 | $400k |
| Pearlwick | ~69–76 | $250,000 |
| Wrack Cove | ~69–73 | 18 fathoms; ~$2.7M earned on the way |
| the whole coast, with arrangements | ~6.9–7.8 h (seeds 7–9) | |

`node sim/pace.mjs` prints this table (each town on seeds 11–14, the coast on seeds 7–9, what each
arrangement paid): run it before and after a balance change. `npm run sim` plays all five towns on the world model (`--two` for the first two, `--no-links` to
compare without arrangements). Each town also has its own sim (`node sim/<town>.mjs`).

## Code

- **`src/towns.mjs`:** the towns (business, proprietor, economy, milestone, what it opens, background
  rule). Headless.
- **`src/world.mjs`:** the player's journey:
  - known towns and where they are;
  - milestones, letters, arrangements;
  - every business's state;
  - background ticks and offline catch-up;
  - saves.

  Headless.
- **`src/links.mjs`:** the five arrangements.
- **`src/text/letters.mjs`:** the letters.
- **`src/app.mjs`:** the shell (the road, travel, letters, catalogue modal, saving, audio, the frame
  loop). `src/pages.mjs`: each town's page, music and marker. `src/ui/markers.mjs`: road markers.
  Lowmarsh's and Tanglewake's panels are written into `index.html`; the provisional towns' pages
  build their own (`built: true`): the shell gives each a heading, an empty body and a catalogue.
- **`src/towns/<town>/`:** a town's economy (rules, no DOM), page, music, text and art. Towns stay
  independently testable; they share only `src/core/` and the vendored kit.
- `docs/town-contract.md` says what a town must provide.

### Saves

One save under `wywtw:save` (`v: 3`): `at`, `known`, `milestones`, `letters`, `links`, `towns` (each
business's own state, including its own `cash`). Nobody has played a public build yet, so earlier
development save formats aren't migrated. The one older save it reads is Incremendle's original
game, which becomes Lowmarsh (a finished hill opens the road).

## Tests

- **`npm test`:**
  - the golden Lowmarsh sim;
  - Tanglewake pacing on three seeds;
  - both towns back to back, then the whole coast (every town from $0, every arrangement trading);
  - each provisional town's own rules and pacing;
  - the world (fresh state, the milestone letter, travel and progress, separate money, background
    and offline, both arrangements, pausing, the postcard, saves, the original game's save).
- **`npm run check`** (browser):
  - the milestone path: Lowmarsh → scratch → conclusion → the heron's letter → travel → fish →
    travel back (the hill kept working) → an arrangement → reload;
  - the heron's conclusion and postcard;
  - offline catch-up;
  - music sounding;
  - touch reeling and travel on a tablet;
  - phone layout;
  - Tinspar, Pearlwick and Wrack Cove on desktop and phone: their scene, palette, catalogue, travel
    away and back (they kept working), reload;
  - no operating-system chrome;
  - no page errors or third-party requests.

## Open questions

- **The interface's final look** (the art director's call). How should the coast road look: a strip,
  a map, a journey line? Should travel be instant or a moment?
- **The tinkerer.** Do they appear in scenes? What do they carry between towns (tools, know-how,
  reputation)? How does that show without becoming a multiplier?
- **Arrangements.** How much money should they move? Should the player propose them or only accept
  them? Do some depend on festivals, shortages or seasons?
- **Letters.** How many, how often? Photographs? Replies?
- **The fifth town.** Wrack Cove (the reef) is the prototype's answer: it puts things *into* the
  water. Its name is a placeholder.
- **Ambitions, not just wealth.** Every proprietor already has a physical finale behind the money:
  the Tremendous kite cleaned, the traction engine landed, the Great Engine stripped, the Hall's
  mirror restored, the reef an island. Only the crab's goal is the physical thing itself. Should
  the others' be too, with money as a step towards it (the flower's seminar, the heron's engine
  returned to Tinspar, the mole's Works open for business, the tortoise's…)? A writing and design
  question more than a systems one.
- **Tinspar's scale.** $400k for an industrial works, smaller than a kite recycler. Kept for now.
- **Music** for the three provisional towns.
- **The campaign's end:** what counts as a self-sustaining network?
- **Writing:** the editorial pass, starting with the `text.mjs` files.
