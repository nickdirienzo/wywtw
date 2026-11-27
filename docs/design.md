# Wilt Your Way to Wealth: milestone 1 design

What's built against the v0.1 brief: a standalone game with **Lowmarsh** and **Tanglewake**, connected
by a coast road, one wallet, businesses that keep running, and stock that flows between them.
Everything here is provisional until it has been playtested; the numbers come from seeded sims.

## The shape of a run

1. **Lowmarsh (Tumble Hill)** is Incremendle's game, unchanged: scratch mud off runaway kites, sell
   scrap on the Scrap Exchange, grow the wilted flower from knee-high to cloud-high, earn seven
   figures, face the Tremendous. Its seeded sim reproduces the original's output line for line
   (`tests/golden/`), so its economy and pacing are the original's.
2. **The ending no longer ends the game.** "Same again next year?" puts the hill into season two:
   kites keep blowing in, worms keep cleaning, the magpie keeps selling, the Kite Club sits in the
   folding chairs. A heron in the audience, wearing the VIP lanyard, opens the coast road.
3. **Tanglewake (the harbour)** is the second town: fish salvage out of the harbour, sell it at the
   Harbour Auction, extend a stub of a pier to a breakwater, earn nine figures, and land something
   enormous: a Tinspar Works traction engine, which sets up the next town.
4. **Tinspar and Pearlwick** show on the road, locked.

Sim player times (a careful, efficient bot; people take longer): Lowmarsh ~79 min, Tanglewake
~76 min with Lowmarsh in the background (~115 min alone), ~2.6 h for the milestone. Expect 4–6 hours
for a person. `npm run sim` prints the whole campaign.

## Tanglewake's core action: casting and reeling

- **Glints** on the water mark salvage. Tap one to cast: the hook lands near where you aimed
  (scatter) and catches anything within the hook radius.
- **Hold to reel.** Holding raises line tension (faster for heavier things, slower with better
  line); letting go eases it, and the current takes a little back. Past the red line (80%) the
  salvage scrapes the harbour wall and loses grade. At 100% the line snaps: the salvage sinks back
  (it still glints) and the hook takes Lowmarsh string with it.
- **Tugs** jolt the tension at random, harder for heavier things.

This is the same care-is-money idea as Lowmarsh's tearing (go too fast and you lose grade) on a
different body: Lowmarsh is a drag, Tanglewake is a hold-and-release rhythm. Light things you just
hold; anchors and sea chests need pulsing.

The finale is a long reel with surges: hold, ease off when SURGE INCOMING shows, hold again. The
line can't snap; the winch slips instead and you lose ground.

## Tanglewake's numbers

Built on Lowmarsh's proven ratios at about 60× the scale, then costs doubled and the goal set at
$100M, so the second town starts where the first one's money leaves off and runs a bit longer.

| Lowmarsh | Tanglewake | Note |
|---|---|---|
| kites on the wind (Snag Lines) | glints on the water (Buoys) | 6.5 s × 0.88ⁿ, cap 3 + n/2 |
| earthworms clean the board kite | cormorants dive for glints you leave | they compete with you for light things |
| Grow Taller (stalk) | Extend the Pier | reaches kites / salvage worth more |
| Scraper / Steady Stem | Reel / Line | Line levels cost Lowmarsh string, the last one gold thread |
| Advertise | Auction Lots | market depth |
| Magpie Broker | Gull Auctioneer | sells at or above usual, keeps prices ≥ 75% |
| Scrap Exchange (recovers in 25 s) | Harbour Auction (30 s) | the same core market |

Salvage, lightest to heaviest: bottle, wellington, copper kettle, bicycle, porthole, lobster pot,
sea chest, ship's bell, anchor. Materials: sea glass, rubber, iron, copper, brass, pearls.
Unclaimed glints drift off after 45 s, so heavy things you leave don't clog the harbour.

## How the towns connect

- **One wallet.** Every town spends and earns the same cash. Each town counts its own earnings for
  its own goal.
