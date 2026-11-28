// The playtest panel (?playtest): jump to any town at any point in its game, run time faster, trigger
// events, top up a till, preview every letter and ending, and read the game's text as a script.
// It works on a separate save (the shell's playtest key); the real game's save is never touched.
// Developer tool: its own words stay here, not in the content files.
import * as World from '../world.mjs';
import { TOWNS, TOWN_IDS } from '../towns.mjs';
import { LETTERS, CAST as LETTER_CAST } from '../text/letters.mjs';
import { TEXT as UI_TEXT, CAST as UI_CAST } from '../text/interface.mjs';
import { CHECKPOINTS, CHECKPOINT_IDS, buildWorld, progress } from './checkpoints.mjs';
import { beats } from '../text/script.mjs';
import { money } from '../core/fmt.mjs';

const CSS = `
  .pt-fab { position: fixed; right: 12px; bottom: max(12px, env(safe-area-inset-bottom, 0px)); z-index: 60; font: 600 13px/1 var(--head); padding: 8px 12px;
    background: var(--ink); color: var(--paper); border: 2px solid var(--paper); border-radius: 8px; cursor: pointer; box-shadow: 0 2px 0 rgba(0,0,0,.25); }
  .pt-flag { position: fixed; left: 12px; bottom: max(12px, env(safe-area-inset-bottom, 0px)); z-index: 60; font: 12px/1.2 var(--body); padding: 4px 8px;
    background: var(--paper); color: var(--ink); border: 2px dashed var(--ink); border-radius: 6px; pointer-events: none; }
  .pt-panel { position: fixed; right: 12px; bottom: 56px; z-index: 61; width: min(380px, calc(100vw - 24px)); max-height: calc(100vh - 90px); overflow-y: auto;
    background: var(--paper); color: var(--ink); border: 2px solid var(--ink); border-radius: 8px; box-shadow: 4px 4px 0 var(--ink); padding: 10px 12px; font: 13px/1.4 var(--body); }
  .pt-panel h3 { font: 600 13px/1.2 var(--head); margin: 12px 0 6px; }
  .pt-panel h3:first-child { margin-top: 0; }
  .pt-panel .row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .pt-panel button, .pt-panel select, .pt-panel input { font: 12.5px/1 var(--body); color: var(--ink); background: var(--paper); border: 2px solid var(--ink); border-radius: 5px; padding: 4px 7px; }
  .pt-panel button { cursor: pointer; }
  .pt-panel button[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
  .pt-panel .note { opacity: .75; font-size: 12px; margin: 4px 0; }
  .pt-panel input[type=number] { width: 5em; }
  .pt-busy { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; background: rgba(0,0,0,.3); font: 600 15px var(--head); color: var(--paper); }
  .pt-script { position: fixed; inset: 16px; z-index: 70; display: grid; grid-template-rows: auto auto 1fr; gap: 8px; background: var(--paper); color: var(--ink);
    border: 2px solid var(--ink); border-radius: 8px; box-shadow: 4px 4px 0 var(--ink); padding: 12px; font: 13.5px/1.45 var(--body); }
  .pt-script .bar2 { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .pt-script .bar2 b { font: 600 14px var(--head); margin-right: auto; }
  .pt-script .body2 { overflow-y: auto; padding-right: 6px; -webkit-user-select: text; user-select: text; }
  .pt-script h4 { font: 600 13px var(--head); margin: 14px 0 4px; border-bottom: 1px solid var(--ink); }
  .pt-script .beat { margin: 6px 0 10px; }
  .pt-script .meta { font-size: 12px; opacity: .7; }
  .pt-script .who { font-weight: 700; }
  .pt-script .ln { margin: 2px 0 2px 14px; white-space: pre-wrap; }
  .pt-script .cast { margin: 2px 0; }
  .pt-script button, .pt-script select { font: 12.5px/1 var(--body); color: var(--ink); background: var(--paper); border: 2px solid var(--ink); border-radius: 5px; padding: 4px 7px; cursor: pointer; }
`;

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
const btn = (label, onclick, props = {}) => el('button', { type: 'button', textContent: label, onclick, ...props });

