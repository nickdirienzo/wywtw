// Browser check: node tests/browser.mjs  (screenshots in tests/screenshots/)
// The milestone path on a fresh world: begin in Lowmarsh, scratch a kite, reach the flower's
// milestone (debug shortcut to the gale), read the heron's letter, travel to Tanglewake, fish, travel
// back, see that both businesses kept their progress and kept working, agree an arrangement between
// them, reload. Also: offline catch-up, touch reeling on a tablet, phone layout,
// music actually sounding. Fails on any page error, failed request or third-party request.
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
const ready = page => page.waitForFunction(() => window.__game);
const state = page => page.evaluate(() => { const W = window.__game.W; return { town: document.body.dataset.town, at: W.at, known: [...W.known] }; });
async function musicLevel(page) {
  return page.evaluate(async () => { const A = window.__game.A; const an = A.ctx.createAnalyser(); A.music.connect(an); const d = new Float32Array(2048); let peak = 0;
    for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 100)); an.getFloatTimeDomainData(d); for (const v of d) peak = Math.max(peak, Math.abs(v)); } return peak; });
}
async function scratch(page) {
  const box = await page.locator('#stage').boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.2); await page.mouse.down();
  for (let i = 0; i < 60; i++) await page.mouse.move(box.x + box.width * (0.25 + (i % 10) * 0.03), box.y + box.height * (0.15 + Math.floor(i / 10) * 0.1), { steps: 3 });
  await page.mouse.up();
}
async function fish(page) {
  const tb = await page.locator('#tw-stage').boundingBox();
  const g = await page.evaluate(() => { const gl = window.__game.W.towns.tanglewake.glints[0]; return gl && { x: gl.x, y: gl.y }; });
  if (!g) return fail('no glints in the harbour');
  await page.mouse.click(tb.x + g.x * tb.width / 400, tb.y + g.y * tb.height / 260);
  await page.waitForTimeout(700);
  for (let i = 0; i < 30; i++) {
    const t = await page.evaluate(() => window.__game.W.towns.tanglewake.cast?.tension);
    if (t == null) break;
    await page.mouse.move(tb.x + tb.width * 0.4, tb.y + tb.height * 0.8);
    if (t < 0.5) { await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up(); } else await page.waitForTimeout(400);
  }
}

