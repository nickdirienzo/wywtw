// The shell: a small fictional computer. It boots, shows a desktop of installed games, opens them in
// windows, switches between them, turns up disks for new games and installs them, and keeps every
// installed game ticking in the background. It owns saving, audio, music playback and the frame loop;
// each game's page draws itself and runs its own catalogue.
//
// The computer has no name on purpose (see src/apps.mjs): nothing here shows one.
import { createAudio, settings } from '../vendor/kit/audio.mjs';
import { createMusic } from '../vendor/kit/music.mjs';
import * as Computer from './computer.mjs';
import { APPS } from './apps.mjs';
import { clock } from './core/fmt.mjs';
import { hideTip, reduced } from './core/ui.mjs';
import * as Icons from './os/icons.mjs';
import { GAMES } from './games.mjs';

const $ = id => document.getElementById(id);
const DEBUG = new URLSearchParams(location.search).has('debug') || location.hash === '#debug';
// Playtest links: finish every game before the target, install the target and open it.
const SKIPS = { '#skip-to-second-game': 'tanglewake', '#jump-to-tanglewake': 'tanglewake', '#skip-to-reel': 'tanglewake',
  '#skip-to-scrap': 'tinspar', '#skip-to-polish': 'pearlwick', '#skip-to-sink': 'cove' };
const JUMP = SKIPS[location.hash] || null;
const KEY = 'wywtw:save', UI_KEY = 'wywtw:ui', OLD_KEY = 'di:15:save';
const iconOf = id => GAMES[id].icon();
const title = id => APPS[id].title;

// ---------- The computer's state ----------
let raw = null, imported = false;
try { raw = localStorage.getItem(KEY); } catch (e) {}
if (!raw) { try { raw = localStorage.getItem(OLD_KEY); imported = !!raw; } catch (e) {} }   // the original game, on the same site
const C = Computer.loadComputer(raw);
let ui = {};
try { ui = JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch (e) {}
ui.announced ||= {};
const saveUi = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) {} };
ui.save = saveUi;
let saving = true;
const save = () => { if (!saving) return; try { localStorage.setItem(KEY, Computer.saveComputer(C)); } catch (e) {} };

// ---------- Sound: shared by every game; the music follows the open window ----------
const A = createAudio({ sfxTrim: 1, musicTrim: 8 });
const songs = {};
let music = null, musicError = null;
function song() {
  const id = C.focus;
  if (!id || !pages[id] || !GAMES[id].song) return [id ? 'quiet:' + id : 'desktop', music.strudel.silence, 0.5];   // the desktop (and a game without its soundtrack yet) is quiet
  songs[id] ||= GAMES[id].song(music.strudel);
  return songs[id](pages[id].musicKey());
}
createMusic(A, { song }).then(m => { music = m; m.update(); }).catch(e => { musicError = e; console.warn('music', e); });
const os = {
  click() { A.tone({ type: 'triangle', freq: 1320, dur: 0.02, vol: 0.05 }); },
  open() { [660, 880].forEach((f, i) => A.tone({ type: 'triangle', freq: f, dur: 0.05, vol: 0.06, at: A.now + i * 0.04 })); },
  close() { [880, 660].forEach((f, i) => A.tone({ type: 'triangle', freq: f, dur: 0.05, vol: 0.05, at: A.now + i * 0.04 })); },
  disk() { A.noiseHit('kick', { vol: 0.12 }); [523, 659, 784, 1047].forEach((f, i) => A.tone({ type: 'bell', freq: f, dur: 0.2, vol: 0.09, at: A.now + 0.15 + i * 0.1 })); },
  whirr() { A.noiseHit('whoosh', { vol: 0.05, dur: 0.4 }); },
  done() { [784, 988, 1175, 1568].forEach((f, i) => A.tone({ type: 'bell', freq: f, dur: 0.25, vol: 0.1, at: A.now + i * 0.09 })); },
};

