import '@/styles/pages/checkout.css';
import type { Metadata } from 'next';
import CheckoutForm from '@/components/CheckoutForm';
import Footer from '@/components/Footer';
import { configuredDeliveryCharge } from '@/lib/order-service';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default function CheckoutPage() {
  return <><main className="co-page"><header className="co-heading"><p className="co-eyebrow">THE LAST LITTLE DETAIL</p><h1>Almost yours, bestie.</h1><p>Just a few details and you&apos;re all set.</p></header><CheckoutForm deliveryCharge={configuredDeliveryCharge()} /></main><Footer /></>;
}
