'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/categories';
import type { Product, ProductCategory } from '@/lib/types';
import { useCart } from './CartProvider';
import ShopCanvas from './three/ShopCanvas';

type SortOption = 'newest' | 'price-asc' | 'price-desc';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest',     label: 'Newest' },
  { value: 'price-asc',  label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
];

const CAT_META: Record<string, { tagline: string; label: string }> = {
  all:          { tagline: 'The full edit — every piece, every story.',       label: 'All Collections' },
  rings:        { tagline: 'Put a little sparkle on it.',                     label: 'Rings' },
  'couple-rings': { tagline: 'Better together.',                              label: 'Couple Rings' },
  'locket-sets': { tagline: 'The whole look. Sorted.',                        label: 'Locket & Earring Sets' },
  'hand-cuffs': { tagline: 'Make a statement.',                               label: 'Hand Cuffs' },
  bracelets:    { tagline: 'Stack it your way.',                              label: 'Bracelets' },
  nails:        { tagline: 'Details at your fingertips.',                     label: 'Nails' },
  pendants:     { tagline: 'Keep it close.',                                  label: 'Pendants' },
  'waist-chains': { tagline: 'A little extra. A lot of attitude.',            label: 'Waist Chains' },
};

/* ── Product card ── */
function ScCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <article className="sc-card">
      <Link href={`/shop/${product.slug}`} className="sc-card-img" aria-label={product.name}>
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          style={{ objectFit: 'cover' }}
        />
        <div className="sc-card-overlay">
          <button
            className={`sc-card-add${added ? ' sc-card-add--done' : ''}`}
            onClick={handleAdd}
            type="button"
          >
            {added ? '✓ Added' : 'Add to Bag'}
          </button>
        </div>
        {product.badge && (
          <span className={`sc-card-badge sc-card-badge--${product.badge.toLowerCase()}`}>
            {product.badge}
          </span>
        )}
      </Link>
      <div className="sc-card-info">
        <p className="sc-card-cat">{product.category.replace(/-/g, ' ')}</p>
        <h3 className="sc-card-name">
          <Link href={`/shop/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="sc-card-price">
          Rs. {product.price.toLocaleString()}
          {product.oldPrice && (
            <span className="sc-card-old-price">Rs. {product.oldPrice.toLocaleString()}</span>
          )}
        </p>
      </div>
    </article>
  );
}

/* ── Filter drawer ── */
function FilterDrawer({
  open,
  onClose,
  minPrice,
  maxPrice,
  inStockOnly,
  onApply,
  hasFilters,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
  onApply: (min: string, max: string, inStock: boolean) => void;
  hasFilters: boolean;
  onClear: () => void;
}) {
  const [localMin, setLocalMin]     = useState(minPrice);
  const [localMax, setLocalMax]     = useState(maxPrice);
  const [localStock, setLocalStock] = useState(inStockOnly);

  // Re-sync local state each time the drawer opens
  useEffect(() => {
    if (open) { setLocalMin(minPrice); setLocalMax(maxPrice); setLocalStock(inStockOnly); }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  function apply() {
    onApply(localMin, localMax, localStock);
    onClose();
  }

  function clear() {
    setLocalMin(''); setLocalMax(''); setLocalStock(false);
    onClear();
    onClose();
  }

  return (
    <>
      {/* Overlay */}
      <div
        className={`sc-drawer-overlay${open ? ' sc-drawer-overlay--open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Drawer */}
      <aside
        className={`sc-drawer${open ? ' sc-drawer--open' : ''}`}
        role="dialog"
        aria-label="Filters"
        aria-modal="true"
      >
        <div className="sc-drawer-head">
          <span className="sc-drawer-title">Filters</span>
          <button className="sc-drawer-close" onClick={onClose} aria-label="Close filters" type="button">✕</button>
        </div>

        <div className="sc-drawer-body">
          <div>
            <p className="sc-filter-group-label">Price Range (Rs.)</p>
            <div className="sc-price-row">
              <input
                className="sc-price-input"
                type="number"
                placeholder="Min"
                value={localMin}
                onChange={e => setLocalMin(e.target.value)}
                min="0"
              />
              <span className="sc-price-sep">—</span>
              <input
                className="sc-price-input"
                type="number"
                placeholder="Max"
                value={localMax}
                onChange={e => setLocalMax(e.target.value)}
                min="0"
              />
            </div>
          </div>

          <div>
            <p className="sc-filter-group-label">Availability</p>
            <label className="sc-stock-label">
              <input
                type="checkbox"
                checked={localStock}
                onChange={e => setLocalStock(e.target.checked)}
              />
              In Stock Only
            </label>
          </div>
        </div>

        <div className="sc-drawer-foot">
          <button className="sc-btn-apply" onClick={apply} type="button">Apply Filters</button>
          {hasFilters && (
            <button className="sc-btn-clear" onClick={clear} type="button">Clear</button>
          )}
        </div>
      </aside>
    </>
  );
}