// ---------- Games: one page per installed game, created on first open ----------
const pages = {};
function page(id) {
  if (!pages[id] && C.installed.includes(id)) {
    const el = buildWindow(id);
    const app = {
      id, state: C.apps[id], A, ui, base: './', save, saveUi, title: title(id),
      // built windows: where the page draws and runs its catalogue (see docs/game-contract.md)
      root: el?.body, barRight: el?.barR, shopEls: el?.shop,
      musicUpdate: () => music?.update(),
      finished: (gid, lines) => { (C.endings ||= {})[gid] = { at: Date.now(), lines }; const o = Computer.tick(C, 0, C.focus); for (const u of o.unlocked) diskArrived(u); renderAll(); save(); },
      shopState: (gid, st) => shopState(gid, st),
      refresh: () => renderAll(),
    };
    pages[id] = GAMES[id].make(app);
    pages[id].ready = pages[id].init();
  }
  return pages[id];
}

// ---------- Windows ----------
// A built game gets: a section with its window (close box, title, a status slot on the right of the
// title bar, an empty body), a catalogue button in the menu bar, and a catalogue modal.
function buildWindow(id) {
  if (GAMES[id].static) return null;
  if ($(`${id}-win`)) return built[id];
  const sec = document.createElement('section'); sec.dataset.for = id; sec.dataset.off = '';
  sec.innerHTML = `<div class="win" id="${id}-win"><div class="bar"><button type="button" class="closebox" aria-label="Close"></button><h2></h2><span class="bar-r" id="${id}-barR"></span></div><div class="appbody" id="${id}-body"></div></div>`;
  sec.querySelector('h2').textContent = title(id);
  sec.querySelector('.closebox').setAttribute('aria-label', `Close ${title(id)}`);
  sec.querySelector('.closebox').addEventListener('click', closeApp);
  document.querySelector('#apps main').append(sec);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mb shopbtn'; btn.id = `${id}-shopBtn`; btn.dataset.for = id; btn.hidden = true;
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', `${id}-cwin`);
  btn.append(GAMES[id].shopLabel || 'Catalogue', ' '); const aff = document.createElement('span'); aff.id = `${id}-afford`; btn.append(aff);
  document.querySelector('.menubar .spacer').before(btn);
  const pop = document.createElement('div');
  pop.className = 'win pop'; pop.id = `${id}-cwin`; pop.dataset.for = id; pop.hidden = true;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', GAMES[id].shopLabel || 'Catalogue');
  pop.innerHTML = `<div class="bar"><h2></h2></div><button class="close" type="button" data-pop-close aria-label="Close">×</button><div class="popbody"><div id="${id}-shop" class="shop"></div><details id="${id}-bought" class="boughtbox" hidden><summary>Bought · <span id="${id}-boughtN">0</span></summary><div class="shelf" id="${id}-shelf"></div></details></div>`;
  pop.querySelector('h2').textContent = GAMES[id].shopLabel || 'Catalogue';
  $('tip').before(pop);
  POP[id] = { btn: btn.id, pop: pop.id };
  wirePop(id);
  return (built[id] = { body: $(`${id}-body`), barR: $(`${id}-barR`),
    shop: { shopEl: $(`${id}-shop`), affordEl: aff, shelfEl: $(`${id}-bought`), shelfList: $(`${id}-shelf`), shelfCount: $(`${id}-boughtN`) } });
}
const built = {};
// Only the open game's window, button and catalogue show; palettes for built games come from their page.
function showOnly(id) {
  for (const el of document.querySelectorAll('[data-for]')) el.toggleAttribute('data-off', el.dataset.for !== id);
  const pal = id && pages[id]?.palette, st = document.body.style;
  for (const k of ['ink', 'paper', 'pink', 'mint', 'thistle']) { if (pal?.[k]) st.setProperty('--' + k, pal[k]); else st.removeProperty('--' + k); }
  if (pal) {
    st.backgroundColor = pal.thistle;
    st.backgroundImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='1' height='1' fill='${encodeURIComponent(pal.ink)}' fill-opacity='.45'/%3E%3Crect x='2' y='2' width='1' height='1' fill='${encodeURIComponent(pal.ink)}' fill-opacity='.45'/%3E%3C/svg%3E")`;
  } else { st.backgroundColor = ''; st.backgroundImage = ''; }
}
async function launch(id, from = null) {
  if (!Computer.isInstalled(C, id)) return;
  closeMenus();
  hideTip(true);
  const was = C.focus;
  if (popOpen) setPop(popOpen, false);
  Computer.launch(C, id);
  const p = page(id); await p.ready;
  if (was !== id) { os.open(); zoom(from, $('apps')); }
  document.body.dataset.app = id;
  showOnly(id);
  p.show();
  syncPops();
  music?.update();
  renderAll(); save();
  if (!reduced) scrollTo({ top: 0 });
}
function closeApp() {
  if (!C.focus) return;
  closeMenus(); hideTip(true);
  const icon = document.querySelector(`.icon[data-id="${C.focus}"]`);
  if (popOpen) setPop(popOpen, false);
  Computer.closeApp(C);
  document.body.dataset.app = 'desktop';
  showOnly(null);
  os.close();
  syncPops(); music?.update(); renderAll(); save();
  if (icon) zoom($('apps'), icon, true);
}
for (const b of document.querySelectorAll('[data-close-app]')) b.addEventListener('click', closeApp);

