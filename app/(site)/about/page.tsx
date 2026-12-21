import '@/styles/pages/about-nav.css';
import '@/styles/pages/about-boutique.css';
import type { Metadata } from 'next';
import SassyRoomPage from '@/components/SassyRoomPage';

export const metadata: Metadata = {
  title: 'About — Sassy Charms',
  description: 'Step into the Sassy Charms world. Our story, our jewellery, our vibe.',
};

export default function AboutPage() {
  return <SassyRoomPage />;
}
