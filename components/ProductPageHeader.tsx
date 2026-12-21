'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import BrandLogo from './BrandLogo';

export default function ProductPageHeader() {
  const { count } = useCart();
  const [favCount, setFavCount] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('saasycharms-favs');
      if (raw) setFavCount(JSON.parse(raw).length);
    } catch { /* ignore */ }
  }, []);

  return (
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

        <Link
          href="/shop"
          className="sc-nav-fav"
          aria-label={`Saved items${favCount > 0 ? `, ${favCount}` : ''}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
            />
          </svg>
          {favCount > 0 && <span className="sc-cart-count">{favCount}</span>}
        </Link>

        <Link
          href="/cart"
          className="sc-nav-cart"
          aria-label={`Cart, ${count} items`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.5"/>
            <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
          {count > 0 && <span className="sc-cart-count">{count}</span>}
        </Link>
      </nav>
    </header>
  );
}
