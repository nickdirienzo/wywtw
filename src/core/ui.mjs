// Shared page furniture, in the classic Mac look: tooltips, the shop column (cells, "new" tags, the
// Bought shelf), alert boxes over the play area, and the log line. Every town builds its column with these.
import * as Sprites from '../../vendor/kit/sprites.mjs';

const $ = id => document.getElementById(id);
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- Tooltips ----------
// One #tip for the whole page. It opens beside the column on desktop (never over the other upgrades),
// below the thing on the play area, and inline under the Bought shelf on phones.
let tipFor = null, tipMoved = 0;
const explained = new Set();
export const tipOpenFor = () => tipFor;
export function tipWire(b, tipOf, act, { onceTouch = false } = {}) {
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showTip(b, tipOf()); });
  b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideTip(); });
  b.addEventListener('focus', () => { if (!b.dataset.touch) showTip(b, tipOf()); });
  b.addEventListener('blur', () => hideTip());
  b.addEventListener('pointerdown', e => { b.dataset.touch = e.pointerType !== 'mouse' ? '1' : ''; });
  b.addEventListener('click', () => {
    const t = tipOf();
    // On touch the first tap shows what it does; the second does it (repeat buttons: only the first time).
    if (b.dataset.touch && tipFor !== t.id && !(onceTouch && explained.has(t.group || t.id))) { showTip(b, t); explained.add(t.group || t.id); return; }
    if (act) act();
    if (tipFor) showTip(b, tipOf());
  });
}
export function showTip(b, it, shelfEl = b.closest('details')) {
  const tip = $('tip'); tipFor = it.id;
  tip.innerHTML = '<b></b><span></span><i></i><small></small>';
  tip.querySelector('b').textContent = it.name;
  tip.querySelector('span').textContent = it.desc;
  tip.querySelector('i').textContent = it.joke || ''; tip.querySelector('i').hidden = !it.joke;
  tip.querySelector('small').textContent = it.foot || ''; tip.querySelector('small').hidden = !it.foot;
  const inline = !!it.inline && innerWidth <= 760 && shelfEl;
  tip.classList.toggle('inline', inline);
  if (!it.inline) for (const o of document.querySelectorAll('.bought.on')) o.classList.remove('on');
  if (inline) { if (tip.previousElementSibling !== shelfEl) shelfEl.after(tip); } else if (tip.parentElement !== document.body) { document.body.append(tip); tipMoved = performance.now(); }
  tip.hidden = false;
  if (inline) { tip.style.left = tip.style.top = ''; tip.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); return; }
  const r = b.getBoundingClientRect(), t = tip.getBoundingClientRect();
  const pop = b.closest('.pop');
  if (pop && innerWidth > 760) {
    // beside the open catalogue, never over the other upgrades
    const col = pop.getBoundingClientRect();
    tip.style.left = `${col.left - t.width - 12 >= 8 ? col.left - t.width - 12 : Math.min(innerWidth - t.width - 8, col.right + 12)}px`;
    tip.style.top = `${Math.max(8, Math.min(innerHeight - t.height - 8, r.top + r.height / 2 - t.height / 2))}px`;
  } else {
    let left = r.left, top = r.bottom + 8;
    if (left + t.width > innerWidth - 8) left = innerWidth - t.width - 8;
    if (top + t.height > innerHeight - 8) top = Math.max(8, r.top - t.height - 8);
    tip.style.left = `${Math.max(8, left)}px`; tip.style.top = `${top}px`;
  }
}
export function hideTip(force) {
  const tip = $('tip');
  if (tip.classList.contains('inline') && force !== true) return;
  tip.hidden = true; tip.classList.remove('inline'); tipFor = null;
  for (const b of document.querySelectorAll('.bought.on')) b.classList.remove('on');
}
addEventListener('scroll', () => { if (performance.now() - tipMoved > 400) hideTip(); }, true);
addEventListener('resize', () => { if (innerWidth > 760) hideTip(true); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.up, .tipped, .bought, .sell, .meter, .town, .shopbtn')) hideTip(); });

// ---------- The log line ----------
export function createLog(el, mark) {
  let since = 0;
  return {
    say(text, quoted = false) {
      el.textContent = quoted ? `${mark} “${text}”` : text;
      el.classList.toggle('rhyme', quoted);
      el.classList.remove('fresh'); void el.offsetWidth; if (!reduced) el.classList.add('fresh');
      since = 0;
    },
    step(dt) { since += dt; },
    get since() { return since; },
  };
}

// ---------- Alert boxes over the play area ----------
export function createAlert(el, { mark, now }) {
  let bar = null, until = 0, len = 1;
  const api = {
    show(title, text, quote, { icon, until: u = 0, ok = 'OK', onOk = null } = {}) {
      el.innerHTML = '';
      if (icon) { const ic = Sprites.scaleUp(icon, 2); ic.className = 'icon'; el.append(ic); }
      const h = document.createElement('h3'); h.textContent = title; el.append(h);
      const p = document.createElement('div'); p.textContent = text; el.append(p);
      if (quote) { const r = document.createElement('div'); r.className = 'rhyme'; r.textContent = `${mark} “${quote}”`; el.append(r); }
      const row = document.createElement('div'); row.className = 'row';
      const tm = document.createElement('span'); tm.className = 'time'; bar = document.createElement('b'); tm.append(bar);
      if (!u) tm.style.visibility = 'hidden';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mac def'; b.textContent = ok;
      b.addEventListener('click', () => { el.hidden = true; onOk?.(); });
      row.append(tm, b); el.append(row);
      until = u; len = u ? u - now() : 1;
      el.hidden = false;
    },
    // Runs the countdown bar; hides the alert when its event is over.
    step(eventOver) {
      if (!until || !bar) return;
      const f = Math.max(0, (until - now()) / len); bar.style.width = `${f * 100}%`;
      if (f <= 0 && eventOver()) { el.hidden = true; until = 0; }
    },
    hide() { el.hidden = true; until = 0; },
  };
  return api;
}

// ---------- The shop column ----------
// cells(): [{ id, name, odd, big, count?(), cost(), costText?(), tip(), go() }]. Cells show up once
// they're near reach and stay. Unaffordable ones use aria-disabled, so they still explain themselves.
export function createShop({ shopEl, affordEl, shelfEl, shelfList, shelfCount, cells, canBuy, seen, t, sfx, boughtList, boughtTip, ui, uiKey, emptyText, money }) {
  const newUntil = {};
  let sig = null, shelfSig = null;
  shelfEl.open = !!ui[uiKey];
  shelfEl.addEventListener('toggle', () => { if (!shelfEl.open) hideTip(true); if (!!ui[uiKey] === shelfEl.open) return; ui[uiKey] = shelfEl.open; ui.save?.(); });
  function render() {
    const all = cells(), list = seen();
    for (const c of all) if (!list.includes(c.id)) {
      list.push(c.id);
      if (t() > 2) { sfx.unlock(); newUntil[c.id] = performance.now() + 9000; }
    }
    const s = all.map(c => c.id).join('|');
    if (s !== sig) {
      sig = s; shopEl.innerHTML = '';
      for (const c of all) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'up' + (c.odd ? ' odd' : '') + (c.big ? ' big' : '');
        b.innerHTML = '<b></b><em></em>'; b.setAttribute('aria-describedby', 'tip');
        tipWire(b, () => b._c.tip(), () => { if (b.getAttribute('aria-disabled') !== 'true') { delete newUntil[b._c.id]; b._c.go(); } else sfx.deny(); });
        b._c = c; shopEl.append(b);
      }
      if (!all.length && emptyText()) { const p = document.createElement('p'); p.className = 'none'; p.textContent = emptyText(); shopEl.append(p); }
    } else for (const b of shopEl.querySelectorAll('button.up')) { const c = all.find(x => x.id === b._c.id); if (c) b._c = c; }
    const now = performance.now(); let n = 0;
    for (const b of shopEl.querySelectorAll('button.up')) {
      const c = b._c, can = canBuy(c); if (can) n++;
      b.querySelector('b').textContent = c.count ? `${c.name} · ${c.count()}` : c.name;
      b.querySelector('em').textContent = c.costText ? c.costText() : money(c.cost());
      b.setAttribute('aria-disabled', String(!can)); b.classList.toggle('can', can);
      const isNew = (newUntil[c.id] || 0) > now;
      b.classList.toggle('new', isNew);
      let tag = b.querySelector('.tag');
      if (isNew && !tag) { tag = document.createElement('i'); tag.className = 'tag'; tag.textContent = 'new'; b.append(tag); }
      if (!isNew && tag) tag.remove();
    }
    affordEl.textContent = n ? `· ${n}` : '';
    if (tipFor && !tipFor.startsWith('bought:') && !tipFor.startsWith('sell:')) { const b = [...shopEl.querySelectorAll('button.up')].find(b => b._c.id === tipFor); if (b) showTip(b, b._c.tip()); }
    renderShelf();
    return n;
  }
  function renderShelf() {
    const list = boughtList();
    const s = list.map(u => u.id).join('|');
    if (s === shelfSig) return;
    shelfSig = s; shelfEl.hidden = !list.length;
    shelfCount.textContent = list.length;
    shelfList.replaceChildren(...list.map(u => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'bought' + (u.kind === 'odd' ? ' odd' : '');
      b.textContent = (u.kind === 'odd' ? '✿ ' : '') + u.name; b.setAttribute('aria-describedby', 'tip');
      const show = () => { hideTip(true); b.classList.add('on'); showTip(b, boughtTip(u), shelfEl); };
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(); });
      b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideTip(); });
      b.addEventListener('focus', () => { if (!b.dataset.touch) show(); });
      b.addEventListener('blur', () => hideTip());
      b.addEventListener('pointerdown', e => { b.dataset.touch = e.pointerType !== 'mouse' ? '1' : ''; });
      b.addEventListener('click', () => { if (tipFor === 'bought:' + u.id && b.dataset.touch) hideTip(true); else show(); });
      return b;
    }));
  }
  return { render, forget: id => delete newUntil[id], reset: () => { sig = null; shelfSig = null; }, hasNew: () => Object.values(newUntil).some(v => v > performance.now()) };
}

// ---------- Exchange rows (one per material: holding, price, chart, Sell) ----------
export function drawSpark(c, hist, base, on, { INK, PAPER }, draw) {
  const g = c.getContext('2d');
  g.fillStyle = PAPER; g.fillRect(0, 0, 50, 18);
  if (!on) { g.fillStyle = draw.dither(3, INK, null); g.fillRect(0, 0, 50, 18); return; }
  g.fillStyle = draw.dither(4, INK, null); g.fillRect(0, 9, 50, 1);
  if (hist.length < 2) return;
  const lo = Math.min(base * 0.4, ...hist), hi = Math.max(base * 1.9, ...hist);
  let px = 0, py = 0;
  hist.forEach((v, i) => { const x = Math.round(i * 49 / 59), y = Math.round(16 - (v - lo) / (hi - lo) * 14); if (i) draw.line(g, px, py, x, y, INK); px = x; py = y; });
}
