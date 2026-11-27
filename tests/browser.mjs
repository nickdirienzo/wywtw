// Browser check: node tests/browser.mjs  (screenshots in tests/screenshots/)
// Walks the acceptance path on a fresh computer: boot to the desktop, open Wilt Your Way to Wealth,
// scratch a kite, finish it (debug shortcut to the gale), find the disk, install the fishing game,
// fish, switch between games, close to the desktop, reload. Also: a milestone-1 save migrates, touch
// reeling on a tablet, phone layout, music actually sounding. Fails on any page error, failed request
// or third-party request.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // pre-installed globally, or npm i -D playwright
import fs from 'node:fs';
import { serve } from '../tools/serve.mjs';

const server = await serve(0);
const url = `http://127.0.0.1:${server.address().port}/`;
const out = new URL('./screenshots/', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const errors = [];
const fail = m => errors.push(m);
const browser = await chromium.launch();
const watch = (page, tag) => {
  page.on('pageerror', e => fail(`${tag} pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') fail(`${tag} console: ${m.text()}`); });
  page.on('requestfailed', r => fail(`${tag} failed: ${r.url()}`));
  page.on('request', r => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) fail(`${tag} third-party: ${r.url()}`); });
};
const ready = page => page.waitForFunction(() => window.__game && document.getElementById('boot').classList.contains('gone'));
const state = page => page.evaluate(() => { const C = window.__game.C; return { app: document.body.dataset.app, focus: C.focus, installed: [...C.installed], available: [...C.available] }; });
const openIcon = async (page, sel) => { const b = page.locator(sel); await b.click(); await b.click(); };   // mouse: select, then open
async function musicLevel(page) {
  return page.evaluate(async () => { const A = window.__game.A; const an = A.ctx.createAnalyser(); A.music.connect(an); const d = new Float32Array(2048); let peak = 0;
    for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 100)); an.getFloatTimeDomainData(d); for (const v of d) peak = Math.max(peak, Math.abs(v)); } return peak; });
}

// ---------- The acceptance path, desktop ----------
async function journey() {
  const tag = 'journey';
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, tag);
  await page.goto(url + '?debug'); await ready(page);
  // 1. boot into the computer: one game, no disk
  let st = await state(page);
  if (st.app !== 'desktop' || st.installed.join() !== 'wilt' || st.available.length) fail(`fresh computer: ${JSON.stringify(st)}`);
  if (await page.locator('.icons .icon').count() !== 1) fail('fresh desktop should show exactly one icon');
  await page.screenshot({ path: `${out}1-desktop.png` });
  // 2. launch it
  await openIcon(page, '.icon[data-id="wilt"]');
  await page.waitForTimeout(400);
  st = await state(page);
  if (st.app !== 'wilt') fail(`launch: ${st.app}`);
  const box = await page.locator('#stage').boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.2); await page.mouse.down();
  for (let i = 0; i < 60; i++) await page.mouse.move(box.x + box.width * (0.25 + (i % 10) * 0.03), box.y + box.height * (0.15 + Math.floor(i / 10) * 0.1), { steps: 3 });
  await page.mouse.up();
  const clean = await page.evaluate(() => window.__game.C.apps.wilt.cur?.clean ?? 1);
  if (!(clean > 0.05)) fail(`scratching did nothing (clean ${clean})`);
  const lvl = await musicLevel(page);
  if (!(lvl > 0.01)) fail(`music: nothing on the music bus in the game (peak ${lvl})`);
  // the whole game window fits; the catalogue is a modal over it that never shrinks the scene
  await page.evaluate(() => scrollTo(0, 0));
  await page.evaluate(() => { const S = window.__game.C.apps.wilt; S.kites = Math.max(S.kites, 2); S.cash += 40; });   // a couple of kites in: the catalogue has things
  await page.waitForTimeout(1200);
  const fit = await page.evaluate(() => ({ log: document.getElementById('log').getBoundingClientRect().bottom <= innerHeight + 1, pop: !document.getElementById('cwin').hidden, btn: !document.getElementById('shopBtn').hidden, w: document.getElementById('stage').getBoundingClientRect().width }));
  if (!fit.log) fail('the game window runs below the fold');
  if (fit.pop) fail('the catalogue should not open by itself');
  if (!fit.btn) fail('the catalogue button is missing');
  await page.click('#shopBtn'); await page.waitForTimeout(200);
  const opened = await page.evaluate(() => { const p = document.getElementById('cwin').getBoundingClientRect(); return { open: !document.getElementById('cwin').hidden, shade: !document.getElementById('shade').hidden,
    w: document.getElementById('stage').getBoundingClientRect().width, inView: p.bottom <= innerHeight + 1 && p.top >= 0, cells: document.querySelectorAll('#shop button.up').length }; });
  if (!opened.open || !opened.shade) fail(`the catalogue did not open as a modal: ${JSON.stringify(opened)}`);
  if (Math.abs(opened.w - fit.w) > 1) fail(`opening the catalogue resized the scene (${fit.w} → ${opened.w})`);
  if (!opened.inView) fail('the catalogue runs off the screen');
  if (!opened.cells) fail('the catalogue is empty');
  await page.screenshot({ path: `${out}2b-catalogue.png` });
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  if (!(await page.evaluate(() => document.getElementById('cwin').hidden))) fail('Esc did not close the catalogue');
  await page.click('#shopBtn'); await page.mouse.click(5, 790); await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}2-wilt.png` });
  // 3. its original ending: a million, cloud-high, the gale, the Tremendous
  await page.evaluate(() => { const S = window.__game.C.apps.wilt; S.earned = 1e6; S.tier = 4; });
  await page.waitForSelector('#faceBtn:not([hidden])', { timeout: 5000 });
  await page.click('#faceBtn'); await page.click('#alert .mac'); await page.waitForTimeout(500);
  await page.evaluate(() => { window.__game.C.apps.wilt.show.clean = 0.97; });
  await page.waitForSelector('#ending:not([hidden])', { timeout: 5000 });
  if (await page.locator('#noticeDlg[open]').count()) fail('the disk notice interrupted the ending');
  await page.screenshot({ path: `${out}3-wilt-ending.png`, fullPage: true });
  // 4. another game turns up: after "same again next year?", a notice; then a disk on the desktop
  await page.click('#againBtn');
  await page.waitForSelector('#noticeDlg[open]', { timeout: 5000 });
  await page.screenshot({ path: `${out}4-notice.png` });
  await page.click('#noticeBtns .def');
  await page.waitForTimeout(400);
  st = await state(page);
  if (st.app !== 'desktop' || st.available.join() !== 'tanglewake') fail(`disk: ${JSON.stringify(st)}`);
  if (!(await page.evaluate(() => window.__game.C.apps.wilt.post))) fail('the hill did not continue after its ending');
  await page.screenshot({ path: `${out}5-disk.png` });
  // 5. install and launch the fishing game
  await openIcon(page, '.icon.disk[data-id="tanglewake"]');
  await page.waitForSelector('#installer:not([hidden])');
  await page.click('#instGo');
  await page.waitForFunction(() => document.getElementById('instGo').textContent === 'Open', null, { timeout: 8000 });
  await page.screenshot({ path: `${out}6-installed.png` });
  st = await state(page);
  if (st.installed.join() !== 'wilt,tanglewake' || st.available.length) fail(`install: ${JSON.stringify(st)}`);
  await page.click('#instGo'); await page.waitForTimeout(500);
  st = await state(page);
  if (st.app !== 'tanglewake') fail(`launch fishing game: ${st.app}`);
  const money0 = await page.evaluate(() => ({ fish: window.__game.C.apps.tanglewake.cash, hill: window.__game.C.apps.wilt.cash }));
  if (money0.fish !== 0) fail(`the fishing game should start with nothing (${money0.fish})`);
  // fish: cast at a glint, reel in pulses
  const tb = await page.locator('#tw-stage').boundingBox();
  const g = await page.evaluate(() => { const gl = window.__game.C.apps.tanglewake.glints[0]; return gl && { x: gl.x, y: gl.y }; });
  if (g) {
    await page.mouse.click(tb.x + g.x * tb.width / 400, tb.y + g.y * tb.height / 260);
    await page.waitForTimeout(700);
    for (let i = 0; i < 30; i++) {
      const t = await page.evaluate(() => window.__game.C.apps.tanglewake.cast?.tension);
      if (t == null) break;
      await page.mouse.move(tb.x + tb.width * 0.4, tb.y + tb.height * 0.8);
      if (t < 0.5) { await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up(); } else await page.waitForTimeout(400);
    }
  } else fail('no glints in the harbour');
  const caught = await page.evaluate(() => window.__game.C.apps.tanglewake.catches);
  if (caught < 1) fail('could not land a catch');
  await page.screenshot({ path: `${out}7-fishing.png` });
  // 6. switch freely: the switcher menu, then the close box
  await page.click('#switchBtn'); await page.click('#switchMenu button:has-text("Wilt Your Way to Wealth")'); await page.waitForTimeout(300);
  if ((await state(page)).app !== 'wilt') fail('switcher: to Wilt');
  await page.click('#switchBtn'); await page.click(`#switchMenu button:has-text("${await page.evaluate(() => document.querySelector('[data-app-title]').textContent)}")`); await page.waitForTimeout(300);
  if ((await state(page)).app !== 'tanglewake') fail('switcher: to the fishing game');
  await page.click('section[data-for="tanglewake"] .closebox'); await page.waitForTimeout(300);
  st = await state(page);
  if (st.app !== 'desktop' || (await page.locator('.icons .icon').count()) !== 2) fail(`close to desktop: ${JSON.stringify(st)}`);
  // background: the hill keeps working while the desktop is up
  const k0 = await page.evaluate(() => { const S = window.__game.C.apps.wilt; S.wormN = Math.max(S.wormN, 40); S.queue = 5; return S.kites; });
  await page.waitForTimeout(3000);
  const k1 = await page.evaluate(() => window.__game.C.apps.wilt.kites);
  if (!(k1 > k0)) fail(`the hill did not work in the background (${k0} → ${k1})`);
  await page.screenshot({ path: `${out}8-desktop-two.png` });
  // audio: the desktop is quiet (each game plays its own music)
  await page.waitForTimeout(6000);   // the harbour's pads release slowly, with reverb: let them fade
  const quiet = await musicLevel(page);
  if (quiet > 0.01) fail(`the desktop should be quiet (music peak ${quiet})`);
  // 7. reload: everything as it was
  await openIcon(page, '.icon[data-id="tanglewake"]'); await page.waitForTimeout(300);
  const before = await page.evaluate(() => { window.__game.save(); const C = window.__game.C; return { hill: C.apps.wilt.cash, fish: C.apps.tanglewake.cash, catches: C.apps.tanglewake.catches }; });
  await page.reload(); await ready(page);
  st = await state(page);
  const after = await page.evaluate(() => { const C = window.__game.C; return { hill: C.apps.wilt.cash, fish: C.apps.tanglewake.cash, catches: C.apps.tanglewake.catches, post: C.apps.wilt.post }; });
  if (st.app !== 'tanglewake' || st.installed.join() !== 'wilt,tanglewake') fail(`reload: ${JSON.stringify(st)}`);
  if (after.catches !== before.catches || !after.post || Math.abs(after.fish - before.fish) > before.fish * 0.01 + 1) fail(`reload lost state ${JSON.stringify({ before, after })}`);
  // every soundtrack phase evaluates
  const bad = await page.evaluate(async () => {
    const out = [], mu = window.__game.music(); if (!mu) return ['no music'];
    const lm = (await import('./src/towns/lowmarsh/music.mjs')).createSoundtrack(mu.strudel);
    const tw = (await import('./src/towns/tanglewake/music.mjs')).createSoundtrack(mu.strudel);
    for (const [st, keys] of [[lm, ['hill0', 'hill1', 'hill2', 'hill3', 'gale', 'ending']], [tw, ['tw-harbour0', 'tw-harbour1', 'tw-harbour2', 'tw-harbour3', 'tw-leviathan', 'tw-ending']]])
      for (const k of keys) { try { const [, pat] = st(k); if (!pat.queryArc(0, 33).length) out.push(k + ': silent'); } catch (e) { out.push(k + ': ' + e.message); } }
    return out;
  });
  for (const b of bad) fail('music ' + b);
  // the fishing game's finale and ending
  await page.evaluate(() => { const T = window.__game.C.apps.tanglewake; T.earned = 1e8; T.tier = 4; });
  await page.waitForSelector('#tw-faceBtn:not([hidden])', { timeout: 5000 });
  await page.click('#tw-faceBtn'); await page.screenshot({ path: `${out}9a-leviathan.png` }); await page.click('#tw-alert .mac');
  const tb2 = await page.locator('#tw-stage').boundingBox();
  await page.mouse.move(tb2.x + 200, tb2.y + 200); await page.mouse.down(); await page.waitForTimeout(600);
  await page.evaluate(() => { const sh = window.__game.C.apps.tanglewake.show; sh.dist = 2; sh.tension = 0; });
  await page.waitForTimeout(400); await page.mouse.up();
  await page.waitForSelector('#tw-ending:not([hidden])', { timeout: 5000 });
  await page.screenshot({ path: `${out}9-fishing-ending.png`, fullPage: true });
  await page.click('#tw-againBtn');
  if ((await page.evaluate(() => window.__game.C.available.join())) !== 'tinspar') fail('finishing the second game should turn up the third disk');
  await page.close();
}

// ---------- The whole series: each finished game turns up the next disk; install it; it runs ----------
async function series() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, 'series');
  await page.goto(url + '?debug'); await ready(page);
  const chain = ['wilt', 'tanglewake', 'tinspar', 'pearlwick', 'cove'];
  for (let i = 1; i < chain.length; i++) {
    const prev = chain[i - 1], id = chain[i];
    // finish the previous game (installing it first if needed), then close to the desktop
    await page.evaluate(async ([prev]) => { const g = window.__game; if (!g.C.installed.includes(prev)) await g.open(prev); g.finish(prev); g.C.apps[prev].post = true; }, [prev]);
    await page.waitForFunction(id => window.__game.C.available.includes(id), id, { timeout: 5000 }).catch(() => fail(`series: ${id} never turned up after ${prev}`));
    await page.evaluate(() => window.__game.closeApp());
    await page.waitForSelector('#noticeDlg[open]', { timeout: 4000 }).then(() => page.click('#noticeBtns button:not(.def)')).catch(() => fail(`series: no notice for ${id}`));
    await page.waitForTimeout(300);
    // install through the installer
    await openIcon(page, `.icon.disk[data-id="${id}"]`);
    await page.click('#instGo');
    await page.waitForFunction(() => document.getElementById('instGo').textContent === 'Open', null, { timeout: 8000 });
    await page.click('#instGo'); await page.waitForTimeout(1500);
    const st = await state(page);
    if (st.app !== id) { fail(`series: ${id} did not open after installing (${st.app})`); continue; }
    // it plays: time passes, the catalogue opens over the window without resizing the scene
    const w0 = await page.evaluate(id => window.__game.pages[id].stage?.getBoundingClientRect().width, id);
    if (!(w0 > 300)) fail(`series: ${id} scene is ${w0}px wide`);
    await page.evaluate(id => { const S = window.__game.C.apps[id]; S.cash += 1e6; }, id);
    await page.waitForTimeout(1200);
    const btn = page.locator(`.shopbtn[data-for="${id}"]`);
    if (await btn.isVisible()) {
      await btn.click(); await page.waitForTimeout(250);
      const r = await page.evaluate(id => ({ open: [...document.querySelectorAll('.pop')].some(p => !p.hidden && p.dataset.for === id), w: window.__game.pages[id].stage.getBoundingClientRect().width }), id);
      if (!r.open) fail(`series: ${id} catalogue did not open`);
      if (Math.abs(r.w - w0) > 1) fail(`series: ${id} catalogue resized the scene`);
      await page.screenshot({ path: `${out}series-${id}-catalogue.png` });
      await page.keyboard.press('Escape');
    } else fail(`series: ${id} has no catalogue button`);
    await page.screenshot({ path: `${out}series-${id}.png` });
  }
  await page.evaluate(() => window.__game.closeApp()); await page.waitForTimeout(400);
  if ((await page.locator('.icons .icon').count()) !== 5) fail('series: the desktop should show five games');
  await page.screenshot({ path: `${out}series-desktop.png` });
  // switch between all of them through the switcher
  for (const id of chain) {
    await page.click('#switchBtn');
    await page.click(`#switchMenu button:nth-of-type(${chain.indexOf(id) + 2})`); await page.waitForTimeout(250);
    if ((await state(page)).app !== id) fail(`series: switcher did not open ${id}`);
  }
  await page.close();
}

