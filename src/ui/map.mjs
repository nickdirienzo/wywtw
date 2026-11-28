// The coast, as a map. PLACEHOLDER ART AND LAYOUT, for the art director to react to: the coastline, the
// river, and the towns the tinkerer knows, each drawn at the stage its business has reached and with
// what its proprietor has built. Towns not yet discovered aren't shown. Simple shapes, the current
// town's colours. 400 × 260, like the scenes.
import { TOWNS } from '../towns.mjs';
import { built } from '../community.mjs';

export const W_ = 400, H_ = 260;
// Where each town sits (its label and tap target are placed from these).
export const PLACES = {
  lowmarsh:   { x: 72,  y: 92 },    // the hill, inland
  tanglewake: { x: 236, y: 104 },   // the harbour, at the river's mouth
  tinspar:    { x: 150, y: 40 },    // upriver
  pearlwick:  { x: 226, y: 168 },   // the promenade
  cove:       { x: 222, y: 228 },   // down the coast; the reef lies off it
};
const COAST = [[262, 0], [250, 34], [238, 70], [244, 104], [252, 128], [234, 158], [228, 190], [238, 214], [226, 240], [214, 260]];
const RIVER = [[150, 50], [168, 60], [176, 76], [198, 84], [214, 98], [240, 106]];

const coastX = y => { for (let i = 1; i < COAST.length; i++) { const [x0, y0] = COAST[i - 1], [x1, y1] = COAST[i]; if (y <= y1) return x0 + (x1 - x0) * (y - y0) / (y1 - y0); } return COAST[COAST.length - 1][0]; };

