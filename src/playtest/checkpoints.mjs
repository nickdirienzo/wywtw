// Playtest checkpoints: a whole world, built headlessly, with one town at a chosen point in its game.
//
// The towns before it are finished quickly (their endings reached, their letters delivered and read),
// so the road is open. The chosen town is played by its own sim's bot (the same "reasonable player"
// the pacing tests use) up to the checkpoint, so a mid-game save looks like a real mid-game: upgrades
// bought, helpers hired, stock on the shelves. Seeded, so the same choice gives the same save.
import * as World from '../world.mjs';
import { TOWNS, TOWN_IDS } from '../towns.mjs';
import { rng, setRandom } from '../core/rng.mjs';
import { playLowmarsh } from '../../sim/campaign.mjs';
import { runTanglewake } from '../../sim/tanglewake.mjs';
import { runScrap } from '../../sim/tinspar.mjs';
import { runPolish } from '../../sim/pearlwick.mjs';
import { runSink } from '../../sim/cove.mjs';

// How far a town is towards its milestone, 0..1.
export function progress(id, S) {
  const E = TOWNS[id].E;
  if (id === 'cove') { const t0 = E.reefTop(E.newState()); return Math.max(0, Math.min(1, (E.reefTop(S) - t0) / (E.READY_TOP - t0))); }
  return Math.min(1, S.earned / E.GOAL);
}
const topTier = id => ({ tinspar: TOWNS.tinspar.E.MAX_TIER, cove: 4 })[id] ?? 4;
const atTop = (id, S) => id === 'cove' ? S.lv.permit >= 4 : S.tier >= topTier(id);

// The checkpoints, in order. `until` stops the bot; `after` adjusts the result.
export const CHECKPOINTS = {
  start:  { name: 'Just arrived',        until: () => true },
  early:  { name: 'Early (10 min in)',   until: (id, S, t) => t >= 600 },
  mid:    { name: 'Mid-game',            until: (id, S) => progress(id, S) >= 0.3 },
  late:   { name: 'Late game',           until: (id, S) => progress(id, S) >= 0.75 },
  finale: { name: 'The finale is ready', until: (id, S) => atTop(id, S) && (id === 'cove' ? TOWNS.cove.E.reefTop(S) >= TOWNS.cove.E.READY_TOP - 2 : progress(id, S) >= 0.98),
            after: (id, S) => { if (id !== 'cove') S.earned = Math.max(S.earned, TOWNS[id].E.GOAL); } },
  ending: { name: 'The ending',          until: () => false },
  after:  { name: 'After the ending',    until: () => false, after: (id, S) => { S.post = true; } },
};
export const CHECKPOINT_IDS = Object.keys(CHECKPOINTS);

// Finish a town at once (for the towns before the one being tested): its milestone reached.
export function finishQuickly(W, id) {
  const S = W.towns[id], E = TOWNS[id].E;
  S.ended = true; S.post = true;
  if (typeof E.GOAL === 'number' && id !== 'cove') S.earned = Math.max(S.earned, E.GOAL);
  if (id === 'lowmarsh') { S.tier = 4; S.wormN = Math.max(S.wormN, 20); }
  if (id === 'tanglewake') { S.tier = 4; S.corm = Math.max(S.corm, 4); }
  if (id === 'tinspar') { S.tier = Math.max(S.tier, E.MAX_TIER); S.appr = Math.max(S.appr, 4); }
  if (id === 'pearlwick') { S.tier = Math.max(S.tier, 4); S.appr = Math.max(S.appr, 3); }
  if (id === 'cove') { S.lv.permit = Math.max(S.lv.permit, 4); S.crews = Math.max(S.crews || 0, 2); }
  World.tick(W, 0, null);
}

const RUN = {
  tanglewake: runTanglewake, tinspar: runScrap, pearlwick: runPolish, cove: runSink,
};

// A world at a checkpoint in `town`. Returns { W, played } (sim seconds played in that town).
export function buildWorld(town, checkpoint = 'start', { seed = 5 } = {}) {
  if (!TOWNS[town]) throw new Error(`no town ${town}`);
  const cp = CHECKPOINTS[checkpoint];
  if (!cp) throw new Error(`no checkpoint ${checkpoint}`);
  const rnd = rng(seed); setRandom(rnd);
  const W = World.loadWorld(null);
  for (const id of TOWN_IDS) { if (id === town) break; finishQuickly(W, id); }
  World.travel(W, town);
  const S = W.towns[town];
  let played = 0;
  if (checkpoint !== 'start') {
    const until = (St, t) => cp.until(town, St, t);
    const onStep = dt => { World.tick(W, dt, town); played += dt; };
    if (town === 'lowmarsh') played = playLowmarsh(W, rnd, { until });
    else RUN[town]({ S, rnd, until, onStep, onAway: secs => World.away(W, secs)[town] });
  }
  cp.after?.(town, S);
  World.tick(W, 0, town);
  for (const l of W.letters) l.read = true;   // nothing waiting in the post
  setRandom(Math.random);
  return { W, played };
}
