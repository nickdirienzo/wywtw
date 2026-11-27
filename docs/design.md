# Wilt Your Way to Wealth: design

## The idea

Wilt Your Way to Wealth is a collection of little incremental games on a fictional vintage computer.
The player isn't a character travelling between towns, and they don't have a fortune of their own.
They are someone playing games on this computer.

At first they think they're just playing *Wilt Your Way to Wealth*. Finishing it turns up a disk with
another game on it. Over many games they find out that these separate-seeming games share one world.
The whole thing is also called *Wilt Your Way to Wealth*, the same as its first game. That's
deliberate.

North star: five little games that slowly turn out to be one much larger game. The reveal is the
thing to protect. We know where it's going; the player shouldn't.

Touchstones (ideas, not looks): UFO 50's collection of games, the money-feel of Luck Be a Landlord and
CloverPit, and the quiet charm and letters of Animal Crossing and Stardew Valley.

## Deliberately undecided

These get their own creative pass. They are not names to make up in code, so the build leaves them
open:

- **The computer's name.** Nothing in the shell shows one. The About box says "System Software 1.0".
- **The publisher's name.** The titles hint at one forgotten publisher; it has no name or logo yet.
- **The overall story** and **the detailed economy between games.**
- **Exchange and Mail** (below). They aren't built or hinted at: no icons, no disabled menu items,
  no text that mentions them.

## The computer

- **Boot**: a short start-up screen (a little computer, a progress bar), then the desktop. The
  system has its own palette: near-black indigo on bone, a slate dithered desktop and a mustard
  highlight. Each game brings its own palette inside its window.
- **Desktop**: an icon for each installed game, in the order it was installed. On a fresh computer
  there's exactly one, *Wilt Your Way to Wealth*. A mouse click selects an icon and a second click
  opens it. A touch opens it with one tap. Enter opens the focused icon. The desktop is quiet: each
  game plays its own music.
- **Windows**: a game opens in a window whose close box returns to the desktop. Windows open with
  the classic dotted zoom outlines; with reduced motion turned on, they don't.
- **Menu bar**, always in the system's palette:
  - the system glyph opens a menu with About This Computer, Sound, Save Disk and Show Desktop;
  - next to it, the open game's name and its catalogue button. The catalogue opens as a modal window
    over the top of the game window. The scene never shrinks for it, and the game keeps running behind
    a dithered shade. Esc, the close box, the button again or any click outside closes it. It never
    opens by itself: the button counts what's affordable and pulses when something new turns up;
  - on the right, the application switcher (the Desktop plus every installed game) and a clock.
  Switching games is one click.
- **Disks and installing**: finishing a game makes the next one available, and a disk turns up on
  the desktop. A notice says "Something has turned up on the desktop", but only at a quiet moment,
  never over a game's ending text. Opening the disk shows an installer. Its progress bar names the
  files it copies ("tides.dat", "a heron", "waders (2)", "a pink lanyard"…). Then the new icon
  arrives on the desktop.
- **About This Computer** lists the installed software, each with a little memory bar.

It is not an operating-system simulator. Only the interactions that serve the games exist.

## Progression

Finishing a game, and unlocking the next, is the prestige. The reward is a whole new game. Nothing
resets and nothing multiplies, and there's no global currency.

- Every game keeps its own economy. There's no shared wallet: the money belongs to each game's
  protagonist.
- Finished games stay installed and can be reopened. Each keeps a postgame: Tumble Hill goes on
  after "Same again next year?", and the harbour goes on after "Keep fishing".
- Games that are installed but not open keep running on their own automation, by their own rules
  (worms and the magpie; cormorants and the gull). A finished hill waits for "Same again next
  year?" before it starts up again.
- When the page has been closed, each game catches up with its own offline rules (capped at 2
  hours), and one "While you were away" note covers them all.

## The series

Five games with slightly ridiculous, aspirational titles, like a shelf of questionable 1980s self-help
software from one forgotten publisher. That shared voice hints that they belong together without
ever saying their worlds are connected. The titles are for brainstorming, not trademark-cleared.

