import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { MongoClient, ObjectId } from 'mongodb';
import { chromium } from 'playwright';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { verifyAdminFlow } from './verify-admin-flow.mjs';
import { verifyGiftingFlow } from './verify-gifting-flow.mjs';
import {verifyCouponAnnouncementFlow} from './verify-coupon-announcement-flow.mjs';
import {verifyReviewsMobileFlow} from './verify-reviews-mobile-flow.mjs';
import {verifyDiscountRules} from './verify-discount-rules.mjs';
import {verifyStudioAccess} from './verify-studio-access.mjs';

const output=path.resolve('artifacts/commerce');await mkdir(output,{recursive:true});
const checks=[];const pass=name=>{checks.push(name);console.log(`PASS ${name}`);};
const base='http://localhost:3102';
let repl,client,browser,server;let serverLogs='';
const mail=[];
const smtp=createServer(socket=>{
 socket.write('220 localhost ESMTP integration test\r\n');let buffer='',dataMode=false,current='';
 socket.on('data',chunk=>{
  buffer+=chunk.toString();let index;
  while((index=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,index);buffer=buffer.slice(index+2);
   if(dataMode){if(line==='.') {mail.push(current);current='';dataMode=false;socket.write('250 Message accepted\r\n');}else current+=line+'\n';continue;}
   if(/^EHLO|^HELO/.test(line))socket.write('250-localhost\r\n250-AUTH PLAIN LOGIN\r\n250 SIZE 1000000\r\n');
   else if(/^AUTH/.test(line))socket.write('235 Authentication successful\r\n');
   else if(/^DATA/.test(line)){dataMode=true;socket.write('354 End with dot\r\n');}
   else if(/^QUIT/.test(line)){socket.end('221 Bye\r\n');}
   else socket.write('250 OK\r\n');
  }
 });
});

