import nextEnv from '@next/env';
import nodemailer from 'nodemailer';

nextEnv.loadEnvConfig(process.cwd());
const required=['SMTP_HOST','SMTP_USER','SMTP_PASSWORD'];
if(required.some(key=>!process.env[key]?.trim())) {
  console.log('SMTP configuration is incomplete. Add the missing values to .env.local.');
  process.exitCode=1;
} else {
  const port=Number(process.env.SMTP_PORT || '465');
  const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port,secure:port===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD},connectionTimeout:10000,socketTimeout:15000});
  try {
    await transport.verify();
    console.log('SMTP connection and authentication: OK. No email was sent by this check.');
  } catch(error) {
    const code=String(error.code || error.cause?.code || 'unknown').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,60);
    console.log(`SMTP verification failed (${code}). Credentials were not displayed.`);
    process.exitCode=1;
  } finally {transport.close();}
}