// ---------- A milestone-1 save carries over ----------
async function migration() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, 'migration');
  await page.goto(url + 'LICENSE');
  await page.evaluate(() => {
    const lm = { t: 4000, earned: 3e6, kites: 5000, tier: 4, ended: true, post: true, wormN: 30, inv: { paper: 1 }, lv: { scrape: 5, steady: 5, advert: 4 }, up: { magpie: 1 }, mk: {}, queue: 2, seen: [] };
    const tw = { t: 900, earned: 1e6, tier: 2, catches: 300, corm: 8, buoys: 10, inv: { glass: 5 }, lv: { line: 1, reel: 1, lots: 1 }, up: { ledger: 1 }, mk: {}, glints: [], seen: [] };
    localStorage.setItem('wywtw:save', JSON.stringify({ v: 1, cash: 1000, at: 'tanglewake', open: ['lowmarsh', 'tanglewake'], mulch: 9, lastSeen: Date.now(), towns: { lowmarsh: lm, tanglewake: tw } }));
  });
  await page.goto(url + '?debug'); await ready(page);
  const r = await page.evaluate(() => { const C = window.__game.C; return { app: document.body.dataset.app, installed: C.installed.join(), hill: Math.round(C.apps.wilt.cash), fish: Math.round(C.apps.tanglewake.cash), kites: C.apps.wilt.kites, catches: C.apps.tanglewake.catches }; });
  if (r.app !== 'tanglewake' || r.installed !== 'wilt,tanglewake' || r.hill !== 750 || r.fish !== 250 || r.kites !== 5000 || r.catches !== 300) fail(`migration: ${JSON.stringify(r)}`);
  await page.close();
}

