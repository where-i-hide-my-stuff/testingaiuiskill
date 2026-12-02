// Run: node --test tests/   (uses Playwright library + node:test; role-based locators per the playwright skill)
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
let server, browser, base;

function nextWeekday(target) { // 1=Mon ... 6=Sat, always in the future
  const d = new Date(); d.setDate(d.getDate() + 1);
  while (d.getDay() !== target) d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

test.before(async () => {
  server = http.createServer((req, res) => {
    const f = path.join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
    if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = `http://localhost:${server.address().port}`;
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function fresh(t) { // new context per test = isolation
  const ctx = await browser.newContext();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); // keep tests offline-stable
  await page.goto(base);
  return page;
}

test('shows validation errors on empty submit and focuses first invalid field', async (t) => {
  const page = await fresh(t);
  await page.getByRole('button', { name: 'Request appointment' }).click();
  await page.getByText('Please enter your full name.').waitFor();
  assert.equal(await page.getByLabel('Full name').evaluate(el => el === document.activeElement), true);
  assert.equal(await page.getByLabel('Reason for visit').getAttribute('aria-invalid'), 'true');
});

test('blocks Sunday bookings', async (t) => {
  const page = await fresh(t);
  await page.getByLabel('Full name').fill('Sara Khoury');
  await page.getByLabel('Phone number').fill('+961 70 123 456');
  await page.getByLabel('Reason for visit').selectOption('Vaccination');
  await page.getByLabel('Preferred date').fill(nextWeekday(0));
  await page.getByRole('button', { name: 'Request appointment' }).click();
  await page.getByText(/closed on Sundays/).waitFor();
});

test('valid request shows confirmation and clears form', async (t) => {
  const page = await fresh(t);
  await page.getByLabel('Full name').fill('Sara Khoury');
  await page.getByLabel('Phone number').fill('+961 70 123 456');
  await page.getByLabel('Reason for visit').selectOption('General check-up');
  await page.getByLabel('Preferred date').fill(nextWeekday(2));
  await page.getByRole('button', { name: 'Request appointment' }).click();
  await page.getByRole('status').filter({ hasText: 'Thank you, Sara' }).waitFor();
  assert.equal(await page.getByLabel('Full name').inputValue(), '');
});

test('mobile menu toggles', async (t) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto(base);
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  await page.getByRole('link', { name: 'Services' }).click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
});