| Title | Setting | Verb (the input) | What it produces (bulk commodities) |
|---|---|---|---|
| Wilt Your Way to Wealth | Lowmarsh | **Scrub**: drag under a speed limit | Paper, string, silk, bamboo, ripstop, gold thread |
| Reel Your Way to Riches | Tanglewake | **Hold and release**: keep the tension in rhythm | Sea glass, rubber, iron, copper, brass, pearls |
| Scrap Your Way to Success | Tinspar | **Sequence**: take things apart in the right order | Industrial materials and spare parts |
| Polish Your Way to Prosperity | Pearlwick | **Judge and fit**: appraise, reassemble, restore or recycle | Collectibles, antiques, luxury goods |
| Sink Your Way to the Top | a cove (name TBD) | **Place and settle**: put weight in the water, let it come to rest | What the reef yields: shellfish, sponges, coral, pearls… |

**One economy, five ways to work.** Every game has the same money side, Wilt Your Way to Wealth's:

- **Bulk materials go into an inventory**, and you sell them on the game's own market (`createMarket`
  in `src/core/market.mjs`). You are the only seller: each sale sags the price and it climbs back
  with time, and fair value drifts. So producing more doesn't always mean earning more.
- **A broker** (the magpie, the gull…) sells the easy part of anything at or above its usual price.
- **A "more buyers" line** (Advertise, Auction Lots…) deepens the market.
- **Rumours and gluts** move one material's price.
- **Time away** sells what was made, at half the usual price or three quarters through the broker.

The shared pieces are in `src/core/exchange.mjs`. Only the hands-on action differs between games.
Sharing the money side is what will let a later Exchange trade one game's goods against another's.

Five genuinely different hands-on experiences, not five ways of collecting objects:

- **Wilt and Polish** both risk becoming "rub a surface clean". So Pearlwick's heart is the decision
  (restore or recycle) and fitting broken pieces back together. Polishing is a light finish, where
  overdoing it strips the patina.
- **Reel and Sink** both risk becoming "things out of the water". So Sink inverts it: it puts things
  *into* the sea on purpose, building an artificial reef. You climb by sinking, and the reef rises
  until it breaks the surface: the top. It's also the natural place, one day, for the other games'
  leftovers (with Exchange), without anything saying so now.
- The alternative kept on file for Sink: a diving game about controlling buoyancy (venting and
  filling ballast to hover in a band of the water), a slow, analogue feel against Reel's fast tension.

Each game has its own protagonist, title, tactile mechanic, local economy, automation, soundtrack and
ending. Finishing one turns up the next one's disk. Music and sound effects for the last three games
get their own pass. Until then they're quiet, with every sound moment named in their code.

## The games

### Wilt Your Way to Wealth (Lowmarsh)

Incremendle's game, unchanged. A wilted flower who speaks only in rhyme scratches the mud off
runaway kites on Tumble Hill and sells the scrap, on the way to seven figures and the Tremendous.
Its seeded sim reproduces the original's output line for line (`tests/golden/`). Its ending is its
own. A single line hints at what comes next: "Somebody tall stands at the back, in waders, taking
notes."

### Reel Your Way to Riches (Tanglewake)

A heron in waders fishes everything the river loses out of Tanglewake harbour and sells it at the
Harbour Auction, on the way to nine figures. Tap a glint to cast; hold to reel. Holding raises the
line's tension. Past the red line the catch scrapes the harbour wall and loses grade. At the top the
line snaps, the salvage sinks back, and the chandler charges for a new hook and line. Cormorants
dive for glints you leave alone. The finale is a long reel with surges: a Tinspar Works traction
engine.

It's economically self-contained. Gear costs only money, and nothing comes from any other game.
Without the first game's money behind it, its early prices were halved; the late game is unchanged.

### Scrap Your Way to Success (Tinspar)

- **Protagonist:** the Foreman of Tinspar Works, a mole in a flat cap who speaks only in numbered
  steps ("Step 1. Do not panic. Step 2. That was the panic.").
