// HOUSEPARTY private approved A01 asset intake — preview-only, Netlify SSO owner only.
// No upload token, public write URL, or customer bypass. Do not put the PNG in /public.
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const OWNER_NETLIFY_ID = '6b130eaba403ac015f19f2a3';
const STORE = 'houseparty-private-customer-files';
const KEY = 'a01/HOUSEPARTY_DQ_A01-Party_D03_v002_APPROVED_GROUP_CHAT_1080x1440_v001.png';
const EXPECTED_HASH = '7647517ae2713b1d335f5bd90a95843951077e54a115f3509892bda864037c61';
const EXPECTED_SIZE = 2020078;
const headers = {
 'Cache-Control':'private, no-store, max-age=0',
 'Content-Type':'application/json; charset=utf-8',
 'X-Content-Type-Options':'nosniff',
 'X-Robots-Tag':'noindex, nofollow',
 'Referrer-Policy':'no-referrer'
};
const reply = (status, message, extra = {}) =>
 new Response(JSON.stringify({message,...extra}),{status,headers});
const sameHash = (h) => {
 const actual = Buffer.from(h, 'hex');
 const expected = Buffer.from(EXPECTED_HASH, 'hex');
 return actual.length === expected.length && timingSafeEqual(actual,expected);
};
const validate = (bytes) => {
 if(bytes.length!==EXPECTED_SIZE) return 'File size does not match the approved export.';
 if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') return 'File is not a PNG.';
 if(bytes.subarray(12,16).toString('ascii')!=='IHDR') return 'Invalid PNG header.';
 if(bytes.readUInt32BE(16)!==1080 || bytes.readUInt32BE(20)!==1440)
  return 'File dimensions are not the approved 1080 x 1440.';
 if(!sameHash(createHash('sha256').update(bytes).digest('hex')))
  return 'This is not the exact approved A01 file.';
 return null;
};

export default async (request,context) => {
 if(context.deploy?.context !== 'deploy-preview') return reply(404,'Unavailable outside Deploy Previews.');
 // Netlify provides context.user only for authenticated team members on SSO-protected deploys.
 // Fail closed if unavailable, rather than adding an insecure fallback token.
 if(context.user?.id !== OWNER_NETLIFY_ID) return reply(401,'Sign in as the HOUSEPARTY Netlify owner to upload.');
 const url = new URL(request.url);
 if(request.method === 'POST') {
  if(request.headers.get('origin') !== url.origin) return reply(403,'Incorrect upload origin.');
  if(request.headers.get('content-type')?.split(';')[0]?.trim() !== 'image/png') return reply(415,'Choose the approved PNG file.');
  const length=Number(request.headers.get('content-length'));
  if(length && length>EXPECTED_SIZE) return reply(413,'File is too large.');
 } else if(request.method !== 'GET') {
  return reply(405,'Method not allowed.');
 }
 try {
  const store=getStore({name:STORE,consistency:'strong'});
  if(request.method==='GET') {
   const existing=await store.get(KEY,{type:'arrayBuffer'});
   if(!existing) return reply(200,'The approved A01 file has not been uploaded.',{ready:false});
   const err=validate(Buffer.from(existing));
   return reply(err?409:200,err||'Approved A01 customer file is secured in private storage.',{ready:!err});
  }
  const data=Buffer.from(await request.arrayBuffer());
  const error=validate(data);
  if(error) return reply(422,error,{ready:false});
  const existing=await store.get(KEY,{type:'arrayBuffer'});
  if(existing) {
   const currentError=validate(Buffer.from(existing));
   if(!currentError) return reply(200,'Already stored: exact approved A01 customer file.',{ready:true});
   return reply(409,'Existing file does not match approved checksum. No overwrite performed.',{ready:false});
  }
  const saved=await store.set(KEY,new Blob([data],{type:'image/png'}),{onlyIfNew:true});
  if(!saved.modified) return reply(409,'File was added by another operation. Refresh to verify.',{ready:false});
  const verification=await store.get(KEY,{type:'arrayBuffer'});
  if(!verification || validate(Buffer.from(verification))) return reply(503,'Storage read-back verification failed.',{ready:false});
  return reply(200,'Upload complete. Approved A01 file securely stored and verified.',{ready:true});
 } catch(error) {
  console.error('A01 secure file intake failed',error?.name);
  return reply(503,'Private storage is temporarily unavailable.',{ready:false});
 }
};
