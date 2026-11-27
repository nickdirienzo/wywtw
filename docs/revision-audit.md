# Audit: the travelling-tinkerer direction

This compares the repository against the creative direction revision, which supersedes the
fictional-computer direction. For each part: **keep**, **remove** or **adapt**. The design doc
(`docs/design.md`) has the resulting design; this file records the decisions.

## Keep

- **Both games' mechanics, economies and pacing.** Lowmarsh is still the Incremendle original,
  checked line for line by the golden sim. Tanglewake keeps its reeling, cormorants, auction and
  traction-engine finale.
- **The shared primitives.** `src/core/`: seeded RNG, the commodity market, the exchange helpers,
  formatting, the drawing kit, tweens/particles/rope, tooltips/shop/log/alerts.
- **Per-business finances.** Each business keeps its own cash, inventory and upgrades. There's no
  shared wallet.
- **Unlocking by milestone.** A business's conclusion unlocks the next town.
- **Background automation** for towns you're not in, and **offline progress**: each town by its own
  rules.
- **The catalogue as a modal over the scene**, the market strip under it, the meter and the log.
  This is game UI, not operating-system chrome.
- **Music** (Lowmarsh, Tanglewake), touch fixes, the iOS audio unlock.
- **Seeded sims, the golden test, and browser checks.**

## Remove

- **The fictional computer**: boot screen, desktop, desktop icons, menu bar with system glyph and
  clock, app switcher, disks, installer, "About This Computer", window close boxes, the quiet
  desktop.
- **The games-within-a-game framing**: application titles (*Reel Your Way to Riches* and the rest of
  the series), the "publisher", the spoiler guard that kept games from mentioning each other. The
  world is now openly one place.
- **Mac-style window chrome as a requirement**: striped title bars and the double-bordered alert
  style. Replaced by plain framed panels as a provisional prototype for the art director.

## Adapt

| Was | Becomes |
|---|---|
| `src/apps.mjs` (software library) | `src/towns.mjs`: the towns, their businesses and proprietors, what each one's milestone opens up |
| `src/computer.mjs` (installed/available/completed/focus) | `src/world.mjs`: towns known, the town you're in, milestones reached, letters, standing arrangements between businesses |
| `src/games.mjs` + `src/os/icons.mjs` | `src/pages.mjs`: each town's page, music and map marker |
| A disk turning up, then installing | A letter arrives (the heron writes from Tanglewake); the town appears on the coast road |
| Launch / switch / close to desktop | Travel along the coast road; there's always a town on screen |
| The "series" titles | One game, *Wilt Your Way to Wealth*; towns are places: **Lowmarsh**, **Tanglewake** |
| Cross-game spoiler guard | Removed. The world is openly connected; the tests check the relationships instead |
| Dialogue inline in page code | The main narrative text moves to `text.mjs` files (see "Writing") |

## Provisional towns (out of scope)

Tinspar (Scrap), Pearlwick (Polish) and the cove (Sink) were prototyped under the previous
direction.

- **Not reachable in the game.** They aren't in `src/towns.mjs`.
- **Kept on file.** Their folders, sims and tests stay in the repository, and their headless tests
  still run, as reference for when those towns are designed again.
- **Their pages are out of date.** They use the superseded "built window" contract, and their
  titles and framing belong to the old direction.
- **Old saves.** Progress in them is set aside (`shelved`) rather than deleted.

## Interconnection: the foundations

The brief asks for the foundations of an interconnected world without a trading engine. That means
two hand-written, mutually beneficial arrangements between the businesses. Each is introduced by a
letter, is optional, and can be stopped:

- **String for the line.** Tanglewake buys string from the flower: a new buyer for the flower's
  string, at its fair price. The heron gets stronger line.
- **Kelp for the worms.** Lowmarsh buys the kelp that piles up on Tanglewake's pier: money for the
  heron from something nobody wanted. The flower's worms clean faster.

Money moves between the two businesses' own tills; nothing pools. This is the milestone-1 idea
(string → line, kelp → worms), rebuilt as trade between independent businesses that the player
arranges, not shared stock.

## Writing

The brief calls for a human editorial pass and asks not to expand generated dialogue.

- **No new voices.** The rhyming flower and the forecasting heron stay as concepts; their lines are
  provisional.
- **Text moves out of the page code.** The main narrative text (log lines, purchase lines, event
  texts, endings, letters) goes into `src/towns/<town>/text.mjs` and `src/text/letters.mjs`, so it
  can be read and edited apart from gameplay logic.
- **Upgrade descriptions stay where they are.** They're in the economy files, and Lowmarsh's are
  covered by the golden test. They're listed as the next extraction.
- **New copy** is limited to what the new structure needs: travel, letters, two arrangements.
