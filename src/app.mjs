// The app: loads and saves the world, owns audio and music playback, runs the frame loop, and drives
// travel along the coast road. Each town's page draws itself and runs its own column; towns not on
// screen keep working through world.tick (their automation only).
import { createAudio, settings } from '../vendor/kit/audio.mjs';
import { createMusic } from '../vendor/kit/music.mjs';
import * as World from './world.mjs';
import { money, clock } from './core/fmt.mjs';
import { hideTip, reduced } from './core/ui.mjs';
import { createLowmarsh } from './towns/lowmarsh/page.mjs';
import { createSoundtrack as lowmarshSong } from './towns/lowmarsh/music.mjs';
import { createTanglewake } from './towns/tanglewake/page.mjs';
import { createSoundtrack as tanglewakeSong } from './towns/tanglewake/music.mjs';

const $ = id => document.getElementById(id);
const DEBUG = new URLSearchParams(location.search).has('debug') || location.hash === '#debug';
// Playtest link: #jump-to-tanglewake finishes Tumble Hill and opens the coast road with $50,000.
const JUMP = location.hash === '#jump-to-tanglewake';
const KEY = 'wywtw:save', UI_KEY = 'wywtw:ui', OLD_KEY = 'di:15:save';

// ---------- The world ----------
let raw = null;
try { raw = localStorage.getItem(KEY); } catch (e) {}
let imported = false;
if (!raw) { try { raw = localStorage.getItem(OLD_KEY); imported = !!raw; } catch (e) {} }   // an Incremendle save on this site
let W;
try { W = World.loadWorld(raw); } catch (e) { console.warn('save', e); W = World.loadWorld(null); }
let ui = {};
try { ui = JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch (e) {}
const saveUi = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) {} };
ui.save = saveUi;
let saving = true;
const save = () => { if (!saving) return; try { localStorage.setItem(KEY, World.saveWorld(W)); } catch (e) {} };

// ---------- Audio ----------
const A = createAudio({ sfxTrim: 1, musicTrim: 8 });
const songs = {};
let music = null;
const app = {
  W, A, ui, base: './',
  save, saveUi,
  musicUpdate: () => music?.update(),
  finished: (town, lines) => { (W.finished ||= {})[town] = { at: Date.now(), lines }; save(); },
  openRoad: () => { World.openRoad(W); ensurePage('tanglewake'); save(); renderRoad(); flashTown('tanglewake'); },
  renderRoad: () => renderRoad(),
  shopState: (town, st) => shopState(town, st),
};
function song() {
  const p = page();
  if (!songs[p.id]) songs[p.id] = (p.id === 'lowmarsh' ? lowmarshSong : tanglewakeSong)(music.strudel);
  return songs[p.id](p.musicKey());
}
let musicError = null;
createMusic(A, { song }).then(m => { music = m; m.update(); }).catch(e => { musicError = e; console.warn('music', e); });

// ---------- Pages ----------
const pages = {};
const makers = { lowmarsh: createLowmarsh, tanglewake: createTanglewake };
function ensurePage(id) {
  if (!pages[id] && W.towns[id]) { pages[id] = makers[id](app); pages[id].ready = pages[id].init(); }
  return pages[id];
}
const page = () => pages[W.at] || ensurePage(W.at);

// ---------- The coast road ----------
const roadEl = $('road');
let roadSig = '';
const newTowns = new Set();
function renderRoad() {
  const towns = World.ROAD.filter(id => W.open.includes(id) || World.COMING[id] && W.open.length > 1 || id === 'lowmarsh');
  const sig = towns.join('|') + W.at + (W.towns.tanglewake?.ended ? 'e' : '');
  if (sig !== roadSig) {
    roadSig = sig; roadEl.innerHTML = '';
    towns.forEach((id, i) => {
      if (i) { const s = document.createElement('span'); s.className = 'sep'; s.textContent = '→'; s.setAttribute('aria-hidden', 'true'); roadEl.append(s); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'town'; b.dataset.id = id;
      const open = W.open.includes(id);
      b.textContent = open ? World.TOWNS[id].name : World.COMING[id];
      if (!open) {
        b.classList.add('locked'); b.setAttribute('aria-disabled', 'true');
        b.title = id === 'tinspar' && W.towns.tanglewake?.ended ? 'Tinspar: the road is closed for repairs. (Coming in a later build.)' : `${World.COMING[id]}: further down the coast. Not yet.`;
      } else if (id === W.at) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => { if (open) travel(id); else page().say(b.title); });
      roadEl.append(b);
    });
  }
  for (const b of roadEl.querySelectorAll('.town')) {
    const id = b.dataset.id, p = pages[id];
    b.classList.toggle('new', newTowns.has(id) && id !== W.at);
    let badge = b.querySelector('.badge');
    const n = p && id !== W.at ? p.affordable() : 0;
    if (n && !badge) { badge = document.createElement('i'); badge.className = 'badge'; b.append(badge); }
    if (badge) { if (n) badge.textContent = n; else badge.remove(); }
  }
  $('wallet').textContent = money(W.cash);
}
function flashTown(id) { newTowns.add(id); renderRoad(); }

