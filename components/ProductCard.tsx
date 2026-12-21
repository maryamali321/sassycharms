'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import type { Product } from '@/lib/types';
import { useCart } from './CartProvider';
import { isGiftingLocked } from '@/lib/gifting-config';
import {isProductOnSale,productSalePercent} from '@/lib/product-pricing';

export default function ProductCard({ product }: { product: Product }) {
  const router=useRouter();
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const onSale=isProductOnSale(product);const percent=productSalePercent(product);const badge=onSale?(percent?`${percent}% off`:'Sale'):(product.badge==='Sale'?'':product.badge);

  function handleAddToBag(e: React.MouseEvent) {
    e.preventDefault();
    if(isGiftingLocked(product)||product.stockQuantity<=0)return;
    if(product.variants?.length){router.push(`/shop/${product.slug}`);return;}
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <article className="sc-card" data-category={product.category} suppressHydrationWarning>
      <Link href={`/shop/${product.slug}`} className="sc-card-media">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          style={{ objectFit: 'cover' }}
        />
        <div className="sc-card-overlay">
          <span className="sc-card-view-hint">View Details →</span>
        </div>
        {badge ? (
          <span className={`sc-card-badge sc-card-badge--${onSale?'sale':product.badge?.toLowerCase()}`}>
            {badge}
          </span>
        ) : null}
      </Link>
      <div className="sc-card-info">
        <p className="sc-card-name">{product.name}</p>
        <p className="sc-card-price">
          Rs. {product.price.toLocaleString()}
          {onSale ? (
            <span className="sc-card-old">Rs. {Number(product.oldPrice).toLocaleString()}</span>
          ) : null}
        </p>
        <button
          className={`sc-card-add-btn${added ? ' sc-card-add-btn--done' : ''}`}
          onClick={handleAddToBag}
          disabled={isGiftingLocked(product)||product.stockQuantity<=0}
          aria-label={isGiftingLocked(product)?'Gifting Studio coming soon':product.stockQuantity<=0?'Sold out':product.variants?.length?'Choose options':added ? 'Added to bag' : 'Add to bag'}
        >
          <span className="sc-card-add-arrow">{isGiftingLocked(product)?'Coming Soon':product.stockQuantity<=0?'Sold out':added ? '✓' : '↗'}</span>
        </button>
      </div>
    </article>
  );
}
