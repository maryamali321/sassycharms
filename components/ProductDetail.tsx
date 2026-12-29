'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import type { Product } from '@/lib/types';
import type { InfoSection } from '@/lib/product-info-config';
import { CATEGORIES } from '@/lib/categories';
import { useCart } from './CartProvider';
import ZoomImage from './ZoomImage';
import { isGiftingLocked } from '@/lib/gifting-config';
import {isProductOnSale,productSalePercent} from '@/lib/product-pricing';
import {findPair,pairGroups,pairStockCount} from '@/lib/product-variants';

/* ── Category eyebrow labels ─────────────────────────────── */
const CATEGORY_EDITS: Record<string, string> = {
  'rings':        'The Ring Edit',
  'couple-rings': 'The Couple Edit',
  'locket-sets':  'The Locket Edit',
  'hand-cuffs':   'The Cuff Edit',
  'bracelets':    'The Bracelet Edit',
  'nails':        'The Nail Edit',
  'pendants':     'The Pendant Edit',
  'waist-chains': 'The Chain Edit',
};

/* ── Favourites (localStorage) ───────────────────────────── */
function useFavourite(productId: string) {
  const [saved, setSaved] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('saasycharms-favs');
      if (raw) {
        const favs = new Set(JSON.parse(raw) as string[]);
        setSaved(favs.has(productId));
      }
    } catch { /* ignore */ }
    setHydrated(true);
  }, [productId]);

  function toggle() {
    try {
      const raw = localStorage.getItem('saasycharms-favs');
      const favs = new Set(raw ? (JSON.parse(raw) as string[]) : []);
      if (favs.has(productId)) { favs.delete(productId); setSaved(false); }
      else                      { favs.add(productId);    setSaved(true);  }
      localStorage.setItem('saasycharms-favs', JSON.stringify([...favs]));
    } catch { /* ignore */ }
  }

  return { saved: hydrated ? saved : false, toggle };
}

