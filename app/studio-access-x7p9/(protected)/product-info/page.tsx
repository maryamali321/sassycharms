import type { Metadata } from 'next';
import ProductInfoForm from '@/components/admin/ProductInfoForm';
import { getProductInfo } from '@/lib/product-info';

export const metadata: Metadata = { title: 'Product Info' };

export default async function ProductInfoAdminPage() {
  const { sections, storageAvailable } = await getProductInfo();
  return <ProductInfoForm initial={sections} storageAvailable={storageAvailable} />;
}
