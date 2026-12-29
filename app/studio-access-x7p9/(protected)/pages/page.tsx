import '@/styles/components/info-pages.css';
import '@/styles/components/page-editor.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageEditor from '@/components/admin/PageEditor';
import { getSitePage } from '@/lib/pages';
import { PAGE_LABELS, PAGE_SLUGS, isPageSlug } from '@/lib/pages-config';

export const metadata: Metadata = { title: 'Pages' };

export default async function AdminPagesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const requested = (await searchParams).page;
  const slug = isPageSlug(requested) ? requested : 'privacy-policy';
  const { page, storageAvailable } = await getSitePage(slug);
  return (
    <div className="admin-page">
      <header className="admin-page-header"><h1>Pages</h1></header>
      <nav className="ip-editor-tabs" aria-label="Choose a page">
        {PAGE_SLUGS.map(value => <Link key={value} href={`/studio-access-x7p9/pages?page=${value}`} className={value === slug ? 'admin-btn-primary' : 'admin-btn-secondary'}>{PAGE_LABELS[value]}</Link>)}
      </nav>
      <PageEditor key={slug} slug={slug} initial={page} storageAvailable={storageAvailable} />
    </div>
  );
}
