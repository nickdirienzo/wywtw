// Tinspar Works' drawings: every kind of part, the Foreman, the apprentices, the clerk, the machines'
// yard icons. All 1-bit-ish, in the Works' five colours, drawn crisp (no antialiasing).
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import { line } from '../../core/draw.mjs';

export function createArt({ INK, PAPER, PINK, MINT, THISTLE }, draw) {
  const D = (lv, c = INK, bg = null) => draw.dither(lv, c, bg);
  const ln = (g, a, b, c, d, col = INK, w = 1) => line(g, a, b, c, d, col, w);
  const box = (g, x, y, w, h, col = INK) => { g.fillStyle = col; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); };
  const slab = (g, x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); box(g, x, y, w, h); };
  function disc(g, cx, cy, r, fill) { g.fillStyle = fill; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); g.fillRect(Math.round(cx - w), Math.round(cy + y), 2 * w + 1, 1); } }
  function ring(g, cx, cy, r, col = INK) {
    g.fillStyle = col; let x = r, y = 0, e = 1 - r;
    while (x >= y) { for (const [a, b] of [[x, y], [y, x], [-x, y], [-y, x], [x, -y], [y, -x], [-x, -y], [-y, -x]]) g.fillRect(Math.round(cx + a), Math.round(cy + b), 1, 1); y++; if (e < 0) e += 2 * y + 1; else { x--; e += 2 * (y - x) + 1; } }
  }
  const MAT = { iron: () => D(3, INK, THISTLE), brass: () => D(1, INK, MINT), copper: () => D(2, INK, PINK), tin: () => D(3, THISTLE, PAPER),
    smalls: () => D(2, INK, MINT), clockwork: () => D(1, INK, MINT), fittings: () => D(2, INK, PINK) };   // every material a part can be made of

  // Each draws a part into (0, 0, w, h).
  const ART = {
    frame(g, w, h, p, f) {
      if (p.n === 'frame') { const u = 10; slab(g, 0, 0, u, h, f); slab(g, w - u, 0, u, h, f); slab(g, 0, h - 12, w, 12, f); slab(g, u - 1, 8, w - 2 * u + 2, 6, f); return; }
      slab(g, 0, 0, w, h, f); g.fillStyle = INK; for (let x = 16; x < w - 8; x += 22) g.fillRect(x, 2, 1, h - 4);
      g.fillStyle = PAPER; g.fillRect(1, 1, w - 2, 1);
    },
    body(g, w, h, p, f) {
      slab(g, 0, 4, w, h - 4, f); slab(g, 6, 0, w - 12, 6, f);
      g.fillStyle = PAPER; g.fillRect(2, 5, w - 4, 1);
      g.fillStyle = INK; for (let y = 14; y < h - 6; y += 12) g.fillRect(4, y, w - 8, 1);
    },
    plate(g, w, h, p, f) {
      if (p.n === 'door') { slab(g, 0, 0, w, h, PAPER); box(g, 3, 3, w - 6, h - 6, INK); for (let i = 0; i < 3; i++) ln(g, 10 + i * 8, h - 12, w - 20 + i * 8 - 30, 12, THISTLE); return; }
      slab(g, 0, 0, w, h, f); box(g, 2, 2, w - 4, h - 4, THISTLE);
      if (w > 40 && h > 20) { g.fillStyle = INK; for (let x = 8; x < w - 8; x += 6) g.fillRect(x, h - 7, 3, 1); }
    },
    case(g, w, h, p) {
      slab(g, 0, 0, w, h, D(3, PINK, PAPER));
      g.fillStyle = PINK; for (let y = 9; y < h - 6; y += 13) for (let x = 4 + (y % 7); x < w - 10; x += 23) g.fillRect(x, y, 9, 1);
      g.fillStyle = D(10, PINK, PAPER); g.fillRect(1, 1, w - 2, 4); g.fillRect(1, h - 6, w - 2, 5);
      box(g, 4, 7, w - 8, h - 15, INK);
      box(g, 0, 0, w, h);
    },
    rail(g, w, h, p, f) {
      slab(g, 0, 0, w, h, f); g.fillStyle = PAPER; for (let x = 6; x < w - 4; x += 10) g.fillRect(x, (h >> 1) - 1, 3, 2);
    },
    hook(g, w, h, p, f) { slab(g, 0, h - 5, w, 5, f); slab(g, w - 5, 0, 5, h, f); },
    pipe(g, w, h, p, f) {
      const vert = h > w;
      if (vert) { slab(g, 2, 0, w - 4, h, f); slab(g, 0, 0, w, 4, f); slab(g, 0, h - 4, w, 4, f); g.fillStyle = PAPER; g.fillRect(4, 5, 1, h - 10); }
      else { slab(g, 0, 2, w, h - 4, f); slab(g, 0, 0, 4, h, f); slab(g, w - 4, 0, 4, h, f); }
    },
    governor(g, w, h) {
      const cx = w >> 1; ln(g, cx, 0, cx, h - 1); ln(g, cx, 4, 4, h * 0.55); ln(g, cx, 4, w - 5, h * 0.55);
      disc(g, 5, Math.round(h * 0.6), 4, MINT); ring(g, 5, Math.round(h * 0.6), 4); disc(g, w - 6, Math.round(h * 0.6), 4, MINT); ring(g, w - 6, Math.round(h * 0.6), 4);
      slab(g, cx - 4, h - 6, 9, 6, D(1, INK, MINT));
    },
    tinbox(g, w, h) { slab(g, 0, 3, w, h - 3, D(2, THISTLE, PAPER)); slab(g, 0, 0, w, 5, PAPER); g.fillStyle = MINT; g.fillRect(5, 9, w - 10, 5); box(g, 5, 9, w - 10, 5); },
    roller(g, w, h, p, f) {
      slab(g, 2, 0, w - 4, h, f); g.fillStyle = PAPER; g.fillRect(4, 3, w - 8, 2);
      g.fillStyle = INK; g.fillRect(0, (h >> 1) - 2, 2, 5); g.fillRect(w - 2, (h >> 1) - 2, 2, 5);
      for (let x = 10; x < w - 8; x += 14) g.fillRect(x, h - 4, 4, 1);
    },
    crank(g, w, h) {
      ln(g, 6, h - 4, w - 6, 6, INK, 3); disc(g, 6, h - 4, 4, THISTLE); ring(g, 6, h - 4, 4);
      slab(g, w - 9, 0, 7, 12, D(4, PINK, PAPER));
    },
    gear(g, w, h, p, f) {
      const r = Math.floor(Math.min(w, h) / 2) - 3, cx = w >> 1, cy = h >> 1, n = Math.max(8, Math.round(r * 0.9));
      g.fillStyle = INK;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * (r + 1)) - 1, Math.round(cy + Math.sin(a) * (r + 1)) - 1, 3, 3); }
      disc(g, cx, cy, r, f); ring(g, cx, cy, r); ring(g, cx, cy, Math.max(2, r - 5), INK);
      if (r > 9) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; g.fillStyle = PAPER; g.fillRect(Math.round(cx + Math.cos(a) * r * 0.55), Math.round(cy + Math.sin(a) * r * 0.55), 2, 2); }
      disc(g, cx, cy, 2, PAPER); ring(g, cx, cy, 2);
    },
    spring(g, w, h) {
      g.fillStyle = THISTLE; g.fillRect(2, 2, w - 4, h - 4);
      for (let y = 2, s = 0; y < h - 3; y += 3, s ^= 1) ln(g, s ? w - 2 : 1, y, s ? 1 : w - 2, y + 3, INK);
      g.fillStyle = INK; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2);
    },
    wheel(g, w, h, p, f) {
      const r = Math.floor(Math.min(w, h) / 2) - 1, cx = w >> 1, cy = h >> 1;
      disc(g, cx, cy, r, f); disc(g, cx, cy, r - 4, PAPER); ring(g, cx, cy, r); ring(g, cx, cy, r - 4);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ln(g, cx, cy, cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), INK, 2); }
      disc(g, cx, cy, 4, f); ring(g, cx, cy, 4);
    },
    needle(g, w, h, p, f) { slab(g, 2, 0, w - 4, h - 8, f); g.fillStyle = INK; g.fillRect((w >> 1) - 1, h - 9, 2, 6); g.fillRect(w >> 1, h - 3, 1, 3); slab(g, 0, 6, w, 5, f); },
    bobbin(g, w, h) { slab(g, 0, 0, w, h, D(1, INK, MINT)); ring(g, w >> 1, h >> 1, Math.min(w, h) / 2 - 2); disc(g, w >> 1, h >> 1, 1, INK); },
    spool(g, w, h) {
      const r = Math.floor(Math.min(w, h) / 2) - 1, cx = w >> 1, cy = h >> 1;
      disc(g, cx, cy, r, THISTLE); ring(g, cx, cy, r); disc(g, cx, cy, r - 2, PINK); ring(g, cx, cy, r - 2); disc(g, cx, cy, 2, PAPER); ring(g, cx, cy, 2);
    },
    keys(g, w, h, p, f) {
      slab(g, 0, 0, w, h, f);
      for (let row = 0; row < 3; row++) for (let x = 6 + row * 4; x < w - 6; x += 9) { const y = 5 + row * 10; if (y > h - 6) continue; disc(g, x, y, 3, PAPER); ring(g, x, y, 3); }
    },
    typebars(g, w, h) {
      const cx = w >> 1, cy = h - 2;
      for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + i * 0.07); ln(g, cx, cy, cx + Math.cos(a) * (w * 0.48), cy + Math.sin(a) * (h - 4), INK); }
      g.fillStyle = D(1, INK, MINT); g.fillRect(cx - 8, cy - 4, 16, 5); box(g, cx - 8, cy - 4, 16, 5);
    },
    bell(g, w, h) {
      const cx = w >> 1, r = Math.min(w >> 1, h - 4) - 1;
      g.fillStyle = MINT; for (let y = 0; y <= r; y++) { const hw = Math.floor(Math.sqrt(r * r - (r - y) * (r - y))); g.fillRect(cx - hw, h - 4 - r + y, 2 * hw + 1, 1); }
      for (let y = 0; y <= r; y++) { const hw = Math.floor(Math.sqrt(r * r - (r - y) * (r - y))); g.fillStyle = INK; g.fillRect(cx - hw, h - 4 - r + y, 1, 1); g.fillRect(cx + hw, h - 4 - r + y, 1, 1); }
      g.fillStyle = INK; g.fillRect(cx - r - 1, h - 4, 2 * r + 3, 2); g.fillRect(cx - 1, h - 3, 3, 3); g.fillStyle = PAPER; g.fillRect(cx - r + 3, h - 4 - r + 3, 2, 3);
    },
    dial(g, w, h, p) {
      const r = Math.floor(Math.min(w, h) / 2) - 1, cx = w >> 1, cy = h >> 1, gauge = p.k === 'gauge';
      disc(g, cx, cy, r, gauge ? MINT : PAPER); disc(g, cx, cy, r - (gauge ? 3 : 1), PAPER); ring(g, cx, cy, r);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = INK; g.fillRect(Math.round(cx + Math.cos(a) * (r - 4)), Math.round(cy + Math.sin(a) * (r - 4)), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
      if (gauge) { for (let a = -0.5; a < 0.2; a += 0.05) { g.fillStyle = PINK; g.fillRect(Math.round(cx + Math.cos(a) * (r - 6)), Math.round(cy + Math.sin(a) * (r - 6)), 2, 2); } ln(g, cx, cy, cx + (r - 6) * 0.7, cy - (r - 6) * 0.7, INK, 1); }
      disc(g, cx, cy, 1, INK);
    },
    hands(g, w, h) { const cx = w >> 1, cy = h >> 1; ln(g, cx, cy, cx + 3, 3, INK, 2); ln(g, cx, cy, w - 5, cy + 4, INK, 2); disc(g, cx, cy, 3, MINT); ring(g, cx, cy, 3); },
    mainspring(g, w, h) {
      const cx = w >> 1, cy = h >> 1, R0 = Math.min(w, h) / 2 - 1;
      disc(g, cx, cy, Math.floor(R0), THISTLE);
      let px = cx, py = cy; for (let t = 0; t < 26; t += 0.2) { const r = t / 26 * R0, x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r; ln(g, px, py, x, y, INK); px = x; py = y; }
      ring(g, cx, cy, Math.floor(R0));
    },
    pendulum(g, w, h) { const cx = w >> 1; g.fillStyle = INK; g.fillRect(cx, 0, 1, h - 14); g.fillRect(cx - 3, 0, 7, 4); disc(g, cx, h - 9, 8, MINT); ring(g, cx, h - 9, 8); g.fillStyle = PAPER; g.fillRect(cx - 4, h - 13, 2, 2); },
    coil(g, w, h) {
      slab(g, 0, 0, w, 5, D(3, INK, THISTLE)); slab(g, 0, h - 5, w, 5, D(3, INK, THISTLE));
      for (let y = 5; y < h - 5; y++) { g.fillStyle = y % 2 ? PINK : INK; g.fillRect(3, y, w - 6, 1); }
      g.fillStyle = PAPER; g.fillRect(6, 7, 2, h - 14);
    },
    receiver(g, w, h) {
      const cx = w >> 1; slab(g, cx - 3, 8, 7, h - 16, D(3, INK, THISTLE));
      disc(g, cx, 7, 8, PAPER); ring(g, cx, 7, 8); disc(g, cx, 7, 3, INK);
      disc(g, cx, h - 8, 7, PAPER); ring(g, cx, h - 8, 7); disc(g, cx, h - 8, 2, INK);
    },
    rotary(g, w, h) {
      const r = Math.floor(Math.min(w, h) / 2) - 1, cx = w >> 1, cy = h >> 1;
      disc(g, cx, cy, r, D(1, INK, MINT)); ring(g, cx, cy, r);
      for (let i = 0; i < 10; i++) { const a = -2.2 + i * 0.5; disc(g, cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5), 2, PAPER); ring(g, Math.round(cx + Math.cos(a) * (r - 5)), Math.round(cy + Math.sin(a) * (r - 5)), 2); }
      disc(g, cx, cy, 6, PAPER); ring(g, cx, cy, 6);
    },
    valve(g, w, h) {
      slab(g, 4, h - 10, w - 8, 10, D(3, INK, THISTLE));
      g.fillStyle = INK; g.fillRect((w >> 1) - 1, h * 0.45, 3, h * 0.4);
      const r = Math.min(w >> 1, Math.floor(h * 0.4)) - 1, cx = w >> 1, cy = r + 1;
      ring(g, cx, cy, r); ring(g, cx, cy, r - 1, MINT); ln(g, cx - r, cy, cx + r, cy, INK, 2); ln(g, cx, cy - r, cx, cy + r, INK, 2); disc(g, cx, cy, 2, MINT);
    },
    piston(g, w, h, p, f) {
      const hw = Math.round(w * 0.45); slab(g, 0, 0, hw, h, f);
      g.fillStyle = INK; for (let x = 5; x < hw - 3; x += 5) g.fillRect(x, 1, 1, h - 2);
      slab(g, hw - 1, (h >> 1) - 2, w - hw + 1, 5, D(2, INK, THISTLE)); g.fillStyle = PAPER; g.fillRect(hw + 2, (h >> 1) - 1, w - hw - 4, 1);
    },
  };
  const KIND_ART = {};
  // part sprite (w+2 × h+2), cracked lines when broken
  function partSprite(p, kinds) {
    const k = kinds[p.k], c = Sprites.canvas(p.w + 2, p.h + 2), g = c.getContext('2d');
    g.translate(1, 1);
    (ART[k.art] || ART.plate)(g, p.w, p.h, p, (MAT[k.mat] || MAT.iron)());
    if (p.grade < 0.7) {
      const s = p.id * 7 + 3; let x = (s * 13) % Math.max(4, p.w - 6) + 3, y = 1;
      while (y < p.h - 2) { const nx = Math.max(1, Math.min(p.w - 2, x + ((y * s) % 5) - 2)), ny = y + 3; ln(g, x, y, nx, ny, INK); ln(g, x + 1, y, nx + 1, ny, PINK); x = nx; y = ny; }
    }
    return c;
  }
  // a small icon of a kind (for the shelf and the tray)
  const ICON_BOX = { roller: [14, 6], rail: [14, 5], piston: [14, 7], typebars: [14, 9], keys: [14, 9], spring: [6, 12], needle: [6, 13], pendulum: [9, 14], receiver: [9, 14], pipe: [6, 13], frame: [14, 8], body: [14, 10], cover: [12, 9], case: [12, 12], hook: [10, 8] };
  function kindIcon(k, kinds) {
    if (KIND_ART[k]) return KIND_ART[k];
    const [w, h] = ICON_BOX[k] || ICON_BOX[kinds[k].art] || [11, 11];
    return (KIND_ART[k] = partSprite({ id: 0, n: '', k, w, h, grade: 1 }, kinds));
  }

  // ---------- Characters ----------
  // The Foreman: a mole in a flat cap and a leather apron. Shown from the waist up, behind the bench.
  const FOREMAN = Sprites.register('the Foreman', Sprites.pixel(`
    ....tttttttttt......
    ...tTtTtTtTtTtt.....
    ..kkkkkkkkkkkkkkk...
    ...kkkkkkkkkkkk.....
    ..kkkkkkkkkkkkkk....
    ..kkkwkkkkkkwkkkpp..
    ..kkkkkkkkkkkkkkppp.
    ..kkkkkkkkkkkkkkpp..
    ...kkkkkkkkkkkkk....
    ....kkkkkkkkkkk.....
    ...kkkmmmmmmmkkk....
    ..kkkkmmmmmmmkkkk...
    .kkkkkmmmmmmmkkkkk..
    pkkkkkmmmmmmmkkkkkp.
    ppkkkkmmmmmmmkkkkpp.
    ppkkkkmmmmmmmkkkkpp.
    .kkkkkmmmmmmmkkkkk..
    .kkkkkmmmmmmmkkkkk..
    .kkkkkmmmmmmmkkkkk..
    .kkkkkmmmmmmmkkkkk..
    .kkkkkmmmmmmmkkkkk..
    .kkkkkmmmmmmmkkkkk..`, { k: INK, t: THISTLE, T: PAPER, w: PAPER, p: PINK, m: PINK }));
  const FOREMAN2 = Sprites.scaleUp(FOREMAN, 2);
  // An apprentice: a dormouse in overalls (and, later, a very small flat cap).
  const DORMOUSE = Sprites.register('apprentice', Sprites.pixel(`
    .kk....kk.
    kppk..kppk
    .kppppppk.
    kpkppppkpk
    kppppkpppk
    .kppppppk.
    .kttttttk.
    .kttmmttk.
    .kttttttkp
    ..kk..kk.p`, { k: INK, p: PINK, t: THISTLE, m: MINT }));
  const CAP = Sprites.pixel(`
    ..tttt..
    .tttttt.
    kkkkkkkk`, { k: INK, t: THISTLE });
  // The order clerk: a hedgehog in sleeve garters.
  const HEDGEHOG = Sprites.register('order clerk', Sprites.pixel(`
    ..k.k.k.k...
    .kkkkkkkkk..
    kkkkkkkkkkk.
    kkkkkkkwwwk.
    kkkkkkwwkwwk
    .kkkkkwwwwwk
    ..kmmkkwwwk.
    ..kwwk.kk...`, { k: INK, w: PAPER, m: MINT }));

  // ---------- Machine icons, for the yard ----------
  const MICON_ART = {
    mangle: `
      kkkkkkkkkkkkk...
      k...........k.kk
      k.kkkkkkkkk.k.km
      k.kttttttttkkkk.
      k.kkkkkkkkk.k...
      k.kttttttttkk...
      k.kkkkkkkkk.k...
      k...........k...
      k...........k...
      kkkkkkkkkkkkkk..`,
    sewing: `
      ....kkkkkkkkk...
      ...kttttttttkk..
      ...kkkkkkkkkkmk.
      ...k.......kkmk.
      ...k.......k.kk.
      ..kkk......k....
      ..k.k......k....
      ..k.k.....kk....
      kkkkkkkkkkkkkkkk
      kttttttttttttttk
      kkkkkkkkkkkkkkkk`,
    typewriter: `
      .kk..........kk.
      kppk...mm...kppk
      kkkkkkkkkkkkkkkk
      .kttttttttttttk.
      .kttttttttttttk.
      .kkkkkkkkkkkkkk.
      .kwkwkwkwkwkwkk.
      .kkwkwkwkwkwkwk.
      .kkkkkkkkkkkkkk.`,
    clock: `
      ....kkkkkkk.....
      ...kpppppppk....
      ..kppkkkkkppk...
      ..kpkwwwwwkpk...
      ..kpkwwkwwkpk...
      ..kpkwwkkwkpk...
      ..kpkwwwwwkpk...
      ..kppkkkkkppk...
      ..kppppmppppk...
      ..kppppmppppk...
      ..kkkkkkkkkkk...`,
    telephone: `
      ..kmmk..kmmk....
      ..kkkkkkkkkk.kk.
      ..kppppppppk.kk.
      ..kpkkkkkkpk.kk.
      ..kpkttttkpk.kk.
      ..kpkkkkkkpk.kk.
      ..kppkmmkppkkkk.
      ..kppkmmkppk....
      ..kkkkkkkkkk....`,
    pump: `
      ......kk..kmmk..
      ......kk...kk...
      .kk.kkkkkkkkk...
      kmmkkttttttkk.kk
      .kk.kttttttkkkmk
      ....kkkkkkkkk.kk
      kkkkkkkkkkkkkkkk
      ktttttttttttttk.
      kkkkkkkkkkkkkkk.`,
    engine: `
      ...kk.........kk
      ...kk..kk....kmk
      kkkkkkkkkkkk.kkk
      kttttttttttkkkk.
      ktttkkkktttkmmk.
      kttkwwwwktttkk..
      kttkwwwwkttk....
      kkkkkkkkkkkkkkkk`,
  };
  const MICON = {};
  for (const [k, a] of Object.entries(MICON_ART)) MICON[k] = Sprites.register('yard: ' + k, Sprites.pixel(a, { k: INK, t: THISTLE, p: PINK, m: MINT, w: PAPER }));
  const MICON2 = Object.fromEntries(Object.entries(MICON).map(([k, c]) => [k, Sprites.scaleUp(c, 2)]));

  // The Foreman's screwdriver, getting grander (one per level), and a few things for the wall.
  const TOOL_ART = [
    `..........kk|.........kk.|........kk..|.......kk...|..kkkkkk....|.kttttk.....|kttttk......|kkkkk.......`,
    `.........kkk|........kmk.|.......kk...|......kk....|..kkkkk.....|.kmmmk.....|kmmmk.......|kkkk........`,
    `kkkkkkk.....|k.....k.....|k.....kkkkkk|k.....k.....|kmm..k.....|kmm..k.....|kkk..k.....|.....kk.....`,
    `.....k......|.....k......|kkkkkkkkkkk.|.....k......|.....k......|.....k......|....kkk.....|....kmk.....`,
    `kk..........|kpk.........|.kpkkkkk....|..kmmmmmk...|..kmkkkmkkkk|..kmmmmmk...|..kkkkkk....|.....pp.....`,
    `kk..........|kpk.........|.kpkkkkk....|..kmmmmmk...|..kmkkkmkkkk|..kmmmmmk...|..kkkkkk....|.....pp.....`,
  ];
  const TOOLS = TOOL_ART.map((a, i) => Sprites.register('screwdriver ' + i, Sprites.pixel(a.split('|').join('\n'), { k: INK, t: THISTLE, m: MINT, p: PINK })));

  return { ART, partSprite, kindIcon, FOREMAN: FOREMAN2, DORMOUSE, CAP, HEDGEHOG, MICON, MICON2, TOOLS, disc, ring, box, slab };
}
