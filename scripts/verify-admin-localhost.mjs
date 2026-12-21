import nextEnv from '@next/env';
import { chromium } from 'playwright';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

nextEnv.loadEnvConfig(process.cwd());
const base=process.env.TEST_BASE_URL || 'http://localhost:3000';
if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))throw new Error('Use this verification helper only on localhost.');
if(!process.env.ADMIN_PASSWORD)throw new Error('Set ADMIN_PASSWORD in .env.local.');
const output=path.resolve('artifacts/admin');await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const login=await context.request.post(`${base}/api/admin/login`,{data:{password:process.env.ADMIN_PASSWORD}});assert.equal(login.status(),200,'Admin login failed.');
 const status={};
 for(const provider of ['database','images','email']) {
   const response=await context.request.post(`${base}/api/admin/connections`,{data:{provider}});const data=await response.json();status[provider]=data.status || 'failed';console.log(`${provider}: ${status[provider]}`);
 }
 // Upload only when configured; keep a receipt to avoid creating duplicate verification assets.
 if(status.images==='connected'){
   const receiptPath=path.resolve('.cache/cloudinary-verification.json');let previous;try{previous=JSON.parse(await readFile(receiptPath,'utf8'));}catch{}
   if(previous?.verified)status.imageUpload='previously verified';
   else {
     const photo=await readFile('public/images/about/products/rings.webp');
     const response=await context.request.post(`${base}/api/admin/upload`,{multipart:{file:{name:'sassy-charms-verification.webp',mimeType:'image/webp',buffer:photo}}});const data=await response.json();
     if(response.ok() && typeof data.url==='string' && data.url.startsWith('https://res.cloudinary.com/')){
       const asset=await context.request.get(data.url);assert.equal(asset.status(),200);assert.ok(asset.headers()['content-type'].startsWith('image/'));await mkdir(path.dirname(receiptPath),{recursive:true});await writeFile(receiptPath,JSON.stringify({verified:true,time:new Date().toISOString(),url:data.url},null,2));status.imageUpload='verified';
     }else status.imageUpload='failed';
   }
 }else status.imageUpload='not configured';
 const page=await context.newPage();
 await page.goto(`${base}/studio-access-x7p9`);await page.getByRole('heading',{name:'Your boutique, at a glance.'}).waitFor();
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){await page.setViewportSize({width,height});await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({left:0,top:0,behavior:'instant'});});await page.addStyleTag({content:'nextjs-portal{display:none!important}'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:path.join(output,`live-dashboard-${name}.png`),fullPage:true});}
 await page.goto(`${base}/studio-access-x7p9/connections`);await page.getByRole('heading',{name:'Store connections'}).waitFor();
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){await page.setViewportSize({width,height});await page.evaluate(()=>window.scrollTo({left:0,top:0,behavior:'instant'}));await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.screenshot({path:path.join(output,`live-connections-${name}.png`),fullPage:true});}
 await page.goto(`${base}/studio-access-x7p9/gifting`);await page.getByRole('heading',{name:'Gifting Studio',exact:true}).waitFor();
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){await page.setViewportSize({width,height});await page.evaluate(()=>window.scrollTo({left:0,top:0,behavior:'instant'}));await page.addStyleTag({content:'nextjs-portal{display:none!important}'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:path.join(output,`live-gifting-${name}.png`),fullPage:true});}
 if(status.database==='failed'){
   await page.goto(`${base}/studio-access-x7p9/products`);await page.getByRole('heading',{name:'We couldn’t load this data.'}).waitFor();
   await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.screenshot({path:path.join(output,'live-database-unavailable-mobile.png'),fullPage:true});
   const retried=page.waitForResponse(response=>new URL(response.url()).pathname==='/studio-access-x7p9/products');
   await page.getByRole('button',{name:'Try again',exact:true}).click();await retried;
   await page.getByRole('heading',{name:'We couldn’t load this data.'}).waitFor();status.errorRecovery='verified';
 }
 await writeFile(path.join(output,'live-integrations.json'),JSON.stringify({checkedAt:new Date().toISOString(),...status},null,2));
 console.log('Authenticated localhost admin screenshots captured. No database records were modified.');
}finally{await browser.close();}
