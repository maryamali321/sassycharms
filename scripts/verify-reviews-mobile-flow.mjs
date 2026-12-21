import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

export async function verifyReviewsMobileFlow({browser,context,db,base,pass}){
 const output='artifacts/reviews-mobile';await mkdir(output,{recursive:true});
 const product=await db.collection('products').findOne({slug:'integration-charm-ring'});assert.ok(product);
 const url=`${base}/api/products/${product._id}/reviews`;
 const guest=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const page=await guest.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const input={name:'Review Integration Customer',rating:4,body:'A lovely little charm, and the finish feels really pretty.'};
 assert.equal((await guest.request.post(url,{data:{...input,rating:7}})).status(),400);
 assert.equal((await guest.request.post(url,{data:{...input,rating:2.5}})).status(),400);
 assert.equal((await guest.request.post(url,{data:{...input,body:'Short'}})).status(),400);
 assert.equal((await guest.request.post(url,{headers:{Origin:'https://untrusted.invalid'},data:input})).status(),403);
 assert.equal((await guest.request.post(url,{data:{...input,website:'spam.example.invalid'}})).status(),202);
 assert.equal(await db.collection('reviews').countDocuments({productId:String(product._id)}),0);
 await page.goto(`${base}/shop/${product.slug}`);const section=page.getByRole('region',{name:'Your words. Our favourite sparkle.'});
 await section.getByText('Be the first to spill the sparkle.').waitFor();
 await section.getByRole('button',{name:'Write a review'}).click();await section.getByRole('radio',{name:'4 stars',exact:true}).focus();await page.keyboard.press('Space');await section.getByLabel('Your name',{exact:true}).fill(input.name);await section.getByLabel('Your review',{exact:true}).fill(input.body);await section.getByRole('button',{name:'Submit review',exact:true}).click();await section.getByRole('status').filter({hasText:'after approval'}).waitFor();
 const review=await db.collection('reviews').findOne({name:input.name});assert.ok(review);assert.equal(review.status,'pending');assert.equal(review.rating,4);
 assert.deepEqual(await (await guest.request.get(url)).json(),{reviews:[],count:0,average:0});
 assert.equal((await guest.request.post(url,{data:input})).status(),202);assert.equal(await db.collection('reviews').countDocuments({name:input.name}),1);
 assert.equal((await guest.request.patch(`${base}/api/admin/reviews/${review._id}`,{data:{status:'approved'}})).status(),401);
 assert.equal((await guest.request.delete(`${base}/api/admin/reviews/${review._id}`)).status(),401);
 assert.equal((await context.request.patch(`${base}/api/admin/reviews/${review._id}`,{headers:{Origin:'https://untrusted.invalid'},data:{status:'approved'}})).status(),401);
 assert.equal((await context.request.patch(`${base}/api/admin/reviews/${review._id}`,{data:{status:'fake'}})).status(),400);
 pass('Review form persists pending submissions, validates input/origin, blocks spam, deduplicates retries and protects moderation');

 const admin=await context.newPage();await admin.goto(`${base}/admin/reviews`);let card=admin.locator('.admin-review').filter({hasText:input.name});await card.waitFor();await card.getByRole('button',{name:'Approve',exact:true}).click();await card.waitFor({state:'detached'});
 const feed=await(await guest.request.get(url)).json();assert.equal(feed.count,1);assert.equal(feed.average,4);assert.deepEqual(Object.keys(feed.reviews[0]).sort(),['id','name','rating','body','createdAt'].sort());
 await page.reload();await page.locator('.pr-card').filter({hasText:input.body}).waitFor();
 await admin.goto(`${base}/admin/reviews?status=approved`);await admin.locator('.admin-review').waitFor();
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
  await page.setViewportSize({width,height});await admin.setViewportSize({width,height});await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await admin.addStyleTag({content:'nextjs-portal{display:none!important}'});
  await page.locator('.product-reviews').evaluate(async element=>{element.scrollIntoView({block:'start',behavior:'instant'});await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});await page.locator('.product-reviews').screenshot({path:`${output}/product-reviews-${name}.png`});await admin.screenshot({path:`${output}/admin-reviews-${name}.png`,fullPage:true});
 }
 await admin.locator('.admin-review').getByRole('button',{name:'Hide',exact:true}).click();await admin.locator('.admin-review').waitFor({state:'detached'});assert.equal((await(await guest.request.get(url)).json()).count,0);
 await admin.goto(`${base}/admin/reviews?status=hidden`);admin.on('dialog',dialog=>dialog.accept());await admin.locator('.admin-review').getByRole('button',{name:'Delete',exact:true}).click();await admin.locator('.admin-review').waitFor({state:'detached'});assert.equal(await db.collection('reviews').findOne({_id:review._id}),null);await admin.close();
 pass('Admin approval publishes product-specific reviews and accurate averages; hiding/deleting removes them immediately');

 for(const width of [390,320,1440]){
  await page.setViewportSize({width,height:900});
  for(const route of ['/shop',`/shop/${product.slug}`,'/contact','/track','/cart','/']){
   await page.goto(base+route);const nav=page.getByRole('navigation',{name:'Mobile navigation'});const header=page.locator('.ip-nav:visible,.sc-nav:visible,.sr-nav:visible').first();await header.waitFor();await page.evaluate(()=>document.fonts.ready);
   assert.equal(await nav.isVisible(),width<768,`${width} ${route}: bottom navigation visibility`);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width} ${route}: horizontal overflow`);
   if(width<768&&route==='/'){const categories=await page.getByRole('navigation',{name:'Jewellery collections'}).boundingBox();const bottom=await nav.boundingBox();assert.ok(categories.y+categories.height<=bottom.y+1,'Homepage collections clear the mobile navigation');}
   if(width<768){assert.equal(await header.locator('.ip-nav-link:visible,.sc-nav-link:visible,.sr-nav-link:visible,.sc-nav-fav:visible').count(),0,`${width} ${route}: top links hidden`);await header.locator('a[href="/cart"]:visible').waitFor();assert.equal(await header.locator('a[href="/cart"]:visible').count(),1,`${width} ${route}: top cart present`);if(route!=='/'){const footer=page.locator('.footer');assert.ok((await footer.boundingBox()).height<350,`${width} ${route}: compact footer`);assert.equal(await footer.locator('.footer-mobile-links').isVisible(),true);}}
   else{await header.locator('a[href="/about"]:visible').waitFor();assert.equal(await header.locator('a[href="/about"]:visible').count(),1);if(route!=='/'){assert.equal(await page.locator('.footer-cols').isVisible(),true);assert.equal(await page.locator('.footer-mobile-links').isVisible(),false);}}
   if(route==='/shop'&&width!==320){await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.screenshot({path:`${output}/shop-${width}.png`,fullPage:true});}
  }
 }
 await page.setViewportSize({width:390,height:844});await page.goto(`${base}/shop/${product.slug}`);
 await page.getByRole('button',{name:'Save for later',exact:true}).click();
 await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Wishlist',exact:true}).click();const favourites=page.getByRole('dialog',{name:'Your favourites'});await favourites.locator('.sc-fav-name').filter({hasText:product.name}).waitFor();await favourites.getByRole('button',{name:'Close',exact:true}).click();assert.ok(!new URL(page.url()).searchParams.has('saved'));
 const more=page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('button',{name:'More',exact:true});await more.click();await page.getByRole('dialog',{name:'A little more Sassy.'}).waitFor();await page.keyboard.press('Escape');assert.equal(await more.evaluate(e=>e===document.activeElement),true);
 await more.click();await page.mouse.click(10,100);assert.equal(await page.getByRole('dialog',{name:'A little more Sassy.'}).isVisible(),false);
 await more.click();await page.getByRole('dialog',{name:'A little more Sassy.'}).getByRole('link',{name:'Contact us'}).click();await page.waitForURL('**/contact');
 await page.locator('.footer-mobile-links').getByText('Here to help',{exact:true}).click();assert.equal(await page.locator('.footer-mobile-links').getByRole('link',{name:'Track your order',exact:true}).isVisible(),true);await page.locator('.footer').screenshot({path:`${output}/footer-mobile-expanded.png`});
 await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Track',exact:true}).click();await page.waitForURL('**/track');
 assert.deepEqual(errors,[]);await guest.close();pass('320/390/1440px storefront navigation/footer: mobile logo/cart, bottom routes, working wishlist, accessible More sheet and expandable footer; desktop preserved');
}
