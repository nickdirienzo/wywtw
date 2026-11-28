// Reading a line of text from a content file (see src/text/README.md).
//
// A beat is { who, when, text }. Its text is a string, a function that fills in numbers and names, or
// a list of alternatives. Gameplay code asks for the words through these helpers and never writes
// player-facing words itself.

const textOf = b => (b && typeof b === 'object' && !Array.isArray(b) && 'text' in b) ? b.text : b;
const fill = (t, args) => (typeof t === 'function' ? t(...args) : t);

// The words of a beat. A list of alternatives gives one at random (Math.random: text never changes
// how the game plays, and sims don't read it).
export function line(beat, ...args) {
  let t = textOf(beat);
  if (Array.isArray(t)) t = t[Math.floor(Math.random() * t.length)];
  return fill(t, args);
}
// The i-th of a list (by level, in order); the last one if i runs past the end.
export function nth(beat, i, ...args) {
  const t = textOf(beat);
  return fill(Array.isArray(t) ? t[Math.max(0, Math.min(i, t.length - 1))] : t, args);
}
// Every alternative, filled in (for code that picks itself, e.g. with the sim's seeded pick).
export function all(beat, ...args) {
  const t = textOf(beat);
  return (Array.isArray(t) ? t : [t]).map(x => fill(x, args));
}
