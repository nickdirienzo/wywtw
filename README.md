# Wilt Your Way to Wealth

A cozy incremental game about finding value in forgotten things: a standalone continuation of
Incremendle's *Wilt Your Way to Wealth*. Milestone 1: **Lowmarsh** (scratch the mud off runaway kites
on Tumble Hill) and **Tanglewake** (fish salvage out of the harbour), joined by a coast road, one
wallet, and businesses that keep running while you're elsewhere. See [docs/design.md](docs/design.md).

## Play

Static files, no build step, works offline:

```sh
npm run serve          # http://localhost:8080/
```

Debug: add `?debug` to the URL, then `__game.skip()` in the console opens the coast road with some money.

## Check

```sh
npm test               # golden Lowmarsh sim, pacing sims, world/save tests
npm run check          # browser check (Playwright): both towns, both finales, music, reload, phone width
npm run sim            # the whole campaign, seeded
node sim/tanglewake.mjs 30 3 0 -v   # one town: [sitting minutes] [hours away] [$/s from elsewhere]
```

## Layout

- `src/core/`: shared primitives (seeded RNG, commodity market, formatting, 1-bit drawing kit,
  tweens/particles/rope, tooltips/shop/alerts)
- `src/towns/lowmarsh/`: the original game's economy, page, music and art
- `src/towns/tanglewake/`: the harbour
- `src/world.mjs`: wallet, travel, background automation, cross-town links, saves
- `src/app.mjs`: the shell
- `sim/`, `tests/`: seeded sims, golden output, tests
- `vendor/`: the Incremendle audio/music/sprite kit, Strudel, self-hosted fonts

## License

AGPL-3.0-or-later. Lowmarsh's code, art and music come from Incremendle (AGPL-3.0). Strudel is
AGPL-3.0-or-later; the fonts are SIL OFL 1.1; icon sources and their licenses are listed in
`src/towns/lowmarsh/credits.json`.