export function drawMap(canvas, World_) {
  const g = canvas.getContext('2d'), css = getComputedStyle(document.body);
  const C = k => css.getPropertyValue('--' + k).trim() || '#000';
  const INK = C('ink'), PAPER = C('paper'), PINK = C('pink'), MINT = C('mint'), THISTLE = C('thistle');
  const known = id => World_.known.includes(id), S = id => World_.towns[id];
  const px = (x, y, w = 1, h = 1, c = INK) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const dotted = (pts, c = INK, gap = 3) => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.hypot(x1 - x0, y1 - y0); for (let d = 0; d < n; d += gap) px(x0 + (x1 - x0) * d / n, y0 + (y1 - y0) * d / n, 1, 1, c); } };
  const solid = (pts, c = INK) => dotted(pts, c, 1);

  g.imageSmoothingEnabled = false;
  // land, and the sea beyond the coast
  g.fillStyle = PAPER; g.fillRect(0, 0, W_, H_);
  for (let y = 0; y < H_; y++) {
    const cx = Math.round(coastX(y));
    for (let x = cx; x < W_; x++) if ((x + y) % 2 === 0) px(x, y, 1, 1, THISTLE);
    if (y % 9 === 4) for (let x = cx + 14 + (y % 18 ? 0 : 9); x < W_ - 6; x += 26) { px(x, y, 3, 1); px(x + 3, y - 1, 2, 1); }   // waves
  }
  solid(COAST);
  // a little rough ground inland
  for (let i = 0; i < 46; i++) { const x = (i * 53) % 205, y = (i * 97) % 250; if (x < coastX(y) - 16) { px(x, y, 1, 2); px(x + 1, y + 1, 1, 1); } }

  // the river, from the Works down to the harbour (known once Tanglewake is: everything it loses ends up there)
  if (known('tanglewake')) { solid(known('tinspar') ? RIVER : RIVER.slice(2), INK); dotted((known('tinspar') ? RIVER : RIVER.slice(2)).map(([x, y]) => [x, y + 1]), MINT, 2); }

  // the coast road, between the towns the tinkerer knows, in the order they opened
  const order = World_.known.filter(id => PLACES[id]);
  for (let i = 1; i < order.length; i++) { const a = PLACES[order[i - 1]], b = PLACES[order[i]]; dotted([[a.x, a.y + 8], [b.x, b.y + 8]], INK, 4); }
  // ...and on past the last one
  const last = PLACES[order[order.length - 1]];
  if (last && order.length < Object.keys(PLACES).length) dotted([[last.x - 6, last.y + 30], [last.x - 16, last.y + 46]], INK, 5);

  // ---- the towns ----
  if (known('lowmarsh')) {
    const { x, y } = PLACES.lowmarsh, s = S('lowmarsh'), tier = s.tier || 0;
    for (let i = -22; i <= 22; i++) px(x + i, y + 10 - Math.round(9 * Math.exp(-((i / 13) ** 2))), 1, 1);      // the hill
    const top = y + 1 - 4 - tier * 4;                                                                          // the flower grows
    px(x, top, 1, y + 1 - top); px(x - 2, top - 3, 5, 4, PINK); px(x - 1, top - 2, 3, 2, PAPER); px(x + 1, top + 4, 2, 1, MINT);
    if (!s.ended) { px(x + 14, y - 22, 5, 5, PINK); px(x + 16, y - 17, 1, 6); }                                // a kite, still coming down
    const done = built(World_, 'lowmarsh');
    if (done.includes('clubhouse')) { px(x - 20, y + 2, 9, 6, PAPER); px(x - 20, y + 2, 9, 1); px(x - 20, y + 2, 1, 6); px(x - 12, y + 2, 1, 6); px(x - 21, y + 1, 11, 1, PINK); px(x - 19, y, 7, 1, PINK); px(x - 17, y + 4, 2, 2, MINT); }
    if (done.includes('garden')) for (let i = 0; i < 5; i++) { px(x + 8 + i * 3, y + 7, 1, 2); px(x + 8 + i * 3, y + 6, 1, 1, i % 2 ? PINK : MINT); }
  }
  if (known('tanglewake')) {
    const { x, y } = PLACES.tanglewake, s = S('tanglewake'), len = 8 + (s.tier || 0) * 7;
    px(x + 6, y, len, 1); for (let i = 0; i < len; i += 5) px(x + 6 + i, y + 1, 1, 4);                         // the pier grows
    px(x - 6, y - 5, 9, 6, PAPER); px(x - 6, y - 5, 9, 1); px(x - 6, y - 5, 1, 6); px(x + 2, y - 5, 1, 6); px(x - 7, y - 7, 11, 2);   // the harbour shed
    px(x + 5 + len, y - 6, 1, 6); px(x + 4 + len, y - 8, 3, 2, PAPER); px(x + 4 + len, y - 8, 3, 1);           // the heron, at the end of it
    if (s.ended) { px(x + 10, y - 5, 8, 4); px(x + 16, y - 9, 2, 4); px(x + 10, y - 1, 3, 2, PINK); px(x + 15, y - 1, 3, 2, PINK); }   // the traction engine, landed
  }
  if (known('tinspar')) {
    const { x, y } = PLACES.tinspar, s = S('tinspar'), n = 1 + Math.floor((s.tier || 0) / 2);
    px(x - 12, y - 2, 24, 9, PAPER); px(x - 12, y - 2, 24, 1); px(x - 12, y - 2, 1, 9); px(x + 11, y - 2, 1, 9); px(x - 12, y + 6, 24, 1);
    for (let i = 0; i < 4; i++) { px(x - 12 + i * 6, y - 4 - (i % 2), 6, 1); }                                 // the saw-tooth roof
    for (let i = 0; i < n; i++) { px(x - 9 + i * 7, y - 14, 3, 11); if (s.ended || s.post) { px(x - 8 + i * 7, y - 18, 2, 2, THISTLE); px(x - 6 + i * 7, y - 21, 2, 2, THISTLE); } }   // chimneys; smoke once the Works runs again
    px(x - 3, y + 2, 6, 5, PINK);
  }
  if (known('pearlwick')) {
    const { x, y } = PLACES.pearlwick, s = S('pearlwick'), n = 2 + Math.min(3, s.tier || 0);
    for (let i = 0; i < n; i++) { const hx = x - 18 + i * 8; px(hx, y - 6, 7, 8, PAPER); px(hx, y - 6, 7, 1); px(hx, y - 6, 1, 8); px(hx + 6, y - 6, 1, 8); px(hx, y - 3, 7, 1, i % 2 ? PINK : MINT); }   // the promenade's shop fronts
    px(x - 20, y + 2, n * 8 + 6, 1); for (let i = 0; i < n * 8 + 6; i += 4) px(x - 20 + i, y + 3, 1, 2);         // the railing
    if (s.ended) { px(x - 18 + n * 8, y - 10, 5, 12, PAPER); px(x - 18 + n * 8, y - 10, 5, 1); px(x - 18 + n * 8, y - 10, 1, 12); px(x - 14 + n * 8, y - 10, 1, 12); px(x - 16 + n * 8, y - 8, 1, 8, MINT); }   // the Ballroom mirror, restored
  }
  if (known('cove')) {
    const { x, y } = PLACES.cove, s = S('cove'), E = TOWNS.cove.E;
    let top = 0; try { top = Math.max(0, Math.min(1, E.reefTop(s) / E.ROWS)); } catch (e) {}
    px(x - 4, y - 3, 7, 5, PAPER); px(x - 4, y - 3, 7, 1); px(x - 4, y - 3, 1, 5); px(x + 2, y - 3, 1, 5);      // the site office
    const rx = x + 62, h = Math.round(2 + top * 14);                                                            // the reef, rising off the cove
    for (let i = -10; i <= 10; i++) { const hh = Math.round(h * Math.exp(-((i / 6) ** 2))); if (hh > 0) { px(rx + i, y + 10 - hh, 1, hh, i % 3 ? MINT : PINK); px(rx + i, y + 10 - hh, 1, 1); } }
    px(x + 30, y + 1, 9, 2); px(x + 33, y - 2, 3, 3, PAPER); px(x + 33, y - 2, 3, 1);                          // the barge
    if (s.ended) { px(rx - 5, y - 7, 11, 3, PAPER); px(rx - 5, y - 7, 11, 1); px(rx, y - 13, 1, 6); px(rx + 1, y - 13, 4, 3, PINK); }   // an island, with a board up
  }
}