// Classic zoom: a few dotted rectangles stepping from one box to another.
function zoom(fromEl, toEl, shrink = false) {
  if (reduced || !fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const layer = $('zoom'); layer.innerHTML = '';
  const n = 6;
  for (let i = 1; i <= n; i++) {
    const u = i / n, r = document.createElement('i');
    Object.assign(r.style, { left: `${a.left + (b.left - a.left) * u}px`, top: `${a.top + (b.top - a.top) * u}px`,
      width: `${a.width + (b.width - a.width) * u}px`, height: `${Math.min(innerHeight, a.height + (Math.min(b.height, innerHeight) - a.height) * u)}px`, opacity: 0 });
    layer.append(r);
    setTimeout(() => { r.style.opacity = 1; setTimeout(() => r.remove(), 90); }, i * 28);
  }
}

// ---------- The desktop ----------
const iconsEl = $('icons');
let iconSig = '', selected = null;
const fresh = new Set();
function renderDesktop() {
  const list = [...C.installed.map(id => ({ id, kind: 'app' })), ...C.available.map(id => ({ id, kind: 'disk' }))];
  const sig = list.map(x => x.kind + x.id).join('|');
  if (sig === iconSig) return;
  iconSig = sig; iconsEl.innerHTML = '';
  for (const it of list) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'icon' + (it.kind === 'disk' ? ' disk' : '') + (fresh.has(it.kind + it.id) ? ' fresh' : '');
    b.dataset.id = it.id; b.setAttribute('role', 'listitem');
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    Icons.paint(c, it.kind === 'disk' ? Icons.disk() : iconOf(it.id));
    const label = document.createElement('span');
    label.textContent = it.kind === 'disk' ? `${title(it.id)} Disk` : title(it.id);
    b.append(c, label);
    b.setAttribute('aria-label', it.kind === 'disk' ? `${title(it.id)} disk: open the installer` : `Open ${title(it.id)}`);
    let lastTap = 0;
    const open = () => { selected = null; it.kind === 'disk' ? openInstaller(it.id, b) : launch(it.id, b); };
    // Touch: one tap opens. Mouse: click selects, a second click opens (double-click, or a slow one).
    b.addEventListener('pointerup', e => {
      if (e.pointerType !== 'mouse') { open(); return; }
      if (selected === b && performance.now() - lastTap < 1500) { open(); return; }
      for (const o of iconsEl.querySelectorAll('.sel')) o.classList.remove('sel');
      selected = b; b.classList.add('sel'); lastTap = performance.now(); os.click();
    });
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    iconsEl.append(b);
  }
  fresh.clear();
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.icon')) { selected = null; for (const o of iconsEl.querySelectorAll('.sel')) o.classList.remove('sel'); } });

// ---------- A disk turns up: the notice, and the installer ----------
let pendingDisk = null;
function diskArrived(id) {
  fresh.add('disk' + id); iconSig = '';
  if (ui.announced[id]) return;
  pendingDisk = { id, at: performance.now() };
}
// Wait for a quiet moment to say so: not over a game's ending text.
function maybeAnnounce() {
  if (!pendingDisk) return;
  const S = C.focus && C.apps[C.focus];
  const quiet = !C.focus || (S && (!S.ended || S.post)) || performance.now() - pendingDisk.at > 25000;
  if (!quiet || document.querySelector('dialog[open]')) return;
  const id = pendingDisk.id; pendingDisk = null; ui.announced[id] = 1; saveUi();
  os.disk();
  notice('Something has turned up on the desktop.', [
    { label: 'Later', go: () => {} },
    { label: 'Show Me', def: true, go: () => { if (C.focus) closeApp(); setTimeout(() => document.querySelector(`.icon.disk[data-id="${id}"]`)?.focus(), 250); } },
  ], Icons.disk());
}
function notice(text, buttons, icon = Icons.glyph()) {
  const d = $('noticeDlg');
  $('noticeText').textContent = text;
  Icons.paint($('noticeIcon'), icon);
  const row = $('noticeBtns'); row.innerHTML = '';
  for (const b of buttons) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'mac' + (b.def ? ' def' : ''); el.textContent = b.label;
    el.addEventListener('click', () => { d.close(); b.go(); });
    row.append(el);
  }
  d.showModal();
  row.querySelector('.def')?.focus();
}

