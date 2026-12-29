'use client';

import { useState,useEffect,useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from './CartProvider';
import CartShoppingBag from './CartShoppingBag';

export default function CartView() {
  const { items, subtotal, total, appliedCoupon, updateQuantity, removeItem, applyCoupon, clearCoupon,refreshPrices } = useCart();
  const [code, setCode] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [checking, setChecking] = useState(false);
  const couponRequest=useRef<AbortController|null>(null);
  useEffect(()=>()=>couponRequest.current?.abort(),[items]);
  const [removing, setRemoving] = useState<Set<string>>(new Set());

  function removeWithAnimation(productId: string) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      removeItem(productId);
      return;
    }
    setRemoving(current => new Set(current).add(productId));
  }

  async function handleApplyCoupon() {
    if (checking || !code.trim()) return;
    setChecking(true);
    setCouponMsg(null);
    const controller=new AbortController();couponRequest.current=controller;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code,items:items.map(item=>({productId:item.productId,quantity:item.quantity,...(item.variantId?{variantId:item.variantId}:{}),...(item.pairVariantId?{pairVariantId:item.pairVariantId}:{})})) }),
        signal:controller.signal,
      });
      const data = await res.json();
      if(controller.signal.aborted)return;
      if(Array.isArray(data.prices))refreshPrices(data.prices);
      if (res.ok && data.valid) {
        applyCoupon({ code: code.trim().toUpperCase(), discountAmount: data.discountAmount,eligibleLineKeys:data.eligibleLineKeys });
        setCouponMsg({ text: `"${code.trim().toUpperCase()}" applied${data.eligibleSubtotal<data.subtotal?` to Rs. ${data.eligibleSubtotal.toLocaleString('en-PK')} of eligible items`:''}.`, ok: true });
      } else {
        clearCoupon();
        setCouponMsg({ text: data.message ?? 'Invalid code.', ok: false });
      }
    } catch {
      if(!controller.signal.aborted)setCouponMsg({ text: 'Could not validate. Please try again.', ok: false });
    } finally {
      setChecking(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="cv-empty">
        <div className="cv-empty-bag" aria-hidden="true"><Image src="/images/cart/shopping-bag.webp" alt="" fill sizes="160px" unoptimized /></div>
        <p className="cv-eyebrow">A LITTLE ROOM FOR SOMETHING LOVELY</p>
        <h1 className="cv-empty-heading">Your bag is waiting.</h1>
        <p className="cv-empty-sub">Find a little something that feels like you.</p>
        <Link href="/shop" className="cv-empty-cta">Explore the collection <span aria-hidden="true">↗</span></Link>
      </main>
    );
  }

  const itemCount = items.reduce((n, item) => n + item.quantity, 0);

  return (
    <>
      <main className="cv-wrap">
        <div className="cv-lahore">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.4" /></svg>
          <span><strong>Hey, Lahore!</strong> Currently delivering within Lahore only.</span>
        </div>

        <div className="cv-layout">
          <div className="cv-items-col">
            <header className="cv-items-header">
              <p className="cv-eyebrow">THE SASSY EDIT / YOUR BAG</p>
              <h1 className="cv-heading">Good taste, bestie.</h1>
              <p className="cv-heading-sub" aria-live="polite">{itemCount} little {itemCount === 1 ? 'thing' : 'things'} in your bag.</p>
              <Link href="/shop" className="cv-continue">Continue shopping <span aria-hidden="true">→</span></Link>
            </header>

            <div className="cv-items" aria-label="Your selected jewellery">
              {items.map(item => (
                <article key={item.lineId || item.productId} className={`cv-row${removing.has(item.lineId || item.productId) ? ' is-removing' : ''}`} data-product={item.productId} aria-label={item.name} aria-busy={removing.has(item.lineId || item.productId)} onAnimationEnd={event => { if (event.target === event.currentTarget && removing.has(item.lineId || item.productId)) { removeItem(item.lineId || item.productId); setRemoving(current => { const next = new Set(current); next.delete(item.lineId || item.productId); return next; }); } }}>
                  <Link href={`/shop/${item.slug}`} className="cv-row-img" aria-label={`View ${item.name}`}>
                    <Image src={item.imageUrl} alt={item.name} fill sizes="(max-width: 700px) 80px, 120px" style={{ objectFit: 'contain' }} />
                  </Link>
                  <div className="cv-row-info">
                    <h2 className="cv-row-name"><Link href={`/shop/${item.slug}`}>{item.name}</Link></h2>
                    <p className="cv-row-price">Rs. {item.price.toLocaleString()}</p>
                    {appliedCoupon?.eligibleLineKeys&&<p className="cv-coupon-note">{appliedCoupon.eligibleLineKeys.includes(`${item.productId}:${item.variantId||''}`)?'Coupon eligible':'Coupon excluded'}</p>}
                    {(item.variantLabel || item.size) && <p className="cv-row-price">{[item.variantLabel,item.size].filter(Boolean).join(' · ')}</p>}
                  </div>
                  <div className="cv-row-qty" role="group" aria-label={`Quantity for ${item.name}`}>
                    <button type="button" disabled={removing.has(item.lineId || item.productId)} aria-label={`Decrease quantity of ${item.name}`} onClick={() => item.quantity === 1 ? removeWithAnimation(item.lineId || item.productId) : updateQuantity(item.lineId || item.productId, item.quantity - 1)}>−</button>
                    <span key={item.quantity} aria-live="polite">{item.quantity}</span>
                    <button type="button" disabled={removing.has(item.lineId || item.productId)} aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.lineId || item.productId, item.quantity + 1)}>+</button>
                  </div>
                  <p className="cv-row-total">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                  <button type="button" className="cv-row-remove" disabled={removing.has(item.lineId || item.productId)} aria-label={`Remove ${item.name}`} onClick={() => removeWithAnimation(item.lineId || item.productId)}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                  </button>
                </article>
              ))}
            </div>
          </div>

          <div className="cv-order-col">
            <CartShoppingBag />
            <aside className="cv-summary" aria-labelledby="cv-summary-heading">
              <h2 id="cv-summary-heading" className="cv-summary-heading">Order summary</h2>
              <p className="cv-summary-count">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
              <div className="cv-summary-rows">
                <div className="cv-summary-row"><span>Subtotal</span><span>Rs. {subtotal.toLocaleString()}</span></div>
                {appliedCoupon && <div className="cv-summary-row cv-summary-discount"><span>Discount ({appliedCoupon.code})</span><span>−Rs. {appliedCoupon.discountAmount.toLocaleString()}</span></div>}
                <div className="cv-summary-row cv-summary-total"><span>Total</span><span>Rs. {total.toLocaleString()}</span></div>
              </div>
              <div className="cv-coupon">
                <input type="text" placeholder="Discount code" value={code} disabled={checking} onChange={event => setCode(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); handleApplyCoupon(); } }} aria-label="Discount code" />
                <button type="button" onClick={handleApplyCoupon} disabled={checking}>{checking ? 'Checking…' : 'Apply'}</button>
              </div>
              {couponMsg && <p className={`cv-coupon-msg${couponMsg.ok && appliedCoupon ? ' ok' : ''}`} role="status">{couponMsg.ok && !appliedCoupon ? 'Bag updated. Reapply your discount code.' : couponMsg.text}</p>}
              <Link href="/checkout" className="cv-checkout-btn">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Proceed to Checkout
              </Link>
              <p className="cv-delivery-note">Delivery charges, if any, will be confirmed separately.</p>
              <p className="cv-checkout-note">No online payment required. WhatsApp is optional.</p>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
