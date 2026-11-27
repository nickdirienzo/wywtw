// The computer's icons, drawn as pixel grids in the system's two colours (an app icon may add its game's
// own accent). Original art: the computer's identity is its own, not anyone's trademark.
import * as Sprites from '../../vendor/kit/sprites.mjs';

const INK = '#232338', PAPER = '#f4f3ec', HI = '#f0b44c';
const grid = (rows, extra = {}) => Sprites.pixel(rows, { k: INK, w: PAPER, h: HI, ...extra });

// The system glyph (menu bar): a little faceted pip.
export const glyph = () => grid(`
  ......kk......
  .....kwwk.....
  ....kwhhwk....
  ...kwhhhhwk...
  ..kwhhkkhhwk..
  .kwhhkwwkhhwk.
  kwhhkwwwwkhhwk
  kwhhkwwwwkhhwk
  .kwhhkwwkhhwk.
  ..kwhhkkhhwk..
  ...kwhhhhwk...
  ....kwhhwk....
  .....kwwk.....
  ......kk......`);

// The boot screen: a small computer with a blinking cursor (cursor drawn by the shell).
export const computer = () => grid(`
  ...kkkkkkkkkk...
  ..kwwwwwwwwwwk..
  ..kwkkkkkkkkwk..
  ..kwkwwwwwwkwk..
  ..kwkwwwwwwkwk..
  ..kwkwwwwwwkwk..
  ..kwkwwwwwwkwk..
  ..kwkwwwwwwkwk..
  ..kwkkkkkkkkwk..
  ..kwwwwwwwwwwk..
  ..kwwwwwwkkkwk..
  ..kwwwwwwwwwwk..
  ..kkkkkkkkkkkk..
  ..kwwwwwwwwwwk..
  ..kkkkkkkkkkkk..
  ................`);

// A floppy disk.
export const disk = () => grid(`
  kkkkkkkkkkkkkk..
  k.kwwwwwwwwk.kk.
  k.kwwwwwwkwk.k.k
  k.kwwwwwwkwk.k.k
  k.kwwwwwwwwk.k.k
  k.kkkkkkkkkk...k
  k..............k
  k.kkkkkkkkkkkk.k
  k.kwwwwwwwwwwk.k
  k.kwhhhhhhhhwk.k
  k.kwwwwwwwwwwk.k
  k.kwhhhhhhwwwk.k
  k.kwwwwwwwwwwk.k
  kkkkkkkkkkkkkkkk`);

// Wilt Your Way to Wealth: a drooping pink flower and a kite on a string.
export const wilt = () => grid(`
  ................
  ..kkk...........
  .kpppk......k...
  kpwpppk....kpk..
  kppppkk...kpppk.
  kpppkk.k...kpk..
  .kkk...k....k...
  .......k...k....
  .......k..k.....
  ......k..k......
  ......k.k.......
  ..mm..kk........
  ..mmm.k...mm....
  ...mmkk..mmm....
  ....kkkkmm......
  ..kkkkkkkkkk....`, { p: '#ffb3cb', m: '#96fbc7' });

// The fishing game: a heron on a post, line down into the water.
export const tanglewake = () => grid(`
  ................
  .....kk.........
  ....kwwkkkk.....
  ....kwkk........
  .....kwk........
  .....kwk.....k..
  ....kwwwk...k...
  ...kwwpwwk.k....
  ...kwwwpwkk.....
  ....kwwwk.k.....
  .....k.k..k.....
  ....kkkkk.k.....
  ....kkkkk.k.....
  .s.s.kkk.sks.s..
  s.s.s.k.s.s.s.s.
  ................`, { p: '#f6a38a', s: '#2d4a6e' });

export const APP_ICONS = { wilt, tanglewake };
export const scaled = (src, k) => Sprites.scaleUp(src, k);
export function paint(canvas, src) {
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, canvas.width, canvas.height);
  const k = Math.max(1, Math.floor(Math.min(canvas.width / src.width, canvas.height / src.height)));
  const w = src.width * k, h = src.height * k;
  g.drawImage(src, Math.floor((canvas.width - w) / 2), Math.floor((canvas.height - h) / 2), w, h);
}
