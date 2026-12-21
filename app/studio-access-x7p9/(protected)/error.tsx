'use client';
import Link from 'next/link';

export default function AdminDataError({retry}:{retry:()=>void}) {
  return <section className="admin-card admin-data-error" role="alert"><p className="admin-eyebrow">LET’S RECONNECT</p><h1>We couldn’t load this data.</h1><p>The database may be unavailable. Check the connection and try again.</p><div className="admin-quick-actions"><button type="button" className="admin-btn-primary" onClick={retry}>Try again</button><Link href="/studio-access-x7p9/connections" className="admin-btn-secondary">Check connections</Link></div></section>;
}
