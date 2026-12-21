'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CouponDoc } from '@/lib/coupons';
import type {CouponProductOption} from '@/lib/admin-coupon-products';
import {CATEGORIES} from '@/lib/categories';

type CouponWithId = CouponDoc & { _id: string };

function ProductChoices({label,products,selected,onChange}:{label:string;products:CouponProductOption[];selected:string[];onChange:(ids:string[])=>void}){
 const [search,setSearch]=useState('');const options=[...products,...selected.filter(id=>!products.some(product=>product.id===id)).map(id=>({id,name:'Unavailable product',category:'',couponEligible:false}))];
 return <fieldset className="admin-coupon-choices"><legend>{label}</legend><input type="search" aria-label={`Search ${label.toLowerCase()}`} placeholder="Search products…" value={search} onChange={event=>setSearch(event.target.value)}/><div className="admin-coupon-options">{options.filter(product=>product.name.toLowerCase().includes(search.toLowerCase())).map(product=><label key={product.id}><input type="checkbox" checked={selected.includes(product.id)} onChange={event=>onChange(event.target.checked?[...selected,product.id]:selected.filter(id=>id!==product.id))}/><span>{product.name}{!product.couponEligible&&<small>Coupons disabled on this product</small>}</span></label>)}{!options.length&&<p>Add products to your catalogue first.</p>}</div><p className="admin-hint">{selected.length} selected</p></fieldset>;
}

export default function CouponForm({ coupon,products=[] }: { coupon?: CouponWithId;products?:CouponProductOption[] }) {
  const router = useRouter();
  const isEdit = Boolean(coupon);

  const [code, setCode] = useState(coupon?.code ?? '');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>(coupon?.discountType ?? 'percent');
  const [value, setValue] = useState(coupon?.value?.toString() ?? '');
  const [active, setActive] = useState(coupon?.active ?? true);
  const [showInBanner,setShowInBanner]=useState(coupon?.showInBanner ?? false);
  const [minOrderAmount, setMinOrderAmount] = useState(coupon?.minOrderAmount?.toString() ?? '');
  const [expiresAt, setExpiresAt] = useState(coupon?.expiresAt?.slice(0, 10) ?? '');
  const [appliesTo,setAppliesTo]=useState(coupon?.appliesTo||'all');
  const [categories,setCategories]=useState<string[]>(coupon?.categories||[]);
  const [productIds,setProductIds]=useState<string[]>(coupon?.productIds||[]);
  const [excludedProductIds,setExcludedProductIds]=useState<string[]>(coupon?.excludedProductIds||[]);
  const [excludeSaleItems,setExcludeSaleItems]=useState(coupon?.excludeSaleItems||false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      code,
      discountType,
      value: Number(value),
      active,
      showInBanner,
      minOrderAmount: minOrderAmount === '' ? null : Number(minOrderAmount),
      expiresAt,
      appliesTo,categories,productIds,excludedProductIds,excludeSaleItems,
    };

    try {
      const res = await fetch(isEdit ? `/api/admin/coupons/${coupon!._id}` : '/api/admin/coupons', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message ?? 'Something went wrong.');
        return;
      }
      router.push('/studio-access-x7p9/coupons');
      router.refresh();
    } catch {
      setError('Something went wrong — please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="admin-form-topbar">
        <h1>{isEdit ? 'Edit Coupon' : 'Add Coupon'}</h1>
        <div className="admin-form-topbar-actions">
          <Link href="/studio-access-x7p9/coupons" className="admin-btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="admin-btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Coupon'}
          </button>
        </div>
      </div>

      <div className="admin-card" style={{ maxWidth: 680 }}>
        <div className="admin-form-group" style={{ marginBottom: 16 }}>
          <label htmlFor="coupon-code">Code</label>
          <input id="coupon-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required minLength={2} maxLength={40} autoComplete="off" />
        </div>

        <div className="admin-form-row" style={{ marginBottom: 16 }}>
          <div className="admin-form-group">
            <label htmlFor="coupon-type">Discount Type</label>
            <select id="coupon-type" value={discountType} onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}>
              <option value="percent">Percentage off</option>
              <option value="fixed">Fixed amount off (Rs.)</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label htmlFor="coupon-value">Value ({discountType === 'percent' ? '%' : 'Rs.'})</label>
            <input id="coupon-value" type="number" value={value} onChange={(e) => setValue(e.target.value)} required min="0.01" max={discountType==='percent'?100:undefined} step="0.01" />
          </div>
        </div>

        <div className="admin-form-row" style={{ marginBottom: 16 }}>
          <div className="admin-form-group">
            <label htmlFor="coupon-minimum">Minimum Order Amount (Rs., optional)</label>
            <input
              id="coupon-minimum"
              type="number"
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              min="0"
              step="0.01"
            />
            <p className="admin-hint">Counts eligible items only.</p>
          </div>
          <div className="admin-form-group">
            <label htmlFor="coupon-expiry">Expires On (optional)</label>
            <input id="coupon-expiry" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            <p className="admin-hint">Valid until the end of this date in Pakistan.</p>
          </div>
        </div>

        <div className="admin-coupon-rules">
          <h2>Eligibility</h2><div className="admin-form-group"><label htmlFor="coupon-applies">Applies to</label><select id="coupon-applies" value={appliesTo} onChange={event=>setAppliesTo(event.target.value as typeof appliesTo)}><option value="all">All products</option><option value="categories">Selected categories</option><option value="products">Selected products</option></select></div>
          {appliesTo==='categories'&&<fieldset className="admin-coupon-choices"><legend>Eligible categories</legend><div className="admin-coupon-options">{CATEGORIES.filter(category=>category.value!=='all').map(category=><label key={category.value}><input type="checkbox" checked={categories.includes(category.value)} onChange={event=>setCategories(current=>event.target.checked?[...current,category.value]:current.filter(value=>value!==category.value))}/>{category.label}</label>)}</div></fieldset>}
          {appliesTo==='products'&&<ProductChoices label="Eligible products" products={products} selected={productIds} onChange={setProductIds}/>}
          <ProductChoices label="Excluded products (optional)" products={products} selected={excludedProductIds} onChange={setExcludedProductIds}/>
          <label className="admin-coupon-check"><input type="checkbox" checked={excludeSaleItems} onChange={event=>setExcludeSaleItems(event.target.checked)}/> Exclude products already on sale</label>
          <p className="admin-hint">Discount and minimum spend apply to eligible items only. Excluded products and products with coupons disabled never receive this code. Leave sale exclusion off to allow coupons on sale prices.</p>
        </div>

        <div className="admin-toggle-row">
          <p className="admin-toggle-row-label">Active</p>
          <label className="admin-switch">
            <input type="checkbox" aria-label="Active discount" checked={active} onChange={(e) => setActive(e.target.checked)} />
            <span className="admin-switch-track" />
          </label>
        </div>
        <div className="admin-toggle-row">
          <div><p className="admin-toggle-row-label">Show in website bar</p><p className="admin-hint">Advertise this code above the navbar. Only active, unexpired codes appear. If several are selected, the most recently updated eligible code appears.</p></div>
          <label className="admin-switch"><input type="checkbox" aria-label="Show coupon in website bar" checked={showInBanner} onChange={event=>setShowInBanner(event.target.checked)} /><span className="admin-switch-track" /></label>
        </div>
      </div>

      {error ? <p className="admin-error" role="alert" style={{ marginTop: 16, maxWidth: 520 }}>{error}</p> : null}
    </form>
  );
}