// ---------- The milestone path ----------
async function journey() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, 'journey');
  await page.goto(url + '?debug'); await ready(page);
  // 1. begin in Lowmarsh: one town on the road, and no operating-system chrome anywhere
  let st = await state(page);
  if (st.town !== 'lowmarsh' || st.known.join() !== 'lowmarsh') fail(`fresh world: ${JSON.stringify(st)}`);
  for (const sel of ['#menubar', '#desktop', '#boot', '#installer', '.icons', '.closebox']) if (await page.locator(sel).count()) fail(`computer chrome still present: ${sel}`);
  if ((await page.locator('.coast .town').count()) !== 1) fail('the road should show one town');
  await scratch(page);
  if (!((await page.evaluate(() => window.__game.W.towns.lowmarsh.cur?.clean ?? 1)) > 0.05)) fail('scratching did nothing');
  const lvl = await musicLevel(page);
  if (!(lvl > 0.01)) fail(`music: nothing on the music bus (peak ${lvl})`);
  // the panel fits; the catalogue is a modal over it that never resizes the scene
  await page.evaluate(() => { const S = window.__game.W.towns.lowmarsh; S.kites = Math.max(S.kites, 2); S.cash += 40; });
  await page.waitForTimeout(1200);
  await page.evaluate(() => scrollTo(0, 0));
  const w0 = await page.evaluate(() => ({ log: document.getElementById('log').getBoundingClientRect().bottom <= innerHeight + 1, w: document.getElementById('stage').getBoundingClientRect().width }));
  if (!w0.log) fail('the town panel runs below the fold');
  await page.click('#shopBtn'); await page.waitForTimeout(200);
  const w1 = await page.evaluate(() => ({ open: !document.getElementById('cwin').hidden, w: document.getElementById('stage').getBoundingClientRect().width }));
  if (!w1.open || Math.abs(w1.w - w0.w) > 1) fail(`catalogue modal: ${JSON.stringify(w1)}`);
  await page.screenshot({ path: `${out}1-lowmarsh-catalogue.png` });
  await page.keyboard.press('Escape');
  await page.screenshot({ path: `${out}1-lowmarsh.png` });
  // 2. the flower's local conclusion
  await page.evaluate(() => { const S = window.__game.W.towns.lowmarsh; S.earned = 1e6; S.tier = 4; S.wormN = 30; });
  await page.waitForSelector('#faceBtn:not([hidden])', { timeout: 5000 });
  await page.click('#faceBtn'); await page.click('#alert .mac'); await page.waitForTimeout(500);
  await page.evaluate(() => { window.__game.W.towns.lowmarsh.show.clean = 0.97; });
  await page.waitForSelector('#ending:not([hidden])', { timeout: 5000 });
  await page.waitForTimeout(800);
  if (await page.locator('#letterDlg[open]').count()) fail('the letter interrupted the ending');
  await page.screenshot({ path: `${out}2-lowmarsh-ending.png`, fullPage: true });
  // 3. the heron's letter, and the road opens
  await page.click('#againBtn');
  await page.waitForSelector('#letterDlg[open]', { timeout: 5000 });
  if (!/heron/.test(await page.textContent('#letterSign'))) fail('the letter should be from the heron');
  if ((await page.locator('.coast .town').count()) !== 2) fail('Tanglewake should be on the road');
  await page.screenshot({ path: `${out}3-letter.png` });
  await page.click('#letterBtns .def');   // Go to Tanglewake
  await page.waitForFunction(() => document.body.dataset.town === 'tanglewake', null, { timeout: 5000 });
  // 3b. now that the tinkerer has moved on, the flower writes: it's building something for the town
  await page.waitForSelector('#letterDlg[open]', { timeout: 6000 }).catch(() => fail('no letter from the flower about what it is building'));
  if (!/clubhouse/.test(await page.textContent('#letterBody'))) fail('the flower’s letter should say what it is building');
  await page.click('#letterBtns .def');
  await page.waitForTimeout(700);
  if (!/Lowmarsh is buying here/.test(await page.textContent('#community'))) fail('Tanglewake should show the flower’s order');
  // 4. the heron's business: its own money, from nothing
  const money0 = await page.evaluate(() => window.__game.W.towns.tanglewake.cash);
  if (money0 !== 0) fail(`the heron's business should start with nothing of the flower's (${money0})`);
  await fish(page);
  if ((await page.evaluate(() => window.__game.W.towns.tanglewake.catches)) < 1) fail('could not land a catch');
  await page.screenshot({ path: `${out}4-tanglewake.png` });
  // 5. the hill kept working while the tinkerer was fishing
  const k0 = await page.evaluate(() => { const S = window.__game.W.towns.lowmarsh; S.queue = 5; return S.t; });   // the hill's own clock (a finished business ticks over at a steady pace)
  await page.waitForTimeout(3000);
  // 6. travel back by the road; both businesses kept their progress
  await page.click('.coast .town[data-id="lowmarsh"]');
  await page.waitForFunction(() => document.body.dataset.town === 'lowmarsh', null, { timeout: 5000 });
  const back = await page.evaluate(() => ({ kites: window.__game.W.towns.lowmarsh.t, catches: window.__game.W.towns.tanglewake.catches, post: window.__game.W.towns.lowmarsh.post }));
  if (!(back.kites > k0)) fail(`the hill did not work while away (${k0} → ${back.kites})`);
  if (back.catches < 1 || !back.post) fail(`progress lost: ${JSON.stringify(back)}`);
  await page.screenshot({ path: `${out}6-back-in-lowmarsh.png` });
  // 7. an arrangement between the businesses, proposed by letter
  await page.evaluate(() => { const W = window.__game.W; W.towns.tanglewake.kelp = 200; W.towns.lowmarsh.cash = 1e5; });
  await page.waitForSelector('#letterDlg[open]', { timeout: 5000 });
  if (!(await page.textContent('#letterOffer'))) fail('the kelp letter should propose an arrangement');
  await page.screenshot({ path: `${out}7-offer.png` });
  await page.click('#letterBtns .def');   // Arrange it
  await page.waitForTimeout(1500);
  const arr = await page.evaluate(() => { const W = window.__game.W; return { state: W.links.kelp?.state, worms: W.towns.lowmarsh.boost?.worms, heron: W.towns.tanglewake.cash }; });
  if (arr.state !== 'on' || arr.worms !== 1.5 || !(arr.heron > 0)) fail(`kelp arrangement: ${JSON.stringify(arr)}`);
  await page.click('#lettersBtn'); await page.waitForTimeout(200);
  if ((await page.locator('#arrangements .arr').count()) < 1) fail('the post should list the arrangement');
  await page.screenshot({ path: `${out}7-post.png` });
  await page.click('#postDlg [data-close]');
  // reload: the same town, the same businesses, the same arrangement
  const before = await page.evaluate(() => { window.__game.save(); const W = window.__game.W; return { lm: W.towns.lowmarsh.kites, tw: W.towns.tanglewake.catches }; });
  await page.reload(); await ready(page); await page.waitForTimeout(300);
  const after = await page.evaluate(() => { const W = window.__game.W; return { town: document.body.dataset.town, known: W.known.join(), lm: W.towns.lowmarsh.kites, tw: W.towns.tanglewake.catches, kelp: W.links.kelp?.state }; });
  if (after.town !== 'lowmarsh' || after.known !== 'lowmarsh,tanglewake' || after.lm < before.lm || after.tw !== before.tw || after.kelp !== 'on') fail(`reload: ${JSON.stringify({ before, after })}`);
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
  // 8. the heron's conclusion, and a postcard
  await page.click('.coast .town[data-id="tanglewake"]');
  await page.waitForFunction(() => document.body.dataset.town === 'tanglewake', null, { timeout: 5000 });
  await page.evaluate(() => { const T = window.__game.W.towns.tanglewake; T.earned = 1e8; T.tier = 4; });
  await page.waitForSelector('#tw-faceBtn:not([hidden])', { timeout: 5000 });
  await page.click('#tw-faceBtn'); await page.click('#tw-alert .mac');
  const tb = await page.locator('#tw-stage').boundingBox();
  await page.mouse.move(tb.x + 200, tb.y + 200); await page.mouse.down(); await page.waitForTimeout(600);
  await page.evaluate(() => { const sh = window.__game.W.towns.tanglewake.show; sh.dist = 2; sh.tension = 0; });
  await page.waitForTimeout(400); await page.mouse.up();
  await page.waitForSelector('#tw-ending:not([hidden])', { timeout: 5000 });
  await page.screenshot({ path: `${out}8-tanglewake-ending.png`, fullPage: true });
  await page.click('#tw-againBtn');
  await page.waitForSelector('#letterDlg[open]', { timeout: 5000 }).catch(() => fail('no postcard after the heron’s milestone'));
  await page.close();
}