/* ── Component ───────────────────────────────────────────── */
export default function ProductDetail({ product, infoSections }: { product: Product; infoSections: InfoSection[] }) {
  const { addItem } = useCart();
  const { saved, toggle: toggleFav } = useFavourite(product._id);

  const images = [product.imageUrl, ...(product.gallery ?? [])];
  const [activeIdx,    setActiveIdx]    = useState(0);
  const [quantity,     setQuantity]     = useState(1);
  const [variantId,setVariantId]=useState(product.variants?.find(option=>option.stockQuantity>0)?.id || '');
  const selectedVariant=product.variants?.find(option=>option.id===variantId);
  const groups=pairGroups(product);
  const [hisId,setHisId]=useState(groups?.his.find(option=>option.stockQuantity>0)?.id || '');
  const [herId,setHerId]=useState(groups?.her.find(option=>option.stockQuantity>0)?.id || '');
  const pair=findPair(product,hisId,herId);
  const price=pair?.price??(groups?product.price:selectedVariant?.price??product.price);
  const onSale=isProductOnSale(product,price);const salePercent=productSalePercent(product,price);const badge=onSale?(salePercent?`${salePercent}% off`:'Sale'):(product.badge==='Sale'?'':product.badge);
  const availableStock=groups?pair?.stock??0:selectedVariant?.stockQuantity ?? product.stockQuantity;
  const stockCount=groups?pairStockCount(groups):product.stockQuantity;
  const [added,        setAdded]        = useState(false);
  const [openSection,  setOpenSection]  = useState<number | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showSticky,   setShowSticky]   = useState(false);

  const actionsRef = useRef<HTMLDivElement>(null);

  const comingSoon=isGiftingLocked(product);
  const outOfStock = stockCount <= 0 || (!groups && Boolean(product.variants?.length) && (!selectedVariant || selectedVariant.stockQuantity<=0));
  const sizeShort  = Boolean(groups) && availableStock<=0;
  const lowStock   = !comingSoon && !outOfStock && stockCount <= 5;

  const activeImage    = images[activeIdx];
  const categoryLabel  = CATEGORIES.find(c => c.value === product.category)?.label ?? product.category;
  const eyebrow        = CATEGORY_EDITS[product.category] ?? categoryLabel;

  /* Escape key closes lightbox */
  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setLightboxOpen(false); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  /* Sticky bar: appear when "Add to Bag" scrolls out of view */
  useEffect(() => {
    const el = actionsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowSticky(!entry.isIntersecting),
      { threshold: 0, rootMargin: '0px 0px -20px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [outOfStock]);

  function handleAddToBag() {
    if (outOfStock || sizeShort || comingSoon || added) return;
    if (pair) addItem(product, quantity, pair.his.id, pair.her.id);
    else addItem(product, quantity, variantId || undefined);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function openLightbox() { setLightboxOpen(true); }
  function closeLightbox() { setLightboxOpen(false); }

  return (
    <div className="pd-layout">

      {/* ── Gallery column ── */}
      <div className="pd-gallery">
        <div className="pd-gallery-glow" aria-hidden="true" />

        {/* Main image */}
        <div
          className="pd-gallery-frame"
          onClick={openLightbox}
          role="button"
          tabIndex={0}
          aria-label="Open full image"
          onKeyDown={e => e.key === 'Enter' && openLightbox()}
        >
          <Image
            src={activeImage}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="pd-gallery-img"
            style={{ objectFit: 'cover' }}
            priority
          />

          {badge && (
            <span className={`pd-badge pd-badge-${onSale?'sale':product.badge?.toLowerCase()}`} aria-label={badge}>
              {badge}
            </span>
          )}

          {lowStock && (
            <span className="pd-gallery-scarcity">
              Only {stockCount} left
            </span>
          )}

          <span className="pd-gallery-label" aria-hidden="true">A closer look</span>

          <button
            type="button"
            className="pd-gallery-expand"
            aria-label="View full image"
            onClick={e => { e.stopPropagation(); openLightbox(); }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
            </svg>
          </button>
        </div>

        {/* Thumbnails when multiple images */}
        {images.length > 1 ? (
          <div className="pd-thumbs" role="list" aria-label="Product images">
            {images.map((img, idx) => (
              <button
                key={img + idx}
                type="button"
                role="listitem"
                className={`pd-thumb-btn${idx === activeIdx ? ' active' : ''}`}
                onClick={() => setActiveIdx(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={idx === activeIdx}
              >
                <Image src={img} alt="" fill sizes="80px" style={{ objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        ) : (
          <div className="pd-dots" aria-hidden="true">
            <span className="pd-dot active" />
          </div>
        )}
      </div>

      {/* ── Info column ── */}
      <div className="pd-info">

        {/* Eyebrow + fav */}
        <div className="pd-info-top">
          <p className="pd-eyebrow">{eyebrow}</p>
          <button
            type="button"
            className={`pd-fav-btn${saved ? ' saved' : ''}`}
            onClick={toggleFav}
            aria-label={saved ? 'Remove from saved' : 'Save for later'}
            aria-pressed={saved}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <h1 className="pd-name">{product.name}</h1>

        {/* Price */}
        <div className="pd-price-row">
          <span className="pd-price">Rs. {price.toLocaleString()}</span>
          {onSale ? (
            <>
              <span className="pd-price-old">Rs. {Number(product.oldPrice).toLocaleString()}</span>
              <span className="pd-price-save">
                {salePercent?`${salePercent}% off`:'On sale'}
              </span>
            </>
          ) : null}
        </div>

        {product.description ? (
          <p className="pd-description">{product.description}</p>
        ) : null}
        {product.couponEligible===false&&<p className="pd-coupon-note">Coupons do not apply to this piece.</p>}

        {/* Stock status */}
        <div className={`pd-stock${outOfStock ? ' out-stock' : lowStock ? ' low-stock' : ' in-stock'}`}>
          <span className="pd-stock-dot" aria-hidden="true" />
          <span>
            {comingSoon?'Coming Soon':outOfStock
              ? 'Out of stock'
              : lowStock
                ? `Only ${stockCount} left`
                : 'In stock'}
          </span>
        </div>

        {groups && (
          <div className="pd-pair">
            {([['His size', groups.his, hisId, setHisId], ['Her size', groups.her, herId, setHerId]] as const).map(([title, options, chosen, choose]) => (
              <fieldset className="pd-pair-group" key={title}>
                <legend>{title}</legend>
                <div className="pd-pair-options">
                  {options.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      className={`pd-pair-option${option.id === chosen ? ' active' : ''}`}
                      onClick={() => { choose(option.id); setQuantity(1); }}
                      disabled={option.stockQuantity <= 0}
                      aria-pressed={option.id === chosen}
                      aria-label={`${title} ${option.size || option.label}${option.stockQuantity <= 0 ? ', sold out' : ''}`}
                    >
                      {option.size || option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
            <p className="pd-pair-note">{sizeShort ? 'Not enough stock for this size combination. Please choose another size.' : 'Price is for the pair: one ring for him and one for her.'}</p>
          </div>
        )}
        {!groups && Boolean(product.variants?.length) && <label style={{display:'grid',gap:8,margin:'18px 0',fontWeight:600,fontSize:14}}>Size / option<select aria-label="Size or variant" value={variantId} onChange={event=>{setVariantId(event.target.value);setQuantity(1);}} style={{padding:12,borderRadius:10,border:'1px solid #cba49f',background:'#f8eff1',color:'#4d0e13',font:'inherit'}}>{product.variants!.map(option=><option value={option.id} key={option.id} disabled={option.stockQuantity<=0}>{option.label}{option.size?` · ${option.size}`:''}{option.stockQuantity<=0?' — sold out':''}</option>)}</select></label>}
        {/* Quantity + Add to Bag */}
        {comingSoon&&<p className="pd-stock">Gifting Studio — Coming Soon. Purchasing is not available yet.</p>}
        {!outOfStock && !comingSoon ? (
          <div className="pd-actions" ref={actionsRef}>
            <div className="pd-qty" role="group" aria-label="Quantity">
              <button
                type="button"
                className="pd-qty-btn"
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="pd-qty-num" aria-live="polite" aria-atomic="true">{quantity}</span>
              <button
                type="button"
                className="pd-qty-btn"
                onClick={() => setQuantity(q => Math.min(availableStock, q + 1))}
                disabled={quantity >= availableStock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className={`pd-add-btn${added ? ' added' : ''}`}
              onClick={handleAddToBag}
              disabled={added || sizeShort}
            >
              {added ? (
                '✓ Added to Bag'
              ) : (
                <>
                  Add to Bag
                  <span className="pd-add-btn-arrow" aria-hidden="true">→</span>
                </>
              )}
            </button>
          </div>
        ) : null}

        {outOfStock && !comingSoon ? (
          <p className="pd-out-hint">This item is currently out of stock. Check back soon.</p>
        ) : null}

        <p className="pd-whatsapp-hint">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8a19.79 19.79 0 01-3.07-8.63A2 2 0 012 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
          </svg>
          Website checkout. WhatsApp support is optional.
        </p>

        {/* Trust strip */}
        <div className="pd-trust" aria-label="Service information">
          <div className="pd-trust-item">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M12 2 3 7l9 5 9-5-9-5Z"/>
              <path d="M3 12l9 5 9-5"/>
            </svg>
            <span className="pd-trust-label">Made for<br/>your style</span>
          </div>
          <div className="pd-trust-item">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M1 3h15v13H1z"/>
              <path d="M16 8h4l3 3v5h-7V8Z"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            <span className="pd-trust-label">Delivery in<br/>Lahore only</span>
          </div>
        </div>

        {/* Accordions */}
        <div className="pd-accordion">
          {infoSections.filter(section => section.title).map((section, index) => (
            <div className="pd-accordion-item" key={index}>
              <button
                type="button"
                className="pd-accordion-trigger"
                onClick={() => setOpenSection(curr => curr === index ? null : index)}
                aria-expanded={openSection === index}
              >
                <span>{section.title}</span>
                <span className="pd-accordion-icon" aria-hidden="true">
                  {openSection === index ? '−' : '+'}
                </span>
              </button>
              <div className={`pd-accordion-body-wrap${openSection === index ? ' open' : ''}`}>
                <div className="pd-accordion-body-inner">
                  <p className="pd-accordion-body">{section.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightboxOpen && createPortal(
        <div
          className="pd-lightbox"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Product image fullscreen view"
        >
          <button
            type="button"
            className="pd-lightbox-close"
            aria-label="Close fullscreen view"
            onClick={closeLightbox}
          >
            ✕
          </button>

          <div
            className="pd-lightbox-img-wrap"
            onClick={e => e.stopPropagation()}
          >
            <ZoomImage key={activeImage} src={activeImage} alt={product.name} />
          </div>

          {/* Navigate between images in lightbox */}
          {images.length > 1 && (
            <div className="pd-lightbox-nav">
              {images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  className={`pd-lightbox-dot${idx === activeIdx ? ' active' : ''}`}
                  onClick={e => { e.stopPropagation(); setActiveIdx(idx); }}
                  aria-label={`Image ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>,
        document.body,
      )}

      {/* ── Mobile sticky bar ── */}
      {!outOfStock && !comingSoon && (
        <div className={`pd-sticky-bar${showSticky ? '' : ' hidden'}`} aria-hidden={!showSticky}>
          <div className="pd-sticky-bar-info">
            <span className="pd-sticky-bar-name">{product.name}</span>
            <span className="pd-sticky-bar-price">Rs. {price.toLocaleString()}</span>
          </div>
          <button
            type="button"
            className="pd-sticky-bar-btn"
            onClick={handleAddToBag}
            disabled={sizeShort}
          >
            {added ? '✓ Added' : 'Add to Bag'}
          </button>
        </div>
      )}
    </div>
  );
}
