import {NextResponse} from 'next/server';
import {getDb,isMongoConfigured} from '@/lib/mongodb';
import type {CouponDoc} from '@/lib/coupons';
import {CATEGORIES} from '@/lib/categories';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const response=(coupon:object|null,status=200)=>NextResponse.json({coupon},{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){
 if(!isMongoConfigured)return response(null);
 try{
  const coupons=await (await getDb()).collection<CouponDoc>('coupons').find({showInBanner:true,active:{$ne:false},$or:[{expiresAt:{$exists:false}},{expiresAt:null},{expiresAt:''},{expiresAt:{$gt:new Date().toISOString()}}]},{projection:{code:1,discountType:1,value:1,minOrderAmount:1,expiresAt:1,appliesTo:1,categories:1,productIds:1,excludedProductIds:1,excludeSaleItems:1}}).sort({updatedAt:-1,_id:-1}).limit(25).toArray();
  const coupon=coupons.find(c=>Number.isFinite(c.value)&&c.value>0&&['percent','fixed'].includes(c.discountType)&&(c.discountType!=='percent'||c.value<=100)&&(!c.expiresAt||Number.isFinite(Date.parse(c.expiresAt)))&&(c.appliesTo!=='products'||Boolean(c.productIds?.length))&&(c.appliesTo!=='categories'||Boolean(c.categories?.length)));
  if(!coupon)return response(null);
  const eligibility=[coupon.appliesTo==='products'?'Selected products':coupon.appliesTo==='categories'?'On '+(coupon.categories||[]).map(value=>CATEGORIES.find(category=>category.value===value)?.label??value).join(', '):coupon.excludedProductIds?.length?'Selected items':'',coupon.excludeSaleItems?'Excludes sale items':''].filter(Boolean).join(' · ');
  return response({code:coupon.code,discountType:coupon.discountType,value:coupon.value,minOrderAmount:coupon.minOrderAmount||0,expiresAt:coupon.expiresAt||null,...(eligibility?{eligibility}:{})});
 }catch{return response(null,503);}
}
