// The cove's physics: a grid of 5-pixel cells, rock and sunk things. Everything is axis-aligned and
// deterministic, so the page, the pacing sim and the tests all settle objects the same way.
//
//  - Each kind of object is a compound shape: a little mask of cells ('.' is water). It never rotates.
//  - Dropped from the barge, it sinks one row at a time. A current pushes it sideways as it goes
//    (light things more than heavy ones), and it stops when any cell would hit rock or another object.
//  - Then it balances: if its centre of mass is outside the span of the cells holding it up, it slides
//    a column towards the unsupported side and sinks on from there. Repeat until it is stable or wedged.
//  - Reef quality comes straight off the grid: height (the top of the highest object), shelter (nooks:
//    open cells with an object close above them, where fish move in) and surface (object cells open to
//    the water, where life grows).
//
// Rows count up from the seabed (row 0 is the bottom). The water's surface is at row ROWS.
export const CELL = 5, COLS = 80, ROWS = 36, GR = ROWS + 8;
export const BED_Y = 244;                       // the canvas y of the bottom of row 0
export const SURF_Y = BED_Y - ROWS * CELL;      // 64: the water's surface on the canvas
export const ZL = 9, ZR = 70;                   // where the barge can drop (the shape's centre column)
export const COVER = 3;                         // a nook needs an object within this many cells above it

// The cove's rock: steep sides, a flat sandy floor with two low outcrops.
export const ROCK = Array.from({ length: COLS }, (_, c) => {
  if (c < 8) return Math.max(1, 33 - c * 4);
  if (c > 71) return Math.max(1, 33 - (79 - c) * 4);
  let h = 1;
  if (c >= 21 && c <= 26) h += c >= 23 && c <= 24 ? 3 : 2;
  if (c >= 55 && c <= 58) h += 1;
  return h;
});

// Parse a mask (rows top-down) into cells measured from the shape's bottom-left.
const shapes = new Map();
export function shape(rows) {
  const key = rows.join('|');
  if (shapes.has(key)) return shapes.get(key);
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), cells = [];
  rows.forEach((row, i) => [...row].forEach((ch, dx) => { if (ch !== '.' && ch !== ' ') cells.push({ dx, dy: h - 1 - i, ch }); }));
  const inMask = new Set(cells.map(q => q.dx + ',' + q.dy));
  const bottoms = cells.filter(q => !inMask.has(q.dx + ',' + (q.dy - 1)));
  const com = cells.reduce((a, q) => a + q.dx + 0.5, 0) / cells.length;
  const s = { w, h, cells, bottoms, com, n: cells.length };
  shapes.set(key, s); return s;
}

// ---------- The grid ----------
// 0 water, -1 rock, otherwise the object's index + 1.
export function emptyGrid() {
  const g = new Int16Array(COLS * GR);
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROCK[c]; r++) g[r * COLS + c] = -1;
  return g;
}
export const at = (g, c, r) => (c < 0 || c >= COLS || r < 0) ? -1 : r >= GR ? 0 : g[r * COLS + c];
export function stamp(g, sh, c, r, v) { for (const q of sh.cells) g[(r + q.dy) * COLS + c + q.dx] = v; }
export function fits(g, sh, c, r) {
  if (c < 0 || c + sh.w > COLS || r < 0 || r + sh.h > GR) return false;
  for (const q of sh.cells) if (g[(r + q.dy) * COLS + c + q.dx] !== 0) return false;
  return true;
}
export function build(objs, kinds) {
  const g = emptyGrid();
  objs.forEach((o, i) => stamp(g, shape(kinds[o.k].mask), o.c, o.r, i + 1));
  return g;
}

// Which way a resting shape tips: -1 left, +1 right, 0 balanced.
export function balance(g, sh, c, r) {
  let lo = Infinity, hi = -Infinity;
  for (const q of sh.bottoms) if (at(g, c + q.dx, r + q.dy - 1) !== 0) { lo = Math.min(lo, q.dx); hi = Math.max(hi, q.dx + 1); }
  if (lo === Infinity) return 0;              // not resting on anything (can't happen once landed)
  if (sh.com < lo - 1e-6) return -1;
  if (sh.com > hi + 1e-6) return 1;
  return 0;
}

// Sink a shape from (c, r). drift: columns the current carries it per row fallen (signed).
// Returns where it comes to rest, the path it took ([c, r] corners), and whether it slid off something.
export function sink(g, sh, c, r, drift = 0) {
  if (!fits(g, sh, c, r)) return null;
  const path = [[c, r]];
  let acc = 0, slid = 0, moved = false;
  for (let i = 0; i < 600; i++) {
    if (drift) {
      acc += drift;
      while (Math.abs(acc) >= 1) {
        const d = Math.sign(acc);
        if (fits(g, sh, c + d, r)) { c += d; acc -= d; moved = true; } else { acc = 0; break; }
      }
    }
    if (fits(g, sh, c, r - 1)) { r--; moved = true; continue; }
    if (moved) { path.push([c, r]); moved = false; }
    const t = balance(g, sh, c, r);
    if (t && fits(g, sh, c + t, r)) { c += t; slid++; path.push([c, r]); continue; }
    break;
  }
  if (moved) path.push([c, r]);
  return { c, r, path, slid };
}

// ---------- Reading the reef ----------
// Per column: the top of the highest object cell (0 if none) and the nooks (open cells with an object
// cell no more than COVER above them, under the column's top).
export function colTop(g, c) { for (let r = GR - 1; r >= 0; r--) if (g[r * COLS + c] > 0) return r + 1; return 0; }
export function colNooks(g, c) {
  let n = 0, cover = 0;
  for (let r = GR - 1; r >= 0; r--) {
    const v = g[r * COLS + c];
    if (v > 0) cover = COVER;
    else if (v === 0 && cover > 0) { n++; cover--; }
    else if (v < 0) break;
    else cover = Math.max(0, cover - 1);
  }
  return n;
}
// The highest the reef reaches, and the surface any one object shows to the water.
export function height(g) { let h = 0; for (let c = 0; c < COLS; c++) h = Math.max(h, colTop(g, c)); return h; }
export function exposed(g, sh, c, r) {
  let n = 0;
  for (const q of sh.cells) {
    const x = c + q.dx, y = r + q.dy;
    if (at(g, x - 1, y) === 0 || at(g, x + 1, y) === 0 || at(g, x, y + 1) === 0 || at(g, x, y - 1) === 0) n++;
  }
  return n;
}
// The ground under each column: the top of rock or reef (where the seabed or reef is).
export function ground(g, c) { for (let r = GR - 1; r >= 0; r--) if (g[r * COLS + c] !== 0) return r + 1; return 0; }
