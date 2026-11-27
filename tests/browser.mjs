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
  // the column must not run below the fold on desktop
  if (viewport.width > 760) {
    const side = await page.evaluate(() => { const r = document.getElementById('side').getBoundingClientRect(); return r.bottom <= innerHeight + 1; });
    if (!side) errors.push(`${tag}: the column runs below the fold`);
  }
  const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  if (hscroll) errors.push(`${tag}: horizontal scroll`);
  await page.close();
}
await run({ width: 1280, height: 800 }, 'desktop');
await run({ width: 390, height: 844 }, 'phone');
await browser.close(); server.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('browser check: ok');