// ---------- Time away: every town catches up by its own rules, and says so ----------
async function offline() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, 'offline');
  await page.goto(url + '?debug#skip-to-tanglewake'); await ready(page);
  const before = await page.evaluate(() => { const W = window.__game.W; W.towns.lowmarsh.wormN = 30; W.towns.tanglewake.corm = 20; window.__game.save(); return { hill: W.towns.lowmarsh.earned, fish: W.towns.tanglewake.earned }; });
  await page.goto(url + 'LICENSE');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('wywtw:playtest:save')); s.lastSeen = Date.now() - 3600e3; localStorage.setItem('wywtw:playtest:save', JSON.stringify(s)); });
  await page.goto(url + '?debug&playtest'); await ready(page);   // a skip link opens the playtest save await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({ hill: window.__game.W.towns.lowmarsh.earned, fish: window.__game.W.towns.tanglewake.earned, alert: document.getElementById('tw-alert').textContent }));
  if (!(after.hill > before.hill) || !(after.fish > before.fish)) fail(`offline: ${JSON.stringify({ before, after })}`);
  if (!/While you were away/.test(after.alert)) fail('offline: no welcome-back note');
  await page.close();
}

// ---------- Touch on a tablet ----------
async function touch() {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); watch(page, 'touch');
  await page.goto(url + '?debug#skip-to-tanglewake'); await ready(page);
  if ((await state(page)).town !== 'tanglewake') fail('touch: the skip link did not reach Tanglewake');
  const cdp = await ctx.newCDPSession(page);
  const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tb = await page.locator('#tw-stage').boundingBox();
  for (let k = 0; k < 2; k++) {
    await page.waitForFunction(() => window.__game.W.towns.tanglewake.glints.length > 0);
    const g = await page.evaluate(() => { const gl = window.__game.W.towns.tanglewake.glints[0]; return { x: gl.x, y: gl.y }; });
    await t('touchStart', tb.x + g.x * tb.width / 400, tb.y + g.y * tb.height / 260);
    for (let i = 0; i < 40; i++) {
      const v = await page.evaluate(() => window.__game.W.towns.tanglewake.cast?.tension);
      if (v == null) break;
      if (v > 0.6) { await t('touchEnd'); await page.waitForTimeout(300); await t('touchStart', tb.x + tb.width * 0.4, tb.y + tb.height * 0.8); }
      await page.waitForTimeout(200);
    }
    await t('touchEnd');
  }
  const r = await page.evaluate(() => ({ catches: window.__game.W.towns.tanglewake.catches, selected: String(getSelection()) }));
  if (r.catches < 1) fail('touch: could not reel anything in');
  if (r.selected) fail('touch: holding selected page text');
  const lb = await page.locator('.coast .town[data-id="lowmarsh"]').boundingBox();
  await t('touchStart', lb.x + lb.width / 2, lb.y + lb.height / 2); await t('touchEnd');
  await page.waitForFunction(() => document.body.dataset.town === 'lowmarsh', null, { timeout: 5000 }).catch(() => fail('touch: tapping a town on the road should travel there'));
  await ctx.close();
}

