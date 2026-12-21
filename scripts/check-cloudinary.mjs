import nextEnv from '@next/env';
import { v2 as cloudinary } from 'cloudinary';
nextEnv.loadEnvConfig(process.cwd());
const keys=['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'];
const missing=keys.filter(key=>!process.env[key]?.trim());
if(missing.length) {
 console.log('Cloudinary configuration incomplete. Missing: '+missing.join(', ')+'. Save these in .env.local.');process.exitCode=1;
} else {
 cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET,secure:true});
 try {const result=await cloudinary.api.ping();console.log('Cloudinary account authentication: '+(result.status==='ok'?'OK':'unexpected response'));if(result.status!=='ok')process.exitCode=1;}
 catch(error){const code=String(error.http_code || error.error?.http_code || error.code || 'unknown').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,60);console.log(`Cloudinary account check failed (${code}). Credentials were not displayed.`);process.exitCode=1;}
}
