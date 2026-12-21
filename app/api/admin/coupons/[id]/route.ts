import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { isAdminRequest } from '@/lib/admin-request';
import { parseAdminCoupon } from '@/lib/admin-coupon-input';

type Params = Promise<{ id: string }>;

export async function PATCH(request: Request, { params }: { params: Params }) {
  if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const { id } = await params;
  if(!/^[a-f\d]{24}$/i.test(id))return NextResponse.json({message:'Coupon not found.'},{status:404});
  const body = await request.json().catch(() => null);
  if (!body || typeof body!=='object' || Array.isArray(body)) return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 });
  const db = await getDb();
  const existing=await db.collection('coupons').findOne({_id:new ObjectId(id)});
  if(!existing)return NextResponse.json({message:'Coupon not found.'},{status:404});
  let update;
  try {update=parseAdminCoupon({...existing,...body});}catch(error){return NextResponse.json({message:(error as Error).message},{status:400});}
  const duplicate=await db.collection('coupons').findOne({code:update.code,_id:{$ne:new ObjectId(id)}});
  if(duplicate)return NextResponse.json({message:'That discount code already exists.'},{status:409});
  const result = await db
    .collection('coupons')
    .findOneAndUpdate({ _id: new ObjectId(id) }, { $set: {...update,updatedAt:new Date().toISOString()} }, { returnDocument: 'after' });

  if (!result) return NextResponse.json({ message: 'Coupon not found.' }, { status: 404 });
  return NextResponse.json({ ...result, _id: result._id.toString() });
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  if(!await isAdminRequest(_request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const { id } = await params;
  if(!/^[a-f\d]{24}$/i.test(id))return NextResponse.json({message:'Coupon not found.'},{status:404});
  const db = await getDb();
  const result = await db.collection('coupons').deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) return NextResponse.json({ message: 'Coupon not found.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
