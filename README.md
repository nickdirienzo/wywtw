# Wilt Your Way to Wealth

A cozy incremental game about finding value in forgotten things and helping small communities
prosper. You're a travelling tinkerer on a small coast. In Lowmarsh you help a wilted flower grow its
kite-recycling business; when it reaches its milestone, a heron writes from Tanglewake. Each business
keeps its own money and keeps working while you're elsewhere, and the businesses can start trading
with each other. See [docs/design.md](docs/design.md).

## Play

Static files, no build step, works offline:

```sh
npm run serve          # http://localhost:8080/
```

Debug: add `?debug` to the URL for `window.__game`. `#skip-to-tanglewake` helps the flower reach its milestone and takes you to Tanglewake.

## Check

```sh
npm test               # golden Lowmarsh sim, pacing sims, the world (travel, letters, arrangements, saves, migration)
npm run check          # browser check (Playwright): Lowmarsh → milestone → letter → Tanglewake → back, arrangements, migration, offline, touch, phone
npm run sim            # both towns back to back on the world model, seeded (--no-links to compare)
node sim/tanglewake.mjs 30 3 -v     # the fishing game alone: [sitting minutes] [hours away]
```

## Layout

- `src/app.mjs`: the shell (the coast road, travel, letters, catalogue modal, saving, audio)
- `src/towns.mjs`, `src/world.mjs`, `src/links.mjs`: the towns, the player's journey and saves, the
  arrangements between businesses
- `src/towns/lowmarsh/`, `src/towns/tanglewake/`: each town's economy, page, music and text
- `src/text/letters.mjs`: letters; `src/pages.mjs`, `src/ui/`: browser wiring and road markers
- `src/core/`: shared primitives (seeded RNG, commodity market and exchange, formatting, 1-bit drawing
  kit, tweens/particles/rope, tooltips/shop/alerts)
- `src/towns/{tinspar,pearlwick,cove}/`: provisional prototypes from an earlier direction, not in the
  game (see `docs/revision-audit.md`)
- `sim/`, `tests/`: seeded sims, golden output, tests; `docs/`: design, the audit, adding a town

## License

AGPL-3.0-or-later. Lowmarsh's code, art and music come from Incremendle (AGPL-3.0). Strudel is
AGPL-3.0-or-later; the fonts are SIL OFL 1.1; icon sources and their licenses are listed in
`src/towns/lowmarsh/credits.json`.
