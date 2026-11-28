# Wilt Your Way to Wealth: design

> Find value in forgotten things. Help good things grow.

This document follows the creative direction revision (the travelling tinkerer). That revision
supersedes the fictional-computer direction. `docs/revision-audit.md` records what was kept, removed
and adapted.

## Direction: decided, and left open

**The principle for every remaining decision: the player facilitates prosperity; they don't
accumulate it.**

The engineering is no longer the main constraint; the game needs authorship. Next, in order:

1. **Art direction** (Elizabeth): visual language, character designs, navigation, interface.
2. **Human playtesting** of all five towns: which mechanics are enjoyable, which merely work.
3. **Characters and narrative:** each proprietor's ambition and relationships, before any dialogue
   is rewritten.
4. **Economic balancing** from real play: pacing, automation, trade between towns.

**A moratorium on new gameplay systems,** with one exception made on purpose: community development
(below), because it's the game's identity, not a feature. Otherwise there's enough game; the priority
is finding which parts deserve to survive. Every player-facing word is in content files (see
"Writing"), and there are playtesting tools (see "Playtesting").

**What grows, stage by stage:**

| Stage | What grows |
|---|---|
| Active play | the value of individual objects |
| Incremental play | the local business |
| After its milestone | the community |
| Trade between towns | the regional economy |
| The finale | something the communities make together |

The business is the incremental game. The town is the payoff. The coastline is the endgame. Wrack
Cove is kept as a possible culmination of the whole coast's prosperity: the earlier towns recover
economic value from what's discarded; the last makes ecological value from what remains.

| Topic | Status | Direction |
|---|---|---|
| Interface and navigation | for Elizabeth | An illustrated coastal map of the towns visited (not an open world) that shows each business growing: the flower taller, the harbour bigger, the reef emerging. Near-instant travel on repeat visits; a first arrival is a moment. Not to be developed further without her. |
| The tinkerer | decided | No visible character, personal currency, experience or skill tree. They grow through relationships with proprietors, access to new towns, opportunities their earlier work created, and what the player themselves learns. No RPG progression unless playtesting shows a real need. |
| Trade arrangements | playtest first | Keep the five; later make them economically consequential, a new source of demand rather than only a bonus (the flower might find supplying neighbours pays better than the Exchange). Proposed by characters, perhaps by the player later. Enough money to affect decisions without trivialising progression. Optional. Festivals and shortages eventually. They should run offline, within inventory, payment and offline limits: self-sustaining communities trade without the tinkerer. Not implemented until the current ones have been played. |
| Letters | decided | Animal Crossing is the reference. Three purposes: progression (invitations), opportunities (proposals, shortages, requests, discoveries) and relationships (thank-you notes, photographs, festival invitations, ordinary correspondence). Not every letter carries a reward or an action. Fewer, memorable, human-written; no procedural letters. Photographs and illustrated postcards are a place for Elizabeth's art. No replies unless a compelling reason appears. |
| The fifth town | keep the concept | The crab builds a reef from what nobody can restore: a new purpose for unusable things, distinct from fishing, and a fitting last town. Reconsider the estate-agent character and the millions in rent; there may be a more charming motive. Name, character, economy and mechanics stay provisional. |
| Ambitions | decided | Each proprietor has their own reason to grow; only the flower simply wants to be rich. Money stays as the satisfying progression; the ambition gives it its meaning. Proposed directions, not final stories: see "Characters". |
| Tinspar's scale | keep | $400k stands: towns aren't meant to climb in wealth. Revisit only if play or the shared values show a real imbalance. |
| Music | direction set | One musical identity for the coast: each town has its own instruments and arrangement, with recurring motifs (a fragment of Lowmarsh's melody in Tanglewake's), brought together in the last town. |
| The ending | emotion decided; mechanics open | You've succeeded when the communities thrive without you. The finale shows the businesses with relationships of their own: perhaps they organise something together, on their own initiative, and invite the player to join in rather than solve one more problem. Credits; the world goes on. Not an arbitrary threshold ($10M each, every upgrade). The event and its conditions are for a session with Elizabeth. |
| Writing | process decided | A human editorial exercise. First, all player-facing text moves into content files (upgrade descriptions, endings, one-off lines, tooltips, interface copy). Then decide who each character is, what they want, how they speak, how they relate to the others, and what makes their town memorable. Retire the speech gimmicks: the flower's rhyming is eccentricity enough; no shipping-forecast heron, numbered-steps mole, auction-lot tortoise or property-listing crab. |

