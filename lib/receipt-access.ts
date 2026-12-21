import { cookies } from 'next/headers';
import { getDb } from './mongodb';
import type { OrderDocument } from './order-service';

export async function getCustomerOrder(orderNumber: string): Promise<OrderDocument | null> {
  if (!/^SC-[A-Z\d]{8,40}$/.test(orderNumber)) return null;
  const token = (await cookies()).get(`sc_order_${orderNumber}`)?.value;
  if (!token || !/^[A-Za-z\d_-]{40,60}$/.test(token)) return null;
  return (await getDb()).collection<OrderDocument>('orders').findOne({ orderNumber, receiptToken: token });
}
