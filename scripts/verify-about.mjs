import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const output = new URL('../artifacts/about/', import.meta.url);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const baseline = process.argv.includes('--baseline');
for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', isMobile: name === 'mobile', hasTouch: name === 'mobile' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(`${name}: ${error.message}`));
  await page.goto('http://localhost:3000/about', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.locator('h1').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelector('.bt-tour-toggle')?.disabled === true);
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  if (!baseline) {
    await page.screenshot({ path: new URL(`${name}-entrance-closed.png`, output).pathname.replace(/^\/(\w:)/, '$1') });
    await page.getByRole('button', { name: /Scroll or tap to enter/ }).click();
    await page.locator('.bt-entrance.is-open').waitFor();
    const drawer = page.getByRole('button', { name: 'Open Rings drawer', exact: true });
    await drawer.scrollIntoViewIfNeeded();
    await drawer.click();
    await page.locator('[data-drawer="rings"].is-open').waitFor();
    await page.locator('.bt-cabinet').screenshot({ path: new URL(`${name}-drawer.png`, output).pathname.replace(/^\/(\w:)/, '$1') });
    await page.getByRole('button', { name: 'Close Rings drawer', exact: true }).click();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-drawer="rings"] .bt-drawer-tray')).visibility === 'hidden');
    console.log(`${name}: first drawer opens, links to its category and fully conceals contents on close`);
    assert.equal(await page.locator('.bt-drawer').count(), 8);
    assert.equal(await page.locator('canvas').count(), 0, 'About must not mount continuous WebGL scenes');
    for (const drawer of await page.locator('.bt-drawer').all()) {
      const id = await drawer.getAttribute('data-drawer');
      const front = drawer.locator('button');
      if (name === 'mobile') await front.tap(); else await front.click();
      await page.waitForFunction(id => document.querySelector(`[data-drawer="${id}"] button`).getAttribute('aria-expanded') === 'true', id);
      assert.equal(await page.locator('.bt-drawer.is-open').count(), 1);
      assert.equal(await drawer.locator('a').getAttribute('href'), `/shop?category=${id}`);
      const images = drawer.locator('.bt-drawer-products img');
      for (const img of await images.all()) {
        await img.evaluate(el => el.decode());
        assert.ok(await img.evaluate(el => el.naturalWidth > 0));
      }
      await front.click();
      await page.waitForFunction(id => getComputedStyle(document.querySelector(`[data-drawer="${id}"] .bt-drawer-tray`)).visibility === 'hidden', id);
    }
    const bracelet = page.locator('[data-drawer="bracelets"] button');
    await bracelet.click();
    await page.locator('.bt-charm-wall').screenshot({ path: new URL(`${name}-charm-wall.png`, output).pathname.replace(/^\/(\w:)/, '$1') });
    await page.locator('.bt-packaging').scrollIntoViewIfNeeded();
    await page.locator('.bt-gift.is-open').waitFor();
    await page.getByRole('button', { name: /Wrap it again/ }).click();
    await page.waitForFunction(() => !document.querySelector('.bt-gift').classList.contains('is-open'));
    await page.getByRole('button', { name: /Unwrap a little joy/ }).click();
    await page.locator('.bt-gift.is-open').waitFor();
    assert.equal(await page.getByRole('link', { name: /SHOP NOW/ }).getAttribute('href'), '/shop');
    await page.locator('.bt-packaging').screenshot({ path: new URL(`${name}-packaging.png`, output).pathname.replace(/^\/(\w:)/, '$1') });
    await page.locator('.bt-story').screenshot({ path: new URL(`${name}-story.png`, output).pathname.replace(/^\/(\w:)/, '$1') });
    console.log(`${name}: all 8 drawers, category links, jewellery images, touch/click and unboxing passed`);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: new URL(`${baseline ? 'before-' : ''}${name}.png`, output).pathname.replace(/^\/(\w:)/, '$1'), fullPage: true });
  console.log(`${name}: title=${await page.title()}, horizontal overflow=${await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)}`);
  await page.close();
  await context.close();
}
if (!baseline) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
  await page.goto('http://localhost:3000/about', { waitUntil: 'domcontentloaded' });
  await page.locator('.bt-cabinet').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-drawer="rings"]').classList.contains('is-open'));
  await page.waitForFunction(() => document.querySelector('[data-drawer="couple-rings"]').classList.contains('is-open'), { timeout: 7000 });
  assert.equal(await page.locator('.bt-drawer.is-open').count(), 1);
  await page.evaluate(() => window.scrollTo(0, 0));
  const before = await page.locator('.bt-drawer.is-open').getAttribute('data-drawer');
  await page.waitForTimeout(4300);
  assert.equal(await page.locator('.bt-drawer.is-open').getAttribute('data-drawer'), before);
  await page.locator('.bt-cabinet').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /Pause the tour/ }).click();
  const paused = await page.locator('.bt-drawer.is-open').getAttribute('data-drawer');
  await page.waitForTimeout(4300);
  assert.equal(await page.locator('.bt-drawer.is-open').getAttribute('data-drawer'), paused);
  console.log('Autoplay: sequential open/close, pause and no offscreen cycling passed');
  await page.close();
}
await browser.close();
console.log(JSON.stringify({ errors }));
if (errors.length) process.exitCode = 1;
