import {NextResponse} from 'next/server';
import {getDb,isMongoConfigured} from '@/lib/mongodb';
import {validateCoupon,type CouponDoc} from '@/lib/coupons';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const response=(coupon:object|null,status=200)=>NextResponse.json({coupon},{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){
 if(!isMongoConfigured)return response(null);
 try{
  const coupons=await (await getDb()).collection<CouponDoc>('coupons').find({showInBanner:true,active:{$ne:false},$or:[{expiresAt:{$exists:false}},{expiresAt:null},{expiresAt:''},{expiresAt:{$gt:new Date().toISOString()}}]},{projection:{code:1,discountType:1,value:1,minOrderAmount:1,expiresAt:1}}).sort({updatedAt:-1,_id:-1}).limit(25).toArray();
  const coupon=coupons.find(c=>Number.isFinite(c.value)&&c.value>0&&(!c.expiresAt||Number.isFinite(Date.parse(c.expiresAt)))&&validateCoupon(c,Math.max(c.minOrderAmount||0,0)).valid);
  if(!coupon)return response(null);
  return response({code:coupon.code,discountType:coupon.discountType,value:coupon.value,minOrderAmount:coupon.minOrderAmount||0,expiresAt:coupon.expiresAt||null});
 }catch{return response(null,503);}
}
