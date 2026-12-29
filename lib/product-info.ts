import { connection } from 'next/server';
import { getDb, isMongoConfigured } from './mongodb';
import { PRODUCT_INFO_DEFAULTS, type InfoSection } from './product-info-config';

type ProductInfoDoc = { _id: string; sections: InfoSection[]; updatedAt: string };
const ID = 'product-info';

export async function getProductInfo(): Promise<{ sections: InfoSection[]; storageAvailable: boolean }> {
  if (!isMongoConfigured) return { sections: PRODUCT_INFO_DEFAULTS, storageAvailable: false };
  await connection();
  try {
    const saved = await (await getDb()).collection<ProductInfoDoc>('category_settings').findOne({ _id: ID });
    return { sections: saved?.sections ?? PRODUCT_INFO_DEFAULTS, storageAvailable: true };
  } catch {
    return { sections: PRODUCT_INFO_DEFAULTS, storageAvailable: false };
  }
}

export function parseProductInfo(body: unknown): InfoSection[] {
  const sections = (body as { sections?: unknown } | null)?.sections;
  if (!Array.isArray(sections) || sections.length !== PRODUCT_INFO_DEFAULTS.length) throw new Error('Send all three sections.');
  return sections.map(section => {
    const title = typeof section?.title === 'string' ? section.title.trim() : '';
    const text = typeof section?.body === 'string' ? section.body.trim() : '';
    if (title.length > 80 || text.length > 2000) throw new Error('Keep headings under 80 and details under 2000 characters.');
    if (Boolean(title) !== Boolean(text)) throw new Error('Fill both heading and details, or leave both empty to hide the section.');
    return { title, body: text };
  });
}

export async function saveProductInfo(sections: InfoSection[]) {
  await (await getDb()).collection<ProductInfoDoc>('category_settings').updateOne({ _id: ID }, { $set: { sections, updatedAt: new Date().toISOString() } }, { upsert: true });
}