/* ── Main grid ── */
export default function ShopGrid({ products }: { products: Product[] }) {
  const searchParams  = useSearchParams();
  const initialCat    = searchParams.get('category') ?? 'all';

  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [minPrice,  setMinPrice]  = useState('');
  const [maxPrice,  setMaxPrice]  = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort,      setSort]      = useState<SortOption>('newest');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const hasFilters = !!(minPrice || maxPrice || inStockOnly);

  const filteredProducts = useMemo(() => {
    let r = products;
    if (activeCategory !== 'all') r = r.filter(p => p.category === activeCategory);
    if (minPrice) r = r.filter(p => p.price >= Number(minPrice));
    if (maxPrice) r = r.filter(p => p.price <= Number(maxPrice));
    if (inStockOnly) r = r.filter(p => p.stockQuantity > 0);
    const s = [...r];
    if (sort === 'price-asc')  s.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') s.sort((a, b) => b.price - a.price);
    return s;
  }, [products, activeCategory, minPrice, maxPrice, inStockOnly, sort]);

  const meta       = CAT_META[activeCategory] ?? CAT_META.all;
  const isCat      = activeCategory !== 'all';
  const heroCategory = isCat ? (activeCategory as ProductCategory) : 'rings';

  function applyFilters(min: string, max: string, inStock: boolean) {
    setMinPrice(min); setMaxPrice(max); setInStockOnly(inStock);
  }

  function clearFilters() {
    setMinPrice(''); setMaxPrice(''); setInStockOnly(false);
  }

  // Few-products centering: use center layout when ≤ 3 products
  const centerGrid = filteredProducts.length <= 3;

  return (
    <div>
      {/* ── Collection hero ── */}
      <section className="sc-hero">
        <div className="sc-hero-eyebrow">
          <span className="sc-hero-dot" />
          <span className="sc-hero-label">The Sassy Edit</span>
        </div>
        <h1 className="sc-hero-title">{meta.label}</h1>
        <p className="sc-hero-tagline">{meta.tagline}</p>
        {isCat && (
          <div className="sc-hero-canvas-wrap">
            <ShopCanvas category={heroCategory} />
          </div>
        )}
      </section>

      {/* ── Category tabs ── */}
      <nav className="sc-cat-nav" aria-label="Collections">
        <div className="sc-cat-track">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              type="button"
              className={`sc-cat-btn${activeCategory === cat.value ? ' sc-cat-btn--active' : ''}`}
              onClick={() => setActiveCategory(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ── Toolbar ── */}
      <div className="sc-toolbar">
        <span className="sc-count">{filteredProducts.length} piece{filteredProducts.length !== 1 ? 's' : ''}</span>
        <div className="sc-toolbar-spacer" />
        <select
          className="sc-sort-select"
          value={sort}
          onChange={e => setSort(e.target.value as SortOption)}
          aria-label="Sort products"
        >
          {SORT_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button
          type="button"
          className={`sc-filter-btn${hasFilters ? ' sc-filter-btn--active' : ''}`}
          onClick={() => setDrawerOpen(true)}
        >
          <span className="sc-filter-dot" />
          Filters
        </button>
      </div>

      {/* ── Products ── */}
      <div className="sc-grid-wrap">
        {filteredProducts.length === 0 ? (
          <p className="sc-no-results">Nothing here — try adjusting the filters.</p>
        ) : (
          <div className={`sc-products-grid${centerGrid ? ' sc-products-grid--center' : ''}`}>
            {filteredProducts.map(p => <ScCard key={p._id} product={p} />)}
          </div>
        )}
      </div>

      {/* ── Filter drawer ── */}
      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        minPrice={minPrice}
        maxPrice={maxPrice}
        inStockOnly={inStockOnly}
        onApply={applyFilters}
        hasFilters={hasFilters}
        onClear={clearFilters}
      />
    </div>
  );
}
