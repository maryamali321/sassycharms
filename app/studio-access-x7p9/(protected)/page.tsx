import Link from 'next/link';
import type { Metadata } from 'next';
import type { ObjectId } from 'mongodb';
import { getDb, isMongoConfigured } from '@/lib/mongodb';
import { IconBox, IconClock, IconCoins } from '@/components/admin/icons';
import AdminBadge from '@/components/admin/AdminBadge';
import type { Order } from '@/lib/types';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function AdminDashboardPage() {
  let stats:number[]|null=null;
  let recent:(Order & {_id:ObjectId})[]=[];
  if (isMongoConfigured) try {
    const db = await getDb();
    const [products,pending,coupons,lowStock,orders] = await Promise.all([
      db.collection('products').countDocuments(),
      db.collection('orders').countDocuments({ status: 'pending' }),
      db.collection('coupons').countDocuments({active:{$ne:false},$or:[{expiresAt:null},{expiresAt:''},{expiresAt:{$gte:new Date().toISOString()}}]}),
      db.collection('products').countDocuments({stockQuantity:{$gte:0,$lte:5}}),
      db.collection<Order & {_id:ObjectId}>('orders').find({}).sort({createdAt:-1}).limit(5).toArray(),
    ]);
    stats=[products,pending,coupons,lowStock];recent=orders;
  } catch { /* A database outage must not masquerade as an empty store. */ }
  const metrics=[{label:'Products',href:'/studio-access-x7p9/products',icon:IconBox},{label:'Pending orders',href:'/studio-access-x7p9/orders',icon:IconClock},{label:'Active discounts',href:'/studio-access-x7p9/coupons',icon:IconCoins},{label:'Low-stock products',href:'/studio-access-x7p9/products?stock=low',icon:IconBox}];

  return (
    <div className="admin-page">
      <header className="admin-page-header"><div><p className="admin-eyebrow">SASSY CHARMS / STORE STUDIO</p><h1>Your boutique, at a glance.</h1><p className="admin-lead">A little overview. Everything you need to keep things sparkling.</p></div><Link className="admin-btn-primary" href="/studio-access-x7p9/products/new">+ Add product</Link></header>
      {!stats&&<div className="admin-warning" role="status"><strong>{isMongoConfigured?'Atlas is currently unavailable.':'Connect your database.'}</strong> Counts and orders will appear when your database responds. <Link href="/studio-access-x7p9/connections">Check connections ↗</Link></div>}
      <div className="admin-stats-grid">{metrics.map((metric,index)=>{const Icon=metric.icon;return <Link className="admin-stat-card" key={metric.label} href={metric.href}><span className="admin-stat-icon admin-stat-icon-blue"><Icon /></span><span><span className="admin-stat-value">{stats?stats[index].toLocaleString():'—'}</span><span className="admin-stat-label">{metric.label}</span></span></Link>;})}</div>
      <div className="admin-dashboard-grid"><section className="admin-card"><div className="admin-section-heading"><div><p className="admin-eyebrow">THE LATEST</p><h2>Recent orders</h2></div><Link href="/studio-access-x7p9/orders">View all ↗</Link></div>{stats?recent.length?<div className="admin-recent-orders">{recent.map(order=><Link key={String(order._id)} href={`/studio-access-x7p9/orders/${order._id}`} className="admin-recent-order"><span><strong>{order.customerName}</strong><small>{order.orderNumber}</small></span><span><strong>Rs. {order.total.toLocaleString('en-PK')}</strong><AdminBadge tone={order.status}>{order.status}</AdminBadge></span></Link>)}</div>:<p className="admin-empty">New orders will appear in this space.</p>:<p className="admin-empty">Connect Atlas to view your latest orders.</p>}</section><section className="admin-card"><p className="admin-eyebrow">MAKE IT HAPPEN</p><h2>Quick actions</h2><div className="admin-action-list"><Link href="/studio-access-x7p9/products/new"><span>Add a new piece<small>Photos, prices, sizes and stock</small></span><span>↗</span></Link><Link href="/studio-access-x7p9/coupons/new"><span>Create a discount<small>A little treat for your customers</small></span><span>↗</span></Link><Link href="/studio-access-x7p9/connections"><span>Check store connections<small>Atlas, Cloudinary and email</small></span><span>↗</span></Link></div><p className="admin-hint">Orders begin as Pending / Unpaid. Confirm details before changing their status.</p></section></div>
    </div>
  );
}
