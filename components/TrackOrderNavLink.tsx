'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
export default function TrackOrderNavLink({className}:{className:string}){
 const active=usePathname()==='/track';
 return <Link href="/track" className={`${className} site-track-link${active?' active':''}`} aria-label="Track your order" aria-current={active?'page':undefined} title="Track your order"><span className="site-track-label">Track order</span><svg className="site-track-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z M4 7.5l8 4.5 8-4.5M12 12v9M8 5.25l8 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></Link>;
}
