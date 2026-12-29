'use client';

import dynamic from 'next/dynamic';
import type { ShowroomProduct } from '@/lib/showroom';

const JewelleryShowroom = dynamic(
  () => import('./JewelleryShowroom'),
  { ssr: false, loading: () => <div className="sr-loading" aria-label="Loading showroom" /> }
);

export default function ShowroomCanvas({ products }: { products: ShowroomProduct[] }) {
  return <JewelleryShowroom products={products} />;
}
