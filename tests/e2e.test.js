// Browser tests: run with `npm run test:e2e` (needs Playwright and Chromium).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { createServer } = require('./server.js');

// Submit the form directly so a datalist popup can never swallow the click.
const submitForm = (page) => page.locator('#jobForm').evaluate((f) => f.requestSubmit());
const kpiIs = (page, value) => page.waitForFunction((v) => document.getElementById('kpiAll').textContent === v, value);

let server, browser, base;

test.before(async () => {
  server = createServer();
  await new Promise((r) => server.listen(0, r));
  base = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch();
});
test.after(async () => {
  await browser?.close();
  server?.close();
});

async function open(path = '') {
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto(base + path);
  return { page, errors, context };
}

test('loads with no errors and shows the empty state', async () => {
  const { page, errors, context } = await open();
  assert.equal(await page.getAttribute('html', 'dir'), 'rtl');
  assert.equal(await page.textContent('#kpiAll'), '٠');
  assert.ok(await page.isVisible('#emptyDemo'));
  assert.deepEqual(errors, []);
  await context.close();
});

test('adding a relevant job updates KPIs, table and survives reload', async () => {
  const { page, errors, context } = await open();
  await page.click('#addBtn');
  await page.fill('#company', 'جهة اختبار');
  await page.fill('#title', 'Data Analyst');
  await page.locator('#match_powerbi').fill('5');
  await page.locator('#match_sql').fill('5');
  assert.equal(await page.textContent('#previewMatch'), '٣٥%');
  await submitForm(page);
  await kpiIs(page, '١');
  assert.match(await page.textContent('#jobsTable'), /جهة اختبار/);
  await page.reload();
  await kpiIs(page, '١');
  assert.deepEqual(errors, []);
  await context.close();
});

test('an unrelated job goes to the excluded list with its reason', async () => {
  const { page, context } = await open();
  await page.click('#addBtn');
  await page.fill('#company', 'متجر');
  await page.fill('#title', 'Cashier');
  await submitForm(page);
  await page.waitForSelector('#excludedView:not(.hidden)');
  assert.ok(await page.isVisible('#excludedView'));
  assert.match(await page.textContent('#excludedTable'), /لم يثبت الارتباط المباشر/);
  assert.equal(await page.textContent('#kpiAll'), '٠');
  await context.close();
});

test('sample data, filters, deadline filter, search and comparison', async () => {
  const { page, context } = await open('#jobs');
  assert.ok(await page.isVisible('#jobsView'));
  await page.click('[data-view=dashboard]');
  await page.click('#emptyDemo');
  assert.equal(await page.textContent('#kpiAll'), '٨');
  assert.equal(await page.locator('.tl-item').count(), 6);
  await page.click('[data-view=jobs]');
  assert.equal(await page.evaluate(() => location.hash), '#jobs');
  await page.selectOption('#filterCity', 'الرياض');
  assert.match(await page.textContent('#resultCount'), /^٢ /);
  await page.click('#clearFilters');
  await page.selectOption('#filterDeadline', 'expired');
  assert.match(await page.textContent('#resultCount'), /^١ /);
  await page.selectOption('#filterDeadline', '');
  await page.fill('#search', 'Python');
  assert.match(await page.textContent('#resultCount'), /^١ /);
  await page.click('#clearFilters');
  const boxes = page.locator('#jobsTable table [data-check]');
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.click('#compareBtn');
  assert.equal(await page.locator('.compare-col').count(), 2);
  await page.keyboard.press('Escape');
  assert.ok(!(await page.isVisible('#compareModal')));
  await page.click('#clearDemoBtn');
  assert.equal(await page.textContent('#kpiAll'), '٠');
  await context.close();
});

test('English mode switches to LTR and translates the interface', async () => {
  const { page, errors, context } = await open();
  await page.click('#emptyDemo');
  await page.click('#langBtn');
  assert.equal(await page.getAttribute('html', 'dir'), 'ltr');
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.textContent('#pageTitle'), 'Job Opportunity Dashboard');
  assert.equal(await page.textContent('#kpiAll'), '8');
  const leftovers = await page.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const out = [];
    while (w.nextNode()) {
      const v = w.currentNode.nodeValue.trim();
      if (v && /[\u0600-\u06FF]/.test(v) && w.currentNode.parentElement.offsetParent !== null) out.push(v);
    }
    return out;
  });
  // Only the logo letter and the "switch to Arabic" button stay in Arabic.
  assert.deepEqual(leftovers.sort(), ['العربية', 'م'].sort());
  await page.click('[data-view=jobs]');
  await page.fill('#search', 'riyadh');
  assert.equal(await page.textContent('#resultCount'), '2 of 8 opportunities');
  await page.reload();
  assert.equal(await page.getAttribute('html', 'dir'), 'ltr');
  await page.click('#langBtn');
  assert.equal(await page.getAttribute('html', 'dir'), 'rtl');
  assert.equal(await page.textContent('#pageTitle'), 'الفرص الوظيفية');
  assert.deepEqual(errors, []);
  await context.close();
});

test('CSV export and JSON backup round-trip', async () => {
  const { page, context } = await open();
  await page.click('#emptyDemo');
  const [csvDl] = await Promise.all([
    page.waitForEvent('download'),
    page.click('[data-view=jobs]').then(() => page.click('#exportCsvBtn')),
  ]);
  const csv = fs.readFileSync(await csvDl.path(), 'utf8');
  assert.ok(csv.startsWith('\uFEFF'));
  assert.equal(csv.trim().split('\r\n').length, 10);
  const [jsonDl] = await Promise.all([page.waitForEvent('download'), page.click('#exportJsonBtn')]);
  const backupPath = await jsonDl.path();
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  assert.equal(backup.jobs.length, 9);

  const fresh = await open();
  await fresh.page.click('[data-view=jobs]');
  await fresh.page.setInputFiles('#importFile', {
    name: 'b.json',
    mimeType: 'application/json',
    buffer: fs.readFileSync(backupPath),
  });
  await fresh.page.waitForFunction(() => document.getElementById('kpiAll').textContent === '٨');
  // Importing the same file again adds nothing.
  await fresh.page.setInputFiles('#importFile', {
    name: 'b.json',
    mimeType: 'application/json',
    buffer: fs.readFileSync(backupPath),
  });
  await fresh.page.waitForTimeout(200);
  assert.match(await fresh.page.textContent('#toast'), /٠ سجل جديد/);
  await fresh.context.close();
  await context.close();
});

test('mobile layout shows cards instead of the table', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(base);
  await page.click('#emptyDemo');
  assert.ok(await page.locator('#topJobs .mobile-cards').isVisible());
  assert.ok(!(await page.locator('#topJobs .table-container').isVisible()));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, 'no horizontal scroll, got ' + overflow);
  await context.close();
});
