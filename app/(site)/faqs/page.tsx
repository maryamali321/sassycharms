import '@/styles/components/info-pages.css';
import type { Metadata } from 'next';
import PageContent from '@/components/PageContent';
import Footer from '@/components/Footer';
import { getSitePage } from '@/lib/pages';

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getSitePage('faqs');
  return { title: page.title, description: page.intro || undefined };
}

export default async function FaqsPage() {
  const { page } = await getSitePage('faqs');
  return (
    <>
      <main>
        <PageContent page={page} />
      </main>
      <Footer />
    </>
  );
}