These come from a design review and discussion, not from playtesting; where they go beyond earlier
decisions they're proposals for Nick and Elizabeth to confirm.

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

- **Deliberately undefined and approachable.** The game calls them "you" and shows nothing more: no
  visible character, no personal currency, no experience points, no skill tree.
- **What grows:** relationships with proprietors, access to new towns, the opportunities their
  earlier work created, and the knowledge the player gains. The relationships between businesses are
  the persistent progression.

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
  - the flower's hill goes on after its ending ("Keep playing");
  - the heron's harbour goes on after "Keep fishing";
  - and so on down the coast: the heron's engine was Tinspar's (the Works writes back), Tinspar's
    clockmaker friend is on Pearlwick's promenade, and the tortoise knows a crab who wants the things
    nobody can mend.
- **Benefits from earlier accomplishments** come through relationships, not multipliers: the
  arrangements below, and the letters.
- **Travel:** near-instant on repeat visits; arriving somewhere for the first time should be a
  moment (for the art direction).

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
  run). **Direction:** they should run offline too, within inventory, payment and offline limits.
- **Direction, after playtesting:** make arrangements a real source of demand, not only a bonus,
  with enough money to change decisions; festivals and shortages eventually; perhaps the player
  proposes some. Not before the current five have been played.

## Community development (prototype: Lowmarsh)

Once a business has reached its milestone, its proprietor has what they wanted. The business
settles, and its surplus goes back into the town. This is where the anti-tycoon premise becomes a
mechanic. `src/community.mjs` has the rules; `src/text/community.mjs` and three letters have the
words.

- **The proprietor decides.** A few projects, one at a time, in an order they chose. The player
  doesn't choose, manage or pay: they come back and find the town changed, and get a letter. There's
  no new screen: one line under the town's meter, and the scene itself.
- **A settled business earns a believable amount.** A finished business the player isn't in runs at
  8% of its full automation, where before it grew without limit (a finished Tanglewake left alone
  earned about $16.8M an hour against a $3M milestone; now about $1.7M; the flower about $415k).
  Project costs are in keeping with the business: none costs more than its milestone. A settled
  proprietor also sells its own stock, with or without a broker.
- **Projects create real demand for neighbours.** Each needs goods from another business, bought
  from the proprietor's till at the neighbour's fair price, as the neighbour produces them, with no
  price sag. Nothing is multiplied. The project waits for its goods.
- **Nothing is missed by closing the game.** A settled town with projects carries on for up to a
  day of closed time exactly as it does when the player is in another town; letters wait in the post.
- **It waits while the player is working in that town** (the till is theirs to work with), and
  starts once they've moved on.

**The Lowmarsh prototype** (placeholder projects, letters and drawings, reserved for the editorial
and art passes):

| Project | The building | From Tanglewake | In the sim |
|---|---|---|---|
| a clubhouse for the Kite Club | $150,000 | 1,200 jars of sea glass, 200 bars of iron (about $3,900) | done about 30 minutes into Tanglewake; about 7% of what the heron has earned by then |
| a garden on the lee side of the hill | $450,000 | 2,000 boots of rubber, 1,500 coils of copper (about $28,000) | follows it; about a quarter of the heron's income at that point |

Whole-coast pacing is unchanged (seeds 7–9: 6.9–7.5 h).

**Not yet:** the other towns' projects; what a town does when its projects are done (the flower's
till fills again, more slowly); projects that buy from more than one neighbour; the finale. To be
playtested in Lowmarsh before it's extended.

