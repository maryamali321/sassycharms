import {getDb} from './mongodb';
export type CouponProductOption={id:string;name:string;category:string;couponEligible:boolean};
export async function getCouponProductOptions():Promise<CouponProductOption[]>{
 const docs=await(await getDb()).collection('products').find({},{projection:{name:1,category:1,couponEligible:1}}).sort({name:1}).toArray();return docs.map(doc=>({id:String(doc._id),name:doc.name,category:doc.category,couponEligible:doc.couponEligible!==false}));
}
