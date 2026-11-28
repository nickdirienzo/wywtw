# Wilt Your Way to Wealth

A cozy incremental game about finding value in forgotten things and helping small communities
prosper. You're a travelling tinkerer on a small coast. In Lowmarsh you help a wilted flower grow its
kite-recycling business; when it reaches its milestone, a heron writes from Tanglewake, and so on
down the coast: Tinspar, Pearlwick and Wrack Cove (those three are provisional). Each business keeps
its own money and keeps working while you're elsewhere, and the businesses can start trading with
each other. See [docs/design.md](docs/design.md).

## Play

Static files, no build step, works offline:

```sh
npm run serve          # http://localhost:8080/
```

**Playtesting:** add `?playtest` to the URL. It keeps a separate save, and its panel can take you to any
town at any point in its game (early, mid, late, the finale, the ending), run time faster, trigger
events, preview letters and endings, and show all the game's text as a script. `#skip-to-tinspar`
(and `-tanglewake`, `-pearlwick`, `-cove`) open a playtest save at that town. `?debug` exposes
`window.__game`.

**Writing:** every word the player reads is in a content file: `src/towns/<town>/text.mjs`,
`src/text/letters.mjs`, `src/text/interface.mjs`. See [src/text/README.md](src/text/README.md).

## Check

```sh
npm test               # golden Lowmarsh sim, pacing sims, the world (travel, letters, arrangements, saves)
npm run check          # browser check (Playwright): Lowmarsh → milestone → letter → Tanglewake → back, arrangements, offline, touch, phone
npm run sim            # the whole coast on the world model, seeded (--two for two towns, --no-links to compare)
node sim/tanglewake.mjs 30 3 11 -v  # the fishing game alone: [sitting minutes] [hours away] [seed]
node sim/pace.mjs                   # the pacing table: every town on four seeds, the coast on three
```

## Layout

- `src/app.mjs`: the shell (the coast road, travel, letters, catalogue modal, saving, audio)
- `src/towns.mjs`, `src/world.mjs`, `src/links.mjs`: the towns, the player's journey and saves, the
  arrangements between businesses
- `src/towns/<town>/`: each town's economy, page, music and text (Lowmarsh, Tanglewake; Tinspar,
  Pearlwick and the cove are provisional)
- `src/text/letters.mjs`: letters; `src/pages.mjs`, `src/ui/`: browser wiring and road markers
- `src/goods.mjs`: what every material is worth on the coast, in dollars; each town's market is
  priced from it
- `src/core/`: shared primitives (seeded RNG, commodity market and exchange, formatting, 1-bit drawing
  kit, tweens/particles/rope, tooltips/shop/alerts)
- `sim/`, `tests/`: seeded sims, golden output, tests; `docs/`: design, the audit, adding a town

## License

AGPL-3.0-or-later. Lowmarsh's code, art and music come from Incremendle (AGPL-3.0). Strudel is
AGPL-3.0-or-later; the fonts are SIL OFL 1.1; icon sources and their licenses are listed in
`src/towns/lowmarsh/credits.json`.
