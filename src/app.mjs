// The game's shell: the coast road, travelling between towns, letters and the arrangements they
// propose, saving, audio and the frame loop. Each town's page draws its business and runs its
// catalogue; towns the player isn't in keep working through world.tick (their own automation).
//
// PROVISIONAL INTERFACE: built for the art director's review, without operating-system chrome.
import { createAudio, settings } from '../vendor/kit/audio.mjs';
import { createMusic } from '../vendor/kit/music.mjs';
import * as World from './world.mjs';
import { TOWNS, TOWN_IDS } from './towns.mjs';
import { LINKS } from './links.mjs';
import { LETTERS } from './text/letters.mjs';
import { PAGES } from './pages.mjs';
import { clock, money, fmt } from './core/fmt.mjs';
import { hideTip, reduced } from './core/ui.mjs';
import { paint } from './ui/markers.mjs';
import { TEXT as UI } from './text/interface.mjs';
import { line } from './text/line.mjs';
import * as Community from './community.mjs';
import { drawMap, PLACES } from './ui/map.mjs';
import { TEXT as CT } from './text/community.mjs';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug') || location.hash === '#debug';
// Playtest links: help each business before the target reach its milestone, then go there.
const SKIPS = { '#skip-to-tanglewake': 'tanglewake', '#jump-to-tanglewake': 'tanglewake', '#skip-to-tinspar': 'tinspar', '#skip-to-pearlwick': 'pearlwick', '#skip-to-cove': 'cove' };
const JUMP = SKIPS[location.hash] || null;
// Playtesting (?playtest, or a #skip-to-… link) keeps its own save, apart from the real game's.
const flag = (() => { try { return localStorage.getItem('wywtw:playtest-mode') === '1'; } catch (e) { return false; } })();   // set from About, for hosts that drop ?playtest
const PLAYTEST = params.has('playtest') || !!JUMP || flag;
const KEY = PLAYTEST ? 'wywtw:playtest:save' : 'wywtw:save', UI_KEY = PLAYTEST ? 'wywtw:playtest:ui' : 'wywtw:ui', OLD_KEY = 'di:15:save';
const townName = id => TOWNS[id].name;

// ---------- The words around the towns (src/text/interface.mjs) ----------
function fillShell() {
  const set = (sel, t) => { const el = document.querySelector(sel); if (el) el.textContent = t; };
  const html = (sel, t) => { const el = document.querySelector(sel); if (el) el.innerHTML = t; };
  const lead = (id, t) => { const el = $(id); if (el) el.firstChild.nodeValue = t + ' '; };
  set('h1.title', line(UI.title)); document.title = line(UI.title);
  $('coast').setAttribute('aria-label', line(UI.road.label));
  lead('lettersBtn', line(UI.controls.letters)); set('#mapBtn', line(UI.controls.map));
  set('#mapTitle', line(UI.map.title)); set('#mapHint', line(UI.map.hint)); $('mapCanvas').setAttribute('aria-label', line(UI.map.picture)); $('mapCanvas').setAttribute('role', 'img');
  set('#soundBtn', line(UI.controls.sound)); set('#saveBtn', line(UI.controls.save)); set('#aboutBtn', line(UI.controls.about));
  set('#soundTitle', line(UI.sound.title));
  const lbl = document.querySelectorAll('#soundDlg label');
  lbl[0].firstChild.nodeValue = line(UI.sound.effects) + ' '; lbl[1].firstChild.nodeValue = line(UI.sound.music) + ' ';
  set('#muteLbl', line(UI.sound.mute)); set('#testSound', line(UI.sound.test));
  set('#saveTitle', line(UI.save.title)); set('#saveAbout', line(UI.save.about));
  $('saveCode').setAttribute('aria-label', line(UI.save.code)); set('#copyCode', line(UI.save.copy));
  set('#savePaste', line(UI.save.paste)); $('loadCode').setAttribute('aria-label', line(UI.save.pasteLabel));
  set('#loadBtn', line(UI.save.load)); set('#resetBtn', line(UI.save.reset));
  set('#letterTitle', line(UI.post.aLetter)); set('#postTitle', line(UI.post.title));
  set('#aboutTitle', line(UI.about.title)); html('#aboutGame', line(UI.about.game)); html('#aboutCredits', line(UI.about.credits)); set('#aboutProto', line(UI.about.prototype)); set('#playtestBtn', line(UI.about.playtest));
  for (const b of document.querySelectorAll('[data-close]')) b.setAttribute('aria-label', line(UI.controls.close));
  for (const P of Object.values(PAGES)) if (P.shop && $(P.shop.btn)) $(P.shop.btn).firstChild.nodeValue = P.shopLabel + ' ';
}
fillShell();