// ---------- Time away: every installed game catches up by its own rules, and says so ----------
async function offline() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, 'offline');
  await page.goto(url + '?debug#skip-to-second-game'); await ready(page);
  const before = await page.evaluate(() => {
    const C = window.__game.C; C.apps.wilt.wormN = 30; C.apps.tanglewake.corm = 20;
    window.__game.save();
    return { hill: C.apps.wilt.earned, fish: C.apps.tanglewake.earned };
  });
  // an hour passes (edited from a page where the game isn't running, so nothing saves over it)
  await page.goto(url + 'LICENSE');
  await page.evaluate(() => { const saved = JSON.parse(localStorage.getItem('wywtw:save')); saved.lastSeen = Date.now() - 3600e3; localStorage.setItem('wywtw:save', JSON.stringify(saved)); });
  await page.goto(url + '?debug'); await ready(page); await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({ hill: window.__game.C.apps.wilt.earned, fish: window.__game.C.apps.tanglewake.earned, alert: document.getElementById('tw-alert').textContent }));
  if (!(after.hill > before.hill) || !(after.fish > before.fish)) fail(`offline: ${JSON.stringify({ before, after })}`);
  if (!/While you were away/.test(after.alert) || !/Tumble Hill/.test(after.alert)) fail(`offline: no welcome-back note (${after.alert.slice(0, 80)})`);
  await page.close();
}