## Letters and the story

- **Three purposes** (Animal Crossing is the reference): progression (invitations), opportunities
  (proposals, shortages, requests, discoveries) and relationships (thank-you notes, photographs,
  festival invitations, ordinary letters). Not every letter asks for anything.
- **Fewer, memorable, human-written.** No procedural letters. Photographs and illustrated postcards
  are a place for the art. No replies unless there's a compelling reason.
- **Today:** each town's invitation, the five proposals, and a postcard from the flower after the
  heron's engine comes up.
- **Delivery:** they arrive at a quiet moment, never over a town's ending. They're kept under
  Letters, which also lists the arrangements.
- **Text:** `src/text/letters.mjs`.
- **The theme is interconnectedness:** one business's discard is another's resource, and one
  business's success creates another's opportunity.
- **The ending:** you've succeeded when the communities thrive without you. The finale shows the
  businesses' own relationships (perhaps they organise something together and invite the player to
  join in). Then the credits, and the world goes on. Not an arbitrary threshold. The event and its
  conditions are still to be designed with Elizabeth.

## Characters

- **Who lives here:** anthropomorphic plants, animals and other fantastical characters, each with
  their own ambitions, abilities, shortcomings, businesses and relationships. They are participants,
  not people waiting to be rescued.
- **Ambitions, not just wealth** (proposed directions, not final stories). Money stays the
  satisfying progression; the ambition gives it meaning:

  | Proprietor | Ambition |
  |---|---|
  | the flower | become a millionaire and host a successful seminar (the one who sincerely wants wealth) |
  | the heron | build a thriving salvage operation and recover something extraordinary |
  | the mole | bring the old Works back into operation |
  | the tortoise | restore a treasured piece of the community's history |
  | the crab | build a flourishing reef |

  Each town's finale already points this way: the Tremendous kite, the traction engine, the Great
  Engine, the Hall's mirror, the reef breaking the surface.
- **The flower** (Lowmarsh) runs a seminar called Wilt Your Way to Wealth and speaks in rhyming
  couplets: the one eccentricity of speech the game keeps.
- **The heron** (Tanglewake) currently speaks like a shipping forecast (to be retired). It wears a
  pink lanyard it never mentions: from the flower's seminar.
- **The Lowmarsh Kite Club** fly their kites at the hill on purpose, and capsize at Tanglewake's
  regatta.
- **Tinspar Works' foreman** (the mole) writes the bottles that wash up in Tanglewake, and the river
  brings Tinspar's machines down to the harbour.
- **The tortoise** (Pearlwick) restores antiques on the promenade.
- **The crab** (Wrack Cove) sinks things to build a reef. Currently an estate agent earning rent;
  to be reconsidered for a more charming motive.
- The provisional towns' characters still speak in their prototype gimmicks (numbered steps, auction
  lots, property listings). All the gimmicks except the flower's rhymes are to be retired in the
  editorial pass.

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
- **Folding screens** (progressive enhancement, provisional): on a phone folded part-way, the scene
  takes one half of the screen and everything else the other (laptop posture: scene above; book
  posture: scene on the left). It uses the Viewport Segments API where the browser has it and changes
  nothing elsewhere. Checked in Chrome's fold emulation, not on a real device.
