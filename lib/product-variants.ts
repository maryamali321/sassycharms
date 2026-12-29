import type { Product } from './types';
type Variant = NonNullable<Product['variants']>[number];

/**
 * Couple rings are sold as one set: the price covers both rings. An option labelled
 * "His" or "Her" serves that ring only; "Her/His" is one size stock shared by both.
 */
export function pairGroups(product: Pick<Product,'category'|'variants'>): { his: Variant[]; her: Variant[] } | null {
  if(product.category!=='couple-rings')return null;
  const variants=product.variants||[];
  const isHis=(option:Variant)=>/\b(his|him)\b/i.test(option.label);
  const isHer=(option:Variant)=>/\b(her|hers)\b/i.test(option.label);
  const his=variants.filter(isHis);
  const her=variants.filter(isHer);
  return his.length&&her.length&&variants.every(option=>isHis(option)||isHer(option))?{his,her}:null;
}

/** Resolves a chosen His + Her combination; undefined if it is not one of each. */
export function findPair(product: Pick<Product,'category'|'price'|'variants'>, hisId?: string, herId?: string) {
  const groups=pairGroups(product);
  const his=groups?.his.find(option=>option.id===hisId);
  const her=groups?.her.find(option=>option.id===herId);
  if(!his||!her)return undefined;
  return {his,her,label:`His ${his.size||his.label} + Her ${her.size||her.label}`,price:Math.max(his.price??product.price,her.price??product.price),
    // The same shared size for both rings uses two units of it.
    stock:his.id===her.id?Math.floor(his.stockQuantity/2):Math.min(his.stockQuantity,her.stockQuantity)};
}

/** How many complete pairs the size stock could still make. */
export function pairStockCount(groups: { his: Variant[]; her: Variant[] }) {
  const total=(options:Variant[])=>options.reduce((sum,option)=>sum+option.stockQuantity,0);
  return Math.min(total(groups.his),total(groups.her),Math.floor(total([...new Set([...groups.his,...groups.her])])/2));
}

export function parseProductVariants(value: unknown): NonNullable<Product['variants']> {
  if(!Array.isArray(value)||value.length>50)throw new Error('Variants must be an array with up to 50 options.');
  const ids=new Set();
  return value.map(option=>{
    if(!option||typeof option.id!=='string'||!/^[\w-]{1,80}$/.test(option.id)||ids.has(option.id)||typeof option.label!=='string'||!option.label.trim()||option.label.length>100||!Number.isInteger(option.stockQuantity)||option.stockQuantity<0|| (option.price!==undefined && (!Number.isFinite(option.price)||option.price<0)))throw new Error('Each variant needs a unique ID, label and non-negative whole stock count.');
    ids.add(option.id);
    return {id:option.id,label:option.label.trim(),stockQuantity:option.stockQuantity,...(typeof option.size==='string'?{size:option.size.slice(0,40)}:{}),...(option.price!==undefined?{price:option.price}:{})};
  });
}
