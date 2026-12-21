// Captures the README screenshots from the running app with its built-in sample data.
// Usage: npm run screenshots
const path = require('node:path');
const { chromium } = require('playwright');
const { createServer } = require('../tests/server.js');

const OUT = path.join(__dirname, '..', 'docs', 'screenshots');

(async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();

  async function page(lang, viewport, scale = 2) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: scale, reducedMotion: 'reduce' });
    await context.addInitScript((l) => localStorage.setItem('masar_lang', l), lang);
    const p = await context.newPage();
    await p.goto(base);
    await p.click('#emptyDemo');
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.addStyleTag({ content: '.toast{display:none!important}' });
    return p;
  }
  const shot = async (p, name, opts = {}) => {
    await p.waitForTimeout(250);
    return p.screenshot({ path: path.join(OUT, name), ...opts });
  };

  for (const lang of ['ar', 'en']) {
    const p = await page(lang, { width: 1440, height: 900 });
    await shot(p, `dashboard-${lang}.png`);
    await p.click('[data-view=jobs]');
    await p.locator('#jobsView').evaluate((el) => el.scrollIntoView());
    await shot(p, `opportunities-${lang}.png`);
    const boxes = p.locator('#jobsTable table [data-check]');
    for (const i of [0, 1, 2]) await boxes.nth(i).check();
    await p.click('#compareBtn');
    await shot(p, `compare-${lang}.png`);
    await p.keyboard.press('Escape');
    await p.click('#jobsTable table [data-edit]');
    await shot(p, `form-${lang}.png`);
    await p.context().close();
  }
  const m = await page('ar', { width: 390, height: 844 }, 3);
  await shot(m, 'mobile-ar.png');
  await m.click('[data-view=jobs]');
  await m.locator('#jobsTable').evaluate((el) => el.scrollIntoView());
  await shot(m, 'mobile-opportunities-ar.png');
  await m.context().close();

  await browser.close();
  server.close();
  console.log('Screenshots saved to', OUT);
})();
