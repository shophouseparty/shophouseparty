// Private paid Dec10 PNG delivery; fail closed unless exact sandbox SKU is entitled.
// Does not touch the previous A01 customer blob or production environment.
import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
import {verifiedDec10Purchase} from './_lib/dec10-entitlement.mjs';
import {sandboxKey,previewOnly} from './_lib/entitlement.mjs';
const fail=(status,message)=>new Response(message,{status,headers:{'Cache-Control':'private,no-store','X-Robots-Tag':'noindex,nofollow','Referrer-Policy':'no-referrer'}});
export default async(request,context)=>{
 if(request.method!=='GET')return fail(405,'Method not allowed');
 if(!previewOnly(context))return fail(404,'Not available');
 const key=sandboxKey();if(!key)return fail(503,'Sandbox unavailable');
 const sid=new URL(request.url).searchParams.get('session_id')||'';
 if(!/^cs_test_[a-zA-Z0-9_]{12,200}$/.test(sid))return fail(403,'Invalid purchase session');
 try{
  const entitlement=await verifiedDec10Purchase(sid,key);
  if(!entitlement)return fail(403,'Purchase not authorized for this file');
  const {item}=entitlement;
  const store=getStore({name:'houseparty-stripe-dec10-staging',consistency:'strong'});
  const contents=await store.get(item.privateKey,{type:'arrayBuffer'});
  if(!contents)return fail(503,'Approved artwork not staged');
  const file=Buffer.from(contents);
  if(file.length!==item.size)return fail(503,'Customer file size mismatch');
  const actual=Buffer.from(createHash('sha256').update(file).digest('hex'),'hex');
  const expected=Buffer.from(item.sha256,'hex');
  if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return fail(503,'Customer artwork SHA-256 mismatch');
  if(file.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||file.readUInt32BE(16)!==item.width||file.readUInt32BE(20)!==item.height)return fail(503,'Customer artwork dimensions mismatch');
  return new Response(contents,{status:200,headers:{
   'Content-Type':'image/png','Content-Length':String(file.length),
   'Content-Disposition':(new URL(request.url).searchParams.get('preview')==='1'?'inline':'attachment')+'; filename="'+item.filename+'"',
   'Cache-Control':'private,no-store,max-age=0','X-Robots-Tag':'noindex,nofollow',
   'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'
  }});
 }catch(e){console.error('DEC10 paid download error',e?.name);return fail(502,'Paid download unavailable')}
};
