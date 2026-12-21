import '@/styles/pages/shop.css';
import '@/styles/pages/shop-explore.css';
import '@/styles/components/gifting.css';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getProducts } from '@/lib/products';
import ShopExperience from '@/components/ShopExperience';
import Footer from '@/components/Footer';
import { getGiftingStudio } from '@/lib/gifting';

export const metadata: Metadata = {
  title: 'Shop — Sassy Charms',
  description: 'Browse handcrafted rings, couple rings, locket sets, hand cuffs, bracelets, nails, pendants and waist chains.',
};

export default async function ShopPage() {
  const [products,gifting]=await Promise.all([getProducts(),getGiftingStudio()]);

  return (
    <>
      <Suspense fallback={null}>
        <ShopExperience products={products} giftingSettings={gifting.settings} />
      </Suspense>
      <Footer />
    </>
  );
}
