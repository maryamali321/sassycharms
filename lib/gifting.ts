import type { ClientSession } from 'mongodb';
import { getDb,isMongoConfigured } from './mongodb';
import { GIFTING_DEFAULTS,type GiftingSettings } from './gifting-config';

export async function getGiftingStudio():Promise<{settings:GiftingSettings;storageAvailable:boolean}> {
 if(!isMongoConfigured)return {settings:{...GIFTING_DEFAULTS},storageAvailable:false};
 try {const saved=await (await getDb()).collection<GiftingSettings & {_id:string}>('category_settings').findOne({_id:'gifting-studio'});return {settings:saved?{availability:saved.availability==='available'?'available':'coming-soon',openImageUrl:saved.openImageUrl || GIFTING_DEFAULTS.openImageUrl,closedImageUrl:saved.closedImageUrl || GIFTING_DEFAULTS.closedImageUrl,videoUrl:saved.videoUrl || '',posterUrl:saved.posterUrl || GIFTING_DEFAULTS.posterUrl}:{...GIFTING_DEFAULTS},storageAvailable:true};}
 catch{return {settings:{...GIFTING_DEFAULTS},storageAvailable:false};}
}
export async function isGiftingAvailable(session?:ClientSession):Promise<boolean>{
 const doc=await (await getDb()).collection<{_id:string;availability:string}>('category_settings').findOne({_id:'gifting-studio'},{session});
 return doc?.availability==='available';
}
function validMedia(value:unknown,kind:'image'|'video',optional=false):string {
 if(optional && !value)return '';
 if(typeof value!=='string' || value.length>2048)throw new Error(`Choose a valid ${kind} URL.`);
 const url=value.trim();
 if(/^\/(images|videos)\/[\w./-]+$/.test(url) && !url.includes('..')){
   if(kind==='image' && !/^\/images\/.*\.(png|jpe?g|webp|avif)$/i.test(url))throw new Error('Use a JPG, PNG, WebP or AVIF image.');
   if(kind==='video' && !/\.(mp4|webm)$/i.test(url))throw new Error('Use an MP4 or WebM video.');
   return url;
 }
 try {const parsed=new URL(url);if(parsed.protocol==='https:' && parsed.hostname==='res.cloudinary.com' && parsed.pathname.includes(`/${kind}/upload/`) && !parsed.username && !parsed.password)return url;}catch{}
 throw new Error(`Use an existing local asset or a Cloudinary ${kind} URL.`);
}
export function parseGiftingSettings(body:unknown):GiftingSettings {
 if(!body || typeof body!=='object' || Array.isArray(body))throw new Error('Invalid category settings.');
 const input=body as Record<string,unknown>;
 if(!['coming-soon','available'].includes(String(input.availability)))throw new Error('Choose Coming Soon or Available.');
 return {availability:input.availability as GiftingSettings['availability'],openImageUrl:validMedia(input.openImageUrl,'image'),closedImageUrl:validMedia(input.closedImageUrl,'image'),posterUrl:validMedia(input.posterUrl,'image',true),videoUrl:validMedia(input.videoUrl,'video',true)};
}
