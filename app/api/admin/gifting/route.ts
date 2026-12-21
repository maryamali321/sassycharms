import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-request';
import { getDb } from '@/lib/mongodb';
import { getGiftingStudio,parseGiftingSettings } from '@/lib/gifting';
import type { GiftingSettings } from '@/lib/gifting-config';
export async function GET(request:Request){if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});const result=await getGiftingStudio();return NextResponse.json(result,{status:result.storageAvailable?200:503,headers:{'Cache-Control':'no-store'}});}
export async function PUT(request:Request){
 if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
 let settings;
 try{settings=parseGiftingSettings(await request.json());}catch(error){return NextResponse.json({message:error instanceof Error?error.message:'Invalid settings.'},{status:400});}
 try{await (await getDb()).collection<GiftingSettings & {_id:string;updatedAt:string}>('category_settings').updateOne({_id:'gifting-studio'},{$set:{...settings,updatedAt:new Date().toISOString()}},{upsert:true});return NextResponse.json({settings,message:'Gifting Studio settings saved.'});}
 catch{return NextResponse.json({message:'Settings were not saved. Atlas is unavailable; please check the database connection.'},{status:503});}
}
