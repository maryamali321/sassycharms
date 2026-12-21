import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const output='artifacts/mobile-typography';await mkdir(output,{recursive:true});const baseline=process.argv.includes('--baseline');const browser=await chromium.launch({headless:true});const routes=[['home','/?category=gifting-studio'],['shop','/shop'],['contact','/contact'],['about','/about'],['cart','/cart'],['checkout','/checkout'],['tracking','/track']];const desktop={};const checks=[];
try{
 for(const width of baseline?[1440]:[1440,390,320]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',isMobile:width<700,hasTouch:width<700});
  await context.addInitScript(()=>localStorage.setItem('saasycharms-cart',JSON.stringify([{productId:'000000000000000000000001',slug:'typography-test',name:'Typography preview item',price:1299,quantity:1,imageUrl:'/logo-sassy.jpg'}])));
  for(const [name,url] of routes){const page=await context.newPage();await page.goto('http://localhost:3000'+url);await page.locator('h1').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'nextjs-portal{display:none!important}'});
   if(width===1440)desktop[name]=await page.evaluate(()=>[...document.querySelectorAll('h1,h2,p,label,button,.ip-nav-link,.sc-nav-link,.sr-nav-link')].filter(e=>e.getClientRects().length).map(e=>{const s=getComputedStyle(e);return [e.tagName,e.className,s.fontSize,s.fontWeight,s.lineHeight];}));
   else{if(name==='cart')await page.locator('.cv-row').first().waitFor();if(name==='checkout')await page.getByLabel('Full name',{exact:true}).waitFor();const audit=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,nav:[...document.querySelectorAll('.ip-nav-link,.sc-nav-link,.sr-nav-link')].filter(e=>e.getClientRects().length).map(e=>({size:parseFloat(getComputedStyle(e).fontSize),right:e.getBoundingClientRect().right})),inputs:[...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]),textarea')].filter(e=>e.getClientRects().length).map(e=>parseFloat(getComputedStyle(e).fontSize))}));assert.equal(audit.overflow,false,`${name} ${width} overflow`);assert.ok(audit.nav.every(n=>n.size>=12&&n.size<=13&&n.right<=width+1),`${name} ${width} navbar`);assert.ok(audit.inputs.every(size=>size>=16),`${name}: inputs must stay 16px for mobile focus`);await page.screenshot({path:`${output}/${name}-${width}.png`,fullPage:name!=='about'});checks.push({name,width,...audit});}
   await page.close();
  }await context.close();console.log(`PASS ${width}: typography and viewport checks`);
 }
 // Closed favourites portals can mount after hydration; compare page typography.
 const pageType=snapshot=>Object.fromEntries(Object.entries(snapshot).map(([name,rows])=>[name,rows.filter(row=>!String(row[1]).startsWith('sc-fav-'))]));
 if(baseline)await writeFile(`${output}/desktop-before.json`,JSON.stringify(desktop));else{assert.deepEqual(pageType(desktop),pageType(JSON.parse(await readFile(`${output}/desktop-before.json`,'utf8'))),'Desktop type changed');await writeFile(`${output}/verification.json`,JSON.stringify({passed:true,desktopUnchanged:true,checks},null,2));}
}finally{await browser.close();}
