import { CartProvider } from '@/components/CartProvider';
import AnnouncementBar from '@/components/AnnouncementBar';
import Navbar from '@/components/Navbar';
import ScrollRevealInit from '@/components/ScrollRevealInit';
import GSAPScrollAnimations from '@/components/GSAPScrollAnimations';
import MobileNavigation from '@/components/MobileNavigation';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <AnnouncementBar />
      <Navbar />
      {children}
      <MobileNavigation />
      <ScrollRevealInit />
      <GSAPScrollAnimations />
    </CartProvider>
  );
}
