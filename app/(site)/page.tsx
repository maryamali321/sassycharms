import '@/styles/pages/showroom.css';
import '@/styles/components/gifting.css';
import type { Metadata } from 'next';
import ShowroomCanvas from '@/components/three/ShowroomCanvas';

export const metadata: Metadata = {
  title: 'Sassy Charms — Handcrafted Jewellery',
  description:
    'Discover rings, bracelets, pendants and more. Handcrafted jewellery made in Pakistan. Free delivery nationwide.',
};

export default function HomePage() {
  return <ShowroomCanvas />;
}
