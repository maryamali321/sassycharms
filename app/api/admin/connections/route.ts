import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-request';
import { getMongoClient } from '@/lib/mongodb';
import { verifyCloudinaryConnection } from '@/lib/cloudinary';
import { verifyContactEmail } from '@/lib/email';

export const runtime='nodejs';
const response=(data:object,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request) {
  if(!await isAdminRequest(request))return response({message:'Not authenticated.'},401);
  const body=await request.json().catch(()=>null);
  const provider=body?.provider;
  if(!['database','images','email'].includes(provider))return response({message:'Choose a valid connection.'},400);
  const checkedAt=new Date().toISOString();
  const providerIsSmtp=(process.env.EMAIL_PROVIDER || (process.env.SMTP_HOST?'smtp':'resend'))==='smtp';
  const fields:Record<string,string[]>={database:['MONGODB_URI'],images:['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'],email:providerIsSmtp?['SMTP_HOST','SMTP_USER','SMTP_PASSWORD']:['RESEND_API_KEY','EMAIL_FROM']};
  const missing=fields[provider].filter(key=>!process.env[key]?.trim());
  if(missing.length)return response({provider,status:'missing',message:`Add ${missing.join(', ')} to .env.local.`,checkedAt},503);
  try {
    if(provider==='database')await (await getMongoClient()).db(process.env.MONGODB_DB || undefined).command({ping:1});
    else if(provider==='images')await verifyCloudinaryConnection();
    else if(providerIsSmtp)await verifyContactEmail();
    else return response({provider,status:'configured',message:'Resend values are present. Verify sending with an authorized contact submission.',checkedAt});
    return response({provider,status:'connected',message:provider==='database'?'Atlas responded successfully.':provider==='images'?'Cloudinary account authentication passed.':'SMTP connection and authentication passed. No email was sent.',checkedAt});
  } catch {
    const message=provider==='database'?'Atlas could not connect. Check network/DNS, Atlas IP access and database credentials.':provider==='images'?'Cloudinary could not authenticate. Check the cloud name, API key and API secret.':'Email authentication failed. Check the SMTP settings and App Password.';
    return response({provider,status:'failed',message,checkedAt},503);
  }
}
