import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb, getMongoClient } from '@/lib/mongodb';
import { isAdminRequest } from '@/lib/admin-request';
import { ORDER_STATUSES, PAYMENT_STATUSES, ORDER_TRANSITIONS } from '@/lib/order-status';
import { restoreOrderStock, OrderError, type OrderDocument } from '@/lib/order-service';

type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, { params }: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({message:'Not authenticated.'},{status:401});
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return NextResponse.json({message:'Order not found.'},{status:404});
  const order = await (await getDb()).collection('orders').findOne({_id:new ObjectId(id)},{projection:{receiptToken:0,idempotencyKey:0,requestHash:0}});
  return order ? NextResponse.json(order,{headers:{'Cache-Control':'no-store'}}) : NextResponse.json({message:'Order not found.'},{status:404});
}

export async function PATCH(request: Request, { params }: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({message:'Not authenticated.'},{status:401});
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return NextResponse.json({message:'Order not found.'},{status:404});
  const body=await request.json().catch(()=>null);
  const status=body?.status;
  const paymentStatus=body?.paymentStatus;
  if ((!status && !paymentStatus) || (status && !ORDER_STATUSES.includes(status)) || (paymentStatus && !PAYMENT_STATUSES.includes(paymentStatus))) return NextResponse.json({message:'Select a valid order or payment status.'},{status:400});
  const session=(await getMongoClient()).startSession();
  try {
    await session.withTransaction(async()=>{
      const orders=(await getDb()).collection<OrderDocument>('orders');
      const order=await orders.findOne({_id:new ObjectId(id)},{session});
      if(!order) throw new OrderError('Order not found.',404);
      const current=order.status==='packed'?'processing':order.status;
      if(status && status!==current && !ORDER_TRANSITIONS[current]?.includes(status)) throw new OrderError(`Cannot change ${current} to ${status}.`,409);
      const cancelling=status==='cancelled' && current!=='cancelled';
      if(cancelling) await restoreOrderStock(order,session);
      await orders.updateOne({_id:order._id},{$set:{...(status?{status}:{}),...(paymentStatus?{paymentStatus}:{}),...(cancelling?{stockRestored:true}:{}),updatedAt:new Date().toISOString()}},{session});
    });
    return NextResponse.json({ok:true});
  } catch(error) {
    if(error instanceof OrderError) return NextResponse.json({message:error.message},{status:error.status});
    return NextResponse.json({message:'Could not update order. Please retry.'},{status:503});
  } finally { await session.endSession(); }
}