async function travel(id) {
  if (!World.travel(W, id)) return;
  hideTip(true);
  newTowns.delete(id);
  const p = ensurePage(id); await p.ready;
  document.body.dataset.town = id;
  p.show();
  syncPops();
  music?.update();
  save(); renderRoad();
  if (!reduced) scrollTo({ top: 0 });
}

// ---------- The catalogues: pop-open windows from the menu bar ----------
// Each town's catalogue opens from its menu-bar button (which counts what's affordable and pulses when
// something new turns up). It stays open while you play, until you close it; that choice is saved.
const POP = { lowmarsh: { btn: 'shopBtn', pop: 'cwin' }, tanglewake: { btn: 'tw-shopBtn', pop: 'tw-cwin' } };
const shopAvail = {};
ui.pop ||= {}; ui.popSeen ||= {};
function shopState(town, { open, fresh = false }) {
  const was = shopAvail[town]; shopAvail[town] = open;
  const btn = $(POP[town].btn);
  btn.hidden = !open;
  btn.classList.toggle('new', !!fresh && !ui.pop[town]);
  // The first time a town's catalogue has something in it, open it once (on wide screens), so nobody misses it.
  if (open && !was && !ui.popSeen[town]) { ui.popSeen[town] = 1; if (innerWidth > 760) ui.pop[town] = true; saveUi(); }
  if (open !== was) syncPops();
}
function setPop(town, on) { ui.pop[town] = on; saveUi(); if (!on) hideTip(true); syncPops(); }
function syncPops() {
  for (const [town, { btn, pop }] of Object.entries(POP)) {
    const show = town === W.at && shopAvail[town] && ui.pop[town];
    $(pop).hidden = !show; $(btn).setAttribute('aria-expanded', String(!!show));
  }
  placePops();
}
// Size the scene so the whole play window fits the screen, and dock an open catalogue in the space
// beside it (on phones it's a sheet over the bottom of the screen instead).
let chromeWas = 0;
function placePops() {
  const root = document.documentElement.style;
  const stage = $(W.at === 'tanglewake' ? 'tw-stage' : 'stage'), win = stage.closest('.win');
  const header = document.querySelector('header');
  const chrome = Math.round(header.offsetHeight + 12 + 14 + (win.offsetHeight - stage.offsetHeight) + 10);
  if (Math.abs(chrome - chromeWas) > 2) { chromeWas = chrome; root.setProperty('--chrome', `${chrome}px`); }
  const open = !$(POP[W.at]?.pop || 'cwin').hidden;
  document.body.classList.toggle('pop-open', open);
  const r = stage.getBoundingClientRect(), w = win.getBoundingClientRect();
  const top = Math.max(8, r.top);
  root.setProperty('--pop-top', `${Math.round(top)}px`);
  root.setProperty('--pop-right', `${Math.round(innerWidth - w.right + 6)}px`);
  root.setProperty('--pop-h', `${Math.round(Math.max(220, r.bottom - top))}px`);
}
addEventListener('scroll', placePops, { passive: true });
addEventListener('resize', placePops);
for (const [town, { btn, pop }] of Object.entries(POP)) {
  $(btn).addEventListener('click', () => setPop(town, !ui.pop[town]));
  $(pop).querySelector('[data-pop-close]').addEventListener('click', () => { setPop(town, false); $(btn).focus(); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.pop[W.at] && !document.querySelector('dialog[open]')) { setPop(W.at, false); $(POP[W.at].btn).focus(); } });

// ---------- Menus: sound, save, about ----------
function dlg(btn, d, onOpen) {
  $(btn).addEventListener('click', () => { onOpen?.(); d.showModal(); });
  d.querySelector('[data-close]').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}
