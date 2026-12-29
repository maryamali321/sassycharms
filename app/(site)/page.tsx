import '@/styles/pages/showroom.css';
import '@/styles/components/gifting.css';
import type { Metadata } from 'next';
import ShowroomCanvas from '@/components/three/ShowroomCanvas';
import Footer from '@/components/Footer';
import { getProducts } from '@/lib/products';
import { pairGroups, pairStockCount } from '@/lib/product-variants';

export const metadata: Metadata = {
  title: 'Sassy Charms — Handcrafted Jewellery',
  description:
    'Discover rings, bracelets, pendants and more. Handcrafted jewellery made in Pakistan. Free delivery nationwide.',
};

export default async function HomePage() {
  const products = (await getProducts())
    .map(product => {
      const groups = pairGroups(product);
      return { product, soldOut: (groups ? pairStockCount(groups) : product.stockQuantity) <= 0 };
    })
    // In-stock featured pieces lead each collection; sold-out ones go last.
    .sort((a, b) => Number(a.soldOut) - Number(b.soldOut) || Number(b.product.featured) - Number(a.product.featured))
    .filter(({ product }) => product.imageUrl)
    .map(({ product, soldOut }) => ({ id: product._id, slug: product.slug, name: product.name, price: product.price, image: product.imageUrl, category: product.category, soldOut }));
  return (
    <>
      <ShowroomCanvas products={products} />
      <Footer />
    </>
  );
}