let installing = null;
function openInstaller(id, from) {
  closeMenus();
  const w = $('installer');
  $('instTitle').textContent = `${title(id)} Installer`;
  Icons.paint($('instIcon'), Icons.disk());
  $('instText').textContent = `This disk holds ${title(id)}, version ${APPS[id].version}. It will be installed on this computer.`;
  $('instProg').hidden = true; $('instFill').style.width = '0';
  const go = $('instGo'); go.textContent = 'Install'; go.hidden = false; go.disabled = false;
  go.onclick = () => runInstall(id);
  w.hidden = false; os.open(); zoom(from, w);
  go.focus();
}
function runInstall(id) {
  if (installing) return;
  installing = id;
  const go = $('instGo'); go.disabled = true;
  $('instProg').hidden = false;
  const files = GAMES[id].files || ['files'];
  const total = reduced ? 600 : 3200, t0 = performance.now();
  os.whirr();
  const stepFn = () => {
    const u = Math.min(1, (performance.now() - t0) / total);
    $('instFill').style.width = `${Math.round(u * 20) * 5}%`;
    $('instFile').textContent = u < 1 ? `Copying ${files[Math.min(files.length - 1, Math.floor(u * files.length))]}…` : 'Installed.';
    if (u < 1) { if (Math.random() < 0.08) os.whirr(); requestAnimationFrame(stepFn); return; }
    Computer.install(C, id); save();
    installing = null; os.done();
    fresh.add('app' + id); iconSig = '';
    renderAll();
    $('instText').textContent = `${title(id)} is installed. Its icon is on the desktop.`;
    go.textContent = 'Open'; go.disabled = false;
    go.onclick = () => { $('installer').hidden = true; launch(id, document.querySelector(`.icon[data-id="${id}"]`)); };
    go.focus();
  };
  requestAnimationFrame(stepFn);
}
$('instClose').addEventListener('click', () => { if (!installing) { $('installer').hidden = true; os.close(); } });

