import {NextResponse} from 'next/server';
import {createHash} from 'node:crypto';
import {ObjectId,MongoServerError} from 'mongodb';
import {getDb} from '@/lib/mongodb';
import {getReviewFeed,ensureReviewIndexes} from '@/lib/reviews';
import {rateLimit} from '@/lib/rate-limit';

type Context={params:Promise<{id:string}>};
const validId=(id:string)=>/^[a-f\d]{24}$/i.test(id);
const received=()=>NextResponse.json({message:'Thank you! Your review will appear after approval.'},{status:202});

export async function GET(_request:Request,{params}:Context){
 const {id}=await params;if(!validId(id))return NextResponse.json({message:'Product not found.'},{status:404});
 try{const db=await getDb();if(!await db.collection('products').findOne({_id:new ObjectId(id)},{projection:{_id:1}}))return NextResponse.json({message:'Product not found.'},{status:404});return NextResponse.json(await getReviewFeed(id),{headers:{'Cache-Control':'no-store'}});}
 catch{return NextResponse.json({message:'Reviews are temporarily unavailable. Please try again.'},{status:503});}
}

export async function POST(request:Request,{params}:Context){
 const {id}=await params;if(!validId(id))return NextResponse.json({message:'Product not found.'},{status:404});
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return NextResponse.json({message:'Please submit your review from this website.'},{status:403});
 const input=await request.json().catch(()=>null);
 if(input?.website)return received();
 const name=typeof input?.name==='string'?input.name.trim().replace(/\s+/g,' '):'';
 const body=typeof input?.body==='string'?input.body.trim():'';const rating=input?.rating;
 if(name.length<2||name.length>60||body.length<10||body.length>1500||!Number.isInteger(rating)||rating<1||rating>5)return NextResponse.json({message:'Add your name (2–60 characters), a rating from 1 to 5, and a review of 10–1,500 characters.'},{status:400});
 try{
  if(!await rateLimit(request,'product-review',5))return NextResponse.json({message:'Please wait before submitting another review.'},{status:429});
  const db=await getDb();const product=await db.collection('products').findOne({_id:new ObjectId(id)},{projection:{name:1,slug:1}});
  if(!product)return NextResponse.json({message:'Product not found.'},{status:404});
  await ensureReviewIndexes();const fingerprint=createHash('sha256').update(JSON.stringify([id,name.toLowerCase(),rating,body])).digest('hex');const now=new Date().toISOString();
  await db.collection('reviews').insertOne({productId:id,productName:product.name,productSlug:product.slug,name,rating,body,status:'pending',fingerprint,createdAt:now,updatedAt:now});return received();
 }catch(error){if(error instanceof MongoServerError&&error.code===11000)return received();return NextResponse.json({message:'Could not submit your review. Please try again.'},{status:503});}
}
