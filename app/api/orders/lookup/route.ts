import { NextResponse } from 'next/server';
import { getDb, isMongoConfigured } from '@/lib/mongodb';
import { normalizePakistanPhone } from '@/lib/phone';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request:Request) {
  try {
    if(!await rateLimit(request,'tracking',10)) return NextResponse.json({message:'Please wait before trying again.'},{status:429});
    const body=await request.json().catch(()=>null);
    const orderNumber=typeof body?.orderNumber==='string'?body.orderNumber.trim().toUpperCase():'';
    const phone=typeof body?.phone==='string'?normalizePakistanPhone(body.phone):null;
    if(!/^SC-[A-Z\d]{5,40}$/.test(orderNumber) || !phone) return NextResponse.json({message:'Enter your order number and a valid Pakistani mobile number.'},{status:400});
    if(!isMongoConfigured) return NextResponse.json({message:'Order tracking is not configured yet. Please contact us for help.'},{status:503});
    const order=await(await getDb()).collection('orders').findOne({orderNumber,phone});
    if(!order) return NextResponse.json({message:'No order found with those details.'},{status:404});
    return NextResponse.json({order:{orderNumber:order.orderNumber,status:order.status,paymentStatus:order.paymentStatus||'unpaid',total:order.total,deliveryCharge:order.deliveryCharge??null,createdAt:order.createdAt}},{headers:{'Cache-Control':'no-store'}});
  }catch {return NextResponse.json({message:'Tracking is temporarily unavailable.'},{status:503});}
}