const setAudio = patch => {
  const map = { sfx: 'wywtw:volume-sfx', music: 'wywtw:volume-music', muted: 'wywtw:sound-muted' };
  for (const [k, v] of Object.entries(patch)) try { localStorage.setItem(map[k], k === 'muted' ? (v ? '1' : '0') : String(v)); } catch (e) {}
  dispatchEvent(new Event('wywtw:audio')); syncSound();
};
function syncSound() {
  const s = settings();
  $('sfxVol').value = Math.round(s.sfx * 100); $('musicVol').value = Math.round(s.music * 100); $('muteAll').checked = s.muted;
  $('sfxV').textContent = Math.round(s.sfx * 100) + '%'; $('musicV').textContent = Math.round(s.music * 100) + '%';
  $('soundBtn').textContent = s.muted ? '♪ Off' : '♪ Sound';
  // Say what the music is doing, so a silent failure isn't a mystery.
  const err = musicError || music?.error;
  $('musicStatus').textContent = err ? `Music couldn’t start here: ${err.message || err}`
    : !music ? 'Music is loading…' : !A.unlocked ? 'Music starts when you tap the game.'
    : music.playing ? `Music: playing.${/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent)) ? ' On iPhone or iPad, if you hear nothing, check the ring/silent switch and the volume.' : ''}`
    : s.muted || !s.music ? 'Music is off.' : 'Music: starting…';
}
$('sfxVol').addEventListener('input', e => setAudio({ sfx: e.target.value / 100 }));
$('musicVol').addEventListener('input', e => setAudio({ music: e.target.value / 100 }));
$('muteAll').addEventListener('change', e => setAudio({ muted: e.target.checked }));
syncSound();
dlg('soundBtn', $('soundDlg'), syncSound);
const encode = s => btoa(unescape(encodeURIComponent(s)));
const decode = s => decodeURIComponent(escape(atob(s.trim())));
dlg('saveBtn', $('saveDlg'), () => { save(); $('saveCode').value = encode(World.saveWorld(W)); $('saveMsg').textContent = ''; });
$('copyCode').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('saveCode').value); $('saveMsg').textContent = 'Copied.'; } catch (e) { $('saveCode').select(); $('saveMsg').textContent = 'Select the code and copy it.'; } });
$('loadBtn').addEventListener('click', () => {
  const code = $('loadCode').value.trim(); if (!code) return;
  let text;
  try { text = code.startsWith('{') ? code : decode(code); World.loadWorld(text); } catch (e) { $('saveMsg').textContent = 'That code didn’t load. Check it was copied whole.'; return; }
  saving = false;
  try { localStorage.setItem(KEY, text.startsWith('{') && JSON.parse(text).towns ? text : World.saveWorld(World.loadWorld(text))); } catch (e) {}
  location.reload();
});
// Two clicks to start over (no browser confirm: some hosts block it).
let resetArmed = 0;
$('resetBtn').addEventListener('click', () => {
  if (Date.now() - resetArmed > 4000) { resetArmed = Date.now(); $('resetBtn').textContent = 'Really start over?'; $('saveMsg').textContent = 'Every town and all your money will be gone. Click again to start over.'; return; }
  saving = false; try { localStorage.removeItem(KEY); localStorage.removeItem(UI_KEY); } catch (e) {}
  location.reload();
});
dlg('aboutBtn', $('aboutDlg'));

// ---------- The frame loop ----------
let last = performance.now(), saveT = 0, roadT = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const p = page();
  p.tick(dt);
  World.tick(W, dt, W.at);
  p.draw(now / 1000, dt);
  saveT += dt; if (saveT > 4) { saveT = 0; save(); }
  roadT += dt; if (roadT > 0.5) { roadT = 0; renderRoad(); placePops(); }
  requestAnimationFrame(frame);
}
// A hidden tab gets no frames: catch the world up when it comes back (as time away).
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); save(); return; }
  if (hiddenAt) { const secs = (Date.now() - hiddenAt) / 1000; hiddenAt = 0; if (secs > 60) welcomeBack(World.away(W, secs), secs); }
});
addEventListener('pagehide', save);

function welcomeBack(got, secs) {
  const notes = Object.keys(got).map(id => pages[id]?.awayNote(got[id]) || null).filter(Boolean);
  if (!notes.length) return;
  page().showAlert('While you were away', `${clock(Math.min(secs, 2 * 3600))} away. ${notes.join(' ')}`,
    W.at === 'lowmarsh' ? 'The secret to wealth is to sleep while you earn. / I nap and they pay me. It’s easy to learn.' : 'Tanglewake. Unattended. Profitable.');
}

// ---------- Start ----------
async function start() {
  document.body.dataset.town = W.at;
  for (const id of W.open) ensurePage(id);
  await Promise.all(Object.values(pages).map(p => p.ready));
  if (imported) page().say('Welcome back to Tumble Hill: your Incremendle hill came with you.');
  if (JUMP && !W.open.includes('tanglewake')) {
    const L = W.towns.lowmarsh; L.ended = true; L.post = true; L.tier = 4; L.earned = Math.max(L.earned, 1e6); L.wormN = Math.max(L.wormN, 20);
    app.openRoad(); W.cash += 50000; await pages.tanglewake.ready; await travel('tanglewake');
  }
  // Time away, all towns at once
  if (W.lastSeen) {
    const secs = (Date.now() - W.lastSeen) / 1000;
    if (secs > 60) welcomeBack(World.away(W, secs), secs);
  }
  page().show();
  syncPops();
  renderRoad(); save();
  if (DEBUG) window.__game = { W, A, World, pages, travel, save, music: () => music,
    sfx: () => page().debug.sfx, long: () => page().debug.long,
    // Debug shortcuts for playtesting: jump to the coast road with some money.
    skip: () => { const L = W.towns.lowmarsh; L.ended = true; L.tier = 4; L.earned = Math.max(L.earned, 1e6); app.openRoad(); W.cash += 50000; save(); } };
  requestAnimationFrame(t => { last = t; frame(t); });
}
start();
