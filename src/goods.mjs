// What things are worth on the coast. One currency (dollars) and one table of underlying values, so
// brass is brass whether it comes off a ship's bell in Tanglewake or out of a machine in Tinspar.
//
// Each town's market is built from this table (`mat` below). A town sells a good in its own unit (a
// bar of iron, a coil of wire), declared as so many of the good's reference unit (`per`), and at a
// local price (`local`): how much its own buyers want it, or how scarce it is there. Locals stay near
// 1; tests/goods.test.mjs checks that every town's prices come from here and stay in range.
//
// The businesses aren't the same size. A kite recycler and a salvage auction earn very different
// sums; those differences come from what they sell and how much of it, not from different money.

export const GOODS = {
  // Lowmarsh: what kites are made of
  paper:     { name: 'paper',          ref: 'sheet',     value: 1 },
  string:    { name: 'string',         ref: 'yard',      value: 1.5 },
  silk:      { name: 'silk',           ref: 'panel',     value: 8 },
  bamboo:    { name: 'bamboo',         ref: 'spar',      value: 5 },
  ripstop:   { name: 'ripstop',        ref: 'panel',     value: 45 },
  goldThread:{ name: 'gold thread',    ref: 'spool',     value: 250 },
  // Metals: shared by the harbour and the Works
  tin:       { name: 'tin',            ref: 'lb',        value: 0.5 },
  iron:      { name: 'iron',           ref: 'lb',        value: 0.8 },
  brass:     { name: 'brass',          ref: 'lb',        value: 4 },
  copper:    { name: 'copper',         ref: 'lb',        value: 6 },
  // Tanglewake: what the river brings down
  seaGlass:  { name: 'sea glass',      ref: 'jar',       value: 1.8 },
  rubber:    { name: 'rubber',         ref: 'boot',      value: 2.7 },
  pearl:     { name: 'pearls',         ref: 'pearl',     value: 500 },   // also grown on the reef
  line:      { name: 'fishing line',   ref: 'yard',      value: 0.12 },  // the chandler's cheap cotton (cf. braided kite string)
  kelp:      { name: 'kelp',           ref: 'strand',    value: 0.6 },   // nobody bid for it until the flower did
  // Tinspar: parts
  smalls:    { name: 'gears & springs', ref: 'piece',    value: 1.5 },
  clockwork: { name: 'clockwork',      ref: 'movement',  value: 30 },
  fittings:  { name: 'steam fittings', ref: 'fitting',   value: 200 },
  // Pearlwick: antiques, by category (a restored piece is worth far more than its metal)
  oddments:  { name: 'oddments',       ref: 'box',       value: 0.4 },
  bricabrac: { name: 'bric-à-brac',    ref: 'piece',     value: 4 },
  china:     { name: 'fine china',     ref: 'piece',     value: 14 },
  silver:    { name: 'silver & brass', ref: 'piece',     value: 16 },
  clocks:    { name: 'clocks',         ref: 'piece',     value: 45 },
  glassware: { name: 'glassware',      ref: 'lot',       value: 120 },
  objets:    { name: "objets d'art",   ref: 'piece',     value: 480 },
  // Wrack Cove: the reef's rent
  mussels:   { name: 'mussels',        ref: 'sack',      value: 1 },
  lobsters:  { name: 'lobsters',       ref: 'lobster',   value: 6 },
  sponges:   { name: 'sponges',        ref: 'sponge',    value: 4 },
  urchins:   { name: 'sea urchins',    ref: 'tray',      value: 15 },
  coral:     { name: 'coral cuttings', ref: 'cutting',   value: 60 },
};

export const LOCAL_RANGE = [0.8, 1.25];   // how far a town's price may sit from the coast's

// What one unit of a good is worth in a town: per × value × local, to the cent.
export const worth = (good, per = 1, local = 1) => Math.round(GOODS[good].value * per * local * 100) / 100;

// A market entry for a town's MATS table: { name, unit, base, depth, tier } plus where its price
// comes from. `per`: reference units in one of the town's units; `local`: local demand or scarcity.
export function mat(good, { name, unit, per = 1, local = 1, depth, tier, ...rest }) {
  if (!GOODS[good]) throw new Error(`no such good: ${good}`);
  return { name, unit, base: worth(good, per, local), depth, tier, good, per, local, ...rest };
}
