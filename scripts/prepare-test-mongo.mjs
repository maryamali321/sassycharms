// Download only mongod.exe from the official MongoDB ZIP using HTTP ranges.
// The distribution also includes large unrelated binaries not needed by tests.
import { MongoBinaryDownloadUrl } from 'mongodb-memory-server-core/lib/util/MongoBinaryDownloadUrl.js';
import { inflateRawSync } from 'node:zlib';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const version='8.3.16';
const url=await new MongoBinaryDownloadUrl({version,platform:process.platform,arch:process.arch}).getDownloadUrl();
if(new URL(url).hostname!=='fastdl.mongodb.org')throw new Error('Expected official MongoDB download host.');
const head=await fetch(url,{method:'HEAD'});
const size=Number(head.headers.get('content-length'));
if(!head.ok||!size)throw new Error('Could not inspect official MongoDB archive.');
async function range(start,end){
 const response=await fetch(url,{headers:{Range:`bytes=${start}-${end}`}});
 if(response.status!==206){await response.body?.cancel();throw new Error('Official server does not support partial downloads.');}
 const data=Buffer.from(await response.arrayBuffer());
 if(data.length!==end-start+1)throw new Error('Incomplete archive range.');
 return data;
}
const tailStart=Math.max(0,size-100000);
const tail=await range(tailStart,size-1);
const eocd=tail.lastIndexOf(Buffer.from([0x50,0x4b,0x05,0x06]));
if(eocd<0)throw new Error('ZIP directory not found.');
const cdSize=tail.readUInt32LE(eocd+12),cdOffset=tail.readUInt32LE(eocd+16);
const central=await range(cdOffset,cdOffset+cdSize-1);
let entry;
for(let i=0;i<central.length;){
 if(central.readUInt32LE(i)!==0x02014b50)throw new Error('Invalid ZIP directory.');
 const nameLen=central.readUInt16LE(i+28),extraLen=central.readUInt16LE(i+30),commentLen=central.readUInt16LE(i+32);
 const name=central.subarray(i+46,i+46+nameLen).toString();
 if(name.endsWith('/bin/mongod.exe'))entry={compressed:central.readUInt32LE(i+20),uncompressed:central.readUInt32LE(i+24),offset:central.readUInt32LE(i+42),method:central.readUInt16LE(i+10)};
 i+=46+nameLen+extraLen+commentLen;
}
if(!entry)throw new Error('mongod.exe was not found.');
const local=await range(entry.offset,entry.offset+29);
const dataStart=entry.offset+30+local.readUInt16LE(26)+local.readUInt16LE(28);
console.log(`Downloading official mongod.exe: ${(entry.compressed/1024/1024).toFixed(1)} MB compressed`);
const chunks=[];
for(let offset=0;offset<entry.compressed;offset+=8*1024*1024){
 const end=Math.min(entry.compressed,offset+8*1024*1024);
 chunks.push(await range(dataStart+offset,dataStart+end-1));
 console.log(`MongoDB test binary: ${Math.round(end/entry.compressed*100)}%`);
}
const compressed=Buffer.concat(chunks);
const binary=entry.method===8?inflateRawSync(compressed):compressed;
if(binary.length!==entry.uncompressed||binary.subarray(0,2).toString()!=='MZ')throw new Error('Invalid extracted binary.');
const dir=path.resolve('.cache/mongodb');await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'mongod.exe'),binary);
console.log('Official local test MongoDB binary prepared.');