// ---------- The world ----------
let raw = null, imported = false;
try { raw = localStorage.getItem(KEY); } catch (e) {}
if (JUMP) {   // a skip link: a fresh playtest world, every town before it finished
  const { buildWorld } = await import('./playtest/checkpoints.mjs');
  raw = World.saveWorld(buildWorld(JUMP, 'start').W);
  params.set('playtest', ''); history.replaceState(null, '', location.pathname + '?' + params.toString().replace(/=(&|$)/g, '$1'));
}
if (!raw && !PLAYTEST) { try { raw = localStorage.getItem(OLD_KEY); imported = !!raw; } catch (e) {} }   // the original game, on the same site
const W = World.loadWorld(raw);
let ui = {};
try { ui = JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch (e) {}
const saveUi = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) {} };
ui.save = saveUi;
let saving = true;
const save = () => { if (!saving) return; try { localStorage.setItem(KEY, World.saveWorld(W)); } catch (e) {} };

// ---------- Sound: the music follows the town on screen ----------
const A = createAudio({ sfxTrim: 1, musicTrim: 8 });
const songs = {};
let music = null, musicError = null;
function song() {
  const id = W.at;
  if (travelling || !pages[id] || !PAGES[id].song) return ['road', music.strudel.silence, 0.5];
  songs[id] ||= PAGES[id].song(music.strudel);
  return songs[id](pages[id].musicKey());
}
createMusic(A, { song }).then(m => { music = m; m.update(); }).catch(e => { musicError = e; console.warn('music', e); });
const chime = {   // PROVISIONAL: placeholder sounds for travel and post, pending the sound pass
  letter() { [784, 988, 1175].forEach((f, i) => A.tone({ type: 'bell', freq: f, dur: 0.2, vol: 0.08, at: A.now + i * 0.09 })); },
  road() { A.noiseHit('whoosh', { vol: 0.05, dur: 0.5 }); },
};

// ---------- Towns: one page per known town, created on first visit ----------
const pages = {};
function page(id) {
  if (!pages[id] && World.isKnown(W, id)) {
    const el = buildPanel(id);
    const app = {
      id, state: W.towns[id], A, ui, base: './', save, saveUi,
      // built panels: where the page draws and runs its catalogue
      root: el?.body, barRight: el?.barR, shopEls: el?.shop,
      built: () => Community.built(W, id),   // what this town's proprietor has built for it (src/community.mjs)
      musicUpdate: () => music?.update(),
      finished: (tid, lines) => { (W.endings ||= {})[tid] = { at: Date.now(), lines }; const o = World.tick(W, 0, W.at); for (const l of o.letters) post(l); renderRoad(); save(); },
      shopState: (tid, st) => shopState(tid, st),
      refresh: () => renderRoad(),
    };
    pages[id] = PAGES[id].make(app);
    pages[id].ready = pages[id].init();
  }
  return pages[id];
}