// ---------- Menu bar: the system menu, the app switcher, the clock ----------
const menus = [['sysBtn', 'sysMenu'], ['switchBtn', 'switchMenu']];
function closeMenus() { for (const [b, m] of menus) { $(m).hidden = true; $(b).setAttribute('aria-expanded', 'false'); } }
for (const [b, m] of menus) {
  $(b).addEventListener('click', e => {
    e.stopPropagation();
    const open = $(m).hidden; closeMenus();
    if (open) { if (m === 'switchMenu') renderSwitcher(); $(m).hidden = false; $(b).setAttribute('aria-expanded', 'true'); $(m).querySelector('button')?.focus(); os.click(); }
  });
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.mbmenu')) closeMenus(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('sysMenu').hidden || !$('switchMenu').hidden) { closeMenus(); return; }
  if (!$('installer').hidden && !installing) { $('installer').hidden = true; return; }
  if (popOpen && !document.querySelector('dialog[open]')) setPop(popOpen, false);
});
function renderSwitcher() {
  const m = $('switchMenu'); m.innerHTML = '';
  const item = (label, icon, current, go) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(current));
    if (icon) { const c = document.createElement('canvas'); c.width = 16; c.height = 16; Icons.paint(c, icon); b.append(c); }
    b.append(label); b.addEventListener('click', () => { closeMenus(); go(); }); m.append(b);
  };
  item('Desktop', Icons.glyph(), !C.focus, closeApp);
  const hr = document.createElement('hr'); m.append(hr);
  for (const id of C.installed) item(title(id), iconOf(id), C.focus === id, () => launch(id));
}
$('deskBtn').addEventListener('click', () => { closeMenus(); closeApp(); });
function renderMenubar() {
  $('appName').textContent = C.focus ? title(C.focus) : 'Desktop';
  Icons.paint($('switchIcon'), C.focus ? iconOf(C.focus) : Icons.glyph());
  for (const el of document.querySelectorAll('[data-app-title]')) el.textContent = title(el.dataset.appTitle);
}
function tickClock() { const d = new Date(); $('clock').textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; }
tickClock(); setInterval(tickClock, 15000);
Icons.paint($('glyph'), Icons.glyph());

