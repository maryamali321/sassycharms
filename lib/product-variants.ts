import type { Product } from './types';
export function parseProductVariants(value: unknown): NonNullable<Product['variants']> {
  if(!Array.isArray(value)||value.length>50)throw new Error('Variants must be an array with up to 50 options.');
  const ids=new Set();
  return value.map(option=>{
    if(!option||typeof option.id!=='string'||!/^[\w-]{1,80}$/.test(option.id)||ids.has(option.id)||typeof option.label!=='string'||!option.label.trim()||option.label.length>100||!Number.isInteger(option.stockQuantity)||option.stockQuantity<0|| (option.price!==undefined && (!Number.isFinite(option.price)||option.price<0)))throw new Error('Each variant needs a unique ID, label and non-negative whole stock count.');
    ids.add(option.id);
    return {id:option.id,label:option.label.trim(),stockQuantity:option.stockQuantity,...(typeof option.size==='string'?{size:option.size.slice(0,40)}:{}),...(option.price!==undefined?{price:option.price}:{})};
  });
}
