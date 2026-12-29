'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter,useSearchParams } from 'next/navigation';
import { CATEGORIES } from '@/lib/categories';
import type { Product } from '@/lib/types';
import { useCart } from './CartProvider';
import BrandLogo from './BrandLogo';
import ExploreHero from './ExploreHero';
import ShopFilterPopover from './ShopFilterPopover';
import TrackOrderNavLink from './TrackOrderNavLink';
import ShopSortControl, {type SortOption} from './ShopSortControl';
import {GiftingFeature,GiftingBanner} from './GiftingFeature';
import {GIFTING_DEFAULTS,isGiftingLocked,type GiftingSettings} from '@/lib/gifting-config';
import {isProductOnSale,productSalePercent} from '@/lib/product-pricing';


/* ─── Favourites (localStorage) ─────────────────────────────── */

function useFavourites() {
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('saasycharms-favs');
      if (raw) setFavIds(new Set(JSON.parse(raw)));
    } catch { /* ignore */ }
    setHydrated(true);
  }, []);

  const toggle = useCallback((id: string) => {
    setFavIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      try { localStorage.setItem('saasycharms-favs', JSON.stringify([...next])); } catch { /* ignore */ }
      return next;
    });
  }, []);

  return { favIds: hydrated ? favIds : new Set<string>(), toggle, count: hydrated ? favIds.size : 0 };
}

/* ─── Toast ──────────────────────────────────────────────────── */

function useToast() {
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  const show = useCallback((text: string) => {
    setMsg(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 2200);
  }, []);
  return { msg, show };
}

/* ─── Filter & Sort Panel ────────────────────────────────────── */


