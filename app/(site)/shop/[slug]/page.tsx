import '@/styles/pages/product-detail.css';
import '@/styles/pages/shop.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlug, getProducts } from '@/lib/products';
import { getProductInfo } from '@/lib/product-info';
import { CATEGORIES } from '@/lib/categories';
import ProductDetail from '@/components/ProductDetail';
import ProductCard from '@/components/ProductCard';
import ProductPageHeader from '@/components/ProductPageHeader';
import Footer from '@/components/Footer';
import ProductReviews from '@/components/ProductReviews';
import '@/styles/pages/product-reviews.css';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };

  const description = product.description ?? `${product.name} — premium jewellery from Sassy Charms.`;

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.imageUrl ? [{ url: product.imageUrl }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: product.imageUrl ? [product.imageUrl] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const { sections } = await getProductInfo();
  const allProducts  = await getProducts();
  const sameCategory = allProducts.filter(p => p.category === product.category && p._id !== product._id);
  const otherProducts = allProducts.filter(p => p.category !== product.category && p.featured);
  const relatedProducts = [...sameCategory, ...otherProducts].slice(0, 4);

  const categoryLabel = CATEGORIES.find(c => c.value === product.category)?.label ?? product.category;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: [product.imageUrl, ...(product.gallery ?? [])],
    category: product.category,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'PKR',
      price: product.price,
      availability:
        product.stockQuantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="pd-page">
      {/* Ambient blobs */}
      <div className="pd-blobs" aria-hidden="true">
        <div className="pd-blob pd-blob--1" />
        <div className="pd-blob pd-blob--2" />
      </div>

      <div className="pd-content">
        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          suppressHydrationWarning
        />

        {/* Shared shop header */}
        <ProductPageHeader />

        {/* Back to collection link */}
        <Link
          href={`/shop?category=${product.category}`}
          className="pd-back"
          aria-label={`Back to ${categoryLabel}`}
        >
          <span className="pd-back-arrow" aria-hidden="true">←</span>
          Back to {categoryLabel}
        </Link>

        {/* Main product section */}
        <main className="pd-main">
          <ProductDetail product={product} infoSections={sections} />
        </main>

        <ProductReviews key={product._id} productId={product._id} />

        {/* Related products */}
        {relatedProducts.length > 0 ? (
          <section className="pd-related" aria-label="Complete your story">
            <div className="pd-related-heading">
              <p className="pd-related-eyebrow">
                <span className="pd-related-dot" aria-hidden="true" />
                The Sassy Edit
              </p>
              <h2 className="pd-related-title">
                Complete your <em>story.</em>
              </h2>
            </div>

            <div className={`pd-related-grid${
              relatedProducts.length === 1 ? ' single'
              : relatedProducts.length === 2 ? ' two'
              : ''
            }`}>
              {relatedProducts.map(related => (
                <ProductCard key={related._id} product={related} />
              ))}
            </div>
          </section>
        ) : null}

        <Footer />
      </div>
    </div>
  );
}
