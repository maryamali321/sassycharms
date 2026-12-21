import type { ObjectId } from 'mongodb';
import { connection } from 'next/server';
import { getDb, isMongoConfigured } from './mongodb';
import type { Product } from './types';
import { getGiftingStudio } from './gifting';

const COLLECTION = 'products';

type ProductDoc = Omit<Product, '_id'> & { _id: ObjectId };

function toProduct(doc: ProductDoc): Product {
  const { _id, ...rest } = doc;
  return { _id: _id.toString(), ...rest };
}

/**
 * The MongoDB catalogue is the only source of purchasable products.
 * Empty or unavailable storage must never invent products or photography.
 */
export async function getProducts(): Promise<Product[]> {
  if (!isMongoConfigured) return [];
  // Inventory changes in admin must be visible after deployment without a rebuild.
  await connection();

  try {
    const db = await getDb();
    const docs = await db
      .collection<ProductDoc>(COLLECTION)
      .find({})
      .sort({ _id: -1 })
      .toArray();
    const products=docs.map(toProduct);
    if(products.some(product=>product.category==='gifting-studio')){const {settings}=await getGiftingStudio();return products.map(product=>product.category==='gifting-studio'?{...product,availableForPurchase:settings.availability==='available'}:product);}
    return products;
  } catch (error) {
    console.error('[catalogue] Database unavailable:', error instanceof Error ? error.name : 'unknown');
    return [];
  }
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const products = await getProducts();
  const featured = products.filter((p) => p.featured);
  return (featured.length > 0 ? featured : products).slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isMongoConfigured) {
    return null;
  }
  await connection();

  try {
    const db = await getDb();
    const doc = await db.collection<ProductDoc>(COLLECTION).findOne({ slug });
    if (!doc) return null;
    const product=toProduct(doc);
    if(product.category==='gifting-studio'){const {settings}=await getGiftingStudio();return {...product,availableForPurchase:settings.availability==='available'};}
    return product;
  } catch (error) {
    console.error('[catalogue] Product lookup unavailable:', error instanceof Error ? error.name : 'unknown');
    return null;
  }
}

export { CATEGORIES } from './categories';
