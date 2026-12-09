// Generic HOUSEPARTY paid-download function; enabled SKUs only.
import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
import {paidEntitlement,sandboxKey,previewOnly} from './_lib/entitlement.mjs';
const error=(s,t)=>new Response(t,{status:s,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex,nofollow','Referrer-Policy':'no-referrer'}});
export default async(request,context)=>{
 if(request.method!=='GET')return error(405,'Method not allowed');
 if(!previewOnly(context))return error(404,'Not available');
 const key=sandboxKey();if(!key)return error(503,'Sandbox key unavailable');
 const id=new URL(request.url).searchParams.get('session_id')||'';
 try{
  const product=await paidEntitlement(id,key);
  if(!product)return error(403,'Purchase could not be verified');
  const store=getStore({name:'houseparty-private-customer-files',consistency:'strong'});
  const bytes=await store.get(product.customerFileKey,{type:'arrayBuffer'});
  if(!bytes)return error(503,'Approved product asset unavailable');
  const binary=Buffer.from(bytes);
  if(binary.length!==product.customerFileSize)return error(503,'Product asset size mismatch');
  const found=Buffer.from(createHash('sha256').update(binary).digest('hex'),'hex');
  const expected=Buffer.from(product.customerFileSha256,'hex');
  if(found.length!==expected.length||!timingSafeEqual(found,expected))return error(503,'Product asset integrity check failed');
  return new Response(bytes,{status:200,headers:{
   'Content-Type':'image/png','Content-Disposition':'attachment; filename="'+product.customerFilename+'"',
   'Content-Length':String(binary.length),'Cache-Control':'private,no-store,max-age=0',
   'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex,nofollow','Referrer-Policy':'no-referrer'
  }});
 }catch(e){console.error('Commerce download failed',e?.name);return error(502,'Download temporarily unavailable')}
};
