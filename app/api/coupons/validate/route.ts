import { NextResponse } from 'next/server';
import { findCoupon, validateCoupon,couponAppliesToLine } from '@/lib/coupons';
import {parseRequestedItems,OrderError} from '@/lib/order-service';
import {quoteCart} from '@/lib/cart-quote';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const code = typeof body?.code === 'string' ? body.code : '';

  if (!code) {
    return NextResponse.json({ valid: false, message: 'Enter a discount code.' }, { status: 400 });
  }

  try{
    const requested=parseRequestedItems(body?.items);
    const [coupon,quote]=await Promise.all([findCoupon(code),quoteCart(requested)]);
    const result=validateCoupon(coupon,quote.subtotal,quote.lines);
    const eligibleLineKeys=coupon?quote.lines.filter(line=>couponAppliesToLine(coupon,line)).map(line=>`${line.productId}:${line.variantId||''}`):[];
    return NextResponse.json({...result,subtotal:quote.subtotal,prices:quote.prices,eligibleLineKeys},{status:result.valid?200:400,headers:{'Cache-Control':'no-store'}});
  }catch(error){return NextResponse.json({valid:false,message:error instanceof OrderError?error.message:'Could not check this code. Please try again.'},{status:error instanceof OrderError?error.status:503});}
}
