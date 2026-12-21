import {getDb} from './mongodb';
import type {ObjectId} from 'mongodb';

export const REVIEW_STATUSES=['pending','approved','hidden'] as const;
export type ReviewStatus=typeof REVIEW_STATUSES[number];
export type ReviewDocument={_id?:ObjectId;productId:string;productName:string;productSlug:string;name:string;rating:number;body:string;status:ReviewStatus;fingerprint:string;createdAt:string;updatedAt:string};
export type PublicReview={id:string;name:string;rating:number;body:string;createdAt:string};
export type ReviewFeed={reviews:PublicReview[];count:number;average:number};

let indexes:Promise<unknown>|undefined;
export async function ensureReviewIndexes(){
 if(!indexes)indexes=(async()=>{const reviews=(await getDb()).collection('reviews');await reviews.createIndex({fingerprint:1},{unique:true});await reviews.createIndex({productId:1,status:1,createdAt:-1});})().catch(error=>{indexes=undefined;throw error;});
 return indexes;
}

export async function getReviewFeed(productId:string):Promise<ReviewFeed>{
 const reviews=(await getDb()).collection<ReviewDocument>('reviews');const query={productId,status:'approved' as const};
 const [docs,stats]=await Promise.all([reviews.find(query,{projection:{name:1,rating:1,body:1,createdAt:1}}).sort({createdAt:-1,_id:-1}).limit(20).toArray(),reviews.aggregate<{count:number;average:number}>([{$match:query},{$group:{_id:null,count:{$sum:1},average:{$avg:'$rating'}}}]).toArray()]);
 return {reviews:docs.map(doc=>({id:String(doc._id),name:doc.name,rating:doc.rating,body:doc.body,createdAt:doc.createdAt})),count:stats[0]?.count||0,average:stats[0]?Math.round(stats[0].average*10)/10:0};
}
