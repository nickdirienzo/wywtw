// The desktop icon for Scrap Your Way to Success: a gear with a screwdriver through it, in the system's
// ink and paper with the Works' brass and rust. Plus what the shell needs to know about the game.
import * as Sprites from '../../../vendor/kit/sprites.mjs';

export const icon = () => Sprites.pixel(`
  ......kkkk......
  ...kk.kmmk.kk...
  ..kmmkkmmkkmmk..
  ..kmmmmmmmmmmk..
  ...kmmkkkkmmk...
  .kkmmkwwwwkmmkk.
  kmmmkwwkkwwkmmmk
  kmmmkwkppkwkmmmk
  kmmmkwkppkwkmmmk
  .kkmkwwkkwwkmkk.
  ...kmkwwwwkmk...
  ..kmmmkkkkmmmk..
  ..kmmkkmmkkmmk..
  ...kk.kmmk.kk...
  ......kkkk......
  ................`, { k: '#232338', w: '#f4f3ec', m: '#e5c25c', p: '#d97a4a' });

export const META = {
  shopLabel: 'Stores',
  files: ['bench.dat', 'a mole', 'flat cap (1)', 'six kinds of machine', 'loose screws (many)', 'the orders board', 'dormice, in overalls', 'a workshop manual', 'a tarpaulin', 'tea'],
  awayQuote: 'Step 1. Go home. Step 2. Come back. Step 3. Count the screws.',
};