// A town whose page builds its own scene gets a panel (a heading with a status slot on its right, and
// an empty body), a catalogue button among the controls, and a catalogue modal.
const built = {};
function buildPanel(id) {
  if (!PAGES[id].built) return null;
  if (built[id]) return built[id];
  const T = TOWNS[id], label = PAGES[id].shopLabel || line(UI.controls.catalogue);
  const sec = document.createElement('section'); sec.dataset.for = id;
  sec.innerHTML = `<div class="win" id="${id}-win"><div class="bar"><h2></h2><span class="bar-r" id="${id}-barR"></span></div><div class="appbody" id="${id}-body"></div></div>`;
  sec.querySelector('h2').textContent = `${T.name} · ${T.place}`;
  document.querySelector('#towns main').append(sec);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ctl shopbtn'; btn.id = `${id}-shopBtn`; btn.dataset.for = id; btn.hidden = true;
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', `${id}-cwin`);
  btn.append(label, ' '); const aff = document.createElement('span'); aff.id = `${id}-afford`; btn.append(aff);
  $('lettersBtn').before(btn);
  const pop = document.createElement('div');
  pop.className = 'win pop'; pop.id = `${id}-cwin`; pop.dataset.for = id; pop.hidden = true;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', label);
  pop.innerHTML = `<div class="bar"><h2></h2></div><button class="close" type="button" data-pop-close>×</button><div class="popbody"><div id="${id}-shop" class="shop"></div><details id="${id}-bought" class="boughtbox" hidden><summary><span class="lbl"></span> · <span id="${id}-boughtN">0</span></summary><div class="shelf" id="${id}-shelf"></div></details></div>`;
  pop.querySelector('h2').textContent = label;
  pop.querySelector('[data-pop-close]').setAttribute('aria-label', line(UI.controls.close));
  pop.querySelector('summary .lbl').textContent = line(UI.controls.bought);
  $('tip').before(pop);
  POP[id] = { btn: btn.id, pop: pop.id };
  wirePop(id);
  return (built[id] = { body: $(`${id}-body`), barR: $(`${id}-barR`),
    shop: { shopEl: $(`${id}-shop`), affordEl: aff, shelfEl: $(`${id}-bought`), shelfList: $(`${id}-shelf`), shelfCount: $(`${id}-boughtN`) } });
}
// Only the town on screen shows. Built pages bring their own palette.
function showTown(id) {
  document.body.dataset.town = id;
  for (const el of document.querySelectorAll('[data-for]')) el.toggleAttribute('data-off', el.dataset.for !== id);
  const pal = PAGES[id].built && pages[id]?.palette, st = document.body.style, html = document.documentElement.style;
  for (const k of ['ink', 'paper', 'pink', 'mint', 'thistle']) { if (pal?.[k]) st.setProperty('--' + k, pal[k]); else st.removeProperty('--' + k); }
  if (pal) {
    st.backgroundColor = pal.thistle; html.background = pal.thistle;
    st.backgroundImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='1' height='1' fill='${encodeURIComponent(pal.ink)}' fill-opacity='.45'/%3E%3Crect x='2' y='2' width='1' height='1' fill='${encodeURIComponent(pal.ink)}' fill-opacity='.45'/%3E%3C/svg%3E")`;
  } else { st.backgroundColor = ''; st.backgroundImage = ''; html.background = ''; }
}

