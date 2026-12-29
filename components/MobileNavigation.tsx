'use client';

import Link from 'next/link';
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';
import {BUSINESS} from '@/lib/business';

function NavIcon({kind}:{kind:'home'|'shop'|'heart'|'track'|'more'}){
 const paths={home:<><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/></>,shop:<><path d="M4 8h16l-1-5H5zM5 8v13h14V8M9 21v-7h6v7"/><path d="M4 8c0 4 4 4 4 0 0 4 4 4 4 0 0 4 4 4 4 0 0 4 4 4 4 0"/></>,heart:<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 4 0 8 8 15 8-7 12-11 8-15Z"/>,track:<><path d="m12 3 9 5v10l-9 5-9-5V8zM3 8l9 5 9-5M12 13v10M7.5 5.5l9 5"/></>,more:<><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>};
 return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}

export default function MobileNavigation(){
 const pathname=usePathname();const sheet=useRef<HTMLDialogElement>(null);
 useEffect(()=>{sheet.current?.close();},[pathname]);
 useEffect(()=>{const query=matchMedia('(min-width:768px)');const close=()=>{if(query.matches)sheet.current?.close();};query.addEventListener('change',close);return()=>query.removeEventListener('change',close);},[]);
 const links=[{href:'/',label:'Home',kind:'home' as const,active:pathname==='/'},{href:'/shop',label:'Shop',kind:'shop' as const,active:pathname.startsWith('/shop')},{href:'/shop?saved=1',label:'Wishlist',kind:'heart' as const,active:false},{href:'/track',label:'Track',kind:'track' as const,active:pathname==='/track'}];
 return <>
  <nav className="mobile-nav" aria-label="Mobile navigation">
   {links.map(link=><Link key={link.label} href={link.href} aria-current={link.active?'page':undefined}><NavIcon kind={link.kind}/><span>{link.label}</span></Link>)}
   <button type="button" onClick={()=>sheet.current?.showModal()} aria-haspopup="dialog" aria-controls="mobile-more"><NavIcon kind="more"/><span>More</span></button>
  </nav>
  <dialog className="mobile-more" id="mobile-more" ref={sheet} aria-labelledby="mobile-more-title" onClick={event=>{if(event.target===event.currentTarget)sheet.current?.close();}}>
   <div className="mobile-more-heading"><h2 id="mobile-more-title">A little more Sassy.</h2><button type="button" aria-label="Close more menu" onClick={()=>sheet.current?.close()}>×</button></div>
   <Link href="/about" onClick={()=>sheet.current?.close()}>Our story <span aria-hidden="true">↗</span></Link>
   <Link href="/contact" onClick={()=>sheet.current?.close()}>Contact us <span aria-hidden="true">↗</span></Link>
   <Link href="/faqs" onClick={()=>sheet.current?.close()}>FAQs <span aria-hidden="true">↗</span></Link>
   <Link href="/privacy-policy" onClick={()=>sheet.current?.close()}>Privacy Policy <span aria-hidden="true">↗</span></Link>
   <Link href="/terms" onClick={()=>sheet.current?.close()}>Terms &amp; Conditions <span aria-hidden="true">↗</span></Link>
   <a href={BUSINESS.whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={()=>sheet.current?.close()}>Chat on WhatsApp <span aria-hidden="true">↗</span></a>
  </dialog>
 </>;
}
