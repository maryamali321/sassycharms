import { v2 as cloudinary } from 'cloudinary';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

export const isCloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export async function verifyCloudinaryConnection(): Promise<void> {
  if (!isCloudinaryConfigured) throw new Error('CLOUDINARY_NOT_CONFIGURED');
  const result=await cloudinary.api.ping();
  if(result.status!=='ok')throw new Error('CLOUDINARY_UNAVAILABLE');
}

/**
 * Uploads an image buffer to Cloudinary and returns its public URL.
 * Only call this from server-side admin routes — never from the client.
 */
function uploadAsset(buffer:Buffer,kind:'image'|'video',folder:string):Promise<string> {
  if (!isCloudinaryConfigured) {
    return Promise.reject(new Error('Cloudinary is not configured.'));
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type:kind, allowed_formats:kind==='image'?['jpg','png','webp','avif']:['mp4','webm'], overwrite:false, timeout:20000 }, (error, result) => {
      if (error || !result) return reject(error ?? new Error('Cloudinary upload failed.'));
      resolve(result.secure_url);
    });
    stream.end(buffer);
  });
}
export function uploadImage(buffer:Buffer,folder='sassycharms/products'):Promise<string>{return uploadAsset(buffer,'image',folder);}
export function uploadVideo(buffer:Buffer):Promise<string>{return uploadAsset(buffer,'video','sassycharms/gifting');}
