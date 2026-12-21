import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
export async function verifyCouponAnnouncementFlow({browser,context,base,pass}){
 const request=context.request;const ids=[];const code=`PUBLIC-${randomUUID().slice(0,6).toUpperCase()}`;const future=new Date(Date.now()+172800000).toISOString();const payload={code,discountType:'percent',value:10,minOrderAmount:2000,expiresAt:future,active:true,showInBanner:true};const announcement=async()=>{const response=await request.get(`${base}/api/coupons/announcement`);assert.equal(response.status(),200);return (await response.json()).coupon;};
 try{
  assert.equal(await announcement(),null);const create=await request.post(`${base}/api/admin/coupons`,{data:payload});assert.equal(create.status(),201);const coupon=await create.json();ids.push(coupon._id);assert.equal((await announcement()).code,code);assert.equal('_id' in await announcement(),false);
  const privateResponse=await request.post(`${base}/api/admin/coupons`,{data:{...payload,code:`PRIVATE-${randomUUID().slice(0,6).toUpperCase()}`,showInBanner:false}});assert.equal(privateResponse.status(),201);ids.push((await privateResponse.json())._id);assert.equal((await announcement()).code,code);
  await request.patch(`${base}/api/admin/coupons/${coupon._id}`,{data:{active:false}});assert.equal(await announcement(),null);
  await request.patch(`${base}/api/admin/coupons/${coupon._id}`,{data:{active:true,expiresAt:new Date(Date.now()-60000).toISOString()}});assert.equal(await announcement(),null);
  await request.patch(`${base}/api/admin/coupons/${coupon._id}`,{data:{expiresAt:future,showInBanner:false}});assert.equal(await announcement(),null);
  const editor=await context.newPage();await editor.goto(`${base}/studio-access-x7p9/coupons/${coupon._id}/edit`);await editor.getByLabel('Show coupon in website bar',{exact:true}).check();await editor.getByRole('button',{name:'Save Changes',exact:true}).click();await editor.waitForURL('**/studio-access-x7p9/coupons');assert.equal((await announcement()).code,code);await editor.close();
  const output='artifacts/coupon-announcement';await mkdir(output,{recursive:true});
  for(const width of [1440,390,320]){
   const guest=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});const page=await guest.newPage();
   for(const [name,url] of [['home','/?category=gifting-studio'],['shop','/shop'],['contact','/contact'],['tracking','/track']]){
    await page.goto(base+url);const bar=page.getByRole('region',{name:'Current offer',exact:true});await bar.waitFor();await page.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue('--announcement-height'))>0);const nav=page.locator('.ip-nav:visible,.sc-nav:visible,.sr-nav:visible').first();await nav.waitFor();const header=await nav.boundingBox(),banner=await bar.boundingBox();assert.ok(Math.abs(header.y-banner.y-banner.height)<2,`${name} ${width}: banner/navbar gap or overlap`);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    if(name==='shop'){await bar.getByRole('button',{name:`Copy coupon code ${code}`,exact:true}).click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),code);await bar.locator('[role=status]').filter({hasText:'copied'}).waitFor();}
    await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.screenshot({path:`${output}/${name}-${width}.png`});
   }await guest.close();
  }
  await request.patch(`${base}/api/admin/coupons/${coupon._id}`,{data:{showInBanner:false}});assert.equal(await announcement(),null);
  pass('Coupon announcement is opt-in, hides private/inactive/expired codes, supports admin control/copy, and clears every header at mobile/desktop widths');
  await writeFile(`${output}/verification.json`,JSON.stringify({passed:true,liveAtlasModified:false},null,2));
 }finally{for(const id of ids)await request.delete(`${base}/api/admin/coupons/${id}`);}
}
