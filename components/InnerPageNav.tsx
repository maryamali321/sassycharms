'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from './CartProvider';
import BrandLogo from './BrandLogo';
import TrackOrderNavLink from './TrackOrderNavLink';

export default function InnerPageNav() {
  const { count } = useCart();
  const pathname = usePathname();

  return (
    <header className="ip-nav">
      {/* Logo */}
      <div className="ip-nav-logo">
        <span className="ip-nav-logo-mark">
          <BrandLogo compact />
        </span>
        <Link href="/" className="ip-nav-logo-name">Sassy Charms</Link>
      </div>

      {/* Links + icons */}
      <nav className="ip-nav-links" aria-label="Site navigation">
        <Link href="/shop" className={`ip-nav-link${pathname === '/shop' ? ' active' : ''}`}>
          Shop All
        </Link>
        <Link href="/about" className={`ip-nav-link${pathname === '/about' ? ' active' : ''}`}>
          About
        </Link>
        <Link href="/contact" className={`ip-nav-link${pathname === '/contact' ? ' active' : ''}`}>
          Contact
        </Link>

        <TrackOrderNavLink className="ip-nav-link" />
        {/* Cart */}
        <Link href="/cart" className="ip-nav-cart" aria-label={`Cart, ${count} items`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"
              stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M3 6h18M16 10a4 4 0 01-8 0"
              stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          {count > 0 && (
            <span className="ip-nav-count" aria-hidden="true">{count}</span>
          )}
        </Link>
      </nav>
    </header>
  );
}