// ---------- What the proprietors are building (src/community.mjs): a line under the town's meter ----------
const communityEl = Object.assign(document.createElement('div'), { className: 'community', id: 'community', hidden: true });
communityEl.setAttribute('aria-live', 'polite');
function renderCommunity() {
  const id = W.at, S_ = CT.status, parts = [], n = v => fmt(Math.floor(v + 1e-6));
  const mat = (town, m) => { const M = TOWNS[town].E.MATS[m]; return [M.unit, M.name.toLowerCase()]; };
  const p = Community.current(W, id);
  if (p) {
    let t = line(S_.building, TOWNS[id].proprietor[0].toUpperCase() + TOWNS[id].proprietor.slice(1), line(CT.projects[p.id].name), Math.floor(100 * p.paid / p.build));
    const short = p.needs.map((need, k) => ({ ...need, left: need.q - p.got[k] })).filter(x => x.left > 0.5);
    for (const from of new Set(short.map(x => x.from))) t += line(S_.waiting, townName(from), short.filter(x => x.from === from).map(x => line(S_.goods, n(x.left), ...mat(from, x.mat))).join(', '));
    parts.push(t + line(S_.paused));
  }
  const orders = Community.ordersFrom(W, id);
  for (const town of new Set(orders.map(o => o.town))) {
    const mine = orders.filter(o => o.town === town);
    parts.push(line(S_.selling, townName(town), line(CT.projects[mine[0].project].name), mine.map(o => line(S_.progress, n(o.got), n(o.q), ...mat(id, o.mat))).join(', ')));
  }
  const done = Community.built(W, id);
  if (done.length) parts.push(line(S_.built, done.map(d => line(CT.projects[d].built)).join(', ')));
  communityEl.hidden = !parts.length;
  if (communityEl.textContent !== parts.join(' ')) communityEl.textContent = parts.join(' ');
  const meter = document.querySelector(`section[data-for="${id}"] .meter`);
  if (meter && communityEl.previousElementSibling !== meter) meter.after(communityEl);
}