// ---------- Further down the coast: Tinspar, Pearlwick, Wrack Cove ----------
async function further() {
  const ids = ['tinspar', 'pearlwick', 'cove'];
  for (const [n, id] of ids.entries()) {
    for (const [tag, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]]) {
      const page = await browser.newPage({ viewport });
      watch(page, `${id} ${tag}`);
      await page.goto(url + `?debug#skip-to-${id}`); await ready(page); await page.waitForTimeout(400);
      const st = await state(page);
      if (st.town !== id || st.known.length !== 3 + n) fail(`${id}: arrived at ${st.town}, road ${st.known.join(' → ')}`);
      if (!(await page.locator(`#${id}-stage`).isVisible())) fail(`${id}: its scene is not showing`);
      for (const other of ['stage', 'tw-stage', ...ids.filter(x => x !== id).map(x => `${x}-stage`)]) if (await page.locator('#' + other).isVisible().catch(() => false)) fail(`${id}: #${other} shows too`);
      if ((await page.locator('.coast .town').count()) !== 3 + n) fail(`${id}: the road should show ${3 + n} towns`);
      // its own palette
      const ink = await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--ink').trim());
      const want = await page.evaluate(i => window.__game.pages[i].palette.ink, id);
      if (ink !== want) fail(`${id}: palette ink ${ink}, want ${want}`);
      // play a little: tap and hold around the scene
      const b = await page.locator(`#${id}-stage`).boundingBox();
      for (const [fx, fy] of [[0.5, 0.5], [0.3, 0.6], [0.6, 0.4], [0.2, 0.9]]) { await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy); await page.mouse.down(); await page.waitForTimeout(600); await page.mouse.up(); await page.waitForTimeout(150); }
      // its catalogue opens as a modal over the scene once there's money
      await page.evaluate(i => { const S = window.__game.W.towns[i]; S.cash += 1e5; S.earned += 1; S.seen = S.seen || {}; }, id);
      await page.waitForTimeout(800);
      const btn = page.locator(`#${id}-shopBtn`);
      if (await btn.isVisible()) {
        await btn.click(); await page.waitForTimeout(300);
        if (!(await page.locator(`#${id}-cwin`).isVisible())) fail(`${id}: the catalogue did not open`);
        await page.screenshot({ path: `${out}${tag}-${id}-catalogue.png` });
        await page.keyboard.press('Escape');
      } else fail(`${id}: no catalogue button with money in the till`);
      await page.screenshot({ path: `${out}${tag}-${id}.png`, fullPage: tag === 'phone' });
      if (tag === 'phone' && await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(`${id} phone: horizontal scroll`);
      if (tag === 'desktop') {
        // travel back up the coast and return: the palette goes with the town, the town kept working
        const before = await page.evaluate(i => window.__game.W.towns[i].t, id);
        await page.locator('.coast .town[data-id="lowmarsh"]').click();
        await page.waitForFunction(() => document.body.dataset.town === 'lowmarsh', null, { timeout: 5000 }).catch(() => fail(`${id}: could not travel to Lowmarsh`));
        if (await page.evaluate(() => document.body.style.getPropertyValue('--ink'))) fail(`${id}: its palette followed the player to Lowmarsh`);
        if (!(await page.locator('#stage').isVisible())) fail(`${id}: Lowmarsh's scene isn't showing after travel`);
        await page.waitForTimeout(1500);
        await page.locator(`.coast .town[data-id="${id}"]`).click();
        await page.waitForFunction(i => document.body.dataset.town === i, id, { timeout: 5000 }).catch(() => fail(`${id}: could not travel back`));
        const after = await page.evaluate(i => window.__game.W.towns[i].t, id);
        if (!(after > before)) fail(`${id}: didn't keep working in the background (${before} → ${after})`);
        await page.reload(); await ready(page); await page.waitForTimeout(300);
        if ((await state(page)).town !== id) fail(`${id}: a reload should come back to ${id}`);
      }
      await page.close();
    }
  }
}