export function mount(game) {
  const sheet = new CSSStyleSheet(); sheet.replaceSync(CSS);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  const { W } = game;
  const flag = el('div', { className: 'pt-flag', textContent: 'Playtest save' });
  const fab = btn('Playtest', () => { panel.hidden = !panel.hidden; if (!panel.hidden) render(); }, { className: 'pt-fab', ariaExpanded: 'false' });
  const panel = el('div', { className: 'pt-panel', hidden: true, role: 'dialog', ariaLabel: 'Playtest tools' });
  document.body.append(flag, fab, panel);

  let seed = 5;
  const busy = text => { const b = el('div', { className: 'pt-busy', textContent: text }); document.body.append(b); return b; };
  // Build a world at a checkpoint, write it to the playtest save, and reload into it.
  function load(town, cp) {
    busy(`Preparing ${TOWNS[town].name}: ${CHECKPOINTS[cp].name.toLowerCase()}…`);
    setTimeout(() => {
      const { W: next } = buildWorld(town, cp, { seed });
      game.stopSaving();
      try { localStorage.setItem(game.KEY, World.saveWorld(next)); } catch (e) {}
      location.reload();
    }, 40);
  }

  function render() {
    const id = W.at, S = W.towns[id], E = TOWNS[id].E;
    panel.replaceChildren();
    // About this save
    panel.append(el('h3', { textContent: 'Playtest' }),
      el('p', { className: 'note', textContent: 'A separate save: your own game isn’t touched. Everything here is for testing.' }),
      el('div', { className: 'row' },
        btn('Back to my game', () => { game.stopSaving(); try { localStorage.removeItem('wywtw:playtest-mode'); } catch (e) {} location.href = location.pathname; }),
        btn('Clear playtest save', () => { game.stopSaving(); try { localStorage.removeItem(game.KEY); } catch (e) {} location.reload(); })));

    // Jump to a town and a point in its game
    const town = el('select', { ariaLabel: 'Town' }, ...TOWN_IDS.map(t => el('option', { value: t, textContent: TOWNS[t].name, selected: t === id })));
    const cps = el('select', { ariaLabel: 'Checkpoint' }, ...CHECKPOINT_IDS.map(c => el('option', { value: c, textContent: CHECKPOINTS[c].name })));
    const sd = el('input', { type: 'number', value: seed, min: 1, ariaLabel: 'Seed', title: 'Seed: the same seed builds the same save', onchange: e => { seed = Number(e.target.value) || 1; } });
    panel.append(el('h3', { textContent: 'Go to' }),
      el('div', { className: 'row' }, town, cps, sd, btn('Go', () => load(town.value, cps.value))),
      el('p', { className: 'note', textContent: 'Towns before it are finished; this one is played by the sim’s bot up to that point.' }));

    // Time
    const speeds = el('div', { className: 'row' }, el('span', { textContent: 'Speed' }));
    for (const k of [1, 4, 16, 64]) speeds.append(btn(`×${k}`, () => { game.speed = k; render(); }, { ariaPressed: String(game.speed === k) }));
    const ff = el('div', { className: 'row' }, el('span', { textContent: 'Skip ahead' }));
    for (const [label, secs] of [['1 min', 60], ['10 min', 600], ['1 hour', 3600]]) ff.append(btn(label, () => { const b = busy('Running the automation…'); setTimeout(() => { game.fastForward(secs); b.remove(); render(); }, 20); }));
    panel.append(el('h3', { textContent: 'Time' }), speeds, ff,
      el('p', { className: 'note', textContent: 'Skipping ahead runs each business’s own automation, as if nobody were at the bench.' }));

    // This town
    const pct = Math.round(progress(id, S) * 100);
    panel.append(el('h3', { textContent: `${TOWNS[id].name} now` }),
      el('p', { className: 'note', textContent: `${pct}% of the way to its milestone · till ${money(S.cash)}${S.ended ? (S.post ? ' · after the ending' : ' · ended') : ''}` }));
    const goal = typeof E.GOAL === 'number' && id !== 'cove' ? E.GOAL : 50_000;
    panel.append(el('div', { className: 'row' },
      btn(`+${money(goal * 0.02)}`, () => { S.cash += goal * 0.02; S.earned += goal * 0.02; render(); }),
      btn(`+${money(goal * 0.1)}`, () => { S.cash += goal * 0.1; S.earned += goal * 0.1; render(); })));
    if (E.EVENTS) {
      const evs = el('div', { className: 'row' });
      for (const [eid, ev] of Object.entries(E.EVENTS)) evs.append(btn(ev.name || eid, () => {
        try { if (S.ev) E.endEvent(S); E.startEvent(S, eid); } catch (e) { console.warn('event', eid, e); }
        render();
      }));
      panel.append(el('p', { className: 'note', textContent: S.ev ? `Now: ${E.EVENTS[S.ev.id]?.name || S.ev.id}` : 'Start an event:' }), evs);
    }

    // Endings
    const ends = el('div', { className: 'row' });
    for (const t of TOWN_IDS) ends.append(btn(TOWNS[t].name, () => load(t, 'ending')));
    panel.append(el('h3', { textContent: 'Endings' }), ends);

    // Letters
    const lets = el('div', { className: 'row' });
    for (const [lid, L] of Object.entries(LETTERS)) lets.append(btn(L.title, () => game.openLetter(lid, { preview: true }), { title: L.when || lid }));
    panel.append(el('h3', { textContent: 'Letters' }), lets, el('p', { className: 'note', textContent: 'A preview: nothing is delivered or agreed.' }));

    // The script
    panel.append(el('h3', { textContent: 'Text' }), el('div', { className: 'row' }, btn('Read the script', () => openScript(id))));
  }

  // ---------- The script reader ----------
  const SOURCES = [...TOWN_IDS.map(t => ({ id: t, name: TOWNS[t].name, load: () => import(`../towns/${t}/text.mjs`) })),
    { id: 'letters', name: 'Letters', load: async () => ({ CAST: LETTER_CAST, TEXT: LETTERS }) },
    { id: 'interface', name: 'Around the towns', load: async () => ({ CAST: UI_CAST, TEXT: UI_TEXT }) },
    { id: 'community', name: 'Community projects', load: () => import('../text/community.mjs') }];
  let script = null;
  async function openScript(src = 'lowmarsh', view = 'chapters', who = '') {
    script?.remove();
    const source = SOURCES.find(s => s.id === src) || SOURCES[0];
    let mod = {};
    try { mod = await source.load(); } catch (e) { mod = {}; }
    const T = mod.TEXT, cast = mod.CAST || {};
    const pick = el('select', { ariaLabel: 'Whose text', onchange: e => openScript(e.target.value, view) }, ...SOURCES.map(s => el('option', { value: s.id, textContent: s.name, selected: s.id === source.id })));
    const views = el('select', { ariaLabel: 'View', onchange: e => openScript(source.id, e.target.value) },
      el('option', { value: 'chapters', textContent: 'By chapter', selected: view === 'chapters' }),
      el('option', { value: 'people', textContent: 'By character', selected: view === 'people' }));
    const body = el('div', { className: 'body2' });
    script = el('div', { className: 'pt-script', role: 'dialog', ariaLabel: 'Script' },
      el('div', { className: 'bar2' }, el('b', { textContent: `Script: ${source.name}` }), pick, views, btn('Close', () => { script.remove(); script = null; })),
      el('p', { className: 'meta', textContent: 'Every line, in the order a player meets it: who says it, when, and the words. ${…} is filled in by the game. Edit the words in the content files (src/text/README.md).' }),
      body);
    document.body.append(script);
    if (!T) { body.append(el('p', { textContent: 'This town’s text isn’t in a content file yet.' })); return; }
    const all = beats(T);
    if (Object.keys(cast).length) {
      body.append(el('h4', { textContent: 'Cast' }));
      for (const [k, v] of Object.entries(cast)) body.append(el('p', { className: 'cast' }, el('span', { className: 'who', textContent: k }), ` · ${typeof v === 'string' ? v : v.about || v.name || ''}`));
    }
    const show = (b, withWho = true) => el('div', { className: 'beat' },
      el('div', { className: 'meta' }, withWho ? el('span', { className: 'who', textContent: `${b.who || '?'} ` }) : null, `${b.when ? '· ' + b.when : ''}  `, el('code', { textContent: b.path })),
      ...b.lines.map(t => el('div', { className: 'ln', textContent: t })));
    if (view === 'people') {
      const people = [...new Set(all.map(b => b.who || '?'))];
      for (const p of people) {
        body.append(el('h4', { textContent: `${p} (${all.filter(b => (b.who || '?') === p).reduce((a, b) => a + b.lines.length, 0)} lines)` }));
        for (const b of all.filter(b => (b.who || '?') === p)) body.append(show(b, false));
      }
    } else {
      let ch = null;
      for (const b of all) { if (b.chapter !== ch) { ch = b.chapter; body.append(el('h4', { textContent: ch })); } body.append(show(b)); }
    }
  }
  game.openScript = openScript;
}
