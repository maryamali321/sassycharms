import '@/styles/pages/track.css';
import type { Metadata } from 'next';
import TrackOrderForm from '@/components/TrackOrderForm';
import Footer from '@/components/Footer';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Track Order',
  description: 'Track your Sassy Charms order securely with your order number and checkout phone number.',
};

export default function TrackPage() {
  return (
    <>
      <main className="track-page">
       <section className="track-intro" aria-labelledby="track-title">
        <p className="track-eyebrow">YOUR LITTLE DELIVERY OF JOY</p>
        <h1 id="track-title">Your sparkle,<br /><em>on its way.</em></h1>
        <p>From our studio to your doorstep. Follow your Sassy Charms order, right here.</p>
        <div className="track-art"><Image src="/images/cart/shopping-bag.webp" alt="Dusty-pink Sassy Charms shopping bag with burgundy ribbon" width={450} height={450} sizes="(max-width:700px) 180px, 340px" priority /><span className="track-art-note">Packed with a little love.</span></div>
        <span className="track-location">Made for you. Delivered across Lahore.</span>
       </section>
       <section className="track-section" aria-label="Track your order">
        <TrackOrderForm />
       </section>
      </main>

      <Footer />
    </>
  );
}
