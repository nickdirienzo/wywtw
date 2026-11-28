# Adding a town

Each town is independently developable and testable. A town lives in `src/towns/<town>/`. It shares
only `src/core/` (seeded RNG, the commodity market and exchange helpers, formatting, the 1-bit
drawing kit, tweens/particles/rope, tooltips/shop/log/alerts) and the vendored audio/music/sprite
kit. Lowmarsh and Tanglewake are the reference.

## Files

| file | what |
|---|---|
| `economy.mjs` | The rules, with no DOM: state, time, buying, the ending, time away. Imported by the page, its sim and its tests. |
| `page.mjs` | `create<Town>(app)`: draws the business's scene and runs its catalogue, in the town's panel in `index.html`. |
| `text.mjs` | Every word the player reads in this town: `CAST` and `TEXT` in chapters, each line with who and when (`src/text/README.md`). Gameplay code reads it through `src/text/line.mjs`. |
| `music.mjs` | Its soundtrack (optional until its sound pass). |
| `sim/<town>.mjs` | A seeded pacing sim with a "reasonable player" bot. |
| `tests/…` | Pacing across seeds, and the economy's rules. |

Wire it in:

- `src/towns.mjs`: `{ id, name, place, business, proprietor, E, opens, create, milestone, background }`.
  Point the previous town's `opens` at it, and add its invitation letter to
  `src/text/letters.mjs` (`invite:<id>`, with `reveals`).
- `src/pages.mjs`: `{ make, song, marker, stage, shop, awayQuote }`.
- `index.html`: its panel section (`data-for="<id>"`) and its catalogue modal. Or, instead, set
  `built: true` (with `shopLabel`) in `src/pages.mjs`: the shell builds the panel and catalogue and
  passes `app.root` (the empty body), `app.barRight` (the heading's status slot) and `app.shopEls`
  (the catalogue's elements). A built page returns its `palette` (`{ ink, paper, pink, mint,
  thistle }`), which the shell applies while the player is in that town.

## Economy

- **The state.** `newState()` returns plain JSON with `t, cash, earned, sold, seen, up, inv, mk,
  ended, post, show, lastSeen`. Nested `lv`, `inv` and `up` are merged over defaults on load.
- **The business owns its money.** Nothing is shared with any other town except through an
  arrangement (`src/links.mjs`).
- **The same money side as Lowmarsh.**
  - Income only from selling bulk materials on the town's market. Define `MATS` with `mat()` from
    `src/goods.mjs` (the good, the town's unit and how many reference units it holds, a local price
    near 1, depth, unlock tier); add a good to the table if it's new. Money is dollars. Build the
    market with `createMarket`.
  - A broker upgrade (`autoSell`), rumours and gluts (`priceEvent`), and a "more buyers" depth line.
  - Time away like `awaySales`.
- **Time and the ending.**
  - `step(S, dt)` runs what happens without the player and does nothing when `S.ended && !S.post`.
  - `offline(S, secs)` is capped at 2 hours, at a small fraction of attended play.
  - The milestone is `S.ended`, reached through a finale. Then comes a "keep going" postgame
    (`S.post`).
- **Boosts.** An effect another town can provide reads `S.boost.<name>` (default 1), which an
  arrangement sets each tick.
- **Randomness** only through `R()`, so sims are repeatable.

## Page

`create<Town>(app)` receives:

- `app.state`;
- `app.save()`, `app.ui`/`app.saveUi()`, `app.musicUpdate()`, `app.refresh()`;
- `app.shopState(id, { open, fresh, n })` after each catalogue render;
- `app.finished(id, lines)`, called once at the milestone.

It returns:

```js
{ id, stage, init, show, tick(dt), draw(t, dt), musicKey, awayNote(got), affordable(), say(text, quoted), showAlert(title, text, quote) }
```

Input works with the mouse, touch (tap, hold, drag) and the keyboard. It respects
`prefers-reduced-motion` and works at phone width.

## Pacing targets (the sim's efficient bot)

- Something to buy inside a minute and a half.
- Automation about a fifth of the way in.
- No wait over about 10 minutes.
- About 60–130 sim minutes to the milestone, starting from $0.
