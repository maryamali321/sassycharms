import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Explicit, one-time localhost integration submission to the configured business inbox.
if(!process.argv.includes('--send')) throw new Error('Use --send only when a live contact test is intended.');
const report=path.resolve('.cache/live-contact-check.json');
let prior;try{prior=JSON.parse(await readFile(report,'utf8'));}catch{}
if(prior?.accepted){console.log('Live contact test was already accepted; no duplicate email sent.');process.exit(0);}
const base=process.env.TEST_BASE_URL || 'http://localhost:3000';
if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))throw new Error('This helper only submits to localhost.');
const response=await fetch(`${base}/api/contact`,{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({name:'Sassy Charms localhost test',email:'sassycharms12@gmail.com',enquiryType:'General enquiry',honeypot:'',message:'LOCALHOST INTEGRATION TEST — This is a test submission from your Sassy Charms website to verify contact email sending. No customer order was created. No action is required.'})});
const body=await response.json();
if(!response.ok){console.log(`Contact endpoint returned ${response.status()}: ${body.message}`);process.exitCode=1;}
else{await mkdir(path.dirname(report),{recursive:true});await writeFile(report,JSON.stringify({accepted:true,time:new Date().toISOString(),status:response.status},null,2));console.log('Live localhost contact submission: accepted by email provider. Inbox arrival must be checked in Gmail.');}
