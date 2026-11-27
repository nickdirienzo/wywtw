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
| Tinspar | machinery dismantling | provisional | take machines apart in the right order | industrial materials, spare parts |
| Pearlwick | antique restoration | provisional | appraise, restore or recycle, fit the pieces | antiques, collectibles |
| (fifth, TBD) | a distinct salvage activity, perhaps maritime | provisional | | |

Only Lowmarsh and Tanglewake are in scope. Tinspar, Pearlwick and a reef-building cove were
prototyped under the previous direction. They're kept on file, out of the game (see the audit).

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

## Wealth and ownership

- **Each business has its own finances.** The Lowmarsh business's money is the flower's ("Seven
  figures for the flower"). Tanglewake's is the heron's ("Nine figures for the heron").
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
  - the heron's harbour goes on after "Keep fishing".
- **Benefits from earlier accomplishments** come through relationships, not multipliers. For now
  that means the arrangements below. What else the tinkerer carries (tools, know-how, a reputation)
  is left to deliberate design.

## Interconnection: the foundations

Each local economy is learned alone first. Relationships between businesses come later, one at a
time, through letters, as opportunities the player recognises. There is no regional market to
manage.

Two arrangements exist (`src/links.mjs`). Each is proposed by a letter when it would make sense. It's
optional, it can be stopped or restarted from Letters, and it pays both sides:

| Arrangement | Offered when | Goods → | Money ← | While supplied |
|---|---|---|---|---|
| **String for the line** | the heron has a jetty and some income | the flower's string → Tanglewake (0.4 yd/s × line level) | the heron pays the flower the Exchange's fair price for string (a new buyer; no price sag) | the heron's line is 25% stronger |
| **Kelp for the worms** | kelp piles up on the pier and the flower has worms | Tanglewake's kelp → Lowmarsh (0.04 strand/s per worm) | the flower pays the heron 0.6 a strand (kelp had no other buyer) | the flower's earthworms clean 1.5× as fast |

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

- **Letters carry the connections:** the heron's invitation, the two proposals, and a postcard from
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
- **Tinspar Works' foreman** writes the bottles that wash up in Tanglewake, and the river brings
  Tinspar's machines down to the harbour.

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

- **Lowmarsh:** unchanged. The golden test still reproduces the original's sim line for line.
- **Tanglewake:**
  - Still self-contained: it starts from $0 and needs nothing from Lowmarsh.
  - The early prices were halved in the previous revision, once it no longer had Lowmarsh's money.
  - Line strength now reads an optional boost (`S.boost.line`) that the string arrangement sets.
- **The arrangements** are small next to each business's income (about $6k of kelp money to the
  heron and $9k of string money to the flower over a full Tanglewake playthrough). Their value is in
  the effects. Across seeds they shift Tanglewake's time by −13 to +19 minutes, which is ordinary
  seed variation. The sim's bot never snaps a line, so stronger line doesn't help it; people will
  feel it more. **Open question:** should arrangements carry more money, or stay about the effects?

## Pacing (seeded sims, an efficient bot; people take longer)

| | sim minutes | scale |
|---|---|---|
| Lowmarsh | ~79 | $1M (the original's numbers) |
| Tanglewake, alone | ~93–126 (seeds 11–14) | $100M |
| both, with arrangements | ~3–3.7 h | the hill earns ~$1.4k/s in the background, the flower's own money |

`npm run sim` plays both on the world model (`--no-links` to compare without arrangements).

## Code

- **`src/towns.mjs`:** the towns (business, proprietor, economy, milestone, what it opens, background
  rule). Headless.
- **`src/world.mjs`:** the player's journey:
  - known towns and where they are;
  - milestones, letters, arrangements;
  - every business's state;
  - background ticks and offline catch-up;
  - saves and migration.

  Headless.
- **`src/links.mjs`:** the two arrangements.
- **`src/text/letters.mjs`:** the letters.
- **`src/app.mjs`:** the shell (the road, travel, letters, catalogue modal, saving, audio, the frame
  loop). `src/pages.mjs`: each town's page, music and marker. `src/ui/markers.mjs`: road markers.
- **`src/towns/<town>/`:** a town's economy (rules, no DOM), page, music, text and art. Towns stay
  independently testable; they share only `src/core/` and the vendored kit.
- **`src/towns/prototypes.mjs`:** registry for the shelved Tinspar, Pearlwick and cove prototypes,
  for their tests only.
- `docs/town-contract.md` says what a town must provide.

### Saves and migration

One save under `wywtw:save` (`v: 3`): `at`, `known`, `milestones`, `letters`, `links`, `towns`
(each business's own state, including its own `cash`), and `shelved` when needed.

| From | What happens |
|---|---|
| **v2** (the fictional computer) | `apps.wilt` becomes Lowmarsh; an installed or available fishing game becomes a known Tanglewake (its letter marked read); completions become milestones; the open game becomes the town on screen (the desktop becomes Lowmarsh). **Limitation:** progress in Tinspar, Pearlwick or the cove is set aside in `shelved`, not playable. |
| **v1** (the coast with one wallet) | **Limitation:** the shared wallet is split by each business's earnings (there's no record of who earned the unspent money); kelp mulch already sent is dropped. |
| **v0** (Incremendle's original) | Becomes Lowmarsh; a finished hill opens the road. |

Arrangements start fresh in every migrated save. They're offered again by letter when they make
sense.

## Tests

- **`npm test`:**
  - the golden Lowmarsh sim;
  - Tanglewake pacing on three seeds;
  - both towns back to back;
  - the world (fresh state, the milestone letter, travel and progress, separate money, background
    and offline, both arrangements, pausing, the postcard, saves, v0, v1 and v2 migration);
  - the shelved prototypes' headless tests.
- **`npm run check`** (browser):
  - the milestone path: Lowmarsh → scratch → conclusion → the heron's letter → travel → fish →
    travel back (the hill kept working) → an arrangement → reload;
  - the heron's conclusion and postcard;
  - v1 and v2 saves migrating;
  - offline catch-up;
  - music sounding;
  - touch reeling and travel on a tablet;
  - phone layout;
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
- **The fifth town** and its activity: something other than "pull things out of the water".
- **The campaign's end:** what counts as a self-sustaining network?
- **Writing:** the editorial pass, starting with the `text.mjs` files.
