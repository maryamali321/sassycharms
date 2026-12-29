import { connection } from 'next/server';
import { getDb, isMongoConfigured } from './mongodb';
import { PAGE_DEFAULTS, type PageSlug, type SitePage } from './pages-config';

type PageDoc = SitePage & { _id: string; updatedAt: string };
const id = (slug: PageSlug) => `page:${slug}`;

export async function getSitePage(slug: PageSlug): Promise<{ page: SitePage; storageAvailable: boolean }> {
  if (!isMongoConfigured) return { page: PAGE_DEFAULTS[slug], storageAvailable: false };
  await connection();
  try {
    const saved = await (await getDb()).collection<PageDoc>('category_settings').findOne({ _id: id(slug) });
    if (!saved) return { page: PAGE_DEFAULTS[slug], storageAvailable: true };
    const { title, intro, body, items, align, textSize } = saved;
    return { page: { title, intro, body, items, align, textSize }, storageAvailable: true };
  } catch {
    return { page: PAGE_DEFAULTS[slug], storageAvailable: false };
  }
}

const text = (value: unknown, max: number, name: string) => {
  const result = typeof value === 'string' ? value.trim() : '';
  if (result.length > max) throw new Error(`${name} must be under ${max} characters.`);
  return result;
};

export function parseSitePage(slug: PageSlug, input: unknown): SitePage {
  const data = (input ?? {}) as Record<string, unknown>;
  const title = text(data.title, 100, 'Title');
  if (!title) throw new Error('Add a page title.');
  const body = slug === 'faqs' ? '' : text(data.body, 20000, 'Page text');
  if (slug !== 'faqs' && !body) throw new Error('Add the page text.');
  const rawItems = slug === 'faqs' && Array.isArray(data.items) ? data.items : [];
  if (rawItems.length > 40) throw new Error('Use up to 40 questions.');
  const items = rawItems.map(item => {
    const question = text(item?.question, 200, 'Question');
    const answer = text(item?.answer, 2000, 'Answer');
    if (!question || !answer) throw new Error('Every question needs an answer. Remove empty ones.');
    return { question, answer };
  });
  return {
    title, body, items,
    intro: text(data.intro, 300, 'Introduction'),
    align: data.align === 'left' ? 'left' : 'center',
    textSize: data.textSize === 'small' || data.textSize === 'large' ? data.textSize : 'medium',
  };
}

export async function saveSitePage(slug: PageSlug, page: SitePage) {
  await (await getDb()).collection<PageDoc>('category_settings').updateOne({ _id: id(slug) }, { $set: { ...page, updatedAt: new Date().toISOString() } }, { upsert: true });
}