- **The verb:** a machine on the bench is a stack of layered parts, read straight off the picture.
  - Hold a reachable screw to turn it out; lift the part once it's free.
  - Forcing a part that's still screwed down bends it; forcing one trapped behind another cracks it.
  - Lifting a part that others rest on drops them in a collapse.
- **Economy:** an orders board with named customers, deadlines and prices brings in about 70% of
  income. Parts nobody ordered go to a scrap merchant whose prices sag if you sell a lot at once.
  The goal is $150,000.
- **Automation:** dormouse apprentices strip easy machines; a hedgehog clerk fills orders; a
  rag-and-bone cart takes the scrap.
- **Finale:** the 22-part Great Engine. Inside its boiler is the Founder's first manual.
- **Look:** soot and rust.

### Polish Your Way to Prosperity (Pearlwick)

- **Protagonist:** an elderly tortoise antiques dealer who speaks in catalogue lot descriptions
  ("Lot 12. A teapot. Chipped. Charming. Provenance: optimistic.").
- **The verb:**
  - Turn each object over to read its marks: maker, era, rare, fake or silver plate.
  - Restore or recycle.
  - Fit the shards back into its outline.
  - Hold to polish, and stop at the patina sweet spot. Past it, the piece is worth less than if you
    hadn't polished at all.
- **Economy:** counted in guineas, aiming for a quarter of a million.
  - Every piece is unique.
  - Collectors make one-off offers marked generous, fair or mean, which expire.
  - A full set roughly doubles a piece's value.
  - Your reputation lifts the offers you get.
- **Automation:** apprentices in flat caps restore the simple pieces; an evening auction sells off
  the oldest stock on the shelf.
- **Finale:** the Pier Ballroom's great mirror in 14 shards.
- **Look:** walnut, ivory, brass and baize.

### Sink Your Way to the Top (the cove)

