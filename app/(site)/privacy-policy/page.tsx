import '@/styles/components/info-pages.css';
import type { Metadata } from 'next';
import PageContent from '@/components/PageContent';
import Footer from '@/components/Footer';
import { getSitePage } from '@/lib/pages';

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getSitePage('privacy-policy');
  return { title: page.title, description: page.intro || undefined };
}

export default async function PrivacyPolicyPage() {
  const { page } = await getSitePage('privacy-policy');
  return (
    <>
      <main>
        <PageContent page={page} />
      </main>
      <Footer />
    </>
  );
}
