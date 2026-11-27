// Polish Your Way to Prosperity: a mended teapot, with a gold seam where it broke.
import * as Sprites from '../../../vendor/kit/sprites.mjs';

export const icon = () => Sprites.pixel(`
  ................
  ......kkkk......
  .....kwwwwk.....
  ....kkkkkkkk....
  ..kkwwwwwbwwkk..
  .kwkwwwwbwwwwkk.
  kwwkwwwwbwwwwwkk
  kwkwwwwwwbwwwwkk
  kwkwwwwwwbwwwkwk
  .kkwwwwwbwwwwk.k
  ..kwwwwwbwwwwk..
  ..kkwwwwwbwwkk..
  ...kkkkkkkkkk...
  ..kkkkkkkkkkkk..
  ................
  ................`, { k: '#232338', w: '#f4f3ec', b: '#d9a84e' });

export const META = {
  shopLabel: 'Catalogue',
  files: ['clearance.box', 'a tortoise', 'spectacles', 'fourteen shards', 'hide glue', 'a chamois leather', 'collectors (12)', 'the evening auction', 'patina', 'a reel of very good string'],
  awayQuote: 'Lot. A shop, shut. Apprentices: diligent. Estimate: modest.',
};
