'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { IconBox, IconDashboard, IconLogout, IconMenu, IconReceipt, IconTag, IconX } from './icons';
import { BUSINESS } from '@/lib/business';

const LINKS = [
  { href: '/studio-access-x7p9', label: 'Dashboard', icon: IconDashboard },
  { href: '/studio-access-x7p9/products', label: 'Products', icon: IconBox },
  { href:'/studio-access-x7p9/gifting',label:'Gifting Studio',icon:IconBox },
  { href: '/studio-access-x7p9/product-info', label: 'Product Info', icon: IconBox },
  { href: '/studio-access-x7p9/pages', label: 'Pages', icon: IconReceipt },
  { href: '/studio-access-x7p9/coupons', label: 'Coupons', icon: IconTag },
  { href: '/studio-access-x7p9/orders', label: 'Orders', icon: IconReceipt },
  { href:'/studio-access-x7p9/reviews',label:'Reviews',icon:IconReceipt },
  { href: '/studio-access-x7p9/connections', label: 'Connections', icon: IconDashboard },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError,setLogoutError]=useState('');
  const toggle=useRef<HTMLButtonElement>(null);
  function closeMenu(){setMobileOpen(false);toggle.current?.focus();}
  useEffect(()=>{if(!mobileOpen)return;const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')closeMenu();};document.addEventListener('keydown',onKey);return()=>document.removeEventListener('keydown',onKey);},[mobileOpen]);

  async function handleLogout() {
    setLogoutError('');
    try {const response=await fetch('/api/admin/logout', { method: 'POST' });if(!response.ok)throw new Error();router.push('/studio-access-x7p9/login');router.refresh();}
    catch {setLogoutError('Could not log out. Please retry.');}
  }

  return (
    <>
      <div className="admin-mobile-topbar">
        <div className="admin-nav-brand">
          <Image className="admin-brand-image" src="/logo-sassy.jpg" alt="" width={42} height={42} />
          <span>{BUSINESS.name}<small>STORE STUDIO</small></span>
        </div>
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          aria-controls="admin-navigation"
          ref={toggle}
        >
          {mobileOpen ? <IconX /> : <IconMenu />}
        </button>
      </div>

      <aside id="admin-navigation" className={`admin-sidebar${mobileOpen ? ' open' : ''}`}>
        <div className="admin-nav-brand admin-sidebar-brand">
          <Image className="admin-brand-image" src="/logo-sassy.jpg" alt="" width={42} height={42} />
          <span>{BUSINESS.name}<small>STORE STUDIO</small></span>
        </div>
        <button type="button" className="admin-sidebar-close admin-mobile-toggle" aria-label="Close navigation" onClick={closeMenu}><IconX /></button>

        <nav className="admin-nav-links" aria-label="Admin navigation">
          {LINKS.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === '/studio-access-x7p9' ? pathname === '/studio-access-x7p9' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? 'active' : ''}
                aria-current={active?'page':undefined}
                onClick={() => setMobileOpen(false)}
              >
                <Icon />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" target="_blank" rel="noopener noreferrer" className="admin-store-link">View storefront <span aria-hidden="true">↗</span></Link>

        <button type="button" className="admin-nav-logout" onClick={handleLogout}>
          <IconLogout size={16} />
          Logout
        </button>
        {logoutError&&<p className="admin-error" role="alert">{logoutError}</p>}
      </aside>

      {mobileOpen ? (
        <button type="button" className="admin-sidebar-backdrop" aria-label="Close navigation backdrop" onClick={closeMenu} />
      ) : null}
    </>
  );
}
