import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

const base=process.env.VERIFY_BASE_URL||'http://localhost:3000';
const output='artifacts/favourites-layout';await mkdir(output,{recursive:true});
const browser=await chromium.launch();const checks=[];
try{
 for(const width of [1440,1148,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  let coupon={code:'LAYOUT-CHECK',discountType:'fixed',value:600,minOrderAmount:2000,expiresAt:null};
  // Browser-only promotion fixture: no real coupon or database changes.
  await page.route('**/api/coupons/announcement',route=>route.fulfill({json:{coupon}}));
  await page.goto(`${base}/shop?saved=1`);const drawer=page.getByRole('dialog',{name:'Your favourites'});
  await drawer.locator('.sc-fav-title').waitFor();await page.getByRole('region',{name:'Current offer'}).waitFor();
  await page.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue('--announcement-height'))>0);
  async function verify(state){
   await page.evaluate(()=>document.fonts.ready);
   const boxes=await page.evaluate(()=>{const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right};};const button=document.querySelector('.sc-fav-close');const b=button.getBoundingClientRect();return{bar:document.querySelector('.announcement-bar')?rect('.announcement-bar'):null,drawer:rect('.sc-fav-drawer'),head:rect('.sc-fav-head'),foot:rect('.sc-fav-foot'),closeClickable:button.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),overflow:document.documentElement.scrollWidth>innerWidth};});
   assert.ok(Math.abs(boxes.drawer.top-(boxes.bar?.bottom||0))<1,`${width} ${state}: drawer clears announcement`);assert.ok(boxes.head.top>=boxes.drawer.top);assert.ok(boxes.foot.bottom<=900);assert.ok(boxes.closeClickable,`${width} ${state}: close button unobstructed`);assert.equal(boxes.overflow,false);
   await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.screenshot({path:`${output}/${width}-${state}.png`});
   checks.push({width,state,passed:true});
  }
  await verify('coupon');
  const productId=await page.locator('[data-product-id]').first().getAttribute('data-product-id').catch(()=>null);
  if(productId){await page.evaluate(id=>localStorage.setItem('saasycharms-favs',JSON.stringify([id])),productId);await page.reload();await drawer.locator('.sc-fav-item').waitFor();await verify('saved-product');}
  coupon=null;await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.getByRole('region',{name:'Current offer'}).waitFor({state:'detached'});await page.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue('--announcement-height'))===0);await verify('no-coupon');
  await drawer.getByRole('button',{name:'Close',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('.sc-fav-drawer--open'));assert.equal(new URL(page.url()).searchParams.has('saved'),false);
  if(width<768){await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Wishlist',exact:true}).click();}else await page.locator('.sc-nav-fav').click();
  await page.locator('.sc-fav-drawer--open').waitFor();await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.sc-fav-drawer--open'));
  console.log(`PASS ${width}: coupon/no-coupon offsets, accessible close, footer, no overflow and reopen/Escape`);await page.close();
 }
 await writeFile(`${output}/verification.json`,JSON.stringify({base,announcementMocked:true,databaseModified:false,checks},null,2));
}finally{await browser.close();}
