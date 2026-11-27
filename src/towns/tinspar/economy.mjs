// PLACEHOLDER: replaced by the real game. Keeps the computer wired while it is being built.
export const GOAL = 1e9;
export function newState() { return { t: 0, cash: 0, earned: 0, sold: 0, seen: [], up: {}, ended: false, post: false, show: null, lastSeen: Date.now() }; }
export function step(S, dt) { if (S.ended && !S.post) return {}; S.t += dt; return {}; }
export function offline() { return null; }
export const ready = () => false;