function FavPanel({
  open, onClose, products, favIds, onToggleFav,
}: {
  open: boolean; onClose: () => void;
  products: Product[]; favIds: Set<string>; onToggleFav: (id: string) => void;
}) {
  const { addItem, items: cartItems } = useCart();
  const router=useRouter();
  const [mounted, setMounted] = useState(false);
  const favProducts = products.filter(p => favIds.has(p._id));
  const inCartIds = useMemo(() => new Set(cartItems.map(i => i.productId)), [cartItems]);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  if (!mounted) return null;

  const count = favProducts.length;
  const subtitle = count === 0
    ? 'Nothing saved yet.'
    : count === 1 ? '1 little obsession saved.' : `${count} little obsessions saved.`;

  return createPortal(
    <>
      {/* Overlay */}
      <div
        className={`sc-fav-overlay${open ? ' sc-fav-overlay--open' : ''}`}
        onClick={onClose} aria-hidden="true" />

      {/* Drawer */}
      <aside
        className={`sc-fav-drawer${open ? ' sc-fav-drawer--open' : ''}`}
        role="dialog" aria-label="Your favourites" aria-modal="true">

        {/* Head */}
        <div className="sc-fav-head">
          <div className="sc-fav-head-text">
            <p className="sc-fav-title">Your favourites</p>
            <p className="sc-fav-subtitle">{subtitle}</p>
          </div>
          <button className="sc-fav-close" onClick={onClose} type="button" aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="sc-fav-body">
          {count === 0 ? (
            <div className="sc-fav-empty">
              <svg className="sc-fav-empty-icon" width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                  stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <p className="sc-fav-empty-title">Nothing saved yet</p>
              <p className="sc-fav-empty-hint">Tap the heart on any piece to save it here.</p>
            </div>
          ) : (
            <ul className="sc-fav-list">
              {favProducts.map(p => (
                <li key={p._id} className="sc-fav-item">
                  <Link href={`/shop/${p.slug}`} className="sc-fav-img-wrap" onClick={onClose} tabIndex={-1}>
                    <Image src={p.imageUrl} alt={p.name} fill style={{ objectFit: 'cover' }} sizes="80px" />
                  </Link>
                  <div className="sc-fav-info">
                    <Link href={`/shop/${p.slug}`} className="sc-fav-name" onClick={onClose}>
                      {p.name}
                    </Link>
                    <p className="sc-fav-price">Rs. {p.price.toLocaleString()}</p>
                    <div className="sc-fav-row">
                      <button
                        className={`sc-fav-add-btn${inCartIds.has(p._id) ? ' sc-fav-add-btn--done' : ''}`}
                        type="button"
                        onClick={() => { if(p.variants?.length){router.push(`/shop/${p.slug}`);onClose();return;}if (!inCartIds.has(p._id) && p.stockQuantity>0) addItem(p); }}
                        disabled={inCartIds.has(p._id) || p.stockQuantity<=0}
                        aria-label={inCartIds.has(p._id) ? `${p.name} is in your bag` : `Add ${p.name} to bag`}>
                        {p.stockQuantity<=0?'Sold out':inCartIds.has(p._id) ? 'In Bag ✓' : p.variants?.length?'Choose options':'Add to bag'}
                      </button>
                      <button
                        className="sc-fav-remove" type="button"
                        onClick={() => onToggleFav(p._id)}
                        aria-label={`Remove ${p.name} from saved`}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                          <path d="M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="sc-fav-foot">
          <button className="sc-fav-continue" type="button" onClick={onClose}>
            Continue exploring
          </button>
        </div>
      </aside>
    </>,
    document.body
  );
}

/* ─── Product Card ───────────────────────────────────────────── */

const CARD_BG = ['#F0E5DF', '#E8D8CE', '#EDE3D8'];

const CAT_FALLBACK: Record<string, string> = {
  'rings': '💍', 'couple-rings': '💑', 'locket-sets': '📿',
  'hand-cuffs': '✨', 'bracelets': '⚜️', 'nails': '💅',
  'pendants': '🌙', 'waist-chains': '✦',
};

function ScCard({
  product, index, isFav, onToggleFav,onAdded,
}: {
  product: Product; index: number;
  isFav: boolean; onToggleFav: (id: string) => void;
  onAdded:(name:string)=>void;
}) {
  const { addItem } = useCart();
  const router=useRouter();
  const [added,    setAdded]    = useState(false);
  const [imgError, setImgError] = useState(false);
  const onSale=isProductOnSale(product);const percent=productSalePercent(product);const badge=onSale?(percent?`${percent}% off`:'Sale'):(product.badge==='Sale'?'':product.badge);
  const bg  = CARD_BG[index % CARD_BG.length];
  const num = String(index + 1).padStart(2, '0');

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    if(isGiftingLocked(product) || product.stockQuantity<=0)return;
    if(product.variants?.length){router.push(`/shop/${product.slug}`);return;}
    addItem(product);
    onAdded(product.name);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function handleFav(e: React.MouseEvent) {
    e.preventDefault();
    onToggleFav(product._id);
  }

  return (
    <article className={`sc-card${product.stockQuantity<=0?' sc-card--sold':''}`} data-product-id={product._id}>
      {/* ── Image ── */}
      <div className="sc-card-media" style={{background:bg}}><Link href={`/shop/${product.slug}`} className="se-image-link" aria-label={product.name}>

        {imgError ? (
          <span className="sc-image-unavailable">Photo unavailable</span>
        ) : (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            style={{ objectFit: 'cover' }}
            onError={() => setImgError(true)}
          />
        )}
        {!imgError && product.gallery?.find(image=>image!==product.imageUrl) && <Image className="se-card-secondary" src={product.gallery.find(image=>image!==product.imageUrl)!} alt="" fill sizes="(max-width:700px) 50vw, 25vw" style={{objectFit:'cover'}} />}

        {/* Hover overlay */}
        <div className="sc-card-overlay">
          <span className="sc-card-view-hint">View Details →</span>
        </div>
        </Link>

        {/* Number chip */}
        <span className="sc-card-num" aria-hidden="true">{num}</span>

        {/* Heart */}
        <button
          className={`sc-card-wish${isFav ? ' sc-card-wish--active' : ''}`}
          type="button"
          aria-label={isFav ? 'Remove from saved' : 'Save to favourites'}
          onClick={handleFav}>
          {isFav ? '♥' : '♡'}
        </button>

        {badge && (
          <span className={`sc-card-badge sc-card-badge--${onSale?'sale':product.badge?.toLowerCase()}`}>
            {badge}
          </span>
        )}
      </div>

      {/* ── Info ── */}
      <div className="sc-card-info">
        <p className="sc-card-name">
          <Link href={`/shop/${product.slug}`}>{product.name}</Link>
        </p>
        <p className="sc-card-price">
          Rs. {product.price.toLocaleString()}
          {onSale && (
            <span className="sc-card-old"> Rs. {Number(product.oldPrice).toLocaleString()}</span>
          )}
        </p>
        <button
          className={`sc-card-add-btn${added ? ' sc-card-add-btn--done' : ''}`}
          onClick={handleAdd} type="button"
          disabled={isGiftingLocked(product) || product.stockQuantity<=0}
          aria-label={product.variants?.length?`Choose options for ${product.name}`:`Add ${product.name} to bag`}>
          {added
            ? '✓ Added to Bag'
            : <><span>{isGiftingLocked(product)?'Coming Soon':product.stockQuantity<=0?'Sold out':product.variants?.length?'Choose options':'Add to bag'}</span></>}
        </button>
      </div>
    </article>
  );
}

/* ─── Product Grid ───────────────────────────────────────────── */

function ProductGrid({
  products, favIds, onToggleFav,onAdded,
}: {
  products: Product[]; favIds: Set<string>; onToggleFav: (id: string) => void;
  onAdded:(name:string)=>void;
}) {
  if (products.length === 0) {
    return (
      <div className="sc-no-results">
        <span className="sc-no-results-icon">✦</span>
        <p className="sc-no-results-msg">No pieces found</p>
        <p className="sc-no-results-hint">Try adjusting your filters or browsing a different category.</p>
      </div>
    );
  }

  const mod = products.length <= 2 ? ' sc-pg--two' : products.length <= 4 ? ' sc-pg--four' : '';

  return (
    <div className={`sc-pg${mod}`}>
      {products.map((p, i) => (
        <ScCard key={p._id} product={p} index={i} isFav={favIds.has(p._id)} onToggleFav={onToggleFav} onAdded={onAdded} />
      ))}
    </div>
  );
}

/* ─── Main Experience ────────────────────────────────────────── */

export default function ShopExperience({ products,giftingSettings=GIFTING_DEFAULTS }: { products: Product[];giftingSettings?:GiftingSettings }) {
  const filterAnchor=useRef<HTMLButtonElement>(null);
  const closeFilters=useCallback(()=>setPanelOpen(false),[]);
  const searchParams  = useSearchParams();
  const requested=searchParams.get('category') ?? 'all';
  const initialCat=CATEGORIES.some(category=>category.value===requested)?requested:'all';

  const [activeCat,   setActiveCat]   = useState(initialCat);
  const [minPrice,    setMinPrice]    = useState('');
  const [maxPrice,    setMaxPrice]    = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort,        setSort]        = useState<SortOption>('newest');
  const [search,      setSearch]      = useState('');
  const [panelOpen,   setPanelOpen]   = useState(false);
  const [favPanelOpen,setFavPanelOpen]= useState(false);
  const showFavourites=favPanelOpen || searchParams.get('saved')==='1';
  function closeFavourites(){setFavPanelOpen(false);const url=new URL(window.location.href);url.searchParams.delete('saved');window.history.replaceState(null,'',url.pathname+url.search);}

  const { count }                     = useCart();
  const { favIds, toggle: toggleFav, count: favCount } = useFavourites();
  const { msg: toastMsg, show: showToast } = useToast();

  const hasFilters = !!(minPrice || maxPrice || inStockOnly);

  const giftingLocked=activeCat==='gifting-studio' && giftingSettings.availability!=='available';
  const visibleProducts=useMemo(()=>products.filter(product=>!isGiftingLocked(product)),[products]);
  useEffect(()=>setActiveCat(initialCat),[initialCat]);
  function selectCategory(category:string){setActiveCat(category);setPanelOpen(false);const url=new URL(window.location.href);if(category==='all')url.searchParams.delete('category');else url.searchParams.set('category',category);window.history.replaceState(null,'',url.pathname+url.search);}

  /* Wrapped toggleFav so we can show a toast */
  function handleToggleFav(id: string) {
    const wasLiked = favIds.has(id);
    toggleFav(id);
    showToast(wasLiked ? 'Removed from saved' : 'Saved ♥');
  }

  const filteredProducts = useMemo(() => {
    let r = visibleProducts;
    if (activeCat !== 'all') r = r.filter(p => p.category === activeCat);
    if (minPrice)    r = r.filter(p => p.price >= Number(minPrice));
    if (maxPrice)    r = r.filter(p => p.price <= Number(maxPrice));
    if (inStockOnly) r = r.filter(p => p.stockQuantity > 0);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      r = r.filter(p => p.name.toLowerCase().includes(q));
    }
    const s = [...r];
    if (sort === 'price-asc')  s.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') s.sort((a, b) => b.price - a.price);
    if (sort === 'name-asc')   s.sort((a, b) => a.name.localeCompare(b.name));
    return s;
  }, [visibleProducts, activeCat, minPrice, maxPrice, inStockOnly, search, sort]);

  return (
    <div className="sc-shop">
      <div className="sc-blobs" aria-hidden="true">
        <div className="sc-blob sc-blob--1" />
        <div className="sc-blob sc-blob--2" />
      </div>

      <div className="sc-content">
        {/* ── Compact inner-page header ── */}
        <header className="sc-nav">
          <div className="sc-nav-logo">
            <span className="sc-nav-logo-mark">
              <BrandLogo compact />
            </span>
            <Link href="/" className="sc-nav-logo-name">Sassy Charms</Link>
          </div>

          <nav className="sc-nav-links" aria-label="Site navigation">
            <Link href="/shop" className="sc-nav-link">Shop All</Link>
            <Link href="/about" className="sc-nav-link">About</Link>
            <Link href="/contact" className="sc-nav-link">Contact</Link>
            <TrackOrderNavLink className="sc-nav-link" />

            {/* Favourites icon */}
            <button className="sc-nav-fav" type="button"
              onClick={() => setFavPanelOpen(true)}
              aria-label={`Saved items${favCount > 0 ? `, ${favCount}` : ''}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {favCount > 0 && <span className="sc-cart-count">{favCount}</span>}
            </button>

            {/* Cart */}
            <Link href="/cart" className="sc-nav-cart" aria-label={`Cart, ${count} items`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"
                  stroke="currentColor" strokeWidth="1.5"/>
                <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              {count > 0 && <span className="sc-cart-count">{count}</span>}
            </Link>
          </nav>
        </header>

        <ExploreHero category={activeCat} gifting={giftingSettings} />

        {/* One category bar, immediately above the products. */}
        <nav className="sc-cat-nav" aria-label="Collections">
          <div className="sc-cat-track">
            {CATEGORIES.map(cat => (
              <button key={cat.value} type="button"
                className={`sc-cat-btn${activeCat === cat.value ? ' sc-cat-btn--active' : ''}`}
                aria-pressed={activeCat===cat.value}
                onClick={() => selectCategory(cat.value)}>
                {cat.label}
                {cat.value==='gifting-studio' && giftingSettings.availability!=='available' && <span className="se-soon">Coming Soon</span>}
              </button>
            ))}
          </div>
        </nav>

        {/* ── Controls bar ── */}
        <div className={`sc-controls-bar${giftingLocked?' se-is-hidden':''}`} role="toolbar" aria-label="Browse controls">
          <p className="se-product-count" aria-live="polite">{filteredProducts.length} product{filteredProducts.length===1?'':'s'}</p>
          {/* Search pill */}
          <div className="sc-search-pill">
            <svg className="sc-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8"/>
              <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
            <input
              className="sc-search"
              type="search"
              placeholder="Search products…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search products"
            />
            {search && (
              <button className="sc-search-clear" type="button" onClick={() => setSearch('')} aria-label="Clear search">✕</button>
            )}
          </div>

          {/* Filter & Sort toggle */}
          <button
            ref={filterAnchor}
            className={`sc-ctrl-pill${(hasFilters || sort !== 'newest') ? ' sc-ctrl-pill--active' : ''}`}
            onClick={() => setPanelOpen(p => !p)} type="button"
            aria-expanded={panelOpen} aria-controls="sc-fs-panel" aria-haspopup="dialog">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <line x1="4" y1="6"  x2="20" y2="6"  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              <line x1="4" y1="18" x2="20" y2="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              <circle cx="8"  cy="6"  r="2" fill="currentColor"/>
              <circle cx="16" cy="12" r="2" fill="currentColor"/>
              <circle cx="10" cy="18" r="2" fill="currentColor"/>
            </svg>
            Filter
            {(hasFilters || sort !== 'newest') && (
              <span className="sc-ctrl-badge">
                {[minPrice, maxPrice, inStockOnly, sort !== 'newest'].filter(Boolean).length}
              </span>
            )}
            <svg
              className={`sc-ctrl-chevron${panelOpen ? ' sc-ctrl-chevron--up' : ''}`}
              width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <ShopSortControl value={sort} onChange={setSort} />
        </div>

        {/* ── Anchored filters / mobile bottom sheet ── */}
        <ShopFilterPopover
          id="sc-fs-panel"
          open={panelOpen} onClose={closeFilters} anchor={filterAnchor}
          minPrice={minPrice} maxPrice={maxPrice} inStockOnly={inStockOnly}
          onApply={(min, max, inStock) => {
            setMinPrice(min); setMaxPrice(max);
            setInStockOnly(inStock);
          }}
          onClear={() => { setMinPrice(''); setMaxPrice(''); setInStockOnly(false); setSort('newest'); }}
          products={visibleProducts} activeCat={activeCat} search={search}
        />

        {/* ── Products ── */}
        <div className="sc-grid">
          {giftingLocked?<GiftingFeature settings={giftingSettings} />:<ProductGrid products={filteredProducts} favIds={favIds} onToggleFav={handleToggleFav} onAdded={name=>showToast(`${name} added to your bag.`)} />}
          {activeCat!=='gifting-studio'&&<GiftingBanner settings={giftingSettings} onSelect={()=>{selectCategory('gifting-studio');window.scrollTo({top:80,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}} />}
        </div>
      </div>

      <FavPanel
        open={showFavourites} onClose={closeFavourites}
        products={visibleProducts} favIds={favIds} onToggleFav={handleToggleFav}
      />

      {/* ── Toast ── */}
      {toastMsg && (
        <div className="sc-toast" role="status" aria-live="polite">{toastMsg}</div>
      )}
    </div>
  );
}
