import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { isAdminRequest } from '@/lib/admin-request';
import { parseAdminCoupon } from '@/lib/admin-coupon-input';

export async function GET(request:Request) {
  if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const db = await getDb();
  const coupons = await db.collection('coupons').find({}).sort({ _id: -1 }).toArray();
  return NextResponse.json({
    coupons: coupons.map((c) => ({ ...c, _id: c._id.toString() })),
  });
}

export async function POST(request: Request) {
  if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const body = await request.json().catch(() => null);
  let doc;
  try {if(!body || typeof body!=='object' || Array.isArray(body))throw new Error('Invalid coupon details.');doc=parseAdminCoupon(body);}catch(error){return NextResponse.json({message:(error as Error).message},{status:400});}
  const {code}=doc;

  const db = await getDb();
  const existing = await db.collection('coupons').findOne({ code });
  if (existing) {
    return NextResponse.json({ message: `Coupon "${code}" already exists.` }, { status: 409 });
  }

  const result = await db.collection('coupons').insertOne({...doc,updatedAt:new Date().toISOString()});
  return NextResponse.json({ _id: result.insertedId.toString(), ...doc }, { status: 201 });
}
