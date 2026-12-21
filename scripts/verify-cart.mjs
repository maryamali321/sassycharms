import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

const output = path.resolve('artifacts/cart');
await mkdir(output, { recursive: true });
const baseline = process.argv.includes('--baseline');
const browser = await chromium.launch({ headless: true });
const fixtures = [
  { productId: '000000000000000000000001', slug: 'rose-gold-charm-ring', name: 'Rose Gold Charm Ring', price: 1299, quantity: 3, imageUrl: '/logo-sassy.jpg' },
  { productId: '000000000000000000000002', slug: 'matching-gold-couple-bands', name: 'Matching Gold Couple Bands', price: 2499, quantity: 1, imageUrl: '/logo-sassy.jpg' },
  { productId: '000000000000000000000003', slug: 'crystal-solitaire-ring', name: 'Crystal Solitaire Ring', price: 1599, quantity: 1, imageUrl: '/logo-sassy.jpg' },
];

async function sharedAppearance(page) {
  return page.evaluate(() => [...document.querySelectorAll('.ip-nav, .ip-nav *, .footer, .footer *')].map(el => {
    const css = getComputedStyle(el);
    const properties = ['color', 'backgroundColor', 'backgroundImage', 'fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'padding', 'margin', 'gap', 'borderRadius', 'animationName', 'animationDuration'];
    return { tag: el.tagName, className: el.className, href: el.getAttribute('href'), src: el.getAttribute('src'), styles: Object.fromEntries(properties.map(key => [key, css[key]])) };
  }));
}

try {
  for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', isMobile: width < 700, hasTouch: width < 700 });
    await context.addInitScript(items => { if (!localStorage.getItem('saasycharms-cart')) localStorage.setItem('saasycharms-cart', JSON.stringify(items)); }, fixtures);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/cart', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('.cv-row').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const img of await page.locator('.cv-section img').all()) await img.evaluate(el => el.decode());
    const appearance = await sharedAppearance(page);
    if (baseline) await writeFile(path.join(output, `${name}-shared-baseline.json`), JSON.stringify(appearance, null, 2));
    else assert.deepEqual(appearance, JSON.parse(await readFile(path.join(output, `${name}-shared-baseline.json`), 'utf8')), `${name}: navbar/footer changed`);
    await page.addStyleTag({ content: 'nextjs-portal { display:none !important; }' });
    await page.screenshot({ path: path.join(output, `${baseline ? 'before-' : ''}${name}.png`), fullPage: true });
    console.log(`${name}: ${baseline ? 'baseline saved' : 'updated shared header/footer captured'}`);
    if (!baseline) {
      assert.equal(await page.locator('.ht-root, .sr-hanging-tagline, canvas').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const first = page.locator('[data-product="000000000000000000000001"]');
      await first.getByRole('button', { name: 'Increase quantity of Rose Gold Charm Ring', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('.cv-summary-total').textContent.includes('9,294'));
      await first.getByRole('button', { name: 'Decrease quantity of Rose Gold Charm Ring', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('.cv-summary-total').textContent.includes('7,995'));
      await page.getByRole('textbox', { name: 'Discount code' }).fill('SAASY10');
      await page.getByRole('button', { name: 'Apply', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'applied' }).waitFor();
      assert.match(await page.locator('.cv-summary-total').innerText(), /7,195/);
      await page.getByRole('textbox', { name: 'Discount code' }).fill('INVALID-CART-TEST');
      await page.getByRole('button', { name: 'Apply', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Invalid' }).waitFor();
      assert.match(await page.locator('.cv-summary-total').innerText(), /7,995/);
      await page.getByRole('button', { name: 'Remove Matching Gold Couple Bands', exact: true }).click();
      assert.equal(await page.locator('.cv-row').count(), 2);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('.cv-row').first().waitFor();
      assert.equal(await page.locator('.cv-row').count(), 2);
      assert.match(await page.locator('.cv-summary-total').innerText(), /5,496/);
      await page.getByRole('link', { name: 'Checkout on WhatsApp', exact: true }).click();
      await page.waitForURL('**/checkout');
      await page.locator('input[name="customerName"]').waitFor();
      assert.equal(await page.locator('select[name="city"]').inputValue(), 'Lahore');
      assert.match(await page.locator('.checkout-summary').innerText(), /Rose Gold Charm Ring/);
      await page.goto('http://localhost:3000/cart', { waitUntil: 'domcontentloaded' });
      await page.locator('.cv-row').first().waitFor();
      await page.getByRole('button', { name: 'Remove Crystal Solitaire Ring', exact: true }).click();
      for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Decrease quantity of Rose Gold Charm Ring', exact: true }).click();
      await page.getByRole('heading', { name: 'Your bag is waiting.' }).waitFor();
      assert.equal(await page.getByRole('link', { name: /Explore the collection/ }).getAttribute('href'), '/shop');
      console.log(`${name}: quantities, totals, real coupon validation, removal, persistence, checkout handoff and empty state passed`);
    }
    await context.close();
  }
  if (!baseline) {
    const context = await browser.newContext();
    await context.addInitScript(items => localStorage.setItem('saasycharms-cart', JSON.stringify(items)), fixtures);
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror', error=>errors.push(error.message));
    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({width,height:1000});
      await page.goto('http://localhost:3000/cart',{waitUntil:'domcontentloaded'});
      await page.locator('.cv-row').first().waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Overflow at ${width}`);
      assert.equal(await page.locator('.cv-items').evaluate(el=>getComputedStyle(el).borderImageSource),'none');
      assert.equal(await page.locator('.cv-gift, .cv-gift-control').count(),0);
      assert.equal(await page.locator('.ht-root, .sr-hanging-tagline, canvas').count(),0);
      const section=await page.locator('.cv-section').evaluate(el=>getComputedStyle(el).backgroundImage);
      assert.equal(/velvet|texture/.test(section),false);
      if(width<700) await page.locator('.cv-summary').scrollIntoViewIfNeeded();
      await page.addStyleTag({content:'nextjs-portal{display:none!important;}'});
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.screenshot({path:path.join(output,`viewport-${width}.png`),fullPage:true});
    }
    await page.locator('.cv-shopping-bag.is-visible').waitFor();
    assert.equal(await page.locator('.cv-shopping-bag img').evaluate(el=>getComputedStyle(el).animationPlayState),'running');
    await page.getByRole('button',{name:'Remove Matching Gold Couple Bands',exact:true}).click();
    await page.locator('[data-product="000000000000000000000002"]').waitFor({state:'detached'});
    assert.equal(await page.locator('.cv-row').count(),2);
    console.log('320/768/1024/1440px: no overflow, no tray textures; live remove animation and bag floating passed');
    assert.deepEqual(errors,[]);
    await context.close();
  }
} finally { await browser.close(); }
