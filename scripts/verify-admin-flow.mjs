import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function verifyAdminFlow({browser,context,db,base,adminPassword,pass}) {
 const output=path.resolve('artifacts/admin');await mkdir(output,{recursive:true});
 const request=context.request;
 const guest=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 assert.equal((await guest.request.post(`${base}/api/admin/connections`,{data:{provider:'database'}})).status(),401);
 assert.equal((await guest.request.post(`${base}/api/admin/upload`,{multipart:{file:{name:'test.txt',mimeType:'text/plain',buffer:Buffer.from('test')}}})).status(),401);
 assert.equal((await guest.request.post(`${base}/api/admin/login`,{data:{password:'incorrect-test-password'}})).status(),401);
 const login=await guest.newPage();await login.goto(`${base}/studio-access-x7p9`);await login.waitForURL('**/studio-access-x7p9/login');await login.getByRole('heading',{name:'Welcome back.'}).waitFor();
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){await login.setViewportSize({width,height});await login.screenshot({path:path.join(output,`login-${name}.png`),fullPage:true});}
 await guest.close();pass('Admin login, protected connections/upload endpoints and brand login layouts');

 const emailCount=await db.collection('orders').countDocuments();
 assert.equal((await request.post(`${base}/api/admin/connections`,{data:{provider:'invalid'}})).status(),400);
 assert.equal((await request.post(`${base}/api/admin/connections`,{headers:{Origin:'https://untrusted.invalid'},data:{provider:'database'}})).status(),401);
 const dbCheck=await request.post(`${base}/api/admin/connections`,{data:{provider:'database'}});assert.equal((await dbCheck.json()).status,'connected');
 const emailCheck=await request.post(`${base}/api/admin/connections`,{data:{provider:'email'}});assert.equal((await emailCheck.json()).status,'connected');
 const imageCheck=await request.post(`${base}/api/admin/connections`,{data:{provider:'images'}});assert.equal((await imageCheck.json()).status,'missing');
 assert.equal(await db.collection('orders').countDocuments(),emailCount);
 pass('Connection diagnostics authenticate, enforce origin, distinguish missing settings and do not create orders');

 for(const [name,mimeType,buffer,status] of [['bad.svg','image/svg+xml',Buffer.from('<svg/>'),400],['fake.png','image/png',Buffer.from('not an image'),400],['large.png','image/png',Buffer.alloc(4*1024*1024+1),413]]){
  const response=await request.post(`${base}/api/admin/upload`,{multipart:{file:{name,mimeType,buffer}}});assert.equal(response.status(),status);
 }
 pass('Image upload rejects unsupported, spoofed and oversized files before Cloudinary');

 const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('dialog',dialog=>dialog.accept());
 async function capture(name,width=1440,height=1000){await page.setViewportSize({width,height});await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({left:0,top:0,behavior:'instant'});await new Promise(requestAnimationFrame);await Promise.all((document.querySelector('.admin-sidebar')?.getAnimations() || []).map(animation=>animation.finished.catch(()=>{})));});await page.addStyleTag({content:'nextjs-portal{display:none!important}'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${name}: page overflow`);await page.screenshot({path:path.join(output,`${name}.png`),fullPage:true});}
 await page.goto(`${base}/studio-access-x7p9`);await page.getByRole('heading',{name:'Your boutique, at a glance.'}).waitFor();assert.equal(await page.locator('.admin-stat-card').count(),4);
 for(const [name,width,height] of [['desktop',1440,1000],['tablet',768,1024],['mobile',390,844],['small-mobile',320,740]])await capture(`dashboard-${name}`,width,height);
 await page.getByRole('button',{name:'Toggle menu'}).click();await page.getByRole('navigation',{name:'Admin navigation'}).getByRole('link',{name:'Connections'}).click();await page.getByRole('heading',{name:'Store connections'}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Toggle menu'}).getAttribute('aria-expanded'),'false');await page.getByRole('button',{name:'Toggle menu'}).click();await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Toggle menu'}).getAttribute('aria-expanded'),'false');
 const databaseCard=page.locator('.admin-connection-card').filter({has:page.getByRole('heading',{name:'MongoDB Atlas',exact:true})});await databaseCard.getByRole('button',{name:'Check MongoDB Atlas'}).click();await databaseCard.getByText('Atlas responded successfully.').waitFor();
 await capture('connections-desktop');await capture('connections-mobile',390,844);pass('Dashboard, mobile menu, Escape and live connection controls fit desktop/tablet/mobile');

 let uploads=0;await page.route('**/api/admin/upload',route=>{uploads++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({url:uploads%2?'/images/about/products/rings.webp':'/images/about/products/couple-rings.webp'})});});
 await page.goto(`${base}/studio-access-x7p9/products/new`);await page.getByLabel('Name',{exact:true}).fill('Admin integration bracelet');await page.getByLabel('Category',{exact:true}).selectOption('bracelets');await page.getByLabel('Price (Rs.)',{exact:true}).fill('1750');
 await page.getByLabel('Product photos').setInputFiles(['public/images/about/products/rings.webp','public/images/about/products/couple-rings.webp']);await page.locator('.admin-image-tile').nth(1).waitFor();
 await page.getByRole('button',{name:'Set photo 2 as main image'}).click();
 await page.getByRole('button',{name:'+ Add size / option',exact:true}).click();let option=page.getByRole('group',{name:'Option 1',exact:true});await option.getByLabel('Option name',{exact:true}).fill('Gold');await option.getByLabel('Size (optional)',{exact:true}).fill('7');await option.getByLabel('Price (Rs., optional)',{exact:true}).fill('1950');await option.getByLabel('Stock',{exact:true}).fill('3');
 await page.getByRole('button',{name:'+ Add size / option',exact:true}).click();option=page.getByRole('group',{name:'Option 2',exact:true});await option.getByLabel('Option name',{exact:true}).fill('Silver');await option.getByLabel('Size (optional)',{exact:true}).fill('8');await option.getByLabel('Stock',{exact:true}).fill('2');
 assert.equal(await page.getByLabel('Stock Quantity',{exact:true}).inputValue(),'5');await capture('product-form-desktop');await capture('product-form-mobile',390,844);
 await page.getByRole('button',{name:'Create Product',exact:true}).click();await page.waitForURL('**/studio-access-x7p9/products');
 let product=await db.collection('products').findOne({name:'Admin integration bracelet'});assert.ok(product);assert.equal(product.stockQuantity,5);assert.equal(product.variants[0].price,1950);assert.equal(product.imageUrl,'/images/about/products/couple-rings.webp');
 await page.getByLabel('Search products',{exact:true}).fill('Admin integration');await page.getByRole('button',{name:'Filter',exact:true}).click();await page.waitForURL('**/studio-access-x7p9/products?**');let row=page.getByRole('row').filter({hasText:'Admin integration bracelet'});await row.getByRole('link',{name:'Edit',exact:true}).click();
 await page.getByLabel('Price (Rs.)',{exact:true}).fill('1850');await page.getByRole('group',{name:'Option 1',exact:true}).getByLabel('Stock',{exact:true}).fill('4');await page.getByRole('button',{name:'Save Changes',exact:true}).click();await page.waitForURL('**/studio-access-x7p9/products');
 product=await db.collection('products').findOne({_id:product._id});assert.equal(product.stockQuantity,6);assert.equal(product.price,1850);
 assert.equal((await request.patch(`${base}/api/admin/products/${product._id}`,{data:{stockQuantity:-1}})).status(),400);
 await page.goto(`${base}/studio-access-x7p9/products?q=${encodeURIComponent('[.*')}`);await page.getByText('No products match these filters.').waitFor();
 await page.goto(`${base}/studio-access-x7p9/products?stock=out`);assert.equal(await page.getByRole('row').filter({hasText:'Admin integration bracelet'}).count(),0);
 await page.goto(`${base}/studio-access-x7p9/products?q=Admin%20integration`);row=page.getByRole('row').filter({hasText:'Admin integration bracelet'});await row.getByRole('button',{name:'Delete',exact:true}).click();await page.getByText('No products match these filters.').waitFor();assert.equal(await db.collection('products').findOne({_id:product._id}),null);
 pass('Product create/edit/delete, gallery main image, friendly options, stock totals, negative validation and safe search filters (upload UI intercepted)');

 await page.goto(`${base}/studio-access-x7p9/coupons/new`);await page.getByLabel('Code',{exact:true}).fill('ADMIN10');await page.getByLabel('Value (%)',{exact:true}).fill('10');await page.getByLabel('Minimum Order Amount (Rs., optional)',{exact:true}).fill('1000');await page.getByLabel('Expires On (optional)',{exact:true}).fill('2030-12-30');await page.getByRole('button',{name:'Create Coupon',exact:true}).click();await page.waitForURL('**/studio-access-x7p9/coupons');
 let coupon=await db.collection('coupons').findOne({code:'ADMIN10'});assert.equal(coupon.expiresAt,'2030-12-30T18:59:59.999Z');
 await page.getByRole('row').filter({hasText:'ADMIN10'}).getByRole('link',{name:'Edit',exact:true}).click();await page.getByLabel('Discount Type',{exact:true}).selectOption('fixed');await page.getByLabel('Value (Rs.)',{exact:true}).fill('500');await page.getByLabel('Minimum Order Amount (Rs., optional)',{exact:true}).fill('');await page.getByLabel('Expires On (optional)',{exact:true}).fill('');await page.getByLabel('Active discount',{exact:true}).uncheck();await page.getByRole('button',{name:'Save Changes',exact:true}).click();await page.waitForURL('**/studio-access-x7p9/coupons');
 coupon=await db.collection('coupons').findOne({_id:coupon._id});assert.equal(coupon.active,false);assert.equal(coupon.minOrderAmount==null,true);assert.equal(coupon.expiresAt==null,true);
 const couponProduct=await db.collection('products').findOne({slug:'integration-charm-ring'});assert.equal((await request.post(`${base}/api/coupons/validate`,{data:{code:'ADMIN10',items:[{productId:String(couponProduct._id),quantity:1}]}})).status(),400);
 assert.equal((await request.post(`${base}/api/admin/coupons`,{data:{code:'BAD200',discountType:'percent',value:200}})).status(),400);
 assert.equal((await request.patch(`${base}/api/admin/coupons/${coupon._id}`,{data:{code:'SAASY10'}})).status(),409);
 await capture('coupons-desktop');await capture('coupons-mobile',390,844);
 await page.getByRole('row').filter({hasText:'ADMIN10'}).getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('row').filter({hasText:'ADMIN10'}).waitFor({state:'detached'});assert.equal(await db.collection('coupons').findOne({_id:coupon._id}),null);
 pass('Discount create/edit/delete, Pakistan expiry, clearing optional fields, inactive and invalid/duplicate protection');

 await page.goto(`${base}/studio-access-x7p9/orders?q=Browser%20Test`);const orderRow=page.getByRole('row').filter({hasText:'Browser Test Customer'});await orderRow.waitFor();
 assert.deepEqual(await orderRow.getByLabel('Order status',{exact:true}).locator('option').allTextContents(),['Pending','Confirmed','Delivered','Cancelled','Preparing','On its way']);
 assert.equal(await orderRow.getByLabel('Order status',{exact:true}).locator('option[value=delivered]').isEnabled(),true);
 await Promise.all([page.waitForResponse(response=>response.url().includes('/api/admin/orders/') && response.request().method()==='PATCH' && response.status()===200),orderRow.getByLabel('Order status',{exact:true}).selectOption('confirmed')]);
 await Promise.all([page.waitForResponse(response=>response.url().includes('/api/admin/orders/') && response.request().method()==='PATCH' && response.status()===200),orderRow.getByLabel('Payment status',{exact:true}).selectOption('paid')]);
 const updatedOrder=await db.collection('orders').findOne({customerName:'Browser Test Customer'});assert.equal(updatedOrder.status,'confirmed');assert.equal(updatedOrder.paymentStatus,'paid');
 await capture('orders-desktop');await capture('orders-mobile',390,844);await orderRow.getByRole('link',{name:'View Details'}).click();await page.getByRole('link',{name:'Contact customer on WhatsApp'}).waitFor();await capture('order-detail-desktop');await capture('order-detail-mobile',390,844);
 const tracking=await browser.newPage({reducedMotion:'reduce'});await tracking.goto(`${base}/track`);
 await tracking.getByLabel('Order number',{exact:true}).fill(updatedOrder.orderNumber);await tracking.getByLabel('Phone number',{exact:true}).fill('03294019953');
 await tracking.getByRole('button',{name:'Track my order',exact:true}).click();await tracking.locator('.track-status[data-status=confirmed]').waitFor();
 const stockBeforeDelivery=await db.collection('products').find({}).project({stockQuantity:1}).sort({_id:1}).toArray();
 await Promise.all([page.waitForResponse(response=>response.url().includes('/api/admin/orders/') && response.request().method()==='PATCH' && response.status()===200),page.getByLabel('Order status',{exact:true}).selectOption('delivered')]);
 await page.getByLabel('Order status',{exact:true}).waitFor();
 assert.equal(await page.getByLabel('Order status',{exact:true}).isDisabled(),true);
 const delivered=await db.collection('orders').findOne({_id:updatedOrder._id});assert.equal(delivered.status,'delivered');assert.equal(delivered.paymentStatus,'paid');assert.ok(delivered.updatedAt);
 assert.deepEqual(await db.collection('products').find({}).project({stockQuantity:1}).sort({_id:1}).toArray(),stockBeforeDelivery);
 for(const status of ['pending','confirmed','cancelled'])assert.equal((await request.patch(`${base}/api/admin/orders/${updatedOrder._id}`,{data:{status}})).status(),409);
 await tracking.getByRole('button',{name:'Track my order',exact:true}).click();await tracking.locator('.track-status[data-status=delivered]').waitFor();
 assert.match(await tracking.locator('.track-steps [aria-current=step]').innerText(),/Delivered/);
 assert.equal(await tracking.locator('.track-steps [aria-current=step] .track-step-dot').innerText(),'05');
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){await tracking.setViewportSize({width,height});await tracking.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:'instant'});await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});assert.equal(await tracking.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await tracking.screenshot({path:path.join(output,`tracking-delivered-${name}.png`),fullPage:true});}
 await tracking.close();
 await capture('delivered-detail-desktop');await capture('delivered-detail-mobile',390,844);
 // Test the other direct completion paths with stock-free fixtures in the disposable database only.
 for(const status of ['pending','processing','packed','shipped']){
  const {_id,...fixture}=updatedOrder;const inserted=await db.collection('orders').insertOne({...fixture,orderNumber:`SC-STATUS${status.toUpperCase()}`,idempotencyKey:`status-${status}`,status,paymentStatus:'unpaid',items:[]});
  assert.equal((await request.patch(`${base}/api/admin/orders/${inserted.insertedId}`,{data:{status:'delivered'}})).status(),200);
  const saved=await db.collection('orders').findOne({_id:inserted.insertedId});assert.equal(saved.status,'delivered');assert.equal(saved.paymentStatus,'unpaid');assert.notEqual(saved.stockRestored,true);
  await db.collection('orders').deleteOne({_id:inserted.insertedId});
 }
 pass('Delivered available immediately in admin list/detail; saved status reaches customer tracking; terminal guards, payment and stock preserved');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.getByRole('button',{name:'Toggle menu'}).click();await page.getByRole('button',{name:'Logout',exact:true}).click();await page.waitForURL('**/studio-access-x7p9/login');
 assert.deepEqual(errors,[]);await page.close();pass('Order filters, permitted status/payment updates, detail/WhatsApp layout and logout');
 await writeFile(path.join(output,'verification.json'),JSON.stringify({verified:true,cloudinaryUploadMocked:true,viewports:[1440,768,390,320]},null,2));
 // Restore the shared test context for remaining tests.
 assert.equal((await request.post(`${base}/api/admin/login`,{data:{password:adminPassword}})).status(),200);
}
