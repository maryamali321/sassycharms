// Explicit localhost verification: creates only labelled, stock-free tracking
// fixtures, then removes the exact inserted IDs. Never contacts customers.
import nextEnv from '@next/env';
import {setServers} from 'node:dns';
import {MongoClient,ObjectId} from 'mongodb';
import {chromium} from 'playwright';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
nextEnv.loadEnvConfig(process.cwd());
if(process.env.MONGODB_DNS_SERVERS)setServers(process.env.MONGODB_DNS_SERVERS.split(',').map(s=>s.trim()));
const client=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:8000});const ids=[];let browser;const results=[];const marker=randomUUID();
try{
 await client.connect();const orders=client.db(process.env.MONGODB_DB||undefined).collection('orders');
 browser=await chromium.launch({headless:true});const context=await browser.newContext();const request=context.request;const base='http://localhost:3000';
 assert.equal((await request.post(`${base}/api/admin/login`,{data:{password:process.env.ADMIN_PASSWORD}})).status(),200);
 async function fixture(){const _id=new ObjectId();ids.push(_id);const doc={_id,orderNumber:`SC-TRACK${_id.toHexString().toUpperCase()}`,customerName:'AUTOMATED TRACKING TEST - DO NOT FULFIL',phone:'03000000000',address:'Temporary test fixture, not a delivery address',area:'Test',city:'Lahore',items:[],subtotal:2499,total:2499,deliveryCharge:null,status:'pending',paymentStatus:'unpaid',createdAt:new Date().toISOString(),idempotencyKey:`tracking-verification-${marker}-${_id}`,receiptToken:randomUUID(),notes:`Temporary tracking verification ${marker}`};await orders.insertOne(doc);return doc;}
 const order=await fixture();
 for(const status of ['pending','confirmed','processing','shipped','delivered']){
  if(status!=='pending')assert.equal((await request.patch(`${base}/api/admin/orders/${order._id}`,{data:{status}})).status(),200);
  const response=await request.post(`${base}/api/orders/lookup`,{data:{orderNumber:order.orderNumber,phone:order.phone}});assert.equal(response.status(),200);const data=await response.json();assert.equal(data.order.status,status);for(const key of ['address','receiptToken','customerName','notes','idempotencyKey'])assert.equal(key in data.order,false);results.push(status);
 }
 const cancelled=await fixture();assert.equal((await request.patch(`${base}/api/admin/orders/${cancelled._id}`,{data:{status:'cancelled'}})).status(),200);const cancelResponse=await request.post(`${base}/api/orders/lookup`,{data:{orderNumber:cancelled.orderNumber,phone:cancelled.phone}});assert.equal((await cancelResponse.json()).order.status,'cancelled');results.push('cancelled');
 assert.equal((await request.post(`${base}/api/orders/lookup`,{data:{orderNumber:order.orderNumber,phone:'03111111111'}})).status(),404);
 console.log('PASS real Atlas: admin status updates, tracking lookup, cancellation and phone/privacy protection.');
}finally{
 if(ids.length)await client.db(process.env.MONGODB_DB||undefined).collection('orders').deleteMany({_id:{$in:ids},notes:`Temporary tracking verification ${marker}`});
 const remaining=ids.length?await client.db(process.env.MONGODB_DB||undefined).collection('orders').countDocuments({_id:{$in:ids}}):0;
 await browser?.close();await client.close();assert.equal(remaining,0,'Temporary test fixtures must be removed');
 if(results.length===6){await mkdir('artifacts/tracking',{recursive:true});await writeFile('artifacts/tracking/atlas-verification.json',JSON.stringify({passed:true,statuses:results,temporaryRecordsRemoved:true,checkoutPlacementTested:false},null,2));console.log('Temporary tracking records removed; existing orders and stock unchanged.');}
}
