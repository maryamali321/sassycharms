'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { AboutCollection } from '@/lib/about-collections';

export default function BoutiqueDrawer({ collection, index, open, onToggle }: {
  collection: AboutCollection;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const contentsId = `drawer-contents-${collection.id}`;
  return (
    <div className={`bt-drawer${open ? ' is-open' : ''}`} data-drawer={collection.id}>
      <div className="bt-drawer-shadow" aria-hidden="true" />
      <div className="bt-drawer-tray" id={contentsId} aria-hidden={!open}>
        <Image src="/images/about/drawer.webp" alt="" fill sizes="(max-width: 600px) 48vw, 380px" unoptimized />
        <div className="bt-drawer-products">
          <Image src={`/images/about/products/${collection.image}`} alt={collection.alt} fill sizes="(max-width: 600px) 15vw, 110px" unoptimized />
        </div>
        <div className="bt-drawer-products bt-drawer-products--second" aria-hidden="true">
          <Image src={`/images/about/products/${collection.image}`} alt="" fill sizes="(max-width: 600px) 15vw, 110px" unoptimized />
        </div>
      </div>
      <button className="bt-drawer-front" type="button" aria-label={`${open ? 'Close' : 'Open'} ${collection.label} drawer`} aria-expanded={open} aria-controls={contentsId} onClick={onToggle}>
        <span className="bt-drawer-number">0{index + 1}</span>
        <span className="bt-drawer-plaque">{collection.label}</span>
      </button>
      <Link href={`/shop?category=${collection.id}`} className="bt-drawer-link" tabIndex={open ? 0 : -1} aria-hidden={!open}>Explore {collection.label.toLowerCase()} <span aria-hidden="true">↗</span></Link>
    </div>
  );
}