// ---------- Touch on a tablet: tap the icon, tap-and-hold a glint, press to keep reeling ----------
async function touch() {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); watch(page, 'touch');
  await page.goto(url + '?debug#skip-to-second-game'); await ready(page);
  if ((await state(page)).app !== 'tanglewake') fail('touch: skip link did not open the fishing game');
  const cdp = await ctx.newCDPSession(page);
  const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tb = await page.locator('#tw-stage').boundingBox();
  for (let k = 0; k < 2; k++) {
    await page.waitForFunction(() => window.__game.C.apps.tanglewake.glints.length > 0);
    const g = await page.evaluate(() => { const gl = window.__game.C.apps.tanglewake.glints[0]; return { x: gl.x, y: gl.y }; });
    await t('touchStart', tb.x + g.x * tb.width / 400, tb.y + g.y * tb.height / 260);
    for (let i = 0; i < 40; i++) {
      const v = await page.evaluate(() => window.__game.C.apps.tanglewake.cast?.tension);
      if (v == null) break;
      if (v > 0.6) { await t('touchEnd'); await page.waitForTimeout(300); await t('touchStart', tb.x + tb.width * 0.4, tb.y + tb.height * 0.8); }
      await page.waitForTimeout(200);
    }
    await t('touchEnd');
  }
  const r = await page.evaluate(() => ({ catches: window.__game.C.apps.tanglewake.catches, selected: String(getSelection()) }));
  if (r.catches < 1) fail('touch: could not reel anything in');
  if (r.selected) fail('touch: holding selected page text');
  // one tap on a desktop icon opens it
  await page.click('section[data-for="tanglewake"] .closebox');
  await page.waitForTimeout(300);
  const ib = await page.locator('.icon[data-id="wilt"]').boundingBox();
  await t('touchStart', ib.x + ib.width / 2, ib.y + 20); await t('touchEnd');
  await page.waitForTimeout(500);
  if ((await state(page)).app !== 'wilt') fail('touch: one tap on an icon should open it');
  await ctx.close();
}

// ---------- Phone ----------
async function phone() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(page, 'phone');
  await page.goto(url + '?debug'); await ready(page);
  await page.screenshot({ path: `${out}phone-desktop.png` });
  await openIcon(page, '.icon[data-id="wilt"]'); await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}phone-wilt.png`, fullPage: true });
  await page.evaluate(() => { location.hash = '#skip-to-second-game'; location.reload(); });
  await ready(page); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}phone-fishing.png`, fullPage: true });
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail('phone: horizontal scroll');
  await page.close();
}

try { await journey(); } catch (e) { fail('journey threw: ' + e.message.split('\n').slice(0, 4).join(' | ')); }
try { await series(); } catch (e) { fail('series threw: ' + e.message.split('\n').slice(0, 3).join(' | ')); }
try { await migration(); } catch (e) { fail('migration threw: ' + e.message.split('\n')[0]); }
try { await offline(); } catch (e) { fail('offline threw: ' + e.message.split('\n')[0]); }
try { await touch(); } catch (e) { fail('touch threw: ' + e.message.split('\n')[0]); }
try { await phone(); } catch (e) { fail('phone threw: ' + e.message.split('\n')[0]); }
await browser.close(); server.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('browser check: ok');