// ---------- The coast road ----------
let roadSig = '';
const fresh = new Set();
function renderRoad() {
  const sig = W.known.join('|') + '@' + W.at + [...fresh].join();
  if (sig !== roadSig) {
    roadSig = sig;
    const nav = $('coast'); nav.innerHTML = '';
    W.known.forEach((id, i) => {
      if (i) { const leg = document.createElement('span'); leg.className = 'leg'; leg.setAttribute('aria-hidden', 'true'); nav.append(leg); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'town' + (fresh.has(id) ? ' new' : ''); b.dataset.id = id;
      const c = document.createElement('canvas'); c.width = 20; c.height = 20; paint(c, PAGES[id].marker());
      b.append(c, townName(id));
      if (id === W.at) b.setAttribute('aria-current', 'page');
      b.title = line(UI.road.townTip, townName(id), TOWNS[id].proprietor, TOWNS[id].business);
      b.addEventListener('click', () => travel(id));
      nav.append(b);
    });
    // The road goes on past the last town the player knows.
    const more = TOWN_IDS.length > W.known.length || TOWNS[W.known[W.known.length - 1]].opens == null;
    if (more) { const leg = document.createElement('span'); leg.className = 'leg'; nav.append(leg); const b = document.createElement('span'); b.className = 'beyond'; b.textContent = '…'; b.title = line(UI.road.beyond); nav.append(b); }
  }
  const n = World.unread(W).length;
  $('unread').textContent = n ? `· ${n}` : '';
  $('lettersBtn').classList.toggle('new', n > 0);
}

let travelling = false;
async function travel(id) {
  if (!World.isKnown(W, id) || travelling) return;
  if (id === W.at) return;
  if (popOpen) setPop(popOpen, false);
  hideTip(true);
  travelling = true; music?.update();
  const from = W.at;
  World.travel(W, id); fresh.delete(id);
  if (!reduced) {
    chime.road();
    $('travelText').textContent = line(UI.road.travelling, townName(from), townName(id));
    $('travel').hidden = false;
    await new Promise(r => setTimeout(r, 900));
  }
  const p = page(id); await p.ready;
  showTown(id);
  p.show();
  $('travel').hidden = true; travelling = false;
  syncPops(); music?.update(); renderRoad(); save();
  if (!reduced) scrollTo({ top: 0 });
}

// ---------- Letters, and the arrangements they propose ----------
const queue = [];
function post(letter) { if (!queue.includes(letter.id)) queue.push(letter.id); for (const id of TOWN_IDS) if (LETTERS[letter.id]?.reveals === id) fresh.add(id); renderRoad(); }
// Deliver at a quiet moment: never over a town's ending text, never over another dialog.
function maybeDeliver() {
  if (!queue.length || travelling || document.querySelector('dialog[open]')) return;
  const S = W.towns[W.at];
  if (S.ended && !S.post) return;
  const id = queue.shift();
  chime.letter();
  openLetter(id);
}
function openLetter(id, { preview = false } = {}) {
  const L = LETTERS[id]; if (!L) return;
  if (!preview) World.markRead(W, id);
  $('letterTitle').textContent = L.title;
  $('letterFrom').textContent = line(UI.post.from, L.from);
  $('letterBody').replaceChildren(...L.body.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
  $('letterSign').textContent = L.sign;
  const btns = $('letterBtns'); btns.innerHTML = '';
  const add = (label, go, def) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mac' + (def ? ' def' : ''); b.textContent = label; b.addEventListener('click', () => { $('letterDlg').close(); go?.(); renderRoad(); save(); }); btns.append(b); };
  const offer = L.offer && LINKS[L.offer], st = L.offer && W.links[L.offer];
  $('letterOffer').textContent = offer ? arrangementText(L.offer) : '';
  if (preview) add(line(UI.post.buttons.close), null, true);
  else if (offer && st?.state === 'offered') {
    add(line(UI.post.buttons.notNow), () => { st.state = 'off'; });
    add(line(UI.post.buttons.arrange), () => World.setLink(W, L.offer, true), true);
  } else if (L.reveals && L.reveals !== W.at) {
    add(line(UI.post.buttons.later), null);
    add(line(UI.post.buttons.goTo, townName(L.reveals)), () => travel(L.reveals), true);
  } else add(line(UI.post.buttons.close), null, true);
  $('letterDlg').showModal();
  btns.querySelector('.def')?.focus();
  if (!preview) { renderRoad(); save(); }
}
function arrangementText(id) {
  const L = LINKS[id];
  return line(UI.arrangements.offer, TOWNS[L.to].proprietor, L.goods, TOWNS[L.from].proprietor, L.describe);
}
function renderPost() {
  const list = $('postList'); list.innerHTML = '';
  if (!W.letters.length) { const li = document.createElement('li'); li.textContent = line(UI.post.none); li.className = 'hint'; list.append(li); }
  for (const l of [...W.letters].reverse()) {
    const L = LETTERS[l.id]; if (!L) continue;
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = l.read ? '' : 'unread';
    b.textContent = line(UI.post.listed, L.title, L.from);
    b.addEventListener('click', () => { $('postDlg').close(); openLetter(l.id); });
    li.append(b); list.append(li);
  }
  const arr = $('arrangements'); arr.innerHTML = '';
  for (const id of Object.keys(W.links)) {
    const L = LINKS[id], st = W.links[id]; if (!L) continue;
    const d = document.createElement('div'); d.className = 'arr';
    const on = st.state === 'on', supplied = on && st.buf > 0;
    d.innerHTML = '<b></b><div></div><div class="row"><span class="hint"></span><button type="button" class="mac"></button></div>';
    d.querySelector('b').textContent = line(UI.arrangements.heading, L.goods[0].toUpperCase() + L.goods.slice(1), townName(L.from), townName(L.to));
    d.querySelector('div').textContent = L.describe;
    const A_ = UI.arrangements;
    d.querySelector('.hint').textContent = on ? `${line(supplied ? A_.supplied : A_.waiting)} · ${line(A_.progress, fmt(st.moved || 0), L.unit, money(st.paid || 0))}` : line(st.state === 'offered' ? A_.offered : A_.off);
    const btn = d.querySelector('button'); btn.textContent = line(on ? A_.stop : A_.start);
    btn.addEventListener('click', () => { World.setLink(W, id, !on); renderPost(); save(); });
    arr.append(d);
  }
}

// ---------- Each business's catalogue: a modal over the scene, opened from the controls ----------
const POP = Object.fromEntries(Object.entries(PAGES).filter(([, p]) => p.shop).map(([id, p]) => [id, p.shop]));
const shopAvail = {};
let popOpen = null;
function shopState(id, { open, fresh: isNew = false }) {
  const was = shopAvail[id]; shopAvail[id] = open;
  const btn = $(POP[id].btn);
  btn.hidden = !open || id !== W.at;
  btn.classList.toggle('new', !!isNew && popOpen !== id);
  if (!open && popOpen === id) setPop(id, false);
  else if (open !== was) syncPops();
}
function setPop(id, on) {
  const was = popOpen;
  popOpen = on ? id : null;
  if (!on) hideTip(true);
  syncPops();
  if (on && was !== id) setTimeout(() => $(POP[id].pop).querySelector('button.up, .close')?.focus(), 0);
  if (!on && was === id) $(POP[id].btn).focus({ preventScroll: true });
}
function syncPops() {
  for (const [id, { btn, pop }] of Object.entries(POP)) {
    if (!$(btn)) continue;
    const show = id === W.at && shopAvail[id] && popOpen === id;
    $(pop).hidden = !show; $(btn).setAttribute('aria-expanded', String(!!show));
    $(btn).hidden = !(id === W.at && shopAvail[id]);
  }
  $('shade').hidden = !(popOpen && popOpen === W.at && shopAvail[popOpen]);
  placePops();
}
// Size the scene so the town's whole panel fits the screen; centre an open catalogue over it.
let chromeWas = 0;
function placePops() {
  const root = document.documentElement.style;
  const stage = pages[W.at]?.stage || $(PAGES[W.at].stage), win = stage?.closest('.win');
  if (!win) return;
  const chrome = Math.round($('road').offsetHeight + 14 + (win.offsetHeight - stage.offsetHeight) + 30);
  if (Math.abs(chrome - chromeWas) > 2) { chromeWas = chrome; root.setProperty('--chrome', `${chrome}px`); }
  if (!popOpen) return;
  const w = win.getBoundingClientRect(), top0 = $('road').offsetHeight;
  const top = Math.max(top0 + 6, w.top), bottom = Math.min(innerHeight, w.bottom);
  root.setProperty('--shade-l', `${Math.round(w.left)}px`); root.setProperty('--shade-t', `${Math.round(top)}px`);
  root.setProperty('--shade-w', `${Math.round(w.width)}px`); root.setProperty('--shade-h', `${Math.round(Math.max(0, bottom - top))}px`);
  const width = Math.min(560, w.width - 32);
  root.setProperty('--pop-w', `${Math.round(width)}px`);
  root.setProperty('--pop-left', `${Math.round(w.left + (w.width - width) / 2)}px`);
  root.setProperty('--pop-top', `${Math.round(top + 28)}px`);
  root.setProperty('--pop-h', `${Math.round(Math.max(200, Math.min(bottom, innerHeight - 12) - top - 40))}px`);
}
addEventListener('scroll', placePops, { passive: true });
addEventListener('resize', placePops);
function wirePop(id) {
  const { btn, pop } = POP[id];
  $(btn).addEventListener('click', () => setPop(id, popOpen !== id));
  $(pop).querySelector('[data-pop-close]').addEventListener('click', () => setPop(id, false));
}
for (const id of Object.keys(POP)) wirePop(id);
$('shade').addEventListener('pointerdown', e => { e.preventDefault(); if (popOpen) setPop(popOpen, false); });
document.addEventListener('pointerdown', e => { if (popOpen && !e.target.closest('.pop, .shopbtn, #tip, dialog, #shade')) setPop(popOpen, false); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && popOpen && !document.querySelector('dialog[open]')) setPop(popOpen, false); });

// ---------- Dialogs: letters, sound, save, about ----------
function dlg(btn, d, onOpen) {
  $(btn).addEventListener('click', () => { onOpen?.(); d.showModal(); });
  d.querySelector('[data-close]')?.addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}
dlg('lettersBtn', $('postDlg'), renderPost);
// The map: the coast drawn as it is now; each known town is a button on it.
function renderMap() {
  drawMap($('mapCanvas'), W);
  const box = $('mapTowns'); box.innerHTML = '';
  for (const id of W.known) {
    const P = PLACES[id]; if (!P) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'maptown'; b.dataset.id = id; b.textContent = townName(id);
    b.style.left = `${P.x / 4}%`; b.style.top = `${(P.y + 14) / 2.6}%`;
    if (id === W.at) { b.setAttribute('aria-current', 'page'); b.setAttribute('aria-label', line(UI.map.here, townName(id))); }
    else b.setAttribute('aria-label', line(UI.map.goTo, townName(id), TOWNS[id].proprietor, TOWNS[id].business));
    b.addEventListener('click', () => { $('mapDlg').close(); travel(id); });
    box.append(b);
  }
}
dlg('mapBtn', $('mapDlg'), renderMap);
$('letterDlg').addEventListener('click', e => { if (e.target === $('letterDlg')) $('letterDlg').close(); });
const setAudio = patch => {
  const map = { sfx: 'wywtw:volume-sfx', music: 'wywtw:volume-music', muted: 'wywtw:sound-muted' };
  for (const [k, v] of Object.entries(patch)) try { localStorage.setItem(map[k], k === 'muted' ? (v ? '1' : '0') : String(v)); } catch (e) {}
  dispatchEvent(new Event('wywtw:audio')); syncSound();
};
function syncSound() {
  const s = settings();
  $('sfxVol').value = Math.round(s.sfx * 100); $('musicVol').value = Math.round(s.music * 100); $('muteAll').checked = s.muted;
  $('sfxV').textContent = Math.round(s.sfx * 100) + '%'; $('musicV').textContent = Math.round(s.music * 100) + '%';
  const err = musicError || music?.error;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  const M = UI.sound.status;
  $('musicStatus').textContent = err ? line(M.failed, err.message || err)
    : !music ? line(M.loading) : !A.unlocked ? line(M.tap)
    : music.playing ? line(M.playing) + (ios ? line(M.ios) : '')
    : s.muted || !s.music ? line(M.off) : line(M.starting);
  const St = UI.sound.state;
  $('audioState').textContent = A.error ? line(St.error, A.error.message || A.error) : line(St[A.state] || St.suspended);
}
$('sfxVol').addEventListener('input', e => setAudio({ sfx: e.target.value / 100 }));
$('musicVol').addEventListener('input', e => setAudio({ music: e.target.value / 100 }));
$('muteAll').addEventListener('change', e => setAudio({ muted: e.target.checked }));
dlg('soundBtn', $('soundDlg'), syncSound);
A.onChange(() => { if ($('soundDlg').open) syncSound(); });
// A plain chime straight from Web Audio (not the music engine): if this is silent, sound itself isn't
// reaching the speaker. Clicking it is a gesture, so it also starts the sound.
$('testSound').addEventListener('click', () => {
  A.unlock();
  // straight to the speaker, past the volume sliders and mute: this checks the device, not the settings
  const chime = () => [523, 659, 784].forEach((f, i) => A.tone({ type: 'triangle', freq: f, dur: 0.18, vol: 0.12, at: A.now + 0.05 + i * 0.12, bus: A.ctx.destination }));
  if (A.ready) chime(); else A.ctx?.resume().then(chime, () => {});
  setTimeout(syncSound, 300);
});
const encode = s => btoa(unescape(encodeURIComponent(s)));
const decode = s => decodeURIComponent(escape(atob(s.trim())));
dlg('saveBtn', $('saveDlg'), () => { save(); $('saveCode').value = encode(World.saveWorld(W)); $('saveMsg').textContent = ''; $('resetBtn').textContent = line(UI.save.reset); });
$('copyCode').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('saveCode').value); $('saveMsg').textContent = line(UI.save.copied); } catch (e) { $('saveCode').select(); $('saveMsg').textContent = line(UI.save.selectIt); } });
$('loadBtn').addEventListener('click', () => {
  const code = $('loadCode').value.trim(); if (!code) return;
  let text;
  try { text = code.startsWith('{') ? code : decode(code); JSON.parse(text); } catch (e) { $('saveMsg').textContent = line(UI.save.bad); return; }
  saving = false;
  try { localStorage.setItem(KEY, World.saveWorld(World.loadWorld(text))); } catch (e) {}
  location.reload();
});
let resetArmed = 0;   // two clicks to start over (some hosts block the browser's confirm)
$('resetBtn').addEventListener('click', () => {
  if (Date.now() - resetArmed > 4000) { resetArmed = Date.now(); $('resetBtn').textContent = line(UI.save.resetSure); $('saveMsg').textContent = line(UI.save.resetWarn); return; }
  saving = false; try { localStorage.removeItem(KEY); localStorage.removeItem(UI_KEY); } catch (e) {}
  location.reload();
});
dlg('aboutBtn', $('aboutDlg'));
$('playtestBtn').addEventListener('click', () => { save(); try { localStorage.setItem('wywtw:playtest-mode', '1'); } catch (e) {} location.reload(); });
if (PLAYTEST) $('playtestBtn').hidden = true;

