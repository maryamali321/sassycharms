import { getDb, isMongoConfigured } from './mongodb';

export type CouponDoc = {
  code: string;
  discountType: 'percent' | 'fixed';
  value: number;
  active?: boolean;
  showInBanner?: boolean;
  minOrderAmount?: number;
  expiresAt?: string | null;
  appliesTo?: 'all'|'categories'|'products';
  categories?: string[];
  productIds?: string[];
  excludedProductIds?: string[];
  excludeSaleItems?: boolean;
};

export type CouponLine={productId:string;variantId?:string;category:string;price:number;quantity:number;couponEligible:boolean;onSale:boolean};
export function couponAppliesToLine(coupon:CouponDoc,line:CouponLine):boolean{
 return line.couponEligible && !coupon.excludedProductIds?.includes(line.productId) && (!coupon.excludeSaleItems||!line.onSale) && Boolean(coupon.appliesTo==='products'?coupon.productIds?.includes(line.productId):coupon.appliesTo==='categories'?coupon.categories?.includes(line.category):!coupon.appliesTo||coupon.appliesTo==='all');
}

export async function findCoupon(code: string): Promise<CouponDoc | null> {
  const normalized = code.trim();
  if (!normalized) return null;

  if (!isMongoConfigured) {
    return null;
  }

  try {
    const db = await getDb();
    // Coupon codes are always stored upper-cased (enforced in the admin API),
    // so an exact match avoids building a regex out of user input.
    const doc = await db.collection<CouponDoc>('coupons').findOne({ code: normalized.toUpperCase() });
    return doc;
  } catch (error) {
    console.error('[coupons] Database lookup unavailable:', error instanceof Error ? error.name : 'unknown');
    return null;
  }
}

export function validateCoupon(
  coupon: CouponDoc | null,
  subtotal: number,
  lines?: CouponLine[]
): { valid: boolean; discountAmount: number; eligibleSubtotal?:number; message?: string } {
  if (!coupon) return { valid: false, discountAmount: 0, message: 'Invalid discount code.' };
  if (!Number.isFinite(subtotal) || subtotal < 0 || !Number.isFinite(coupon.value) || coupon.value < 0 || !['percent','fixed'].includes(coupon.discountType) || (coupon.discountType === 'percent' && coupon.value > 100)) return { valid: false, discountAmount: 0, message: 'This discount cannot be applied.' };
  if (coupon.active === false) {
    return { valid: false, discountAmount: 0, message: 'This code is no longer active.' };
  }
  if (coupon.expiresAt && (!Number.isFinite(Date.parse(coupon.expiresAt)) || new Date(coupon.expiresAt).getTime() < Date.now())) {
    return { valid: false, discountAmount: 0, message: 'This code has expired.' };
  }
  const restricted=(coupon.appliesTo && coupon.appliesTo!=='all') || Boolean(coupon.excludedProductIds?.length) || coupon.excludeSaleItems;
  if(!lines && restricted)return {valid:false,discountAmount:0,message:'Add eligible products to your bag to check this code.'};
  const eligibleSubtotal=lines?Math.round(lines.filter(line=>couponAppliesToLine(coupon,line)).reduce((sum,line)=>sum+line.price*line.quantity,0)*100)/100:subtotal;
  if(eligibleSubtotal<=0)return {valid:false,discountAmount:0,eligibleSubtotal:0,message:'This code is not eligible for the items in your bag.'};
  if (coupon.minOrderAmount && eligibleSubtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      discountAmount: 0,
      eligibleSubtotal,
      message: `Add Rs. ${(coupon.minOrderAmount - eligibleSubtotal).toLocaleString('en-PK')} more in eligible items to use this code.`,
    };
  }

  const discountAmount =
    coupon.discountType === 'percent'
      ? Math.round(eligibleSubtotal * coupon.value) / 100
      : Math.min(coupon.value, eligibleSubtotal);

  return { valid: true, discountAmount:Math.round(discountAmount*100)/100,eligibleSubtotal };
}
