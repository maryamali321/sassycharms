import '@/styles/pages/cart.css';
import '@/styles/pages/cart-content.css';
import type { Metadata } from 'next';
import InnerPageNav from '@/components/InnerPageNav';
import CartView from '@/components/CartView';
import Footer from '@/components/Footer';

export const metadata: Metadata = { title: 'Your Bag', robots: { index: false } };

export default function CartPage() {
  return (
    <div className="cv-page">
      <InnerPageNav />
      <section className="cv-section">
        <CartView />
      </section>
      <Footer />
    </div>
  );
}
