import Link from 'next/link';
import type { Metadata } from 'next';
import type { ObjectId,Filter } from 'mongodb';
import { getDb, isMongoConfigured } from '@/lib/mongodb';
import OrderStatusSelect from '@/components/admin/OrderStatusSelect';
import type { Order, OrderStatus } from '@/lib/types';
import { ORDER_STATUSES } from '@/lib/order-status';

export const metadata: Metadata = { title: 'Orders' };

type OrderDoc = Omit<Order, '_id'> & { _id: ObjectId };

export default async function AdminOrdersPage({searchParams}:{searchParams:Promise<{q?:string;status?:string}>}) {
  const params=await searchParams;
  const query=typeof params.q==='string'?params.q.trim().slice(0,80):'';
  const status=typeof params.status==='string' && (ORDER_STATUSES as readonly string[]).includes(params.status)?params.status:'';
  const filter:Filter<OrderDoc>={};
  if(query){const match={$regex:query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};filter.$or=[{orderNumber:match},{customerName:match},{phone:match}];}
  if(status)filter.status=status as OrderStatus;
  const orders = isMongoConfigured
    ? (await (await getDb()).collection<OrderDoc>('orders').find(filter,{projection:{receiptToken:0,idempotencyKey:0,requestHash:0}}).sort({ _id: -1 }).limit(100).toArray()).map((o) => ({
        ...o,
        _id: o._id.toString(),
      }))
    : [];

  return (
    <div className="admin-page">
      <h1>Orders</h1>

      {!isMongoConfigured ? <p className="admin-warning">MONGODB_URI isn&apos;t set — no orders to show.</p> : null}
      <form className="admin-toolbar" action="/studio-access-x7p9/orders" method="get"><label>Search orders<input type="search" name="q" defaultValue={query} placeholder="Order ID, customer or phone" /></label><label>Status<select name="status" defaultValue={status}><option value="">All statuses</option>{ORDER_STATUSES.map(value=><option key={value} value={value}>{value.charAt(0).toUpperCase()+value.slice(1)}</option>)}</select></label><button className="admin-btn-secondary" type="submit">Filter</button>{(query || status)&&<Link href="/studio-access-x7p9/orders">Reset</Link>}</form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Total</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Placed (PKT)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>{order.orderNumber}</td>
                <td>{order.customerName}</td>
                <td>{order.phone}</td>
                <td>Rs. {Number(order.total).toLocaleString()}{order.deliveryCharge==null&&<small className="admin-cell-note">Delivery to be confirmed</small>}</td>
                <td>
                  <OrderStatusSelect orderId={order._id} status={order.status as OrderStatus} />
                </td>
                <td><OrderStatusSelect orderId={order._id} status={order.paymentStatus || 'unpaid'} field="paymentStatus" /></td>
                <td>{new Date(order.createdAt).toLocaleString('en-PK',{timeZone:'Asia/Karachi'})}</td>
                <td className="admin-table-actions">
                  <Link href={`/studio-access-x7p9/orders/${order._id}`}>View Details</Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="admin-empty">
                  {query || status?'No orders match these filters.':'No orders yet.'}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {orders.length===100&&<p className="admin-hint">Showing the latest 100 matches. Search to find an older order.</p>}
    </div>
  );
}