// ---------- Each game's catalogue: a modal window over the game, opened from the menu bar ----------
// The scene keeps its full size; the game keeps running behind a dithered shade. The button counts
// what's affordable and pulses when something new turns up. Esc, the close box, the button again or
// a click on the shade closes it. It never opens by itself.
const POP = Object.fromEntries(Object.entries(GAMES).filter(([, g]) => g.static).map(([id, g]) => [id, g.shop]));
const shopAvail = {};
let popOpen = null;          // which game's catalogue is open (not saved: a modal starts closed)
function shopState(id, { open, fresh: isNew = false }) {
  const was = shopAvail[id]; shopAvail[id] = open;
  const btn = $(POP[id].btn);
  btn.hidden = !open;
  btn.classList.toggle('new', !!isNew && popOpen !== id);
  if (!open && popOpen === id) setPop(id, false);
  else if (open !== was) syncPops();
}
function setPop(id, on) {
  const was = popOpen;
  popOpen = on ? id : null;
  if (!on) hideTip(true);
  syncPops();
  if (on && was !== id) { os.open(); setTimeout(() => $(POP[id].pop).querySelector('button.up, .close')?.focus(), 0); }
  if (!on && was === id) { os.close(); $(POP[id].btn).focus({ preventScroll: true }); }
}
function syncPops() {
  for (const [id, { btn, pop }] of Object.entries(POP)) {
    const show = id === C.focus && shopAvail[id] && popOpen === id;
    $(pop).hidden = !show; $(btn).setAttribute('aria-expanded', String(!!show));
  }
  $('shade').hidden = !(popOpen && popOpen === C.focus && shopAvail[popOpen]);
  placePops();
}
// Size the scene so the whole game window fits the screen; centre an open catalogue over the game window.
let chromeWas = 0;
function placePops() {
  if (!C.focus) return;
  const root = document.documentElement.style;
  const stage = pages[C.focus]?.stage || $(GAMES[C.focus].stage), win = stage?.closest('.win');
  if (!win) return;
  const chrome = Math.round($('menubar').offsetHeight + 12 + (win.offsetHeight - stage.offsetHeight) + 30);
  if (Math.abs(chrome - chromeWas) > 2) { chromeWas = chrome; root.setProperty('--chrome', `${chrome}px`); }
  if (!popOpen) return;
  const w = win.getBoundingClientRect(), mb = $('menubar').offsetHeight;
  const top = Math.max(mb + 6, w.top), bottom = Math.min(innerHeight, w.bottom);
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
// Any click outside the open catalogue (and outside its button, its tooltip and dialogs) closes it.
document.addEventListener('pointerdown', e => {
  if (popOpen && !e.target.closest('.pop, .shopbtn, #tip, dialog, .mbmenu, #shade')) setPop(popOpen, false);
}, true);

// ---------- Dialogs: sound, save disk, about ----------
function dlg(btn, d, onOpen) {
  $(btn).addEventListener('click', () => { closeMenus(); onOpen?.(); d.showModal(); });
  d.querySelector('[data-close]')?.addEventListener('click', () => d.close());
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
  const err = musicError || music?.error;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  $('musicStatus').textContent = err ? `Music couldn’t start here: ${err.message || err}`
    : !music ? 'Music is loading…' : !A.unlocked ? 'Music starts when you tap the screen.'
    : !C.focus ? 'The desktop is quiet. Each game plays its own music.'
    : music.playing ? `Music: playing.${ios ? ' On iPhone or iPad, if you hear nothing, check the ring/silent switch and the volume.' : ''}`
    : s.muted || !s.music ? 'Music is off.' : 'Music: starting…';
}
$('sfxVol').addEventListener('input', e => setAudio({ sfx: e.target.value / 100 }));
$('musicVol').addEventListener('input', e => setAudio({ music: e.target.value / 100 }));
$('muteAll').addEventListener('change', e => setAudio({ muted: e.target.checked }));
dlg('soundBtn', $('soundDlg'), syncSound);
const encode = s => btoa(unescape(encodeURIComponent(s)));
const decode = s => decodeURIComponent(escape(atob(s.trim())));
dlg('saveBtn', $('saveDlg'), () => { save(); $('saveCode').value = encode(Computer.saveComputer(C)); $('saveMsg').textContent = ''; $('resetBtn').textContent = 'Start over…'; });
$('copyCode').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('saveCode').value); $('saveMsg').textContent = 'Copied.'; } catch (e) { $('saveCode').select(); $('saveMsg').textContent = 'Select the code and copy it.'; } });
$('loadBtn').addEventListener('click', () => {
  const code = $('loadCode').value.trim(); if (!code) return;
  let text;
  try { text = code.startsWith('{') ? code : decode(code); JSON.parse(text); } catch (e) { $('saveMsg').textContent = 'That code didn’t load. Check it was copied whole.'; return; }
  saving = false;
  try { localStorage.setItem(KEY, Computer.saveComputer(Computer.loadComputer(text))); } catch (e) {}
  location.reload();
});
let resetArmed = 0;   // two clicks to start over (some hosts block the browser's confirm)
$('resetBtn').addEventListener('click', () => {
  if (Date.now() - resetArmed > 4000) { resetArmed = Date.now(); $('resetBtn').textContent = 'Really start over?'; $('saveMsg').textContent = 'Every game, and everything in it, will be gone. Click again to start over.'; return; }
  saving = false; try { localStorage.removeItem(KEY); localStorage.removeItem(UI_KEY); } catch (e) {}
  location.reload();
});
dlg('aboutBtn', $('aboutDlg'), () => {
  Icons.paint($('aboutIcon'), Icons.computer());
  $('memList').replaceChildren(...C.installed.map(id => {
    const li = document.createElement('li'), k = Math.min(1, 0.25 + Math.log10(1 + (C.apps[id].earned || 0)) / 12);
    li.innerHTML = '<span></span><i><b></b></i>';
    li.querySelector('span').textContent = `${title(id)} ${APPS[id].version}${C.completed[id] ? ' ✓' : ''}`;
    li.querySelector('b').style.width = `${Math.round(k * 100)}%`;
    return li;
  }));
});

