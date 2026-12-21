'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Product, ProductBadge } from '@/lib/types';
import { IconBox, IconImage, IconPlus, IconTag } from './icons';

const CATEGORY_OPTIONS = [
  'rings',
  'couple-rings',
  'locket-sets',
  'hand-cuffs',
  'bracelets',
  'nails',
  'pendants',
  'waist-chains',
  'gifting-studio',
];
const BADGE_OPTIONS = ['', 'New', 'Hot'];
type VariantDraft={id:string;label:string;size:string;price:string;stockQuantity:string};

async function uploadFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message ?? 'Upload failed.');
  return data.url as string;
}

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [category, setCategory] = useState<Product['category']>(product?.category ?? 'rings');
  const [price, setPrice] = useState(product?.price?.toString() ?? '');
  const [oldPrice, setOldPrice] = useState(product?.oldPrice?.toString() ?? '');
  const [onSale,setOnSale]=useState(Boolean(product?.oldPrice&&product.oldPrice>product.price));
  const [couponEligible,setCouponEligible]=useState(product?.couponEligible!==false);
  const [badge, setBadge] = useState<ProductBadge>(product?.badge==='Sale'?'':product?.badge ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [stockQuantity, setStockQuantity] = useState(product?.stockQuantity?.toString() ?? '0');
  const [variants,setVariants]=useState<VariantDraft[]>((product?.variants || []).map(option=>({id:option.id,label:option.label,size:option.size || '',price:option.price?.toString() || '',stockQuantity:String(option.stockQuantity)})));
  const [images, setImages] = useState<string[]>(
    product ? [product.imageUrl, ...(product.gallery ?? [])].filter(Boolean) : []
  );

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleImagesChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    if(images.length+files.length>10){setError('Use up to 10 photos per product.');event.target.value='';return;}
    if(files.some(file=>!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type) || file.size>4*1024*1024)){setError('Choose JPG, PNG, WebP or AVIF photos up to 4 MB each.');event.target.value='';return;}
    setUploading(true);
    setError(null);
    try {
      for(const file of files){const url=await uploadFile(file);setImages(current=>[...current,url]);}
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, i) => i !== index));
  }

  function setAsMain(index: number) {
    setImages((current) => {
      const next = [...current];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (images.length === 0) {
      setError('Please upload at least one product image.');
      return;
    }
    setSubmitting(true);
    setError(null);
    if(onSale&&(!oldPrice||Number(oldPrice)<=Number(price))){setError('Original price must be higher than the selling price.');setSubmitting(false);return;}
    const options=variants.map(option=>({id:option.id,label:option.label.trim(),...(option.size.trim()?{size:option.size.trim()}:{}),...(option.price!==''?{price:Number(option.price)}:{}),stockQuantity:Number(option.stockQuantity)}));
    if(options.some(option=>!option.label || !Number.isInteger(option.stockQuantity) || option.stockQuantity<0 || (option.price!==undefined && (!Number.isFinite(option.price) || option.price<0)))){setError('Each option needs a name, a whole stock quantity and a valid price.');setSubmitting(false);return;}

    const payload = {
      name,
      slug: slug || name,
      category,
      price: Number(price),
      oldPrice: onSale ? Number(oldPrice) : null,
      couponEligible,
      badge,
      description,
      featured,
      stockQuantity: Number(stockQuantity),
      variants:options,
      imageUrl: images[0],
      gallery: images.slice(1),
    };

    try {
      const res = await fetch(isEdit ? `/api/admin/products/${product!._id}` : '/api/admin/products', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message ?? 'Something went wrong.');
        return;
      }
      router.push('/studio-access-x7p9/products');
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
        <h1>{isEdit ? 'Edit Product' : 'Add Product'}</h1>
        <div className="admin-form-topbar-actions">
          <Link href="/studio-access-x7p9/products" className="admin-btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="admin-btn-primary" disabled={submitting || uploading}>
            {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>

      {error ? <p className="admin-error" role="alert" style={{ marginBottom: 16 }}>{error}</p> : null}

      <div className="admin-form-layout">
        <div className="admin-form-main">
          <div className="admin-card admin-product-basic">
            <p className="admin-card-title">
              <span className="admin-card-title-icon">
                <IconBox size={14} />
              </span>
              Basic Info
            </p>

            <div className="admin-form-row" style={{ marginBottom: 16 }}>
              <div className="admin-form-group">
                <label htmlFor="product-name">Name</label>
                <input id="product-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={150} />
              </div>
              <div className="admin-form-group">
                <label htmlFor="product-slug">Slug (optional)</label>
                <input id="product-slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={name} />
              </div>
            </div>

            <div className="admin-form-group">
              <label htmlFor="product-description">Description</label>
              <textarea id="product-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={5} />
            </div>
          </div>

          <div className="admin-card admin-product-photos">
            <p className="admin-card-title">
              <span className="admin-card-title-icon">
                <IconImage size={14} />
              </span>
              Photos
            </p>
            <p className="admin-hint" style={{ marginBottom: 14 }}>
              The first photo is used everywhere as the main image — click the star on any other photo
              to make it first.
              {' '}JPG, PNG, WebP or AVIF. Up to 4 MB each, 10 photos per product.
            </p>

            <div className="admin-image-manager">
              {images.map((url, index) => (
                <div className="admin-image-tile" key={`${url}-${index}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" />
                  {index === 0 ? <span className="admin-image-tile-main-badge">Main</span> : null}
                  <div className="admin-image-tile-actions">
                    {index !== 0 ? (
                      <button
                        type="button"
                        className="admin-image-tile-set-main"
                        title="Set as main image"
                        aria-label={`Set photo ${index+1} as main image`}
                        onClick={() => setAsMain(index)}
                      >
                        ★
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="admin-image-tile-remove"
                      title="Remove"
                      aria-label={`Remove photo ${index+1}`}
                      onClick={() => removeImage(index)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}

              <label className="admin-image-upload-tile">
                {uploading ? '…' : <IconPlus size={20} />}
                {uploading ? 'Uploading' : 'Add Photo'}
                <input type="file" aria-label="Product photos" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={handleImagesChange} disabled={uploading || images.length>=10} />
              </label>
            </div>
          </div>
        </div>

        <div className="admin-form-side">
          <div className="admin-card admin-product-pricing">
            <p className="admin-card-title">Pricing</p>
            <div className="admin-form-group" style={{ marginBottom: 14 }}>
              <label htmlFor="product-price">Price (Rs.)</label>
              <input id="product-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} required min="0" step="0.01" />
              <p className="admin-hint">The price customers pay, including any product sale.</p>
            </div>
            <div className="admin-toggle-row"><div><p className="admin-toggle-row-label">On sale</p><p className="admin-hint">Show an original price and an automatic discount badge for this product.</p></div><label className="admin-switch"><input type="checkbox" aria-label="On sale" checked={onSale} onChange={event=>setOnSale(event.target.checked)}/><span className="admin-switch-track"/></label></div>
            {onSale&&<div className="admin-form-group"><label htmlFor="product-old-price">Original price (Rs.)</label><input id="product-old-price" type="number" value={oldPrice} onChange={event=>setOldPrice(event.target.value)} required min="0.01" step="0.01"/><p className="admin-hint">Must be higher than Price (Rs.). Options use their own selling price; a sale appears only when it is below this original price.</p></div>}
            <div className="admin-toggle-row"><div><p className="admin-toggle-row-label">Allow coupons</p><p className="admin-hint">Turn off to exclude this product from every coupon, even an all-products code.</p></div><label className="admin-switch"><input type="checkbox" aria-label="Allow coupons on this product" checked={couponEligible} onChange={event=>setCouponEligible(event.target.checked)}/><span className="admin-switch-track"/></label></div>
          </div>

          <div className="admin-card admin-product-inventory">
            <p className="admin-card-title">Inventory</p>
            <p className="admin-hint">Add sizes or colours when customers need to choose an option. Leave the price blank to use the main price.</p>
            {variants.map((option,index)=><fieldset key={option.id} className="admin-variant-row"><legend>Option {index+1}</legend><div className="admin-variant-fields">{(['label','size','price','stockQuantity'] as const).map(field=><div className="admin-form-group" key={field}><label htmlFor={`${option.id}-${field}`}>{field==='label'?'Option name':field==='size'?'Size (optional)':field==='price'?'Price (Rs., optional)':'Stock'}</label><input id={`${option.id}-${field}`} type={field==='price'||field==='stockQuantity'?'number':'text'} min={field==='price'||field==='stockQuantity'?0:undefined} step={field==='price'?'0.01':field==='stockQuantity'?'1':undefined} required={field==='label'||field==='stockQuantity'} maxLength={field==='label'?100:field==='size'?40:undefined} value={option[field]} onChange={event=>setVariants(current=>current.map(item=>item.id===option.id?{...item,[field]:event.target.value}:item))} /></div>)}</div><button type="button" className="admin-btn-danger" aria-label={`Remove option ${index+1}`} onClick={()=>setVariants(current=>current.filter(item=>item.id!==option.id))}>Remove option</button></fieldset>)}
            <button type="button" className="admin-btn-secondary" disabled={variants.length>=50} onClick={()=>setVariants(current=>[...current,{id:`option-${crypto.randomUUID().slice(0,12)}`,label:'',size:'',price:'',stockQuantity:'0'}])}>+ Add size / option</button>
            <div className="admin-form-group">
              <label htmlFor="product-stock">Stock Quantity</label>
              <input
                id="product-stock"
                type="number"
                value={variants.length?variants.reduce((sum,option)=>sum+(Number(option.stockQuantity)||0),0):stockQuantity}
                readOnly={variants.length>0}
                onChange={(e) => setStockQuantity(e.target.value)}
                required
                min="0"
                step="1"
              />
              {variants.length>0&&<p className="admin-hint">Calculated from the option stock above.</p>}
            </div>
          </div>

          <div className="admin-card admin-product-organization">
            <p className="admin-card-title">
              <span className="admin-card-title-icon">
                <IconTag size={14} />
              </span>
              Organization
            </p>

            <div className="admin-form-group" style={{ marginBottom: 14 }}>
              <label htmlFor="product-category">Category</label>
              <select id="product-category" value={category} onChange={(e) => setCategory(e.target.value as Product['category'])}>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {category==='gifting-studio'&&<p className="admin-hint">Future gifts remain unavailable to purchase while Gifting Studio is Coming Soon.</p>}
            </div>

            <div className="admin-form-group" style={{ marginBottom: 14 }}>
              <label htmlFor="product-badge">Badge</label>
              <select id="product-badge" value={badge} onChange={(e) => setBadge(e.target.value as ProductBadge)}>
                {BADGE_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b || 'None'}
                  </option>
                ))}
              </select>
              <p className="admin-hint">Sale badges are generated automatically from the pricing section.</p>
            </div>

            <div className="admin-toggle-row">
              <div>
                <p className="admin-toggle-row-label">Featured</p>
                <p className="admin-toggle-row-hint">Show on the homepage</p>
              </div>
              <label className="admin-switch">
                <input type="checkbox" aria-label="Featured product" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                <span className="admin-switch-track" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
