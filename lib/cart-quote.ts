import {ObjectId} from 'mongodb';
import {getDb} from './mongodb';
import {OrderError,type RequestedItem} from './order-service';
import {isGiftingAvailable} from './gifting';
import {isProductOnSale} from './product-pricing';
import {findPair,pairGroups} from './product-variants';
import type {Product} from './types';
import type {CouponLine} from './coupons';

export async function quoteCart(items:RequestedItem[]){
 const products=await(await getDb()).collection<Omit<Product,'_id'>&{_id:ObjectId}>('products').find({_id:{$in:items.map(item=>new ObjectId(item.productId))}}).toArray();
 const lines:CouponLine[]=[];const prices:{productId:string;variantId?:string;pairVariantId?:string;price:number}[]=[];
 for(const item of items){
  const product=products.find(product=>String(product._id)===item.productId);if(!product)throw new OrderError('A product in your bag is no longer available.',409);
  if(product.category==='gifting-studio'&&!await isGiftingAvailable())throw new OrderError('Gifting Studio is coming soon.',409);
  const variant=product.variants?.find(option=>option.id===item.variantId);
  if((product.variants?.length&&!variant)||(item.variantId&&!variant))throw new OrderError(`Please select an available option for ${product.name}.`,422);
  const pair=findPair(product,item.variantId,item.pairVariantId);
  if(pairGroups(product)?!pair:item.pairVariantId)throw new OrderError(`Please remove ${product.name} from your bag and choose both sizes again.`,422);
  if(product.stockQuantity<item.quantity*(pair?2:1)||(variant&&variant.stockQuantity<item.quantity)||(pair&&pair.stock<item.quantity))throw new OrderError(`Not enough stock for ${product.name}. Please update your bag.`,409);
  const rawPrice=pair?.price??variant?.price??product.price;if(!Number.isFinite(rawPrice)||rawPrice<0)throw new OrderError('A product price is unavailable.',409);const price=Math.round(rawPrice*100)/100;
  lines.push({productId:item.productId,...(item.variantId?{variantId:item.variantId}:{}),category:product.category,price,quantity:item.quantity,couponEligible:product.couponEligible!==false,onSale:isProductOnSale(product,price)});prices.push({productId:item.productId,...(item.variantId?{variantId:item.variantId}:{}),...(item.pairVariantId?{pairVariantId:item.pairVariantId}:{}),price});
 }
 return {lines,prices,subtotal:Math.round(lines.reduce((sum,line)=>sum+line.price*line.quantity,0)*100)/100};
}