- **Businesses keep running.** The town you're not looking at runs its automation in real time:
  Lowmarsh's worms clean kites and the magpie sells; Tanglewake's cormorants dive and the gull
  sells. In the sim, Lowmarsh earns about $1.4k/s in the background while you fish: a useful side
  income (about 7% of Tanglewake's), not a replacement for playing.
- **Lowmarsh stock is Tanglewake's gear.** Line upgrades cost Lowmarsh string (4k, 20k, 60k, 150k
  yards, then 300 spools of gold thread); snapped lines cost string; the Bamboo Rod needs 400 bamboo
  spars and the Ripstop Net 300 ripstop panels. So "sell it or keep it?" on the Scrap Exchange now
  has a second answer. With no string, the chandler sells you line at $4 a yard.
- **Tanglewake kelp feeds Lowmarsh worms.** Kelp comes up with everything. Once the Kelp Cart is
  bought it goes up the coast road as mulch, and the worms clean twice as fast while there's mulch,
  shown as a green heap at the foot of the stalk. In the sim the worms are mulched ~90% of the time.
- **Time away**: each town's own offline rules (capped at 2 hours, about a thirtieth to a fiftieth of an
  attended town), and one "While you were away" note covering both.

## Look and sound

Each town keeps the 1-bit classic Mac language (striped title bars, alert boxes, ordered dither,
Bresenham lines) in its own five colours: Tumble Hill keeps Blessing (purple on cream); the harbour
is navy ink on sea-foam paper with coral, sea green and fog. The page re-themes when you travel.

Layout: one wide scene, sized so the whole play window (scene, status, market, meter, log) fits the
screen. The market (Scrap Exchange, Harbour Auction) is a strip under the scene, because selling is
pressed every few seconds. The catalogue is a window that pops open from the menu bar: its button
counts what's affordable and pulses when something new turns up, it opens by itself the first time
there's something in it, and on wide screens it docks beside the scene rather than over it (on
phones it's a sheet over the bottom of the screen). Its open or closed state is remembered per town.

Characters: the flower speaks only in rhyme; the heron speaks only in shipping forecasts
("Tanglewake, pier head. Westerly, four. Bicycle. Good."). Silly buys draw something: a sou'wester
on the heron, a tiny lighthouse, forty deck chairs on the breakwater, a postcard pinned to a post.

Music: Lowmarsh keeps Tumble Hill Air. Tanglewake has a slow D-dorian shanty in 6/8 that adds
layers as the pier grows, a surging variant for the finale, and a slow one for the ending. Both
are Strudel synth voices; the sound effects sit on each town's scale.

Instead of a game engine, three small helpers in `src/core/anim.mjs`: tweens, 1-bit particles, a
verlet rope (the fishing line sags when slack, pulls taut under tension, and jumps on a tug), plus
screen shake.

## Code layout

- `src/core/`: shared primitives: seeded RNG, the commodity market, formatting, the drawing kit,
  animation helpers, page furniture (tooltips, shop column, alerts, log).
- `src/towns/<town>/economy.mjs`: a town's rules (no DOM), imported by its page and its sim.
- `src/towns/<town>/page.mjs`: a town's scene and column. `music.mjs`: its soundtrack.
- `src/world.mjs`: wallet, travel, background ticking, cross-town links, saves (with import of an
  Incremendle save of the original game).
- `src/app.mjs`: the shell: save/load, audio, the frame loop, the coast road, menus.
- `sim/`: seeded pacing sims. `tests/`: golden, pacing, world and browser checks.

Deliberately not built yet (per the brief: playtest first): a generic town interface, events or
upgrade engines shared across towns, intertown trade routes beyond the two links, late-game systems.

## Playtest questions

1. Does Tanglewake's hold-and-release feel as good as scratching? Is the red line readable? Are
   snaps fair or frustrating?
2. Is the jump from Lowmarsh's ending to Tanglewake's first minutes satisfying, or does the shared
   wallet make the first purchases feel unearned?
3. Do players go back to Lowmarsh? Do they notice the string and kelp links, and do the links
   change what they do?
4. Is ~2× Lowmarsh's length right for the second town? Where do people stall?
5. Does the background income feel like an empire running, or like noise?
