// Standing arrangements between businesses: the first, hand-written foundations of an interconnected
// coast. Not a trading engine. Each one:
//   - is offered by a letter once both towns are known and it would make sense (`ready`);
//   - is optional and can be stopped or started again;
//   - moves goods from one business to the other and money back, between their own tills, at a fair
//     price, so it benefits both;
//   - while supplied, gives the buyer a modest effect, kept in S.boost (the economies read it).
// A small buffer smooths supply: the effect lasts while there's up to a minute of supply in hand.
import { TOWNS } from './towns.mjs';
import { GOODS } from './goods.mjs';

const BUFFER = 60;   // seconds of supply an arrangement can hold

export const LINKS = {
  // The heron buys braided string from the flower: a new buyer for string the Exchange can't take;
  // stronger line for the heron.
  string: {
    id: 'string', from: 'lowmarsh', to: 'tanglewake', goods: 'string', unit: 'yards',
    letter: 'offer:string',
    ready: W => W.towns.tanglewake?.tier >= 1 && W.towns.tanglewake.catches >= 60,   // once the heron has a jetty and some income
    rate: W => 0.4 * (1 + W.towns.tanglewake.lv.line),                       // yards a second
    price: W => TOWNS.lowmarsh.E.fair(W.towns.lowmarsh, 'string'),           // the Exchange's fair price, no sag
    have: W => W.towns.lowmarsh.inv.string,
    take: (W, q) => { W.towns.lowmarsh.inv.string -= q; },
    effect: (W, on) => { (W.towns.tanglewake.boost ||= {}).line = on ? 1.25 : 1; },
    describe: 'Tanglewake line is 25% stronger while the flower’s string keeps coming.',
  },
  // The flower buys kelp from the heron: money for something that had no bidders; faster worms.
  kelp: {
    id: 'kelp', from: 'tanglewake', to: 'lowmarsh', goods: 'kelp', unit: 'strands',
    letter: 'offer:kelp',
    ready: W => W.towns.tanglewake?.kelp >= 40 && W.towns.lowmarsh.wormN >= 1,
    rate: W => 0.04 * Math.max(1, W.towns.lowmarsh.wormN),                    // strands a second: the worms work through it
    price: () => GOODS.kelp.value,                                            // a fair price for something nobody else wants
    have: W => W.towns.tanglewake.kelp,
    take: (W, q) => { W.towns.tanglewake.kelp -= q; },
    effect: (W, on) => { (W.towns.lowmarsh.boost ||= {}).worms = on ? 1.5 : 1; },
    describe: 'Lowmarsh earthworms clean half as fast again while there’s kelp mulch.',
  },
  // The heron buys gears and springs from the mole's stores: a buyer for Tinspar that doesn't sag its
  // market; faster reels for the heron.
  springs: {
    id: 'springs', from: 'tinspar', to: 'tanglewake', goods: 'gears and springs', unit: 'pieces',
    letter: 'offer:springs',
    ready: W => W.towns.tinspar?.machines >= 8,
    rate: () => 0.8,
    price: W => TOWNS.tinspar.E.fair(W.towns.tinspar, 'smalls'),
    have: W => W.towns.tinspar.inv.smalls,
    take: (W, q) => { W.towns.tinspar.inv.smalls -= q; },
    effect: (W, on) => { (W.towns.tanglewake.boost ||= {}).reel = on ? 1.2 : 1; },
    describe: 'Tanglewake reels wind a fifth faster while Tinspar’s springs keep coming.',
  },
  // The tortoise buys brass from the mole for hinges, feet and clock bushes; its apprentices mend faster.
  brass: {
    id: 'brass', from: 'tinspar', to: 'pearlwick', goods: 'brass', unit: 'lb',
    letter: 'offer:brass',
    ready: W => W.towns.pearlwick?.appr >= 1 && W.towns.tinspar.inv.brass >= 5,
    rate: W => 0.05 * (1 + W.towns.pearlwick.appr),
    price: W => TOWNS.tinspar.E.fair(W.towns.tinspar, 'brass'),
    have: W => W.towns.tinspar.inv.brass,
    take: (W, q) => { W.towns.tinspar.inv.brass -= q; },
    effect: (W, on) => { (W.towns.pearlwick.boost ||= {}).appr = on ? 1.3 : 1; },
    describe: 'Pearlwick apprentices mend things nearly a third faster with proper brass fittings.',
  },
  // The crab buys the oddments nobody wants from the tortoise, to fill the gaps in the reef; life takes
  // hold faster.
  oddments: {
    id: 'oddments', from: 'pearlwick', to: 'cove', goods: 'oddments', unit: 'boxes',
    letter: 'offer:oddments',
    ready: W => W.towns.cove?.drops >= 6 && W.towns.pearlwick.recycled >= 10,
    rate: () => 0.25,
    price: W => TOWNS.pearlwick.E.fair(W.towns.pearlwick, 'oddments'),
    have: W => W.towns.pearlwick.inv.oddments,
    take: (W, q) => { W.towns.pearlwick.inv.oddments -= q; },
    effect: (W, on) => { (W.towns.cove.boost ||= {}).growth = on ? 1.25 : 1; },
    describe: 'Life grows over the Wrack Cove reef a quarter faster with Pearlwick’s oddments in the gaps.',
  },
};
export const LINK_IDS = Object.keys(LINKS);

// One tick of every arrangement that's on. Returns { [id]: { q, paid } } for what moved.
export function stepLinks(W, dt) {
  const out = {};
  for (const id of LINK_IDS) {
    const L = LINKS[id], st = W.links[id];
    if (!st || !W.towns[L.from] || !W.towns[L.to]) continue;
    if (st.state !== 'on') { L.effect(W, false); continue; }
    const seller = W.towns[L.from], buyer = W.towns[L.to];
    let got = 0, paid = 0;
    if (st.buf < BUFFER) {
      const want = L.rate(W) * Math.min(dt * 4, BUFFER - st.buf), price = L.price(W);
      const q = Math.max(0, Math.min(want, L.have(W), price > 0 ? buyer.cash / price : want));
      if (q > 0) {
        paid = q * price;
        L.take(W, q);
        buyer.cash -= paid;
        seller.cash += paid; seller.earned += paid; seller.sold = (seller.sold || 0) + paid;
        st.moved = (st.moved || 0) + q; st.paid = (st.paid || 0) + paid;
        got = q;
        st.buf += q / L.rate(W);
      }
    }
    st.buf = Math.max(0, Math.min(BUFFER, st.buf - dt));
    L.effect(W, st.buf > 0);
    if (got) out[id] = { q: got, paid };
  }
  return out;
}
