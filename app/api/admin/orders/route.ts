import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { isAdminRequest } from '@/lib/admin-request';

export async function GET(request:Request) {
  if(!await isAdminRequest(request)) return NextResponse.json({message:'Not authenticated.'},{status:401});
  const orders=await(await getDb()).collection('orders').find({},{projection:{receiptToken:0,idempotencyKey:0,requestHash:0}}).sort({_id:-1}).limit(100).toArray();
  return NextResponse.json({orders},{headers:{'Cache-Control':'no-store'}});
}
