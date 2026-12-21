import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});const results=[];const output='artifacts/readability';await mkdir(output,{recursive:true});
try{
 for(const width of [1440,390,320]){
  const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},reducedMotion:'reduce'});
  for(const [name,url] of [['home','/?category=gifting-studio'],['explore','/shop'],['contact','/contact'],['about','/about'],['cart','/cart'],['checkout','/checkout'],['track','/track']]){
   const page=await context.newPage();await page.goto('http://localhost:3000'+url,{waitUntil:'domcontentloaded'});await page.locator('h1').first().waitFor({timeout:60000});await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'nextjs-portal{display:none!important}'});
   const audit=await page.evaluate(()=>{const nav=[...document.querySelectorAll('.ip-nav-link,.sc-nav-link,.sr-nav-link')].filter(e=>e.getClientRects().length);return {overflow:document.documentElement.scrollWidth>innerWidth,nav:nav.map(e=>({text:e.textContent,size:parseFloat(getComputedStyle(e).fontSize),right:e.getBoundingClientRect().right})),bodySize:parseFloat(getComputedStyle(document.body).fontSize)};});
   assert.equal(audit.overflow,false,`${name} ${width}: horizontal overflow`);for(const link of audit.nav){assert.ok(link.size>=(width<768?12:14),`${name}: navigation too small`);assert.ok(link.right<=width+1,`${name} ${width}: navigation clipped`);}results.push({name,width,...audit});
   if(width!==320)await page.screenshot({path:`${output}/${name}-${width}.png`,fullPage:name!=='about'});
   if(name==='explore'){
    const productUrl=await page.locator('.se-image-link').first().getAttribute('href');
    await page.locator('.sc-card-add-btn').first().click();
    await page.goto('http://localhost:3000'+productUrl);await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Product ${width}: overflow`);
    if(width!==320)await page.screenshot({path:`${output}/product-${width}.png`,fullPage:true});
   }
   console.log(`PASS ${name} ${width}`);await page.close();
  }await context.close();
 }await writeFile(`${output}/verification.json`,JSON.stringify({passed:true,results},null,2));
}finally{await browser.close();}
