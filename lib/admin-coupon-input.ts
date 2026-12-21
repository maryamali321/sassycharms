import type { CouponDoc } from './coupons';

export function parseAdminCoupon(input:Record<string,unknown>):CouponDoc {
  const code=typeof input.code==='string'?input.code.trim().toUpperCase():'';
  const discountType=input.discountType;
  const value=Number(input.value);
  if(!/^[A-Z0-9_-]{2,40}$/.test(code))throw new Error('Use a code of 2–40 letters, numbers, hyphens or underscores.');
  if(!['percent','fixed'].includes(String(discountType)) || !Number.isFinite(value) || value<=0 || (discountType==='percent' && value>100))throw new Error('Use a positive discount, up to 100 for a percentage.');
  const minOrderAmount=input.minOrderAmount==null || input.minOrderAmount===''?undefined:Number(input.minOrderAmount);
  if(minOrderAmount!==undefined && (!Number.isFinite(minOrderAmount) || minOrderAmount<0))throw new Error('Minimum order amount must be non-negative.');
  let expiresAt:string|undefined;
  if(input.expiresAt){
    if(typeof input.expiresAt!=='string')throw new Error('Choose a valid expiry date.');
    const raw=input.expiresAt;
    const date=new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw)?`${raw}T23:59:59.999+05:00`:raw);
    if(!Number.isFinite(date.getTime()))throw new Error('Choose a valid expiry date.');
    if(/^\d{4}-\d{2}-\d{2}$/.test(raw) && date.toISOString().slice(0,10)!==raw)throw new Error('Choose a valid expiry date.');
    expiresAt=date.toISOString();
  }
  return {code,discountType:discountType as CouponDoc['discountType'],value,active:input.active!==false,showInBanner:input.showInBanner===true,minOrderAmount,expiresAt};
}
