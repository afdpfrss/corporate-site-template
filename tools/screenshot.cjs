// スクリーンショットと OGP 画像の生成。 先に `npm start`(ポート 4312)で配信してから実行する。
// Playwright が必要: npm i -D playwright && npx playwright install chromium
const { chromium } = require('playwright');
const path = require('path');
const BASE = 'http://localhost:4312/';
const out = path.join(__dirname, '..', 'docs', 'images');
const pages = [['index', ''], ['business', 'business.html'], ['works', 'works.html'], ['company', 'company.html'], ['contact', 'contact.html'], ['before-after', 'before-after.html'], ['legacy', 'legacy/index.html']];
(async () => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  // OGP(1200x630)
  let ctx = await browser.newContext({ viewport: { width: 1200, height: 630 } });
  let page = await ctx.newPage();
  await page.goto(BASE + 'tools/ogp.html').catch(() => {});
  await page.screenshot({ path: path.join(__dirname, '..', 'images', 'ogp.png') });
  await ctx.close();
  for (const [name, size, mobile] of [['pc', { width: 1280, height: 800 }, false], ['sp', { width: 390, height: 800 }, true]]) {
    ctx = await browser.newContext({ viewport: size, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile });
    page = await ctx.newPage();
    for (const [n, p] of pages) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
      await page.evaluate(() => { document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('in')); document.querySelectorAll('.story-step').forEach((e) => e.classList.add('on')); });
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(out, `${n}-${name}.png`), fullPage: n !== 'before-after' });
      console.log(`${n}-${name}.png`);
    }
    await ctx.close();
  }
  await browser.close();
})();
