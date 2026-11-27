// The series' shared commodity economy: every game sells bulk materials on a market built with
// createMarket (src/core/market.mjs), the way Wilt Your Way to Wealth's Scrap Exchange does. Only the
// hands-on part differs between games. Keeping the money side identical is what will let a later
// Exchange trade one game's goods against another's.
//
// What's shared here:
//   - autoSell: the broker (the magpie, the gull…): sells the easy part of anything at or above its
//     usual price, keeping the price at three quarters or better.
//   - priceEvent: rumour (one material ×1.8) and glut (×0.55), for the market's weather.
//   - awaySales: time away. Goods made while away are sold at half the usual price, or three
//     quarters through the broker, limited by what the market can absorb.
//   - createExchange (browser only): the market strip under the scene. One row per material: held,
//     price, high/low, a price chart once a "ticker" upgrade is bought, and Sell (everything).
import { R } from './rng.mjs';

// The broker. Returns [[mat, q, $], …] for what it sold.
export function autoSell(market, S, mats, { floor = 0.75, minFair = 0.98 } = {}) {
  const sold = [];
  for (const m of mats) {
    if (!(S.inv[m] > 0) || market.fair(S, m) < market.table[m].base * minFair) continue;
    const q = Math.min(S.inv[m], market.headroom(S, m, floor));
    if (q > 0.05) sold.push([m, q, market.sell(S, m, q)]);
  }
  return sold;
}

// Rumour or glut on one unlocked material: returns the event, sets the price shock. End it with endPriceEvent.
export function priceEvent(S, mats, kind, secs, extra = {}) {
  const mat = mats[Math.floor(R() * mats.length)];
  S.mk[mat].shock = kind === 'rumour' ? 1.8 : 0.55;
  return { id: kind, until: S.t + secs, mat, ...extra };
}
export function endPriceEvent(S, ev) { if (ev?.mat && S.mk[ev.mat]) S.mk[ev.mat].shock = 1; }

// Time away: `per` is units made per second of each material; sells what the market would take.
export function awaySales(market, S, per, secs, { broker = false, share = 0.03 } = {}) {
  const cut = broker ? 0.75 : 0.5;
  let cash = 0; const sold = {};
  for (const m of market.ids) {
    sold[m] = Math.min((per[m] || 0) * secs, market.awayCapacity(S, m, secs)) * share;
    cash += sold[m] * market.table[m].base * cut;
  }
  S.cash += cash; S.earned += cash; S.sold += cash;
  for (const m of market.ids) S.mk[m].sat = 1;
  return { cash, sold };
}

// ---------- The strip (browser) ----------
// opts: { rowsEl, noteEl, cashEl, market, S, mats: () => ids, charts: () => bool, palette, draw,
//         buyer: 'L.K.C.' (who's buying, for the note), verb: 'Sold', onSell(m, q, got), canSell: () => bool,
//         evLabel: m => null | { text, rise } (event arrows), money, fmt, ui: { tipWire, showTip, tipOpenFor, drawSpark } }
export function createExchange(o) {
  const { rowsEl, market, S, money, fmt } = o;
  const els = {}; let sig = '';
  const name = m => market.table[m].name, unit = m => market.table[m].unit;
  const tip = m => {
    const d = market.depth(S, m);
    return { id: 'sell:' + m, group: 'sell', name: `Sell ${name(m).toLowerCase()}`,
      desc: `Sells all you have. You are the only seller: the more you sell at once, the further the price sags, and it climbs back in about ${market.recover}s.`,
      foot: `${fmt(S.inv[m])} ${unit(m)} → ${money(market.quote(S, m))}\nnow ${money(market.price(S, m))} each · usually ${money(market.table[m].base)}\nthe price halves after ${fmt(d * Math.LN2)} ${unit(m)}` };
  };
  function build() {
    const mats = o.mats(), s = mats.join('|');
    if (s === sig) return;
    sig = s; rowsEl.innerHTML = '';
    for (const m of mats) {
      const row = document.createElement('div'); row.className = 'xrow';
      row.innerHTML = '<div class="nm"><b></b><small></small></div><div class="pr"><span></span><small></small></div><canvas width="50" height="18"></canvas><button type="button" class="sell" aria-describedby="tip">Sell</button>';
      row.querySelector('.nm b').textContent = name(m);
      const btn = row.querySelector('.sell');
      o.ui.tipWire(btn, () => tip(m), () => sell(m), { onceTouch: true });
      rowsEl.append(row);
      els[m] = { row, held: row.querySelector('.nm small'), pr: row.querySelector('.pr span'), arrow: row.querySelector('.pr small'), spark: row.querySelector('canvas'), btn };
    }
  }
  function sell(m) {
    if (!(S.inv[m] >= 0.05) || (o.canSell && !o.canSell())) { o.onDeny?.(); return; }
    const q = S.inv[m], got = market.sell(S, m);
    if (o.noteEl) o.noteEl.textContent = `${o.verb || 'Sold'} ${fmt(q)} ${unit(m)} of ${name(m).toLowerCase()}${o.buyer ? ` → ${o.buyer}` : ''} · ${money(got)}`;
    o.onSell?.(m, q, got);
    render(true);
  }
  function render(full) {
    build();
    if (o.cashEl) o.cashEl.textContent = money(S.cash);
    for (const m of o.mats()) {
      const el = els[m], f = market.fair(S, m), base = market.table[m].base;
      el.held.textContent = `${fmt(S.inv[m])} ${unit(m)}`;
      el.pr.textContent = money(market.price(S, m));
      const ev = o.evLabel?.(m);
      el.arrow.textContent = ev ? ev.text : f >= base * 1.08 ? '▲ high' : f <= base * 0.92 ? '▼ low' : 'usual';
      el.row.classList.toggle('rise', !!ev?.rise);
      el.row.classList.toggle('fall', !!ev && !ev.rise);
      const can = S.inv[m] >= 0.05;
      el.btn.textContent = can ? `Sell ${money(market.quote(S, m))}` : 'Sell';
      el.btn.setAttribute('aria-disabled', String(!can));
      if (full) o.ui.drawSpark(el.spark, S.mk[m].hist, base, !!o.charts?.(), o.palette, o.draw);
    }
    const open = o.ui.tipOpenFor();
    if (open?.startsWith('sell:')) { const m = open.slice(5); if (els[m]) o.ui.showTip(els[m].btn, tip(m)); }
  }
  return { render, sell, reset: () => { sig = ''; } };
}
