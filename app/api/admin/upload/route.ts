import { NextResponse } from 'next/server';
import { isCloudinaryConfigured, uploadImage,uploadVideo } from '@/lib/cloudinary';
import { isAdminRequest } from '@/lib/admin-request';

export const runtime='nodejs';
const MAX_IMAGE_BYTES=4*1024*1024;

export async function POST(request: Request) {
  if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const length=Number(request.headers.get('content-length') || 0);
  if(length>MAX_IMAGE_BYTES+100_000)return NextResponse.json({message:'Photos must be 4 MB or smaller.'},{status:413});

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('file');
  const kind=formData?.get('kind') || 'image';
  if(kind!=='image' && kind!=='video')return NextResponse.json({message:'Choose image or video.'},{status:400});

  if (!(file instanceof File)) {
    return NextResponse.json({ message: 'No file provided.' }, { status: 400 });
  }
  if (!(kind==='image'?['image/jpeg','image/png','image/webp','image/avif']:['video/mp4','video/webm']).includes(file.type)) {
    return NextResponse.json({ message: kind==='image'?'Use JPG, PNG, WebP or AVIF photos.':'Use an MP4 or WebM video up to 4 MB.' }, { status: 400 });
  }
  if(file.size===0 || file.size>MAX_IMAGE_BYTES)return NextResponse.json({message:'Choose a non-empty photo up to 4 MB.'},{status:413});

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const jpeg=buffer[0]===0xff && buffer[1]===0xd8 && buffer[2]===0xff;
    const png=buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const webp=buffer.toString('ascii',0,4)==='RIFF' && buffer.toString('ascii',8,12)==='WEBP';
    const avif=buffer.toString('ascii',4,8)==='ftyp' && buffer.subarray(8,64).includes(Buffer.from('avif'));
    const mp4=buffer.toString('ascii',4,8)==='ftyp' && !avif;
    const webm=buffer.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]));
    if(!(kind==='image'?(jpeg || png || webp || avif):(mp4 || webm)))return NextResponse.json({message:'The file does not contain supported media.'},{status:400});
    if(!isCloudinaryConfigured)return NextResponse.json({message:'Cloudinary is not configured. Add its settings to .env.local.'},{status:503});
    const url = kind==='video'?await uploadVideo(buffer):await uploadImage(buffer,formData?.get('context')==='gifting-studio'?'sassycharms/gifting':'sassycharms/products');
    return NextResponse.json({ url,kind });
  } catch {
    console.error('[admin/upload] Image upload failed.');
    return NextResponse.json({ message: 'Upload failed. Please try again.' }, { status: 500 });
  }
}
