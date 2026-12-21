import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import path from 'node:path';

const browser = await chromium.launch({ headless: true });
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    let reference;
    let footerReference;
    for (const route of ['/contact', '/cart', '/about', '/shop', '/shop/rose-gold-charm-ring', '/checkout', '/track', '/']) {
      await page.goto(`http://localhost:3000${route}`, { waitUntil: 'domcontentloaded' });
      await page.locator('header').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const styles = await page.evaluate(() => {
        const header = document.querySelector('.ip-nav, .sc-nav, .sr-nav');
        const link = header.querySelector('.ip-nav-link, .sc-nav-link, .sr-nav-link');
        const logo = header.querySelector('.brand-logo-img, .sr-logo-img');
        const read = (el, keys) => Object.fromEntries(keys.map(key => [key, getComputedStyle(el)[key]]));
        return { header: read(header, ['padding','backgroundColor','minHeight']), link: read(link,['fontSize','fontWeight','color','letterSpacing','display']), logo: read(logo,['width','height','animationName']) };
      });
      if (!reference) reference = styles;
      assert.deepEqual(styles, reference, `${width}px header mismatch on ${route}`);
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('header:first-of-type a')].some(el => el.getBoundingClientRect().right > innerWidth + 1)), false, `Header clipped on ${route}`);
      await page.locator('.ip-nav, .sc-nav, .sr-nav').first().getByRole('link', { name: 'Contact', exact: true }).waitFor({state:'attached'});
      assert.equal(await page.locator('.ip-nav, .sc-nav, .sr-nav').first().getByRole('link', { name: 'Contact', exact: true }).count(), 1, `Contact link missing on ${route} at ${width}`);
      if (route !== '/') {
        assert.equal(await page.locator('.ht-root, .sr-hanging-tagline').count(), 0);
        assert.equal(await page.locator('.footer-inner').count(), 1, `Full footer missing on ${route}`);
        const footer = await page.evaluate(() => {
          const selectors=['.footer-inner','.footer-headline-italic','.footer-col a','.footer-tagline'];
          return selectors.map(selector => { const s=getComputedStyle(document.querySelector(selector)); return [s.color,s.backgroundImage,s.fontFamily,s.fontSize,s.fontWeight,s.borderRadius]; });
        });
        if (!footerReference) footerReference=footer;
        assert.deepEqual(footer,footerReference,`${width}px footer mismatch at ${route}`);
      } else await page.locator('.sr-hanging-tagline').waitFor({ state: 'attached' });
    }
    console.log(`${width}px: matching header styles across 8 routes, matching full footers, homepage-only hanging animation`);
    await page.close();
  }
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  await context.addInitScript(()=>localStorage.setItem('saasycharms-cart',JSON.stringify([{productId:'sample-rose-gold-ring',slug:'rose-gold-charm-ring',name:'Rose Gold Charm Ring',price:1299,quantity:1,imageUrl:'/images/about/products/rings.webp'}])));
  const page=await context.newPage();
  await page.goto('http://localhost:3000/cart',{waitUntil:'domcontentloaded'});
  await page.locator('.cv-shopping-bag.is-visible').waitFor();
  await page.screenshot({path:path.resolve('artifacts/cart/shopping-bag.png')});
  assert.equal(await page.locator('.cv-gift, .cv-gift-control').count(),0);
  console.log('Shopping bag is visible; former gift-box interaction removed');
  await context.close();
} finally { await browser.close(); }
