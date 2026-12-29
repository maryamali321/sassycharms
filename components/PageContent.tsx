import RichText from './RichText';
import type { SitePage } from '@/lib/pages-config';

/** Shared by the storefront and the admin live preview so both always look the same. */
export default function PageContent({ page }: { page: SitePage }) {
  return (
    <div className={`ip-doc ip-doc--${page.align} ip-doc--${page.textSize}`}>
      <header className="ip-doc-head">
        <p className="ip-doc-eyebrow">SASSY CHARMS</p>
        <h1>{page.title}</h1>
        {page.intro && <p>{page.intro}</p>}
      </header>
      <div className="ip-doc-card">
        {page.items.length > 0
          ? page.items.map((item, index) => (
              <details className="ip-doc-faq" key={index}>
                <summary>{item.question}</summary>
                <RichText text={item.answer} />
              </details>
            ))
          : <RichText text={page.body} />}
      </div>
    </div>
  );
}
