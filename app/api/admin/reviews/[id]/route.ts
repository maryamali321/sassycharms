import {NextResponse} from 'next/server';
import {ObjectId} from 'mongodb';
import {isAdminRequest} from '@/lib/admin-request';
import {getDb} from '@/lib/mongodb';
import {REVIEW_STATUSES} from '@/lib/reviews';

type Context={params:Promise<{id:string}>};
export async function PATCH(request:Request,{params}:Context){
 if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
 const {id}=await params;const body=await request.json().catch(()=>null);
 if(!/^[a-f\d]{24}$/i.test(id)||!REVIEW_STATUSES.includes(body?.status))return NextResponse.json({message:'Select a valid review status.'},{status:400});
 try{const result=await(await getDb()).collection('reviews').updateOne({_id:new ObjectId(id)},{$set:{status:body.status,updatedAt:new Date().toISOString()}});return result.matchedCount?NextResponse.json({ok:true}):NextResponse.json({message:'Review not found.'},{status:404});}
 catch{return NextResponse.json({message:'Could not update review. Please retry.'},{status:503});}
}
export async function DELETE(request:Request,{params}:Context){
 if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
 const {id}=await params;if(!/^[a-f\d]{24}$/i.test(id))return NextResponse.json({message:'Review not found.'},{status:404});
 try{const result=await(await getDb()).collection('reviews').deleteOne({_id:new ObjectId(id)});return result.deletedCount?NextResponse.json({ok:true}):NextResponse.json({message:'Review not found.'},{status:404});}
 catch{return NextResponse.json({message:'Could not delete review. Please retry.'},{status:503});}
}
