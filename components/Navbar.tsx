'use client';

import { usePathname } from 'next/navigation';
import InnerPageNav from './InnerPageNav';

export default function Navbar() {
  const pathname = usePathname();
  if (pathname === '/' || pathname.startsWith('/shop') || ['/about', '/contact', '/cart'].includes(pathname)) return null;
  return <InnerPageNav />;
}
