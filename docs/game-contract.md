# Adding a game to the computer

Each game is independently developable, playable and testable. A game lives in its own folder,
`src/towns/<town>/`. It shares only `src/core/` (seeded RNG, the commodity market, formatting, the
1-bit drawing kit, tweens/particles/rope, tooltips/shop/alerts/log) and `vendor/kit/sprites.mjs`.
Wiring it into the computer takes one entry in `src/apps.mjs` (headless) and one in `src/games.mjs`
(browser).

## Files

| file | what |
|---|---|
| `src/towns/<town>/economy.mjs` | The rules, with no DOM: state, time, buying, the ending, time away. Imported by the page, its sim and its tests. |
| `src/towns/<town>/page.mjs` | `export function create<Name>(app)`: draws the scene and runs the game in the window the shell built. |
| `src/towns/<town>/icon.mjs` | `export function icon()`: the 16×16 desktop icon (`Sprites.pixel`), in the system's ink `#232338` and paper `#f4f3ec` plus the game's own accents. Also `export const META = { shopLabel, files, awayQuote }`. |
| `sim/<id>.mjs` | `export function run<Name>({ seed, sit, away, verbose })` → `{ S, log, played, gaps, summary }`: a seeded pacing sim with a "reasonable player" bot, plus a CLI. |
| `tests/<id>.test.mjs` | Pacing across seeds, and the economy's rules. |

## Economy (`economy.mjs`)

- `newState()` returns plain JSON. It must have:
  - `t, cash, earned, sold, seen: [], up: {}, ended: false, post: false, show: null`;
  - `lastSeen`;
  - whatever else the game needs.
  - Nested records named `lv`, `inv` or `up` are merged over defaults on load. A game with a market
    uses `createMarket` from `src/core/market.mjs` and exports `market`, so the computer can merge
    `mk`.
- `step(S, dt)` advances everything that happens without the player: automation, markets, events.
  It returns what happened, for the page. It does nothing when `S.ended && !S.post`.
- `offline(S, secs)`: time away. Cap it at 2 hours, at a fraction of an attended game (about 1/30 to
  1/50). Return a summary, or null.
- `GOAL`, `ready(S)`, `startShowdown(S)` (the finale), and `items/bought/buy…` for the catalogue.
- Randomness only through `R()` from `src/core/rng.mjs`, so sims and tests are repeatable.
- Every game owns its money. Nothing from any other game: no shared stock, no shared wallet.
- **The money side is the same in every game: Wilt Your Way to Wealth's bulk-commodity economy.**
  Income comes only from selling materials on the game's market. There are no orders, offers or
  fees.
  - Define `MATS` (name, unit, base price, depth, unlock tier) and build the market with
    `createMarket`. Keep `S.inv` (units held) and `S.mk` (the market book).
  - Use `src/core/exchange.mjs`: `autoSell` for the broker upgrade, `priceEvent`/`endPriceEvent`
    for rumours and gluts, and `awaySales` (or the same shape) for time away.
  - Add a "more buyers" upgrade line that multiplies market depth.
  - The page's market strip is `createExchange` from the same file: the same rows, the same Sell
    button, and a price chart once a ticker-like upgrade is bought.

## Page (`page.mjs`)

`create<Name>(app)` receives:

- `app.id`, `app.title`;
- `app.state`: this game's state (the same object the computer saves);
- `app.root`: the empty body of the game's window. Build everything inside it, and prefix element
  ids with `${app.id}-`.
- `app.barRight`: the slot on the right of the window's title bar (location, tier).
- `app.shopEls`: `{ shopEl, affordEl, shelfEl, shelfList, shelfCount }` for `createShop` in
  `src/core/ui.mjs`. The catalogue is a modal over the window, opened from the menu bar.
- `app.shopState(app.id, { open, fresh, n })`: call it after each catalogue render.
- `app.save()`, `app.ui` / `app.saveUi()` (per-viewer UI state), `app.refresh()`, `app.musicUpdate()`;
- `app.finished(app.id, lines)`: call it exactly once, when the ending is reached (not again on a
  reload). The computer turns up the next game's disk.

It returns:

```js
{ id, palette: { ink, paper, pink, mint, thistle }, stage /* the main canvas */,
  init, show, tick(dt), draw(t, dt), musicKey /* null until it has music */,
  awayNote(got), affordable(), say(text, quoted), showAlert(title, text, quote), debug }
```

- **Layout.** Reuse the existing classes so every game reads as the same computer:
  - `.stagewrap` holding a `canvas.scene` 400×260 (CSS sizes it to fit the screen);
  - `.status` with `.tipped` items and a `.gauge` where it fits;
  - a `.market` strip for selling (or the game's own way of selling, in the same visual language);
  - `.meter` (the goal), `.log` (the protagonist's voice), `.alert` (events);
  - an ending `<section class="win ending">` appended after the window, in the game's section
    (`app.root.closest('section')`).
- **Palette.** Five colours: ink, paper, two accents and a desktop tone. The shell applies them while
  the game is open.
- **Input.** Pointer events, working for mouse and touch alike: tap, hold and drag. Keep
  `touch-action: none` on the canvas; it's in the `.scene` class. Give a keyboard way to play,
  respect `prefers-reduced-motion`, and keep everything on screen at phone width.
- **Sound.** Not yet: music and sound effects get their own pass. Keep a `sfx` object with a no-op
  function for each moment that should make a sound (`sfx.unscrew()`, `sfx.collapse()`…), so that
  pass only has to fill them in. `musicKey()` returns null.
- **Upgrades** follow the series' bar:
  - compact cells, two to three to a row;
  - the joke goes in the tooltip and the log;
  - every purchase shows in the scene, the silly ones most of all;
  - a Bought shelf; things stay visible once they've appeared;
  - about 20 upgrades and repeatables, no more systems than the game needs.

## Voice and world

- Each game has its own protagonist with a one-line verbal tic. The flower speaks in rhyme; the
  heron in shipping forecasts.
- Each has its own place, its own small cast and jokes, its own ending (a finale, then "keep going"
  into a postgame).
- **The reveal is protected.** No game names another game, the computer, the series, or another
  game's protagonist. A neighbouring town's name may come up once as an ordinary part of the world
  (a collector from Pearlwick, bottles from Tinspar), never explained. Small unexplained seeds are
  welcome; exposition is not.

## Pacing targets (the sim's efficient bot; people take longer)

- Something to buy inside the first minute and a half.
- Automation arrives about a fifth of the way in.
- No wait longer than about 10 minutes.
- About 60–130 sim minutes to the ending, starting from $0.
- Each game picks its own number scale on purpose.

## Wiring it in

In `src/apps.mjs`, add `{ id, title, short, version, place, E, unlocks, create, complete, background }`,
and point the previous game's `unlocks` at it. In `src/games.mjs`, add
`{ make, icon, shopLabel, files, awayQuote }`.
