// Pearlwick's pixel art: every object drawn from its shape (economy KINDS) in the shop's five colours,
// pixel by pixel with an ordered dither, so it reads as one 1-bit language with the rest of the
// computer. Also: the shards (a Voronoi split of the object around the seeds the rules chose), the
// gold seams once it's mended, the underside with its marks, and the characters.
import * as Sprites from '../../../vendor/kit/sprites.mjs';
import { BAYER, textSprite } from '../../core/draw.mjs';
import { KINDS, inside, RARITY } from './economy.mjs';
import { TEXT } from './text.mjs';
const MARKS = TEXT.interface.scene.underside;

export function createArt(P) {
  const { INK, PAPER, PINK: BRASS, MINT: BAIZE, THISTLE: TAUPE } = P;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const C = { k: hex(INK), w: hex(PAPER), b: hex(BRASS), g: hex(BAIZE), t: hex(TAUPE) };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  // The colour of one pixel of an object, by material.
  function colour(kind, mat, x, y, u, v) {
    const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
    const s = clamp((u - 0.55) * 2.2) + clamp((v - 0.86) * 3) * 0.5;
    if (kind === 'mirror' || kind === 'ballroom') {
      // a gilt frame round a glass that holds the light
      const K = KINDS[kind], q = K.shape[0], d = ((u - q[1]) / (q[3] * 0.8)) ** 2 + ((v - q[2]) / (q[4] * 0.8)) ** 2;
      if (d > 1) return b < s * 0.5 ? 'k' : ((x + y) % 7 === 0 ? 'w' : 'b');
      if ((x - y + 200) % 23 < 2 || (x - y + 200) % 23 === 5) return 'w';
      return b < 0.35 + s * 0.3 ? 'g' : b < 0.5 + s * 0.3 ? 't' : 'w';
    }
    switch (mat) {
      case 'porcelain':
        if (v > 0.44 && v < 0.52) return (x + y) % 5 === 0 ? 'k' : 'g';
        if ((x * 7 + y * 13) % 29 === 0) return 'b';
        return b < s * 0.18 ? 'k' : b < s * 0.5 ? 't' : 'w';
      case 'silver':
        if (u > 0.27 && u < 0.32) return 'w';
        return b < s * 0.22 ? 'k' : b < (s + 0.18) * 0.55 ? 't' : 'w';
      case 'brass':
        if (u > 0.25 && u < 0.31 && b < 0.7) return 'w';
        return b < s * 0.42 ? 'k' : 'b';
      case 'wood':
        if ((y + Math.round(2 * Math.sin(x / 7 + y / 23)) + 60) % 6 === 0) return 'b';
        return b < s * 0.38 ? 'k' : 't';
      case 'glass':
        if ((x + y) % 19 < 2) return 'w';
        return b < s * 0.25 ? 'k' : b < 0.25 ? 'g' : 'w';
      case 'none':   // a reel of very good string
        if (u < 0.22 || u > 0.78) return b < 0.5 ? 't' : 'k';
        return y % 3 === 0 ? 'k' : 'b';
    }
    return 'w';
  }
  const ring = (g, cx, cy, r, col, fill) => {
    if (fill) { g.fillStyle = fill; for (let y = -r; y <= r; y++) { const dx = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(cx - dx), Math.round(cy + y), dx * 2 + 1, 1); } }
    g.fillStyle = col; for (let a = 0; a < 64; a++) { const t = a / 64 * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), 1, 1); }
  };
  const hand = (g, x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; g.fillStyle = INK; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1)), 1, 1); };
  // Faces, dials and the odd painted detail, drawn over the material.
  const DECOR = {
    carriageclock: (g, w, h) => { const cx = w * .5, cy = h * .56, r = Math.round(w * .26); ring(g, cx, cy, r, INK, PAPER); hand(g, cx, cy, cx, cy - r + 3); hand(g, cx, cy, cx + r - 5, cy + 2); },
    clockface: (g, w, h) => { const cx = w * .5, cy = h * .58, r = Math.round(w * .3); ring(g, cx, cy, r + 2, INK, BRASS); ring(g, cx, cy, r, INK, PAPER); for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; g.fillStyle = INK; g.fillRect(Math.round(cx + Math.cos(t) * (r - 3)), Math.round(cy + Math.sin(t) * (r - 3)), 1, 1); } hand(g, cx, cy, cx - 4, cy - r + 6); hand(g, cx, cy, cx + r - 7, cy); ring(g, cx, h * .22, 6, INK, BAIZE); },
    barometer: (g, w, h) => { const cx = w * .5, cy = h * .7, r = Math.round(w * .33); ring(g, cx, cy, r, INK, PAPER); hand(g, cx, cy, cx - r * 0.6, cy - r * 0.55); ring(g, cx, h * .26, 5, INK, PAPER); },
    globe: (g, w, h) => { const cx = w * .5, cy = h * .4, r = w * .4; g.fillStyle = BAIZE; for (const [a, b, s] of [[-.4, -.2, .25], [.2, .1, .3], [-.1, .45, .18]]) for (let y = -s * r; y < s * r; y++) for (let x = -s * r * 1.4; x < s * r * 1.4; x++) if ((x / (s * r * 1.4)) ** 2 + (y / (s * r)) ** 2 < 1 && (x + y) % 2 === 0) g.fillRect(Math.round(cx + a * r + x), Math.round(cy + b * r + y), 1, 1); ring(g, cx, cy, Math.round(r + 1), BRASS); },
    figurine: (g, w, h) => { g.fillStyle = INK; g.fillRect(Math.round(w * .22), Math.round(h * .3), 2, 2); g.fillRect(Math.round(w * .1), Math.round(h * .36), 2, 1); g.fillStyle = BRASS; g.fillRect(Math.round(w * .3), Math.round(h * .46), Math.round(w * .2), 2); },
    frame: (g, w, h) => { g.fillStyle = BRASS; g.fillRect(Math.round(w * .2) - 2, Math.round(h * .22) - 2, Math.round(w * .6) + 4, 1); g.fillRect(Math.round(w * .2) - 2, Math.round(h * .78) + 1, Math.round(w * .6) + 4, 1); },
    oillamp: (g, w, h) => { g.fillStyle = BRASS; g.fillRect(Math.round(w * .44), Math.round(h * .3), 4, 6); },
  };

  // An object, whole, at its own size (or a smaller one for the shelf).
  const artCache = new Map();
  function paint(kind, w = KINDS[kind].w, h = KINDS[kind].h) {
    const key = `${kind}|${w}|${h}`;
    if (artCache.has(key)) return artCache.get(key);
    const K = KINDS[kind], c = Sprites.canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    const img = g.createImageData(w, h), d = img.data;
    const ins = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) ins[y * w + x] = inside(kind, (x + 0.5) / w, (y + 0.5) / h) ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!ins[i]) continue;
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1 || !ins[i - 1] || !ins[i + 1] || !ins[i - w] || !ins[i + w];
      const col = C[edge ? 'k' : colour(kind, K.mat, x, y, (x + 0.5) / w, (y + 0.5) / h)];
      d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    if (DECOR[kind] && w >= 40) {
      DECOR[kind](g, w, h);
      // keep the decoration inside the silhouette
      const im = g.getImageData(0, 0, w, h); for (let i = 0; i < w * h; i++) if (!ins[i]) im.data[i * 4 + 3] = 0; g.putImageData(im, 0, 0);
    }
    c.ins = ins;
    artCache.set(key, c);
    return c;
  }
  // The shelf-sized version: the longest side 22 pixels.
  function mini(kind) { const K = KINDS[kind], k = 22 / Math.max(K.w, K.h); return paint(kind, Math.max(6, Math.round(K.w * k)), Math.max(6, Math.round(K.h * k))); }

  // The shards of one object: a Voronoi split around its seeds, each with its own ink edge; plus the
  // object cracked (before it's restored), mended with gold seams (after), and its ghost outline.
  const shardCache = new Map();
  function shards(o) {
    if (shardCache.has(o.id)) return shardCache.get(o.id);
    const K = KINDS[o.kind], w = K.w, h = K.h, art = paint(o.kind), ins = art.ins;
    const ad = art.getContext('2d').getImageData(0, 0, w, h).data;
    const seeds = o.seeds || [];
    const own = new Int16Array(w * h).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!ins[i]) continue;
      let best = 0, bd = Infinity;
      for (let k = 0; k < seeds.length; k++) { const dx = seeds[k][0] - x, dy = seeds[k][1] - y, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = k; } }
      own[i] = seeds.length ? best : 0;
    }
    const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1 : own[y * w + x];
    const seam = (x, y) => { const m = at(x, y); if (m < 0) return 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at(x + dx, y + dy); if (n >= 0 && n !== m) return 1; } return 0; };
    const copy = (fn) => {
      const c = Sprites.canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h);
      for (let i = 0; i < w * h; i++) if (ins[i]) { const x = i % w, y = (i / w) | 0, col = fn(x, y, i); im.data[i * 4] = col[0]; im.data[i * 4 + 1] = col[1]; im.data[i * 4 + 2] = col[2]; im.data[i * 4 + 3] = 255; }
      g.putImageData(im, 0, 0); return c;
    };
    const px = i => [ad[i * 4], ad[i * 4 + 1], ad[i * 4 + 2]];
    const cracked = copy((x, y, i) => seam(x, y) ? C.k : px(i));
    const mended = copy((x, y, i) => seam(x, y) ? C.b : px(i));
    // the ghost: a dithered outline of where it goes, with the seams shown under a good lamp
    const ghostOf = withSeams => {
      const c = Sprites.canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h);
      for (let i = 0; i < w * h; i++) if (ins[i]) {
        const x = i % w, y = (i / w) | 0;
        const edge = !(x > 0 && y > 0 && x < w - 1 && y < h - 1 && ins[i - 1] && ins[i + 1] && ins[i - w] && ins[i + w]);
        const on = edge ? (x + y) % 2 === 0 : withSeams && seam(x, y) ? (x + y) % 2 === 0 : BAYER[(y & 3) * 4 + (x & 3)] < 2;
        if (on) { im.data[i * 4] = C.k[0]; im.data[i * 4 + 1] = C.k[1]; im.data[i * 4 + 2] = C.k[2]; im.data[i * 4 + 3] = 255; }
      }
      g.putImageData(im, 0, 0); return c;
    };
    const pieces = seeds.map((sd, k) => {
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let i = 0; i < w * h; i++) if (own[i] === k) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
      if (x1 < 0) { x0 = sd[0]; y0 = sd[1]; x1 = x0; y1 = y0; }
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1, c = Sprites.canvas(cw, ch), g = c.getContext('2d'), im = g.createImageData(cw, ch);
      const mask = new Uint8Array(cw * ch);
      let top = null;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (at(x, y) !== k) continue;
        const j = (y - y0) * cw + (x - x0); mask[j] = 1;
        if (!top) top = [x - x0, y - y0];
        const edge = at(x + 1, y) !== k || at(x - 1, y) !== k || at(x, y + 1) !== k || at(x, y - 1) !== k;
        const col = edge ? C.k : px(y * w + x);
        im.data[j * 4] = col[0]; im.data[j * 4 + 1] = col[1]; im.data[j * 4 + 2] = col[2]; im.data[j * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      // the anchor (the seed) in the shard's own pixels, and its top edge (where the loupe shows a mark)
      return { c, mask, w: cw, h: ch, ax: sd[0] - x0, ay: sd[1] - y0, top: top || [cw >> 1, 0] };
    });
    const out = { art, cracked, mended, ghost: ghostOf(false), ghostLamp: ghostOf(true), pieces, w, h };
    shardCache.set(o.id, out);
    if (shardCache.size > 8) shardCache.delete(shardCache.keys().next().value);
    return out;
  }

  // The underside: what turning it over shows. Maker's marks, and the truth.
  function underside(o) {
    const K = KINDS[o.kind], w = K.w, h = K.h, art = paint(o.kind);
    const c = Sprites.canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.save(); g.translate(0, h); g.scale(1, -1); g.drawImage(art, 0, 0); g.restore();
    const im = g.getImageData(0, 0, w, h);
    for (let i = 0; i < w * h; i++) if (im.data[i * 4 + 3]) { const x = i % w, y = (i / w) | 0; const col = BAYER[(y & 3) * 4 + (x & 3)] < 6 ? C.t : C.w; const e = im.data[i * 4] === C.k[0] && im.data[i * 4 + 1] === C.k[1] && im.data[i * 4 + 2] === C.k[2]; if (!e) { im.data[i * 4] = col[0]; im.data[i * 4 + 1] = col[1]; im.data[i * 4 + 2] = col[2]; } }
    g.putImageData(im, 0, 0);
    if (KINDS[o.kind].special) return c;
    const rare = RARITY[2][0], veryRare = RARITY[3][0];
    const lines = [o.maker.split(/[ &.]/)[0].toUpperCase().slice(0, 9), o.fake ? MARKS.reproduction.text : o.plate ? MARKS.plate.text : o.era.toUpperCase()];
    if (!o.fake && (o.rarity === rare || o.rarity === veryRare)) lines.push(o.rarity === veryRare ? '✠ ✠' : '✠');
    lines.forEach((t, i) => { const s = textSprite(t, 9, i === 1 && (o.fake || o.plate) ? INK : INK); g.drawImage(s, Math.round((w - s.width) / 2), Math.round(h / 2 - lines.length * 6 + i * 12)); });
    return c;
  }

  // ---------- Characters and props ----------
  const pal = { k: INK, w: PAPER, b: BRASS, g: BAIZE, t: TAUPE };
  // The tortoise: elderly, spectacled, facing the bench.
  const TORTOISE = Sprites.register('the tortoise', Sprites.pixel(`
    ...........kkkkkkkkk................
    ........kkkbbbtbbbbbkkk.............
    ......kkbbbbbtbbbbbbbbbkk...........
    .....kbbtttbbtbbbtttbbbbbk..........
    ....kbbbbbbtttttttbbbbbbbbk...kkkk..
    ...kbbbbbbbtbbbbbtbbbbbbbbbk.kwwwwk.
    ...kbttttttbbbbbbbttttttbbbkkwwwwwwk
    ..kbbbbbbbbtbbbbbtbbbbbbbbbkwwwkwwwk
    ..kbbbbbbbbtbbbbbtbbbbbbbbkwwwwwwwtk
    ..kkkkkkkkkkkkkkkkkkkkkkkkkwwwwwwkk.
    .kttttttttttttttttttttttttkwwwwkk...
    .kkkkkkkkkkkkkkkkkkkkkkkkkwwwwk.....
    ...kwwk..........kwwk...kwwwk.......
    ...kwwk..........kwwk...kkkk........
    ...kkkk..........kkkk...............`, pal));
  const BLINK = Sprites.pixel(`
    kkkk
    kkkk`, pal);
  const APPRENTICE = Sprites.register('an apprentice', Sprites.pixel(`
    ...kkkk.....
    ..kbtbbk.kk.
    .kbbbtbbkwwk
    .kkkkkkkkwkk
    .kgggggkwwk.
    ..kkkkkkkk..`, pal));
  const CAP = Sprites.pixel(`
    .kkk..
    kgggkk`, pal);
  const COLLECTOR = Sprites.register('a collector', Sprites.pixel(`
    ..kkk..
    .kkkkk.
    kkkkkkk
    ..kwk..
    ..kwk..
    .kkkkk.
    kkkkkkk
    kkkkkkk
    kkkkkkk
    kkkkkkk
    .kkkkk.
    .kk.kk.
    .kk.kk.`, pal));
  const CLOTH = Sprites.register('polishing cloth', Sprites.pixel(`
    .kkkkk..
    kwwtwwkk
    kwtwwtwk
    kwwwtwwk
    .kkkkkk.`, pal));
  const BELL = Sprites.register('bell over the door', Sprites.pixel(`
    ...k...
    ..kbk..
    .kbbbk.
    .kbbbk.
    kbbbbbk
    kkkkkkk
    ...k...`, pal));
  const COSY = Sprites.register('tea cosy', Sprites.pixel(`
    .....kk.....
    ...kkbbkk...
    ..kgbgbgbk..
    .kbgbgbgbgk.
    kkkkkkkkkkkk`, pal));
  const LOUPE = Sprites.pixel(`
    .kkk.
    kgwgk
    kwgwk
    .kkk.`, pal);
  const ALERT_ICON = Sprites.register('pearlwick alert', Sprites.pixel(`
    ......kkkk......
    ....kkbbbbkk....
    ...kbbbbbbbbk...
    ..kbbkkkkkkbbk..
    ..kbkwwwwwwkbk..
    .kbkwwwwwwwwkbk.
    .kbkwwwkkwwwkbk.
    .kbkwwwkkwwwkbk.
    .kbkwwwwwwwwkbk.
    ..kbkwwwwwwkbk..
    ..kbbkkkkkkbbk..
    ...kbbbbbbbbk...
    ....kkbbbbkk....
    ......kkkk......
    .....kbbbbk.....
    ....kkkkkkkk....`, pal));
  const TAG_ICON = Sprites.register('lot ticket', Sprites.pixel(`
    ....kkkkkkkkkk..
    ...kwwwwwwwwwwk.
    ..kwwkkwwwwwwwk.
    .kwwkwwkwkkkkwk.
    kwwwwkkwwwwwwwk.
    kwwwwwwwwkkkkwk.
    kwwwwwwwwwwwwwk.
    kwwkkkkkwkkkwwk.
    kwwwwwwwwwwwwwk.
    kwwkkkwkkkkkwwk.
    kwwwwwwwwwwwwwk.
    kkkkkkkkkkkkkkk.`, pal));
  return { paint, mini, shards, underside, TORTOISE, BLINK, APPRENTICE, CAP, COLLECTOR, CLOTH, BELL, COSY, LOUPE, ALERT_ICON, TAG_ICON, ring };
}
