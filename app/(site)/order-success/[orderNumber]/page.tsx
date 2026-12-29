import '@/styles/pages/checkout.css';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Footer from '@/components/Footer';
import OrderReceipt from '@/components/OrderReceipt';
import { getCustomerOrder } from '@/lib/receipt-access';
import { orderWhatsApp, publicOrder } from '@/lib/order-service';

export const metadata: Metadata = { title: 'Order received', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function OrderSuccess({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const saved = await getCustomerOrder(orderNumber);
  if (!saved) notFound();
  const order = publicOrder(saved);
  return <><main className="co-page"><div className="co-success-head"><div className="co-success-gift"><Image src="/images/cart/gift-box.webp" alt="Sassy Charms gift box with burgundy ribbon" fill sizes="150px" unoptimized /><span aria-hidden="true">✧</span></div><p className="co-eyebrow">ORDER {order.orderNumber}</p><h1>It&apos;s yours, bestie!</h1><p>Your order has been placed successfully.</p>{order.email && <p>A confirmation email is on its way to {order.email}.</p>}<p className="co-status">Status: {order.status} · Payment: {order.paymentStatus}</p></div>
    <div className="co-layout"><section className="co-card"><h2>Delivery details</h2><p>{order.customerName}</p><p>{order.address}</p><p>{order.area}, {order.city}</p><p>{order.phone}</p>{order.notes && <p>Notes: {order.notes}</p>}<p className="co-note">No online payment was collected. We&apos;ll contact you to confirm the details.</p><Link className="co-primary" href="/shop">Continue Shopping ↗</Link><a className="co-secondary" href={orderWhatsApp(order)} target="_blank" rel="noopener noreferrer">Message us on WhatsApp ↗</a></section><OrderReceipt order={order} /></div></main><Footer /></>;
}
