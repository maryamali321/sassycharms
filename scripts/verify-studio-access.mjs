import assert from 'node:assert/strict';

export async function verifyStudioAccess({browser,base,adminPassword,pass}){
 const portal='/studio-access-x7p9';
 const guest=await browser.newContext();const request=guest.request;
 async function guarded(client){
  for(const path of [portal,`${portal}/products`,`${portal}/products/new`,`${portal}/coupons`,`${portal}/orders`,`${portal}/reviews`,`${portal}/gifting`,`${portal}/connections`]){
   const response=await client.get(base+path,{maxRedirects:0});assert.equal(response.status(),307,`${path}: redirect without valid session`);assert.equal(new URL(response.headers().location,base).pathname,`${portal}/login`);
  }
  const id='000000000000000000000001';
  for(const [method,path,data] of [['get','/api/admin/products'],['get',`/api/admin/products/${id}`],['post','/api/admin/products',{}],['patch',`/api/admin/products/${id}`,{price:1}],['delete',`/api/admin/products/${id}`],['get','/api/admin/orders'],['post','/api/admin/coupons',{}]]){
   const response=await client[method](base+path,{...(data?{data}:{}),maxRedirects:0});assert.equal(response.status(),401,`${method} ${path}: unauthorized`);assert.equal(response.headers().location,undefined,'APIs must return 401, not a login redirect');
  }
 }
 await guarded(request);
 for(const path of ['/admin','/admin/login','/admin/products','/admin/products/new','/admin/coupons','/admin/orders','/admin/reviews'])assert.equal((await request.get(base+path,{maxRedirects:0})).status(),404,`${path}: retired route`);
 assert.equal((await request.get(`${base}${portal}/login`)).status(),200);
 const tampered=await browser.newContext();await tampered.addCookies([{name:'sc_admin',value:'invalid-session',url:base}]);await guarded(tampered.request);await tampered.close();
 assert.equal((await request.post(`${base}/api/admin/login`,{data:{password:'incorrect-portal-test'}})).status(),401);
 const page=await guest.newPage();await page.goto(base+portal);await page.waitForURL(`**${portal}/login`);await page.getByLabel('Admin password',{exact:true}).fill(adminPassword);await page.getByRole('button',{name:'Log In',exact:true}).click();await page.waitForURL(base+portal);await page.getByRole('heading',{name:'Your boutique, at a glance.',exact:true}).waitFor();
 const session=(await guest.cookies()).find(cookie=>cookie.name==='sc_admin');assert.ok(session?.httpOnly);assert.equal(session.sameSite,'Lax');assert.equal(session.path,'/');
 assert.equal((await request.get(`${base}/api/admin/products`)).status(),200);
 assert.equal((await request.get(`${base}/api/admin/products`,{headers:{Cookie:'sc_admin=invalid-session'}})).status(),401);
 assert.equal((await request.post(`${base}/api/admin/products`,{headers:{Origin:'https://untrusted.invalid'},data:{}})).status(),401);
 const links=await page.getByRole('navigation',{name:'Admin navigation'}).getByRole('link').evaluateAll(items=>items.map(item=>item.getAttribute('href')));assert.ok(links.length>=7);assert.ok(links.every(href=>href===portal||href.startsWith(portal+'/')));
 for(const path of ['/admin','/admin/products'])assert.equal((await request.get(base+path,{maxRedirects:0})).status(),404,`${path}: retired even with session`);
 await page.getByRole('button',{name:'Logout',exact:true}).click();await page.waitForURL(`**${portal}/login`);assert.equal((await guest.cookies()).some(cookie=>cookie.name==='sc_admin'),false);await guarded(request);
 await guest.close();pass('New studio URL: anonymous/tampered sessions blocked, product APIs return 401, login/logout and new links work, old admin routes stay 404');
}