// ---------- Rendering the computer ----------
function renderAll() { renderDesktop(); renderMenubar(); }

// ---------- The frame loop ----------
let last = performance.now(), saveT = 0, slowT = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const p = C.focus && pages[C.focus];
  if (p) p.tick(dt);
  const o = Computer.tick(C, dt, C.focus);
  for (const id of o.unlocked) diskArrived(id);
  if (o.unlocked.length) renderAll();
  if (p) p.draw(now / 1000, dt);
  saveT += dt; if (saveT > 4) { saveT = 0; save(); }
  slowT += dt; if (slowT > 0.5) { slowT = 0; placePops(); maybeAnnounce(); }
  requestAnimationFrame(frame);
}
// A hidden tab gets no frames: catch every game up when it comes back (as time away).
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); save(); return; }
  if (hiddenAt) { const secs = (Date.now() - hiddenAt) / 1000; hiddenAt = 0; if (secs > 60) welcomeBack(Computer.away(C, secs), secs); }
});
addEventListener('pagehide', save);

async function welcomeBack(got, secs) {
  const notes = [];
  for (const id of Object.keys(got)) { const p = page(id); await p.ready; const n = p.awayNote(got[id]); if (n) notes.push(n); }
  if (!notes.length) return;
  const text = `${clock(Math.min(secs, 2 * 3600))} away. ${notes.join(' ')}`;
  if (C.focus) pages[C.focus].showAlert('While you were away', text, GAMES[C.focus].awayQuote || '');
  else notice(text, [{ label: 'OK', def: true, go: () => {} }]);
}

// ---------- Boot ----------
async function boot() {
  const bootEl = $('boot');
  Icons.paint($('bootIcon'), Icons.computer());
  const steps = reduced ? 1 : 5;
  for (let i = 1; i <= steps; i++) { $('bootFill').style.width = `${i / steps * 100}%`; await new Promise(r => setTimeout(r, reduced ? 50 : 180)); }
  bootEl.classList.add('gone');
}
async function start() {
  const booting = boot();
  for (const id of C.installed) page(id);
  await Promise.all(Object.values(pages).map(p => p.ready));
  if (JUMP && !Computer.isInstalled(C, JUMP)) {
    for (let id = 'wilt'; id && id !== JUMP; id = APPS[id].unlocks) {
      if (!Computer.isInstalled(C, id)) { ui.announced[id] = 1; Computer.install(C, id); }
      const S = C.apps[id]; S.ended = true; S.post = true; S.earned = Math.max(S.earned, APPS[id].E.GOAL || 0);
      if (id === 'wilt') { S.tier = 4; S.wormN = Math.max(S.wormN, 20); }
      Computer.tick(C, 0, null);
    }
    ui.announced[JUMP] = 1; Computer.install(C, JUMP); C.focus = JUMP;
    page(JUMP); await pages[JUMP].ready;
  }
  for (const id of C.available) diskArrived(id);
  // Time away, every game at once
  const secs = (Date.now() - (C.lastSeen || Date.now())) / 1000;
  await booting;
  renderAll();
  if (C.focus) await launch(C.focus); else { document.body.dataset.app = 'desktop'; showOnly(null); music?.update(); }
  if (imported) pages.wilt?.say('Welcome back to Tumble Hill: your hill came with you.');
  if (secs > 60) welcomeBack(Computer.away(C, secs), secs);
  save();
  if (DEBUG) window.__game = { C, A, Computer, pages, launch, closeApp, save, music: () => music, install: id => { Computer.install(C, id); renderAll(); },
    finish: id => { const S = C.apps[id]; S.ended = true; S.tier = 4; S.earned = Math.max(S.earned, APPS[id].E.GOAL); },
    // Playtesting a game directly: make it available, install it and open it.
    open: async id => { if (!C.installed.includes(id)) { if (!C.available.includes(id)) C.available.push(id); Computer.install(C, id); ui.announced[id] = 1; } renderAll(); await launch(id); } };
  requestAnimationFrame(t => { last = t; frame(t); });
}
start();
