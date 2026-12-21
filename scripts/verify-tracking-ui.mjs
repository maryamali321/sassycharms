import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});const output='artifacts/tracking';await mkdir(output,{recursive:true});const checks=[];
try{
 for(const width of [1440,900,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://localhost:3000/track');await page.getByRole('heading',{name:'Track your order',exact:true}).waitFor();await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'nextjs-portal{display:none!important}'});
  assert.equal(await page.locator('.track-page').evaluate(e=>getComputedStyle(e).display),'grid');assert.equal(await page.locator('canvas,.sr-hanging-tagline').count(),0);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const nav=page.getByRole('link',{name:'Track your order',exact:true});assert.equal(await nav.getAttribute('aria-current'),'page');
  await page.screenshot({path:`${output}/track-${width}.png`,fullPage:true});
  let status='pending';await page.route('**/api/orders/lookup',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({order:{orderNumber:'SC-TRACKTEST',status,total:2499,createdAt:new Date().toISOString()}})}));
  await page.getByLabel('Order number',{exact:true}).fill('SC-TRACKTEST');await page.getByLabel('Phone number',{exact:true}).fill('03000000000');
  for(const current of ['pending','confirmed','processing','shipped','delivered','cancelled']){status=current;await page.getByRole('button',{name:'Track my order',exact:true}).click();await page.locator(`.track-status[data-status="${status}"]`).waitFor();assert.equal(await page.locator('.track-steps').count(),status==='cancelled'?0:1);if(status==='cancelled')assert.ok((await page.getByRole('region',{name:'Order tracking result'}).innerText()).includes("won't be delivered"));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);if(['confirmed','cancelled'].includes(status))await page.screenshot({path:`${output}/${status}-${width}.png`,fullPage:true});}
  await page.unroute('**/api/orders/lookup');await page.route('**/api/orders/lookup',route=>route.fulfill({status:404,contentType:'application/json',body:JSON.stringify({message:'No order found with those details.'})}));await page.getByRole('button',{name:'Track my order',exact:true}).click();await page.locator('.track-error[role=alert]').waitFor();assert.equal(await page.locator('.track-result').count(),0);
  for(const url of ['/shop','/contact','/?category=gifting-studio']){await page.goto('http://localhost:3000'+url);await page.getByRole('link',{name:'Track your order',exact:true}).waitFor();const bounds=await page.locator('.ip-nav,.sc-nav,.sr-nav').evaluateAll(headers=>headers.flatMap(header=>[...header.querySelectorAll('a,button')].filter(e=>e.getClientRects().length).map(e=>({label:e.getAttribute('aria-label')||e.textContent,right:e.getBoundingClientRect().right}))));assert.ok(bounds.every(e=>e.right<=width+1),JSON.stringify({width,url,bounds}));}
  assert.deepEqual(errors,[]);checks.push({width,passed:true});console.log(`PASS ${width}: tracking layout, six statuses, cancellation, not-found and all header variants`);await page.close();
 }await writeFile(`${output}/verification.json`,JSON.stringify({passed:true,lookupResponsesMocked:true,checks},null,2));
}finally{await browser.close();}
