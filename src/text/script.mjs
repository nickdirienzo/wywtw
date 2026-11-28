// A town's text as a script: every beat in order, with who says it and when, so a writer can read a
// chapter or one character's whole story. Used by the playtest tools; headless, so tests use it too.

// A function line, shown as its words with the game's ${…} slots left in.
export function shown(t) {
  if (typeof t !== 'function') return String(t);
  const src = t.toString();
  const body = src.slice(src.indexOf('=>') + 2).trim();
  const m = body.match(/^`([\s\S]*)`$/);
  return m ? m[1] : body;
}

// Keys that hold settings or ids, not words.
const META = new Set(['who', 'when', 'reveals', 'offer', 'pick']);
const isWords = v => typeof v === 'string' || typeof v === 'function' || (Array.isArray(v) && v.flat().every(x => typeof x === 'string' || typeof x === 'function'));

// Flatten TEXT into beats: { chapter, path, who, when, lines: [string] }.
export function beats(TEXT) {
  const out = [];
  const walk = (node, path, who, when) => {
    if (node == null) return;
    if (typeof node === 'string' || typeof node === 'function') { out.push({ chapter: path[0], path: path.join(' › '), who, when, lines: [shown(node)] }); return; }
    if (Array.isArray(node)) { out.push({ chapter: path[0], path: path.join(' › '), who, when, lines: node.flat().map(shown) }); return; }
    if (typeof node !== 'object') return;
    const w = node.who ?? who, n = node.when ?? when;
    if ('text' in node) {
      const t = node.text;
      const lines = (Array.isArray(t) ? t.flat() : [t]).map(shown);
      // other words on the same beat (an arrangement's goods and unit) are labelled
      for (const [k, v] of Object.entries(node)) if (!META.has(k) && k !== 'text' && isWords(v)) for (const x of (Array.isArray(v) ? v.flat() : [v])) lines.push(`${k}: ${shown(x)}`);
      out.push({ chapter: path[0], path: path.join(' › '), who: w, when: n, lines });
      // a beat can carry more (a catalogue entry's description and its purchase line)
      for (const [k, v] of Object.entries(node)) if (!META.has(k) && k !== 'text' && v && typeof v === 'object' && !isWords(v)) walk(v, [...path, k], w, n);
      return;
    }
    // A small record of words (a letter: from, title, body, sign; an upgrade: name, desc) reads as one
    // entry, each part labelled.
    const parts = Object.entries(node).filter(([k]) => !META.has(k));
    if (parts.length && parts.every(([, v]) => isWords(v))) {
      const lines = [];
      for (const [k, v] of parts) for (const t of (Array.isArray(v) ? v.flat() : [v])) lines.push(`${k}: ${shown(t)}`);
      out.push({ chapter: path[0], path: path.join(' › '), who: w, when: n, lines });
      return;
    }
    for (const [k, v] of parts) walk(v, [...path, k], w, n);
  };
  for (const [k, v] of Object.entries(TEXT)) walk(v, [k], undefined, undefined);
  return out;
}

// One character's lines, in the order the player meets them.
export const by = (TEXT, who) => beats(TEXT).filter(b => b.who === who);
// Everyone who speaks, with how many lines each.
export function speakers(TEXT) {
  const n = {};
  for (const b of beats(TEXT)) n[b.who || '?'] = (n[b.who || '?'] || 0) + b.lines.length;
  return n;
}
