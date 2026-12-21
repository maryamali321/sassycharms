import Image from 'next/image';
import type { Order } from '@/lib/types';

export default function OrderReceipt({ order }: { order: Order }) {
  return <div className="co-receipt">
    <h2>Order summary</h2>
    <div className="co-products">{order.items.map((item,index) => <div className="co-product" key={`${item.productId}-${item.variantId}-${index}`}>
      <div className="co-product-image"><Image src={item.imageUrl} alt={item.name} fill sizes="64px" style={{objectFit:'contain'}} /></div>
      <div><strong>{item.name}</strong>{(item.variantLabel || item.size) && <p>{[item.variantLabel,item.size].filter(Boolean).join(' · ')}</p>}<p>Qty {item.quantity} · Rs. {item.price.toLocaleString('en-PK')} each</p></div>
      <b>Rs. {(item.price*item.quantity).toLocaleString('en-PK')}</b>
    </div>)}</div>
    <dl className="co-totals"><div><dt>Subtotal</dt><dd>Rs. {order.subtotal.toLocaleString('en-PK')}</dd></div>
      {!!order.discountAmount && <div><dt>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</dt><dd>−Rs. {order.discountAmount.toLocaleString('en-PK')}</dd></div>}
      <div><dt>Delivery</dt><dd>{order.deliveryCharge == null ? 'To be confirmed' : `Rs. ${order.deliveryCharge.toLocaleString('en-PK')}`}</dd></div>
      <div className="co-total"><dt>{order.deliveryCharge == null ? 'Merchandise total' : 'Total'}</dt><dd>Rs. {order.total.toLocaleString('en-PK')}</dd></div>
    </dl>
    {order.deliveryCharge == null && <p className="co-note">Delivery charges will be confirmed separately. The amount above covers your jewellery only.</p>}
  </div>;
}
