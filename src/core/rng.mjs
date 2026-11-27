// Seedable randomness shared by every town's simulation, so sims and tests are repeatable.
// The page leaves it on Math.random; sims call setRandom(rng(seed)).

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

let source = Math.random;
export const R = () => source();
export const setRandom = f => { source = f; };
export const pickWeighted = (pairs) => {
  let x = R() * pairs.reduce((a, [, v]) => a + v, 0);
  for (const [k, v] of pairs) { if ((x -= v) <= 0) return k; }
  return pairs[pairs.length - 1][0];
};