// ---------- The frame loop ----------
let last = performance.now(), saveT = 0, slowT = 0;
let speed = 1;   // playtesting can run time faster: several ticks a frame
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const p = !travelling && pages[W.at];
  for (let i = 0; i < speed; i++) {
    if (p) p.tick(dt);
    const o = World.tick(W, dt, travelling ? null : W.at);
    for (const l of o.letters) post(l);
  }
  if (p) p.draw(now / 1000, dt);
  saveT += dt; if (saveT > 4) { saveT = 0; save(); }
  slowT += dt; if (slowT > 0.5) { slowT = 0; placePops(); maybeDeliver(); renderRoad(); renderCommunity(); }
  requestAnimationFrame(frame);
}
// A hidden tab gets no frames: catch every town up when it comes back (as time away).
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); save(); return; }
  if (hiddenAt) { const secs = (Date.now() - hiddenAt) / 1000; hiddenAt = 0; if (secs > 60) welcomeBack(World.away(W, secs), secs); }
});
addEventListener('pagehide', save);

async function welcomeBack(got, secs) {
  for (const l of World.unread(W)) post(l);   // letters that came while away
  const notes = [];
  for (const id of Object.keys(got)) { const p = page(id); await p.ready; const n = p.awayNote(got[id]); if (n) notes.push(n); }
  if (!notes.length) return;
  pages[W.at].showAlert(line(UI.welcomeBack.title), `${line(UI.welcomeBack.away, clock(Math.min(secs, 2 * 3600)))} ${notes.join(' ')}`, PAGES[W.at].awayQuote || '');
}

