'use client';

import dynamic from 'next/dynamic';
import type { ProductCategory } from '@/lib/types';

const ShopScene3D = dynamic(() => import('./ShopScene3D'), {
  ssr: false,
  loading: () => <div style={{ width: '100%', height: '100%' }} />,
});

export default function ShopCanvas({ category }: { category: ProductCategory }) {
  return <ShopScene3D category={category} />;
}