// ---------- Playtest tools: a separate save, checkpoints, speed, previews, the script ----------
async function playtest() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, 'playtest');
  await page.goto(url); await page.waitForTimeout(800);
  const realSave = () => page.evaluate(() => { const g = JSON.parse(localStorage.getItem('wywtw:save') || 'null'); return g && JSON.stringify([g.known, g.towns.lowmarsh.kites, g.towns.lowmarsh.earned]); });
  const before = await realSave();
  await page.goto(url + '?playtest'); await page.waitForFunction(() => window.__game); await page.waitForTimeout(300);
  await page.click('.pt-fab');
  await page.selectOption('.pt-panel select[aria-label=Town]', 'tinspar');
  await page.selectOption('.pt-panel select[aria-label=Checkpoint]', 'late');
  await page.locator('.pt-panel button', { hasText: /^Go$/ }).click();
  await page.waitForFunction(() => window.__game?.W.at === 'tinspar', null, { timeout: 30000 }).catch(() => fail('playtest: did not arrive at the Tinspar checkpoint'));
  await page.waitForTimeout(600);
  const st = await page.evaluate(() => { const S = window.__game.W.towns.tinspar; return { earned: S.earned, appr: S.appr }; });
  if (!(st.earned > 250000 && st.appr > 0)) fail(`playtest: Tinspar late game looks wrong ${JSON.stringify(st)}`);
  // speed and skipping ahead
  await page.click('.pt-fab');
  const t0 = await page.evaluate(() => window.__game.W.towns.tinspar.t);
  await page.getByRole('button', { name: '×16', exact: true }).click(); await page.waitForTimeout(1000);
  const t1 = await page.evaluate(() => window.__game.W.towns.tinspar.t);
  if (!(t1 - t0 > 5)) fail(`playtest: ×16 should run time faster (${(t1 - t0).toFixed(1)} s in a second)`);
  await page.getByRole('button', { name: '×1', exact: true }).click();
  await page.locator('.pt-panel button', { hasText: '10 min' }).click(); await page.waitForTimeout(1200);
  const t2 = await page.evaluate(() => window.__game.W.towns.tinspar.t);
  if (!(t2 - t1 >= 590)) fail('playtest: skipping ahead 10 minutes');
  // an event
  await page.locator('.pt-panel button', { hasText: 'Rust Storm' }).first().click().catch(() => fail('playtest: no event button'));
  if (!(await page.evaluate(() => window.__game.W.towns.tinspar.ev))) fail('playtest: the event did not start');
  // a letter, previewed: only a Close button, and nothing delivered
  const n = await page.evaluate(() => window.__game.W.letters.length);
  await page.locator('.pt-panel button', { hasText: 'Gaps in the reef' }).click(); await page.waitForTimeout(200);
  if (!(await page.evaluate(() => document.getElementById('letterDlg').open))) fail('playtest: letter preview did not open');
  if ((await page.locator('#letterBtns button').allTextContents()).join() !== 'Close') fail('playtest: a preview should only close');
  if ((await page.evaluate(() => window.__game.W.letters.length)) !== n) fail('playtest: a preview delivered a letter');
  await page.keyboard.press('Escape');
  // the script, by chapter and by character
  await page.locator('.pt-panel button', { hasText: 'Read the script' }).click(); await page.waitForTimeout(400);
  for (const src of ['lowmarsh', 'tanglewake', 'tinspar', 'pearlwick', 'cove', 'letters', 'interface']) {
    await page.selectOption('.pt-script select[aria-label="Whose text"]', src); await page.waitForTimeout(250);
    const lines = await page.locator('.pt-script .ln').count();
    if (lines < 5) fail(`playtest: the script for ${src} shows ${lines} lines`);
  }
  await page.selectOption('.pt-script select[aria-label=View]', 'people'); await page.waitForTimeout(250);
  await page.screenshot({ path: `${out}playtest-script.png` });
  await page.locator('.pt-script button', { hasText: 'Close' }).click();
  // the map: the towns the tinkerer knows (three, at Tinspar), and a tap travels
  if (await page.locator('.pt-panel').isVisible()) await page.click('.pt-fab');
  await page.click('#mapBtn'); await page.waitForTimeout(300);
  const onMap = await page.locator('.maptown').allTextContents();
  if (onMap.join() !== 'Lowmarsh,Tanglewake,Tinspar') fail(`map: shows ${onMap.join()} (undiscovered towns must not appear)`);
  if (!(await page.evaluate(() => { const c = document.getElementById('mapCanvas').getContext('2d').getImageData(0, 0, 400, 260).data; let n = 0; for (let i = 0; i < c.length; i += 4) if (c[i] + c[i + 1] + c[i + 2] < 300) n++; return n > 500; }))) fail('map: nothing is drawn');
  await page.screenshot({ path: `${out}map.png` });
  await page.locator('.maptown[data-id="tanglewake"]').click();
  await page.waitForFunction(() => document.body.dataset.town === 'tanglewake', null, { timeout: 5000 }).catch(() => fail('map: tapping a town should travel there'));
  await page.locator('.coast .town[data-id="tinspar"]').click();
  await page.waitForFunction(() => document.body.dataset.town === 'tinspar', null, { timeout: 5000 });
  // an ending
  if (!(await page.locator('.pt-panel').isVisible())) await page.click('.pt-fab');
  await page.locator('.pt-panel h3:text("Endings") + .row button', { hasText: 'Pearlwick' }).click();
  await page.waitForFunction(() => window.__game?.W.at === 'pearlwick', null, { timeout: 30000 }).catch(() => fail('playtest: ending preview did not load'));
  await page.waitForTimeout(800);
  if (!(await page.locator('#pearlwick-ending').isVisible())) fail('playtest: Pearlwick’s ending is not showing');
  await page.screenshot({ path: `${out}playtest-ending.png` });
  if ((await realSave()) !== before) fail('playtest: the real save changed');
  await page.close();
}