// ---------- Start ----------
async function start() {
  for (const id of W.known) page(id);
  await Promise.all(Object.values(pages).map(p => p.ready));
  for (const l of World.unread(W)) post(l);
  const secs = (Date.now() - (W.lastSeen || Date.now())) / 1000;
  showTown(W.at);
  pages[W.at].show();
  syncPops(); renderRoad(); music?.update();
  if (imported) pages.lowmarsh?.say(line(UI.save.imported));
  if (secs > 60) welcomeBack(World.away(W, secs), secs);
  save();
  const game = { W, A, World, pages, travel, save, music: () => music, openLetter, KEY,
    finish: id => { const S = W.towns[id]; S.ended = true; S.tier = 4; S.earned = Math.max(S.earned, TOWNS[id].E.GOAL); },
    get speed() { return speed; }, set speed(k) { speed = Math.max(1, Math.round(k)); },
    stopSaving: () => { saving = false; },
    // Run every town's automation for a while (the one on screen too), then redraw it.
    fastForward(secs) { for (let t = 0; t < secs; t += 0.5) { const o = World.tick(W, 0.5, null); for (const l of o.letters) post(l); } pages[W.at].show(); renderRoad(); save(); },
  };
  if (DEBUG || PLAYTEST) window.__game = game;
  if (PLAYTEST) import('./playtest/panel.mjs').then(m => m.mount(game)).catch(e => console.error('playtest panel', e));
  requestAnimationFrame(t => { last = t; frame(t); });
}
start();