try{
 await new Promise(resolve=>smtp.listen(0,'127.0.0.1',resolve));
 const systemBinary=path.resolve('.cache/mongodb/mongod.exe');let hasBinary=true;try{await access(systemBinary);}catch{hasBinary=false;}
 repl=await MongoMemoryReplSet.create({binary:hasBinary?{systemBinary}:{downloadDir:path.resolve('.cache/mongodb')},replSet:{count:1}});
 const uri=repl.getUri();client=await new MongoClient(uri).connect();const db=client.db('commerce_integration');
 const ringId=new ObjectId(),variantId=new ObjectId(),raceId=new ObjectId();
 await db.collection('products').insertMany([
  {_id:ringId,name:'Integration Charm Ring',slug:'integration-charm-ring',category:'rings',price:1500,rating:5,imageUrl:'/images/about/products/rings.webp',stockQuantity:30},
  {_id:variantId,name:'Integration Size Ring',slug:'integration-size-ring',category:'rings',price:2000,rating:5,imageUrl:'/images/about/products/couple-rings.webp',stockQuantity:5,variants:[{id:'size-7',label:'Gold',size:'7',price:2100,stockQuantity:5}]},
  {_id:raceId,name:'Last Stock Ring',slug:'last-stock-ring',category:'rings',price:1000,rating:5,imageUrl:'/images/about/products/rings.webp',stockQuantity:2},
 ]);
 await db.collection('coupons').insertOne({code:'SAASY10',discountType:'percent',value:10,active:true});
 const adminPassword=`test-${randomUUID()}`;
 server=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','-p','3102'],{cwd:process.cwd(),windowsHide:true,env:{...process.env,SC_TEST_RUN:'1',MONGODB_URI:uri,MONGODB_DB:'commerce_integration',ADMIN_PASSWORD:adminPassword,EMAIL_PROVIDER:'smtp',SMTP_HOST:'127.0.0.1',SMTP_PORT:String(smtp.address().port),SMTP_USER:'local-test@example.invalid',SMTP_PASSWORD:'local-only',EMAIL_FROM:'Sassy Charms <sassycharms12@gmail.com>',CLOUDINARY_CLOUD_NAME:'',CLOUDINARY_API_KEY:'',CLOUDINARY_API_SECRET:'',DELIVERY_CHARGE_PKR:'',SITE_URL:base,NEXT_PUBLIC_SITE_URL:base}});
 for(const stream of [server.stdout,server.stderr])stream.on('data',chunk=>{serverLogs=(serverLogs+chunk).slice(-20000);});
 let ready=false;for(let i=0;i<120;i++){try{const response=await fetch(`${base}/api/contact`,{method:'GET'});if(response.status===405){ready=true;break;}}catch{}await new Promise(resolve=>setTimeout(resolve,500));}
 assert.ok(ready,'Isolated localhost server failed to start');
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext();const request=context.request;
 await verifyStudioAccess({browser,base,adminPassword,pass});
 const payload={customerName:'Local Test Customer',email:'test@example.com',phone:'03294019953',address:'House 1, Test Street, Lahore',area:'Johar Town',city:'Lahore',notes:'Automated localhost test only',items:[{productId:String(ringId),quantity:2}],couponCode:'SAASY10',total:1};
 const post=(body,key=randomUUID(),req=request)=>req.post(`${base}/api/orders`,{headers:{'Idempotency-Key':key},data:body});
 for(const patch of [{phone:'123'},{city:'Karachi'},{area:''},{items:[{productId:String(ringId),quantity:-1}]},{items:[{productId:String(ringId),quantity:1.2}]}]){
  const response=await post({...payload,...patch});assert.ok([400,422].includes(response.status()));
 }
 assert.equal(await db.collection('orders').countDocuments(),0);pass('Customer/phone/area/Lahore/quantity validation rejects without saving');
 const key=randomUUID();const saved=await post(payload,key);assert.equal(saved.status(),201,await saved.text());const result=await saved.json();
 let order=await db.collection('orders').findOne({orderNumber:result.orderNumber});
 assert.equal(order.subtotal,3000);assert.equal(order.discountAmount,300);assert.equal(order.total,2700);assert.equal(order.deliveryCharge,null);assert.equal(order.status,'pending');assert.equal(order.paymentStatus,'unpaid');assert.equal((await db.collection('products').findOne({_id:ringId})).stockQuantity,28);
 pass('Actual MongoDB transaction saves Pending/Unpaid order, server prices and discount, and deducts stock');
 const repeats=await Promise.all([post(payload,key),post(payload,key)]);for(const repeat of repeats)assert.equal((await repeat.json()).orderNumber,result.orderNumber);
 assert.equal(await db.collection('orders').countDocuments(),1);assert.equal((await db.collection('products').findOne({_id:ringId})).stockQuantity,28);
 assert.equal((await post({...payload,area:'Changed area'},key)).status(),409);pass('Repeated/retried requests create one order and one stock deduction; changed payload rejected');
 const concurrentKey=randomUUID();const concurrent=await Promise.all([post(payload,concurrentKey),post(payload,concurrentKey)]);const concurrentNumbers=await Promise.all(concurrent.map(async r=>(await r.json()).orderNumber));assert.equal(new Set(concurrentNumbers).size,1);assert.ok(concurrentNumbers[0]);
 assert.equal((await db.collection('products').findOne({_id:ringId})).stockQuantity,26);pass('Concurrent same-key requests remain idempotent');
 const stockRace=await Promise.all([post({...payload,couponCode:'',items:[{productId:String(raceId),quantity:2}]}),post({...payload,couponCode:'',items:[{productId:String(raceId),quantity:2}]})]);assert.deepEqual(stockRace.map(r=>r.status()).sort(),[201,409]);assert.equal((await db.collection('products').findOne({_id:raceId})).stockQuantity,0);pass('Concurrent checkout cannot oversell stock');
 const beforeInvalid=await db.collection('orders').countDocuments();const beforeStock=(await db.collection('products').findOne({_id:ringId})).stockQuantity;
 assert.equal((await post({...payload,couponCode:'INVALID'})).status(),400);assert.equal((await db.collection('products').findOne({_id:ringId})).stockQuantity,beforeStock);assert.equal(await db.collection('orders').countDocuments(),beforeInvalid);pass('Failed coupon validation rolls back all stock changes');
 assert.equal((await post({...payload,couponCode:'',items:[{productId:String(variantId),quantity:1}]})).status(),422);
 const variantResponse=await post({...payload,couponCode:'',items:[{productId:String(variantId),quantity:1,variantId:'size-7'}]});assert.equal(variantResponse.status(),201);const variantResult=await variantResponse.json();const variantOrder=await db.collection('orders').findOne({orderNumber:variantResult.orderNumber});assert.equal(variantOrder.items[0].size,'7');assert.equal(variantOrder.total,2100);pass('Variants and selected size are validated, priced and saved');
 const stranger=await browser.newContext();assert.equal((await stranger.request.get(`${base}${result.successUrl}`)).status(),404);
 assert.equal((await stranger.request.get(`${base}/api/admin/orders`)).status(),401);
 assert.equal((await stranger.request.patch(`${base}/api/admin/orders/${order._id}`,{data:{status:'delivered'}})).status(),401);pass('Receipt privacy and unauthorized admin access are protected');
 const track=await request.post(`${base}/api/orders/lookup`,{data:{orderNumber:result.orderNumber,phone:'+92 329 4019953'}});assert.equal(track.status(),200);const tracked=(await track.json()).order;assert.equal(tracked.address,undefined);assert.equal(tracked.receiptToken,undefined);assert.equal(tracked.phone,undefined);pass('Tracking validates phone and exposes no private address or access tokens');
 assert.equal((await request.post(`${base}/api/admin/login`,{data:{password:adminPassword}})).status(),200);
 const adminList=await request.get(`${base}/api/admin/orders`);assert.equal(adminList.status(),200);assert.ok((await adminList.json()).orders.some(o=>o.orderNumber===result.orderNumber));
 const detail=await request.get(`${base}/api/admin/orders/${order._id}`);assert.equal((await detail.json()).receiptToken,undefined);
 assert.equal((await request.patch(`${base}/api/admin/orders/${order._id}`,{data:{paymentStatus:'paid'}})).status(),200);
 assert.equal((await request.patch(`${base}/api/admin/orders/${order._id}`,{data:{status:'confirmed'}})).status(),200);
 assert.equal((await request.patch(`${base}/api/admin/orders/${order._id}`,{data:{status:'processing'}})).status(),200);
 const cancel=()=>request.patch(`${base}/api/admin/orders/${order._id}`,{data:{status:'cancelled'}});assert.equal((await cancel()).status(),200);assert.equal((await cancel()).status(),200);
 assert.equal((await db.collection('products').findOne({_id:ringId})).stockQuantity,beforeStock+2);assert.equal((await request.patch(`${base}/api/admin/orders/${order._id}`,{data:{status:'confirmed'}})).status(),409);pass('Admin visibility, payment/status updates, cancellation and one-time stock restoration');
 const contactBody={name:'Local Test',email:'local-test@example.invalid',enquiryType:'General enquiry',message:'Automated local SMTP integration check.',honeypot:''};
 await verifyDiscountRules({browser,context,db,base,pass});
 const sent=await request.post(`${base}/api/contact`,{data:contactBody});assert.equal(sent.status(),200,await sent.text());assert.equal(mail.length,1);assert.ok(mail[0].includes('sassycharms12@gmail.com'));pass('Contact submission accepted by isolated SMTP server, addressed to official Gmail');
 const bagPage=await context.newPage();
 await bagPage.goto(`${base}/shop/integration-charm-ring`);
 await bagPage.getByRole('button',{name:'Add to Bag',exact:true}).click();
 await bagPage.goto(`${base}/cart`);await bagPage.locator('.cv-row').waitFor();
 await bagPage.getByRole('button',{name:'Increase quantity of Integration Charm Ring',exact:true}).click();
 await bagPage.waitForFunction(()=>document.querySelector('.cv-summary-total')?.textContent.includes('3,000'));
 await bagPage.getByRole('textbox',{name:'Discount code'}).fill('SAASY10');await bagPage.getByRole('button',{name:'Apply',exact:true}).click();
 await bagPage.getByRole('status').filter({hasText:'applied'}).waitFor();assert.match(await bagPage.locator('.cv-summary-total').innerText(),/2,700/);
 await bagPage.getByRole('button',{name:'Decrease quantity of Integration Charm Ring',exact:true}).click();
 await bagPage.getByRole('status').filter({hasText:'Reapply'}).waitFor();assert.match(await bagPage.locator('.cv-summary-total').innerText(),/1,500/);
 await bagPage.getByRole('button',{name:'Remove Integration Charm Ring',exact:true}).click();await bagPage.getByRole('heading',{name:'Your bag is waiting.'}).waitFor();
 await bagPage.goto(`${base}/shop/integration-size-ring`);await bagPage.getByRole('combobox',{name:'Size or variant'}).selectOption('size-7');await bagPage.getByRole('button',{name:'Add to Bag',exact:true}).click();
 await bagPage.goto(`${base}/cart`);await bagPage.locator('.cv-row').waitFor();assert.match(await bagPage.locator('.cv-row').innerText(),/Gold · 7/);assert.match(await bagPage.locator('.cv-row').innerText(),/2,100/);
 await bagPage.getByRole('button',{name:'Remove Integration Size Ring',exact:true}).click();await bagPage.getByRole('heading',{name:'Your bag is waiting.'}).waitFor();
 await bagPage.waitForFunction(()=>JSON.parse(localStorage.getItem('saasycharms-cart')).length===0);await bagPage.close();
 pass('Real product add-to-bag, variant selection, cart quantity changes, coupon validation/invalidation, remove and empty state');
 const page=await context.newPage();const pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));
 const fixture=[{productId:String(ringId),slug:'integration-charm-ring',name:'Integration Charm Ring',quantity:1,price:1500,imageUrl:'/images/about/products/rings.webp'}];
 await page.goto(base);await page.evaluate(items=>localStorage.setItem('saasycharms-cart',JSON.stringify(items)),fixture);
 await page.goto(`${base}/cart`);await page.getByRole('link',{name:'Proceed to Checkout',exact:true}).click();await page.waitForURL('**/checkout');
 await page.getByLabel('Full name',{exact:true}).fill('Browser Test Customer');await page.getByLabel('Email address',{exact:true}).fill('test@example.com');await page.getByLabel('Phone number',{exact:true}).fill('03294019953');await page.getByLabel('Complete delivery address',{exact:true}).fill('House 2, Test Street Lahore');await page.getByLabel('Area or locality',{exact:true}).fill('Model Town');
 for(const [label,width,height] of [['desktop',1440,1000],['mobile',390,844]]){await page.setViewportSize({width,height});await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:'instant'});});await page.screenshot({path:path.join(output,`checkout-${label}.png`),fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
 await page.getByRole('button',{name:'Place Order',exact:true}).click();await page.waitForURL('**/order-success/**');await page.getByRole('heading',{name:"It's yours, bestie!"}).waitFor();
 const successUrl=page.url();const count=await db.collection('orders').countDocuments();await page.reload();assert.equal(await db.collection('orders').countDocuments(),count);assert.ok(page.url().includes('/order-success/'));assert.ok((await page.getByRole('link',{name:/Message us on WhatsApp/}).getAttribute('href')).startsWith('https://wa.me/923294019953?text='));
 for(const [label,width,height] of [['desktop',1440,1000],['mobile',390,844]]){await page.setViewportSize({width,height});await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:path.join(output,`success-${label}.png`),fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
 assert.equal(page.url(),successUrl);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('saasycharms-cart'))),[]);pass('Browser checkout saves order, clears cart only on success, private receipt refresh is safe and WhatsApp stays optional');
 await page.goto(`${base}/studio-access-x7p9/orders`);await page.getByRole('heading',{name:'Orders',exact:true}).waitFor();assert.ok((await page.locator('body').innerText()).includes('Browser Test Customer'));await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:path.join(output,'admin-orders.png'),fullPage:true});
 await page.goto(`${base}/contact`);assert.equal(await page.locator(`a[href="https://www.instagram.com/sassycharms__/"]`).count()>0,true);assert.equal(await page.locator(`a[href="https://www.facebook.com/share/1JodXPoTTa/"]`).count(),1);assert.equal(await page.locator(`a[href="https://www.tiktok.com/@sassycharms8"]`).count(),1);assert.equal(await page.locator('.ht-root,.sr-hanging-tagline').count(),0);pass('Official business links and homepage-only tagline preserved');
 const failurePage=await context.newPage();
 // Seed before React hydration; changing storage behind a mounted provider is not a cart action.
 await failurePage.addInitScript(items=>localStorage.setItem('saasycharms-cart',JSON.stringify(items)),fixture);
 await failurePage.route('**/api/orders',route=>route.abort('connectionfailed'));await failurePage.goto(`${base}/checkout`);await failurePage.getByLabel('Full name',{exact:true}).fill('Network Test');await page.getByLabel('Email address',{exact:true}).fill('test@example.com');await failurePage.getByLabel('Email address',{exact:true}).fill('test@example.com');await failurePage.getByLabel('Phone number',{exact:true}).fill('03294019953');await failurePage.getByLabel('Complete delivery address',{exact:true}).fill('House 3, Test Street Lahore');await failurePage.getByLabel('Area or locality',{exact:true}).fill('Model Town');await failurePage.getByRole('button',{name:'Place Order',exact:true}).click();await failurePage.locator('.co-error').waitFor();assert.equal(await failurePage.evaluate(()=>JSON.parse(localStorage.getItem('saasycharms-cart')).length),1);await failurePage.close();pass('Network failure keeps cart and shows a retryable error');
 await stranger.close();assert.deepEqual(pageErrors,[]);
 await verifyAdminFlow({browser,context,db,base,adminPassword,pass});
 await verifyGiftingFlow({browser,context,db,base,pass});
 await verifyCouponAnnouncementFlow({browser,context,base,pass});
 await verifyReviewsMobileFlow({browser,context,db,base,pass});
 await new Promise(resolve=>smtp.close(resolve));
 const failedMail=await request.post(`${base}/api/contact`,{data:contactBody});assert.equal(failedMail.status(),503);pass('Failed email transport returns failure, never fake success');
 // Verify removal of demo data against only the disposable local test DB.
 assert.ok(client.options.hosts.every(host=>['localhost','127.0.0.1'].includes(host.host)));
 await db.collection('products').deleteMany({});
 const catalogueContext=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await catalogueContext.addInitScript(items=>localStorage.setItem('saasycharms-cart',JSON.stringify([...items,{productId:'sample-retired-demo',slug:'removed-demo',name:'Retired demo product',price:1,quantity:1,imageUrl:'/logo-sassy.jpg'}])),fixture);
 const cataloguePage=await catalogueContext.newPage();await cataloguePage.goto(`${base}/shop`);await cataloguePage.getByText('No pieces found',{exact:true}).waitFor();assert.equal(await cataloguePage.locator('.sc-card').count(),0);
 assert.equal((await catalogueContext.request.get(`${base}/shop/rose-gold-charm-ring`)).status(),404);
 for(const width of [1440,390]){await cataloguePage.setViewportSize({width,height:900});assert.equal(await cataloguePage.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await cataloguePage.screenshot({path:path.join(output,`database-only-catalogue-${width}.png`),fullPage:true});}
 await cataloguePage.goto(`${base}/cart`);await cataloguePage.locator('.cv-row').first().waitFor();assert.equal(await cataloguePage.locator('.cv-row').count(),fixture.length);assert.equal(await cataloguePage.getByText('Retired demo product',{exact:true}).count(),0);await catalogueContext.close();
 pass('Database-only catalogue stays empty without demo products/photos; retired sample links and cart items are removed');
 await writeFile(path.join(output,'test-results.json'),JSON.stringify({passed:checks,atlasTested:false,officialQRTested:false},null,2));
 console.log(`Completed ${checks.length} real localhost integration checks. Live Atlas/SMTP connections and the QR popup are checked separately.`);
}catch(error){await writeFile(path.join(output,'test-failure.log'),String(error)+'\n'+serverLogs);throw error;}
finally{
 await browser?.close();if(server){server.kill();await new Promise(resolve=>server.once('exit',resolve));}await client?.close();await repl?.stop();if(smtp.listening)await new Promise(resolve=>smtp.close(resolve));
}
