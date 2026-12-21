import nextEnv from '@next/env';
import { MongoClient } from 'mongodb';
import {setServers} from 'node:dns';
nextEnv.loadEnvConfig(process.cwd());
if(process.env.MONGODB_DNS_SERVERS?.trim())setServers(process.env.MONGODB_DNS_SERVERS.split(',').map(server=>server.trim()).filter(Boolean));
const configured = name => Boolean(process.env[name] && !/xxx|your_|replace|example/i.test(process.env[name]));
console.log('MongoDB URI configured:', configured('MONGODB_URI'));
console.log('Admin login configured:', configured('ADMIN_PASSWORD'));
console.log('Gmail SMTP configured:', ['SMTP_HOST','SMTP_USER','SMTP_PASSWORD'].every(configured));
console.log('Resend configured:', ['RESEND_API_KEY','EMAIL_FROM'].every(configured));
if (configured('MONGODB_URI')) {
  const client=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:7000});
  try {await client.connect();await client.db(process.env.MONGODB_DB||undefined).command({ping:1});console.log('Database connection: OK');}
  catch (error) {
    const code = String(error.code || error.cause?.code || 'unknown').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
    const name = String(error.name || 'Error').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
    const operation = String(error.syscall || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
    console.log(`Database connection failed (${name}, code: ${code}, operation: ${operation || 'connect'}). Check Atlas URI and network allowlist.`);
    for (const server of error.reason?.servers?.values?.() || []) {
      const cause = server.error?.cause || server.error;
      if (cause) {
        const detail = [cause.name, cause.code, cause.syscall].filter(Boolean).join(' / ').replace(/[^a-zA-Z0-9_ /-]/g, '').slice(0, 180);
        console.log('Server connection diagnostic:', detail);
      }
    }
    process.exitCode=1;
  }
  finally {await client.close();}
}
