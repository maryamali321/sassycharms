'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

export default function CartShoppingBag() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let intersecting = false;
    const sync = () => setVisible(intersecting && document.visibilityState === 'visible');
    const observer = new IntersectionObserver(([entry]) => { intersecting = entry.isIntersecting; sync(); });
    if (ref.current) observer.observe(ref.current);
    document.addEventListener('visibilitychange', sync);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);
  return <div ref={ref} className={`cv-shopping-bag${visible ? ' is-visible' : ''}`} aria-hidden="true"><Image src="/images/cart/shopping-bag.webp" alt="" fill sizes="(max-width: 700px) 140px, 175px" unoptimized /></div>;
}