- **Protagonist:** a crab estate agent who speaks only in listing copy ("Charming bathroom suite.
  Inverted. Viewing recommended.").
- **The verb:**
  - Aim the barge and sink bathtubs, pianos, tramcars and lighthouse lamps.
  - A ghost shows where each one will settle and what it adds.
  - The physics is deterministic, on a grid. The current pushes light things sideways, and things
    with too little support slide off an edge.
  - Overhangs make nooks, and fish move into them.
- **Economy:** long-term yield.
  - Life grows on open surfaces, and visitors (snorkellers, glass-bottom tours, divers) pay for the
    reef's appeal.
  - Permits set how wide and high the reef may grow, and each permit adds a fee on every drop.
- **Automation:** crew barges, tour boats and dive boats.
- **Finale:** at a spring low tide, granite keystones break the surface. The cove gets a tiny new
  island: "Island. Never been lived on. Motivated seller."
- **Look:** deep teal, sand, coral and sun-gold.

### Subtle seeds already in place (not exposition)

These are small, unexplained things that a later game, or Mail, can pay off. None of them says
anything outright.

- The heron wears a pink lanyard it never mentions.
- A traction engine sits under a tarpaulin in the Tinspar yard, flecked with dried kelp.
- A Pearlwick house clearance holds "an unopened reel of very good string". It sits on the shop's
  windowsill.
- Among the cove's things to sink: "a large festival kite frame, very well cleaned".
- The Tanglewake bottles are signed by a Foreman; the Tinspar game's protagonist is the Foreman of
  Tinspar Works.
- Kelp comes up with everything and piles up on the pier: "no bidders".
- Bottles from a Tinspar Works foreman; a collector from Pearlwick; the traction engine's brass plate.
- On the hill, someone tall in waders at the back of the seminar.

Characters understand themselves as living in their own world. They never acknowledge being in
separate computer games.

## Later (not in this milestone)

- **Exchange**: commerce between the games: markets, contracts and coordination.
- **Mail**: letters from characters across the games: opportunities, personal letters,
  photographs, things that aren't about money.

Both should grow out of mechanics the player already knows (the local markets; each game's
correspondence) and offer opportunities, never chores. One example of a link the games could
reveal: a letter from the Lowmarsh Kite Club asking after materials only Tanglewake has.

## Pacing (seeded sims, an efficient bot; people take longer)

| | sim minutes | scale | notes |
|---|---|---|---|
| Wilt Your Way to Wealth | ~79 | $1M | the original's numbers, untouched |
| Reel Your Way to Riches | ~93–112 | $100M | first purchase inside a minute; longest wait ~9 min, before a pier |
| Scrap Your Way to Success | ~76–86 | $150,000 | orders ~70% of income; apprentices at ~a fifth of the way in |
| Polish Your Way to Prosperity | ~76–93 | 250,000 gns | apprentices ~13 min, the evening auction ~18 min |
| Sink Your Way to the Top | ~57–77 | 18 fathoms (~$1M earned) | crews ~10–13 min |
| all five, back to back | ~6 h 50 m | | every finished game keeps running in the background on its own money |

`npm run sim` plays the whole series on the computer model.

## Code

- `src/apps.mjs`: the software library (titles, versions, unlocks, each game's background rule).
  Headless.
- `src/computer.mjs`: installed, available and completed games, the open game, every game's save,
  background ticks, offline catch-up, save migration. Headless.
- `src/app.mjs`: the shell (boot, desktop, menu bar, windows, installer, audio, frame loop).
  `src/os/icons.mjs`: the computer's pixel icons.
- `src/games.mjs`: the browser side of the library: each game's page, music, icon, catalogue name,
  installer files, and whether the shell builds its window. `docs/game-contract.md` says what a game
  must provide.
- `src/towns/<town>/`: a game's economy (rules, no DOM), page, music and art (`tinspar`, `pearlwick`
  and `cove` also have `icon.mjs`; `cove` has its reef physics in `reef.mjs`). Games stay
  independently developable and testable; they share only `src/core/` (seeded RNG, market,
  formatting, the 1-bit drawing kit, tweens/particles/rope, tooltips/shop/alerts) and the vendored
  audio, music and sprite kit.
- No engine abstractions beyond those: each game's page is its own module with the same small
  interface (init, show, tick, draw, musicKey, awayNote, affordable).

### Saves and migration

One save under `wywtw:save` (`v: 2`): `installed`, `available`, `completed`, `focus`, `lastSeen` and
`apps: { wilt, tanglewake }`, each game's own state including its own `cash`.

- **v0** (Incremendle's original, `di:15:save` on the same site): becomes the first game's save. A
  finished hill turns up the disk.
- **v1** (milestone 1, the coast):
  - towns become games;
  - an opened coast road means the fishing game is installed;
  - the open town becomes the open game.
- **Known limitations of the v1 migration:**
  - The shared wallet is split between the two games in proportion to what each had earned. There's
    no record of which game earned the unspent money.
  - Kelp mulch already sent up the coast road is dropped: the games no longer feed each other.
  - Lowmarsh stock already spent on fishing gear is not refunded.
  - Milestone 1's playtest link `#jump-to-tanglewake` still works, as an alias of
    `#skip-to-second-game`.

## Tests

- `npm test`:
  - the golden Lowmarsh sim, line for line;
  - fishing-game pacing on three seeds;
  - both games back to back;
  - the computer model (fresh state; unlock once; install, launch, switch, close; no shared wallet;
    no borrowed stock; background and offline; save round-trip; v0 and v1 migration; broken saves);
  - a spoiler guard: the fishing game's player-facing text never names the first game's world.
- `npm run check`, in the browser:
  - the acceptance path: boot → launch → scratch → finish → notice → disk → install → fish → switch
    → close → background → reload;
  - the fishing game's finale;
  - a v1 save migrating;
  - offline catch-up with its note;
  - a quiet desktop and a sounding game;
  - touch reeling on a tablet;
  - phone layout;
  - no page errors and no third-party requests.

## Playtest questions

1. Does booting into the computer, and opening the one icon, feel like discovering something rather
   than navigating?
2. Is the disk turning up delightful? Is the installer charming, or too slow?
3. Do players reopen the finished game? Do they notice it kept working?
4. Without the first game's money, does the fishing game's opening feel right?
5. Does anyone notice the seeds (the lanyard, the waders)? (Good if a few do, and nobody is told.)
