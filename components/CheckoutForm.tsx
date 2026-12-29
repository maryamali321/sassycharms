'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from './CartProvider';
import OrderReceipt from './OrderReceipt';
import { normalizePakistanPhone } from '@/lib/phone';
import type { Order } from '@/lib/types';

export default function CheckoutForm({ deliveryCharge }: { deliveryCharge: number | null }) {
  const { items, subtotal, total, appliedCoupon, clearCart } = useCart();
  const router = useRouter();
  const locked = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const form = new FormData(event.currentTarget);
    if (!normalizePakistanPhone(String(form.get('phone') || ''))) { setError('Enter a valid Pakistani mobile number, such as 03xx xxxxxxx.'); return; }
    locked.current = true; setSubmitting(true); setError('');
    try {
      const payload = { items: items.map(item => ({ productId: item.productId, quantity: item.quantity, ...(item.variantId ? { variantId: item.variantId } : {}), ...(item.pairVariantId ? { pairVariantId: item.pairVariantId } : {}) })), couponCode: appliedCoupon?.code, customerName: form.get('customerName'), email: form.get('email'), phone: form.get('phone'), address: form.get('address'), area: form.get('area'), city: form.get('city'), notes: form.get('notes') };
      // Retain the same key across reloads/retries, but issue a new one if details change.
      const serialized = JSON.stringify(payload);
      let attempt: { payload: string; key: string } | null = null;
      try { attempt = JSON.parse(sessionStorage.getItem('sc-checkout-attempt') || 'null'); } catch { /* replace corrupt state */ }
      if (!attempt || attempt.payload !== serialized) attempt = { payload: serialized, key: crypto.randomUUID() };
      sessionStorage.setItem('sc-checkout-attempt', JSON.stringify(attempt));
      const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.key }, body: serialized });
      const data = await res.json();
      if (!res.ok || !data.successUrl || !/^\/order-success\/SC-[A-Z\d]+$/.test(data.successUrl)) throw new Error(data.message || 'Your order could not be saved. Please try again.');
      clearCart();
      sessionStorage.removeItem('sc-checkout-attempt');
      router.replace(data.successUrl);
    } catch (err) {
      setError(err instanceof TypeError ? 'Connection interrupted. Please retry. Your bag has been kept.' : err instanceof Error ? err.message : 'Your order could not be saved. Please try again.');
      locked.current = false; setSubmitting(false);
    }
  }

  if (!items.length) return <div className="co-empty"><h2>Your bag is empty.</h2><p>Add a little something before checking out.</p><Link className="co-primary" href="/shop">Shop Now ↗</Link></div>;
  const preview: Order = { orderNumber: '', status: 'pending', customerName: '', phone: '', address: '', city: 'Lahore', items, subtotal, discountAmount: appliedCoupon?.discountAmount || 0, couponCode: appliedCoupon?.code, total: total + (deliveryCharge || 0), deliveryCharge, createdAt: '' };
  return <div className="co-layout">
    <form className="co-card co-form" onSubmit={handleSubmit} aria-busy={submitting}>
      <div className="co-form-heading"><span>01</span><h2>Delivery details</h2></div>
      <p className="co-note">Currently delivering within Lahore only.</p>
      <div className="co-field-pair"><label>Full name<input name="customerName" autoComplete="name" required minLength={2} maxLength={100} placeholder="Your full name" /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="03xx xxxxxxx" /></label></div>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
      <label>Complete delivery address<textarea name="address" autoComplete="street-address" rows={3} required minLength={10} maxLength={500} placeholder="House / flat number, street and nearby landmark" /></label>
      <div className="co-field-pair"><label>Area or locality<input name="area" autoComplete="address-level3" required minLength={2} maxLength={120} placeholder="e.g. Johar Town" /></label><label>City<select name="city" autoComplete="address-level2" defaultValue="Lahore" required><option value="Lahore">Lahore</option></select></label></div>
      <label>Order notes <span className="co-optional">(optional)</span><textarea name="notes" maxLength={1500} rows={2} placeholder="Anything you’d like us to know?" /></label>
      {error && <p className="co-error" role="alert">{error}</p>}
      <button className="co-primary" type="submit" disabled={submitting}>{submitting ? 'Saving your order…' : 'Place Order'} <span aria-hidden="true">↗</span></button>
      <p className="co-note co-center">No online payment required. WhatsApp is optional.</p>
    </form>
    <aside className="co-summary"><div className="co-gift"><Image src="/images/cart/gift-box.webp" alt="Sassy Charms jewellery gift box" fill sizes="130px" unoptimized /></div><OrderReceipt order={preview} /><p className="co-note co-center">Prices and availability are checked when you place your order.</p></aside>
  </div>;
}
