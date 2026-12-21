import type { Metadata } from 'next';
import CouponForm from '@/components/admin/CouponForm';
import {getCouponProductOptions} from '@/lib/admin-coupon-products';

export const metadata: Metadata = { title: 'Add Coupon' };

export default async function NewCouponPage() {
  return <CouponForm products={await getCouponProductOptions()} />;
}
