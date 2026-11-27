# Wilt Your Way to Wealth

A cozy incremental game about finding value in forgotten things, a standalone continuation of
Incremendle's *Wilt Your Way to Wealth*. Work in progress: milestone 1 is Lowmarsh + Tanglewake.

- `src/core/`: shared primitives (seeded RNG, commodity market, formatting)
- `src/towns/lowmarsh/`: the original kite game's economy, ported unchanged in behaviour
- `src/towns/tanglewake/`: the fishing-for-salvage economy
- `src/world.mjs`: shared wallet, travel, background automation, cross-town links
- `sim/`: headless seeded pacing sims (`node sim/lowmarsh.mjs`, `node sim/tanglewake.mjs`)
- `tests/golden/`: the original game's sim output; the Lowmarsh port must reproduce it exactly
- `vendor/`: audio/music/sprite kit and Strudel from Incremendle, self-hosted fonts

License: AGPL-3.0-or-later.
