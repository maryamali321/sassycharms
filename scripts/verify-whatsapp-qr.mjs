import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const base=process.env.TEST_BASE_URL || 'http://localhost:3000';
const output=path.resolve('artifacts/contact');
await mkdir(output,{recursive:true});
const original=await readFile('public/images/WhatsAppQRImg.jpeg');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const browser=await chromium.launch({headless:true});
const checks=[];
try {
  for (const [name,width,height] of [['desktop',1440,1000],['mobile',390,844],['small-mobile',320,740],['landscape',844,390]]) {
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<900,isMobile:width<900});
    const page=await context.newPage();
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(`${base}/contact`,{waitUntil:'domcontentloaded'});
    const trigger=page.getByRole('button',{name:'Scan to chat'});
    await trigger.waitFor();
    // Wait for hydration through an actual form interaction.
    await page.getByRole('radio',{name:'My order',exact:true}).check();
    await page.getByLabel('Order number',{exact:true}).waitFor();
    await page.getByRole('radio',{name:'General enquiry',exact:true}).check();
    await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:'instant'});});
    await page.addStyleTag({content:'nextjs-portal {display:none!important}'});
    await page.screenshot({path:path.join(output,`contact-with-qr-${name}.png`),fullPage:true});
    if(width<900) await trigger.tap(); else await trigger.click();
    const dialog=page.getByRole('dialog',{name:'Say hello on WhatsApp'});
    await dialog.waitFor();
    const artwork=dialog.getByAltText('Official Sassy Charms WhatsApp QR code');
    await artwork.evaluate(image=>image.decode());
    const source=await artwork.getAttribute('src');
    const response=await page.request.get(new URL(source,base).href);
    assert.equal(response.status(),200);
    assert.equal(digest(await response.body()),digest(original),'QR image must be the original unmodified file');
    assert.deepEqual(await artwork.evaluate(image=>[image.naturalWidth,image.naturalHeight]),[630,1120]);
    assert.equal(await artwork.evaluate(image=>getComputedStyle(image).objectFit),'contain');
    assert.equal(await dialog.getByRole('link',{name:'Open WhatsApp'}).getAttribute('href'),'https://wa.me/923294019953');
    const bounds=await dialog.boundingBox();assert.ok(bounds.x>=0 && bounds.y>=0 && bounds.x+bounds.width<=width+1 && bounds.y+bounds.height<=height+1,`${name}: dialog outside viewport`);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.screenshot({path:path.join(output,`qr-popup-${name}.png`)});
    await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
    assert.equal(await trigger.evaluate(button=>button===document.activeElement),true,'Focus returns to trigger');
    await trigger.click();await dialog.getByRole('button',{name:'Close QR code'}).click();await dialog.waitFor({state:'hidden'});
    await trigger.click();await page.mouse.click(2,Math.floor(height/2));await dialog.waitFor({state:'hidden'});
    assert.deepEqual(errors,[]);
    checks.push(`${name}: original image, aspect ratio, link, touch/click, Escape, close button, backdrop, focus return and viewport fit`);
    console.log(`PASS ${checks.at(-1)}`);
    await context.close();
  }
  await writeFile(path.join(output,'qr-test-results.json'),JSON.stringify({checks,originalImageVerified:true,phoneCameraScanTested:false},null,2));
} finally {await browser.close();}
