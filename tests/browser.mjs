// Browser check: node tests/browser.mjs  (screenshots in tests/screenshots/)
// Loads the game fresh, scratches a kite, then jumps to the coast road (debug), casts and reels in
// Tanglewake, travels back, and fails on any page error, failed request or third-party request.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // pre-installed globally, or npm i -D playwright
import fs from 'node:fs';
import { serve } from '../tools/serve.mjs';

const server = await serve(0);
const url = `http://127.0.0.1:${server.address().port}/`;
const out = new URL('./screenshots/', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const errors = [];
const browser = await chromium.launch();
async function run(viewport, tag) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push(`${tag} pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`${tag} console: ${m.text()}`); });
  page.on('requestfailed', r => errors.push(`${tag} failed: ${r.url()}`));
  page.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) errors.push(`${tag} third-party: ${r.url()}`); });
  await page.goto(url + '?debug');
  await page.waitForFunction(() => window.__game);
  await page.waitForTimeout(800);
  // scratch the kite
  const box = await page.locator('#stage').boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.2);
  await page.mouse.down();
  for (let i = 0; i < 60; i++) await page.mouse.move(box.x + box.width * (0.25 + (i % 10) * 0.03), box.y + box.height * (0.15 + Math.floor(i / 10) * 0.1), { steps: 3 });
  await page.mouse.up();
  const clean = await page.evaluate(() => window.__game.W.towns.lowmarsh.cur?.clean ?? 1);
  if (!(clean > 0.05)) errors.push(`${tag}: scratching did nothing (clean ${clean})`);
  await page.screenshot({ path: `${out}${tag}-lowmarsh.png`, fullPage: true });
  // the coast road
  await page.evaluate(() => window.__game.skip());
  await page.waitForTimeout(200);
  await page.click('.town[data-id="tanglewake"]');
  await page.waitForTimeout(500);
  const t = await page.evaluate(() => document.body.dataset.town);
  if (t !== 'tanglewake') errors.push(`${tag}: travel failed (${t})`);
  // cast at a glint and reel
  const g = await page.evaluate(() => { const S = window.__game.W.towns.tanglewake; const gl = S.glints[0]; return gl && { x: gl.x, y: gl.y }; });
  const tb = await page.locator('#tw-stage').boundingBox();
  if (g) {
    await page.mouse.click(tb.x + g.x * tb.width / 400, tb.y + g.y * tb.height / 260);
    await page.waitForTimeout(700);
    await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height * 0.8); await page.mouse.down();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}${tag}-tanglewake-reel.png`, fullPage: true });
    await page.mouse.up();
    for (let i = 0; i < 20; i++) {
      const c = await page.evaluate(() => { const c = window.__game.W.towns.tanglewake.cast; return c && c.tension; });
      if (c == null) break;
      if (c < 0.5) { await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up(); } else await page.waitForTimeout(500);
    }
  } else errors.push(`${tag}: no glints in Tanglewake`);
  const tw = await page.evaluate(() => { const S = window.__game.W.towns.tanglewake; return { catches: S.catches, snaps: S.snaps, cast: !!S.cast }; });
  console.log(tag, 'tanglewake', JSON.stringify(tw));
  await page.screenshot({ path: `${out}${tag}-tanglewake.png`, fullPage: true });
  await page.click('.town[data-id="lowmarsh"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}${tag}-back.png` });
  // on desktop the whole play window (scene, status, market, meter, log) fits on screen, and so does an open catalogue
  if (viewport.width > 760) {
    await page.evaluate(() => scrollTo(0, 0));
    const fit = await page.evaluate(() => {
      const log = document.getElementById('log').getBoundingClientRect(), pop = document.getElementById('cwin');
      return { log: log.bottom <= innerHeight + 1, pop: pop.hidden || pop.getBoundingClientRect().bottom <= innerHeight + 1, popOpen: !pop.hidden };
    });
    if (!fit.log) errors.push(`${tag}: the play window runs below the fold`);
    if (!fit.pop) errors.push(`${tag}: the catalogue runs below the fold`);
    if (!fit.popOpen) errors.push(`${tag}: the catalogue didn't open on its own the first time`);
    await page.click('#shopBtn');
    if (!(await page.evaluate(() => document.getElementById('cwin').hidden))) errors.push(`${tag}: the catalogue button didn't close it`);
    await page.click('#shopBtn');
  }
  const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  if (hscroll) errors.push(`${tag}: horizontal scroll`);
  await page.close();
}
// The story beats: both finales, the endings, the road opening, music, and a reload.
async function story() {
  const tag = 'story';
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  page.on('pageerror', e => errors.push(`${tag} pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`${tag} console: ${m.text()}`); });
  await page.goto(url + '?debug'); await page.waitForFunction(() => window.__game);
  await page.click('#stage');   // a gesture: audio unlocks, music starts
  // Lowmarsh: a million, cloud-high, the gale, the Tremendous
  await page.evaluate(() => { const L = window.__game.W.towns.lowmarsh; L.earned = 1e6; L.tier = 4; });
  await page.waitForSelector('#faceBtn:not([hidden])', { timeout: 5000 });
  await page.click('#faceBtn');
  await page.click('#alert .mac');
  await page.waitForTimeout(600);
  await page.evaluate(() => { window.__game.W.towns.lowmarsh.show.clean = 0.97; });
  await page.waitForSelector('#ending:not([hidden])', { timeout: 5000 });
  await page.screenshot({ path: `${out}story-lowmarsh-ending.png`, fullPage: true });
  await page.click('#againBtn');
  await page.waitForSelector('.town[data-id="tanglewake"]');
  const post = await page.evaluate(() => window.__game.W.towns.lowmarsh.post);
  if (!post) errors.push('story: Lowmarsh did not continue after the ending');
  await page.click('.town[data-id="tanglewake"]');
  await page.waitForTimeout(2500);
  const m = await page.evaluate(() => { const mu = window.__game.music(); return mu ? { playing: mu.playing } : null; });
  console.log('music', JSON.stringify(m));
  // every phase of both soundtracks evaluates
  const bad = await page.evaluate(async () => {
    const out = [];
    const mu = window.__game.music(); if (!mu) return ['no music'];
    const lm = (await import('./src/towns/lowmarsh/music.mjs')).createSoundtrack(mu.strudel);
    const tw = (await import('./src/towns/tanglewake/music.mjs')).createSoundtrack(mu.strudel);
    for (const [st, keys] of [[lm, ['hill0', 'hill1', 'hill2', 'hill3', 'gale', 'ending']], [tw, ['tw-harbour0', 'tw-harbour1', 'tw-harbour2', 'tw-harbour3', 'tw-leviathan', 'tw-ending']]])
      for (const k of keys) { try { const [, pat] = st(k); const ev = pat.queryArc(0, 33); if (!ev.length) out.push(k + ': silent'); } catch (e) { out.push(k + ': ' + e.message); } }
    return out;
  });
  for (const b of bad) errors.push('music ' + b);
  // and sound is actually coming out of the music bus
  const level = await page.evaluate(async () => { const A = window.__game.A; const an = A.ctx.createAnalyser(); A.music.connect(an); const d = new Float32Array(2048); let peak = 0; for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 100)); an.getFloatTimeDomainData(d); for (const v of d) peak = Math.max(peak, Math.abs(v)); } return peak; });
  if (!(level > 0.01)) errors.push(`music: nothing on the music bus (peak ${level})`);
  // Tanglewake: nine figures, a breakwater, something enormous
  await page.evaluate(() => { const T = window.__game.W.towns.tanglewake; T.earned = 1e8; T.tier = 4; });
  await page.waitForSelector('#tw-faceBtn:not([hidden])', { timeout: 5000 });
  await page.click('#tw-faceBtn');
  await page.click('#tw-alert .mac');
  const tb = await page.locator('#tw-stage').boundingBox();
  await page.mouse.move(tb.x + 200, tb.y + 200); await page.mouse.down();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}story-leviathan.png` });
  await page.evaluate(() => { window.__game.W.towns.tanglewake.show.dist = 2; });
  await page.waitForTimeout(400); await page.mouse.up();
  await page.waitForSelector('#tw-ending:not([hidden])', { timeout: 5000 });
  await page.screenshot({ path: `${out}story-tanglewake-ending.png`, fullPage: true });
  await page.click('#tw-againBtn');
  // reload: the same town, the same state
  await page.evaluate(() => window.__game.save());
  await page.reload(); await page.waitForFunction(() => window.__game);
  const r = await page.evaluate(() => ({ at: document.body.dataset.town, post: window.__game.W.towns.tanglewake.post, lpost: window.__game.W.towns.lowmarsh.post }));
  if (r.at !== 'tanglewake' || !r.post || !r.lpost) errors.push('story: reload lost state ' + JSON.stringify(r));
  await page.close();
}
// Touch, the way a phone or tablet does it: tap-and-hold a glint, keep reeling with presses, and
// nothing on the page gets selected.
async function touchReel() {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`touch pageerror: ${e.message}`));
  await page.goto(url + '?debug#jump-to-tanglewake');
  await page.waitForFunction(() => window.__game && document.body.dataset.town === 'tanglewake');
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tb = await page.locator('#tw-stage').boundingBox();
  for (let k = 0; k < 2; k++) {
    await page.waitForFunction(() => window.__game.W.towns.tanglewake.glints.length > 0);
    const g = await page.evaluate(() => { const gl = window.__game.W.towns.tanglewake.glints[0]; return { x: gl.x, y: gl.y }; });
    await touch('touchStart', tb.x + g.x * tb.width / 400, tb.y + g.y * tb.height / 260);   // tap and hold the glint
    for (let i = 0; i < 40; i++) {
      const t = await page.evaluate(() => window.__game.W.towns.tanglewake.cast?.tension);
      if (t == null) break;
      if (t > 0.6) { await touch('touchEnd'); await page.waitForTimeout(300); await touch('touchStart', tb.x + tb.width * 0.4, tb.y + tb.height * 0.8); }
      await page.waitForTimeout(200);
    }
    await touch('touchEnd');
  }
  const r = await page.evaluate(() => ({ catches: window.__game.W.towns.tanglewake.catches, selected: String(getSelection()) }));
  if (r.catches < 1) errors.push('touch: could not reel anything in with touch');
  if (r.selected) errors.push('touch: holding selected page text');
  await ctx.close();
}
await touchReel();
try { await story(); } catch (e) { console.error(errors.join("\n")); throw e; }
await run({ width: 1280, height: 800 }, 'desktop');
await run({ width: 390, height: 844 }, 'phone');
await browser.close(); server.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('browser check: ok');
