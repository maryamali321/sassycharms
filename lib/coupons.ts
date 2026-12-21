import { getDb, isMongoConfigured } from './mongodb';

export type CouponDoc = {
  code: string;
  discountType: 'percent' | 'fixed';
  value: number;
  active?: boolean;
  showInBanner?: boolean;
  minOrderAmount?: number;
  expiresAt?: string | null;
};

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
  subtotal: number
): { valid: boolean; discountAmount: number; message?: string } {
  if (!coupon) return { valid: false, discountAmount: 0, message: 'Invalid discount code.' };
  if (!Number.isFinite(subtotal) || subtotal < 0 || !Number.isFinite(coupon.value) || coupon.value < 0 || !['percent','fixed'].includes(coupon.discountType) || (coupon.discountType === 'percent' && coupon.value > 100)) return { valid: false, discountAmount: 0, message: 'This discount cannot be applied.' };
  if (coupon.active === false) {
    return { valid: false, discountAmount: 0, message: 'This code is no longer active.' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, discountAmount: 0, message: 'This code has expired.' };
  }
  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Add Rs. ${(coupon.minOrderAmount - subtotal).toLocaleString()} more to use this code.`,
    };
  }

  const discountAmount =
    coupon.discountType === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(coupon.value, subtotal);

  return { valid: true, discountAmount };
}
