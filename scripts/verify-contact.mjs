import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

const output = path.resolve('artifacts/contact');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844], ['small-mobile', 320, 740], ['tablet', 768, 1024]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', isMobile: width < 700, hasTouch: width < 700 });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(`${name}: ${error.message}`));
    await page.goto('http://localhost:3000/contact', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.getByRole('heading', { name: "Hey, gorgeous. Let's talk." }).waitFor();
    // An actual radio update confirms hydration before screenshots alter caret styles.
    await page.getByRole('radio', { name: 'My order', exact: true }).check();
    await page.getByLabel('Order number', { exact: true }).waitFor();
    await page.getByRole('radio', { name: 'General enquiry', exact: true }).check();
    await page.getByLabel('Order number', { exact: true }).waitFor({ state: 'detached' });
    await page.evaluate(() => document.fonts.ready);
    for (const image of await page.locator('.ct-phone img').all()) await image.evaluate(el => el.decode());
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
    assert.equal(await page.locator('.ht-root, .sr-hanging-tagline').count(), 0);
    assert.equal(await page.locator('canvas').count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${name}: horizontal overflow`);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForFunction(() => window.scrollY === 0);
    await page.screenshot({ path: path.join(output, `${name}.png`), fullPage: true });
    console.log(`${name}: screenshot, responsive layout, product image decoding, native radio controls, no tagline and no canvas passed`);

    if (name === 'desktop' || name === 'mobile') {
      let requests = 0;
      let mode = 'error';
      await page.route('**/api/contact', async route => {
        requests++;
        const data = route.request().postDataJSON();
        assert.equal(data.enquiryType, 'My order');
        assert.equal(data.orderNumber, 'SC-TEST-1234');
        assert.equal(data.honeypot, '');
        await route.fulfill({ status: mode === 'error' ? 503 : 200, contentType: 'application/json', body: JSON.stringify({ message: mode === 'error' ? 'Please try again in a moment.' : 'Message received.' }) });
      });
      await page.getByRole('button', { name: 'Send Message' }).click();
      assert.equal(await page.locator('form.cf').evaluate(el => el.checkValidity()), false);
      assert.equal(requests, 0, 'Empty form must not submit');
      await page.getByLabel('Your name', { exact: true }).fill('Contact layout test');
      await page.getByLabel('Email address', { exact: true }).fill('contact-test@example.com');
      await page.getByRole('radio', { name: 'General enquiry', exact: true }).focus();
      await page.getByRole('radio', { name: 'General enquiry', exact: true }).press('ArrowRight');
      await page.getByLabel('Order number', { exact: true }).fill('SC-TEST-1234');
      await page.getByLabel('Your message', { exact: true }).fill('Local automated form verification. No real message is sent.');
      await page.getByRole('button', { name: 'Send Message' }).click();
      await page.getByRole('alert').filter({ hasText: 'Please try again' }).waitFor();
      assert.equal(await page.getByLabel('Your name', { exact: true }).inputValue(), 'Contact layout test');
      mode = 'success';
      await page.getByRole('button', { name: 'Send Message' }).click();
      await page.getByRole('status').filter({ hasText: 'Message received.' }).waitFor();
      assert.equal(requests, 2);
      console.log(`${name}: required fields, keyboard selection, conditional order number, request payload, error recovery and success passed (mocked submission)`);
    }
    await context.close();
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto('http://localhost:3000/contact', { waitUntil: 'domcontentloaded' });
  await page.locator('.ct-phone').hover();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.ct-phone-receiver')).transform !== 'none');
  console.log('Receiver hover movement passed');
  const response = await page.request.post('http://localhost:3000/api/contact', { data: {} });
  assert.equal(response.status(), 400);
  assert.match((await response.json()).message, /name/);
  console.log('Existing backend validation passed without sending a message');
  for (const route of ['/about', '/shop', '/shop/rose-gold-charm-ring', '/checkout']) {
    await page.goto(`http://localhost:3000${route}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assert.equal(await page.locator('.ht-root, .sr-hanging-tagline').count(), 0, `Unexpected hanging tagline at ${route}`);
  }
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('.sr-hanging-tagline').waitFor({ state: 'attached', timeout: 60000 });
  console.log('Tagline remains on the homepage and is absent on About, Shop, product and checkout');
  await page.close();
} finally {
  await browser.close();
}
console.log(JSON.stringify({ errors }));
assert.deepEqual(errors, []);