- **Navigation, proposed:** an illustrated coastal map of the towns visited that shows each business
  growing. Elizabeth's call. A **placeholder map** exists for her to react to (the Map button,
  `src/ui/map.mjs`): the coastline, the river from Tinspar to the harbour, and each discovered town
  drawn at its current stage (the flower's height, the pier's length, the Works' chimneys, the
  promenade's shop fronts, the reef rising) with what's been built there. Tap a town to travel.
  Undiscovered towns aren't shown. The road strip is still there beside it.

## Writing

All current dialogue, flavour text and interface copy is provisional and needs a human editorial
pass.

- **Principles:** natural, concise language; distinct voices without giving everyone a gimmick; few
  puns; humour from characters and situations; room for understatement.
- **Process:** first extract every player-facing string into content files; then establish each
  character (who they are, what they want, how they speak, how they relate to the others, what makes
  their town memorable); then rewrite.
- **Where the text lives:** every word the player reads is in a content file, apart from gameplay
  code (`src/text/README.md` explains the layout):
  - `src/towns/<town>/text.mjs`: each town's cast, then its chapters in the order a player meets
    them (arrival, playing, growing, catalogue, market, events, finale, ending, after, away,
    interface). Each line says who says it and when;
  - `src/text/letters.mjs`: the letters, with who writes each and when it arrives;
  - `src/text/interface.mjs`: the road, travel, the post, arrangements, saving, sound, about.
- **Reading it as a script:** open the game with `?playtest`, choose **Read the script**: any town,
  the letters or the interface, by chapter or by character.
- **The extraction moved words without changing them.** The editorial pass starts from exactly what
  the prototypes said.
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
- **Tinspar: gravity doesn't wait** (from playtesting). A part with no fasteners left and nothing
  under it falls at once. Before, a part only fell at the moment its support was lifted, so one left
  screwed in over a gap hung in mid-air even after its screws came out. Now it falls when the last
  one does. Lifting a support from under anything, loose or fastened, counts as unsafe (the lamp
  marks it, and marks parts left hanging). Tinspar's sim takes about 89–91 minutes (was 80–88).
- **Pearlwick in the background:** when its box fills with pieces too hard for the apprentices, the
  oldest goes for oddments, so the clearances keep coming while the player is elsewhere.
- **Tanglewake's reels** read an optional boost (`S.boost.reel`, springs); Pearlwick's apprentices and
  the cove's growth read `S.boost.appr` and `S.boost.growth`.
- **The arrangements** are small next to each business's income (about $6k of kelp money to the
  heron and $9k of string money to the flower over a full Tanglewake playthrough). Their value is in
  the effects. Across seeds they shift Tanglewake's time by −13 to +19 minutes, which is ordinary
  seed variation. The sim's bot never snaps a line, so stronger line doesn't help it; people will
  feel it more. Direction: more money later, after playtesting (see "Interconnection").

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

## Playtesting

Open the game with **`?playtest`**. It uses its own save (`wywtw:playtest:save`), so the real game is
never touched; a small "Playtest save" tag shows in the corner. The **Playtest** button opens:

- **Go to:** any town at a checkpoint: just arrived, early (10 minutes in), mid-game (30% of the way
  to its milestone), late (75%), the finale ready, the ending, after the ending. The towns before it
  are finished; the chosen one is played to that point by its sim's bot, so a mid-game save has the
  upgrades and helpers a player would have. A seed makes it repeatable.
- **Time:** ×1, ×4, ×16, ×64; skip ahead 1 minute, 10 minutes or an hour of every business's
  automation.
- **The town now:** how far along it is, its till (with top-ups), and a button for each of its
  events.
- **Endings:** jump to any town's ending.
- **Letters:** preview any letter (nothing is delivered or agreed).
- **Text:** the script reader.
- **Back to my game** and **Clear playtest save.**

The `#skip-to-<town>` links still work; they now open a playtest save too.
`src/playtest/checkpoints.mjs` builds the worlds headlessly; `src/playtest/panel.mjs` is the panel.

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
- **`src/links.mjs`:** the five arrangements. **`src/community.mjs`:** what finished businesses
  build for their towns.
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

## Left open

For playtesting, art direction and writing, not for more code now:

- **The look of everything,** the map and the first-arrival moment included (Elizabeth).
- **Which mechanics are fun,** and the balance of pacing, automation and trade (playtesting).
- **Arrangements as real demand:** how much money, which proposals, festivals and shortages, running
  offline (after the current five are played).
- **Each proprietor's character,** relationships and ambition in detail; the crab's motive; Wrack
  Cove's name.
- **The finale:** what the businesses organise together, and what triggers it (with Elizabeth).
- **Music** for the three provisional towns, as part of one score for the coast with shared motifs.
