# Wilt Your Way to Wealth

A cozy incremental game about finding value in forgotten things, played on a little fictional
computer. It boots with one game installed, *Wilt Your Way to Wealth*. Finish it and a disk turns up
with another, and so on through five. Each game has its own world, money and ending, and installed games keep running while
you play something else. See [docs/design.md](docs/design.md).

## Play

Static files, no build step, works offline:

```sh
npm run serve          # http://localhost:8080/
```

Debug: add `?debug` to the URL for `window.__game` (`__game.finish('wilt')` finishes a game). Playtest links: `#skip-to-reel`, `#skip-to-scrap`, `#skip-to-polish`, `#skip-to-sink` finish every game before the target, install it and open it (`#skip-to-second-game` still works).

## Check

```sh
npm test               # golden Lowmarsh sim, pacing sims, the computer model (installs, saves, migration)
npm run check          # browser check (Playwright): boot → play → finish → disk → install → switch → reload, migration, offline, touch, phone
npm run sim            # both games back to back on the computer model, seeded
node sim/tanglewake.mjs 30 3 -v     # the fishing game alone: [sitting minutes] [hours away]
```

## Layout

- `src/app.mjs`: the computer's shell (boot, desktop, menu bar, windows, installer, audio, frame loop)
- `src/apps.mjs`: the software library; `src/computer.mjs`: installs, completions, saves, migration
- `src/towns/lowmarsh/`: *Wilt Your Way to Wealth* (the original game's economy, page, music and art)
- `src/towns/tanglewake/`: *Reel Your Way to Riches* (Tanglewake)
- `src/towns/tinspar/`: *Scrap Your Way to Success*; `src/towns/pearlwick/`: *Polish Your Way to
  Prosperity*; `src/towns/cove/`: *Sink Your Way to the Top*
- `src/games.mjs`: the browser side of the library; `docs/game-contract.md`: how to add a game
- `src/core/`: shared primitives (seeded RNG, commodity market, formatting, 1-bit drawing kit,
  tweens/particles/rope, tooltips/shop/alerts); `src/os/`: the computer's icons
- `sim/`, `tests/`: seeded sims, golden output, tests
- `vendor/`: the Incremendle audio/music/sprite kit, Strudel, self-hosted fonts

## License

AGPL-3.0-or-later. Lowmarsh's code, art and music come from Incremendle (AGPL-3.0). Strudel is
AGPL-3.0-or-later; the fonts are SIL OFL 1.1; icon sources and their licenses are listed in
`src/towns/lowmarsh/credits.json`.
