import '@/styles/admin.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Sassy Charms Studio', template: '%s – Sassy Charms Studio' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-root">{children}</div>;
}