// ---------- A folding phone (Viewport Segments, emulated): the scene in one half, the rest in the other ----------
async function fold() {
  for (const [name, w, h, orientation] of [['laptop', 430, 860, 'horizontal'], ['book', 860, 430, 'vertical']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true });
    const page = await ctx.newPage(); watch(page, `fold ${name}`);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true, displayFeature: { orientation, offset: (orientation === 'horizontal' ? h : w) / 2, maskLength: 0 } });
    await page.goto(url + '?debug#skip-to-tanglewake'); await ready(page); await page.waitForTimeout(600);
    const r = await page.evaluate(() => {
      const box = el => { const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
      return { on: matchMedia('(vertical-viewport-segments: 2), (horizontal-viewport-segments: 2)').matches, scene: box(document.getElementById('tw-stage')), rest: box(document.getElementById('road')), meter: box(document.getElementById('tw-meter')), pinned: getComputedStyle(document.body).overflowY };
    });
    if (!r.on) { console.log(`  (fold ${name}: this browser has no viewport segments; skipped)`); await ctx.close(); continue; }
    const first = name === 'laptop' ? [0, 0, w, h / 2] : [0, 0, w / 2, h], second = name === 'laptop' ? [0, h / 2, w, h] : [w / 2, 0, w, h];
    const inside = (b, s) => b[0] >= s[0] - 1 && b[1] >= s[1] - 1 && b[2] <= s[2] + 1 && b[3] <= s[3] + 1;
    if (!inside(r.scene, first)) fail(`fold ${name}: the scene should fill the first half (${r.scene})`);
    if (!inside(r.rest, second) || r.meter[0] < second[0] - 1 || r.meter[1] < second[1] - 1) fail(`fold ${name}: everything else belongs in the second half (${r.rest}; meter ${r.meter})`);
    if (r.pinned !== 'visible') fail(`fold ${name}: the page itself should scroll (Safari clips a pinned scene inside a scrolling box)`);
    // scrolled to the bottom, the scene stays where it is
    await page.evaluate(() => scrollTo(0, 1e6)); await page.waitForTimeout(200);
    const after = await page.evaluate(() => { const b = document.getElementById('tw-stage').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; });
    if (after[0] !== r.scene[0] || after[1] !== r.scene[1]) fail(`fold ${name}: the scene moved when the page scrolled`);
    await page.evaluate(() => scrollTo(0, 0));
    // the scene still takes taps where it's drawn
    const g = await page.evaluate(() => { const gl = window.__game.W.towns.tanglewake.glints[0]; return { x: gl.x, y: gl.y }; });
    await page.touchscreen.tap(r.scene[0] + g.x * (r.scene[2] - r.scene[0]) / 400, r.scene[1] + g.y * (r.scene[3] - r.scene[1]) / 260);
    await page.waitForTimeout(400);
    if (!(await page.evaluate(() => !!window.__game.W.towns.tanglewake.cast))) fail(`fold ${name}: tapping a glint in the scene should cast`);
    await ctx.close();
  }
}

// ---------- Phone ----------
async function phone() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(page, 'phone');
  await page.goto(url + '?debug'); await ready(page); await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}phone-lowmarsh.png`, fullPage: true });
  await page.evaluate(() => { location.hash = '#skip-to-tanglewake'; location.reload(); });
  await ready(page); await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}phone-tanglewake.png`, fullPage: true });
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail('phone: horizontal scroll');
  await page.close();
}

for (const [name, fn] of [['journey', journey], ['offline', offline], ['touch', touch], ['phone', phone], ['further', further], ['playtest', playtest], ['fold', fold]]) {
  try { await fn(); } catch (e) { fail(`${name} threw: ` + e.message.split('\n').slice(0, 3).join(' | ')); }
}
await browser.close(); server.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('browser check: ok');
