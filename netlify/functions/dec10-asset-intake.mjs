// December 10 founder-approved buyer PNG staging intake.
// PREVIEW ONLY + Netlify SSO owner. Never touches the tested A01 store.
// The store name is dedicated to this migration, not used by production.
import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
import {DEC10_BY_CODE,DEC10_FILES} from './_lib/dec10-manifest.mjs';
const STORE_NAME='houseparty-stripe-dec10-staging';
const OWNER_ID='6b130eaba403ac015f19f2a3';
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private,no-store','X-Robots-Tag':'noindex,nofollow','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const response=(status,data)=>new Response(JSON.stringify(data),{status,headers});
const valid=(binary,file)=>{
 if(binary.length!==file.size)return 'Incorrect PNG byte size';
 if(binary.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')return 'Invalid PNG signature';
 if(binary.toString('ascii',12,16)!=='IHDR')return 'Invalid PNG header';
 if(binary.readUInt32BE(16)!==file.width||binary.readUInt32BE(20)!==file.height)return 'Incorrect approved dimensions';
 const found=Buffer.from(createHash('sha256').update(binary).digest('hex'),'hex');
 const expected=Buffer.from(file.sha256,'hex');
 if(found.length!==expected.length||!timingSafeEqual(found,expected))return 'SHA-256 does not match December 10 approval';
 return null;
};
export default async(request,context)=>{
 if(context.deploy?.context!=='deploy-preview')return response(404,{error:'Not available outside review previews'});
 if(context.user?.id!==OWNER_ID)return response(401,{error:'Netlify owner sign-in required'});
 const url=new URL(request.url);
 const file=DEC10_BY_CODE[url.searchParams.get('asset')||''];
 if(request.method==='GET'){
  try{
   const store=getStore({name:STORE_NAME,consistency:'strong'});
   if(!file){
    const result=await store.list({prefix:'dec10/v1/'});
    const existing=new Set(result.blobs.map(x=>x.key));
    return response(200,{total:DEC10_FILES.length,staged:DEC10_FILES.filter(x=>existing.has(x.privateKey)).length,assets:DEC10_FILES.map(x=>({assetCode:x.assetCode,collection:x.collection,state:x.state,sku:x.sku,staged:existing.has(x.privateKey)})),release:'STAGING ONLY'});
   }
   const data=await store.get(file.privateKey,{type:'arrayBuffer'});
   const ok=!!data&&!valid(Buffer.from(data),file);
   return response(ok?200:409,{assetCode:file.assetCode,staged:!!data,verified:ok,state:file.state,sha256:ok?file.sha256:null});
  }catch(e){console.error('DEC10 staging inspection failed',e?.name);return response(503,{error:'Staging storage unavailable'})}
 }
 if(request.method!=='POST')return response(405,{error:'Method not allowed'});
 if(!file)return response(404,{error:'Not in definitive 43-file allowlist'});
 if(request.headers.get('origin')!==url.origin)return response(403,{error:'Incorrect origin'});
 if(request.headers.get('content-type')?.split(';')[0]?.trim()!=='image/png')return response(415,{error:'PNG file required'});
 const size=Number(request.headers.get('content-length'));
 if(size>file.size)return response(413,{error:'File exceeds approved size'});
 try{
  const bytes=Buffer.from(await request.arrayBuffer());
  const error=valid(bytes,file);if(error)return response(422,{error,assetCode:file.assetCode,staged:false});
  const store=getStore({name:STORE_NAME,consistency:'strong'});
  const previous=await store.get(file.privateKey,{type:'arrayBuffer'});
  if(previous){
   const priorError=valid(Buffer.from(previous),file);
   return response(priorError?409:200,priorError?{error:'Staged key already occupied: no overwrite performed'}:{assetCode:file.assetCode,staged:true,verified:true,alreadyStored:true,sha256:file.sha256});
  }
  const saved=await store.set(file.privateKey,new Blob([bytes],{type:'image/png'}),{onlyIfNew:true});
  if(!saved.modified)return response(409,{error:'Concurrent upload conflict'});
  const check=await store.get(file.privateKey,{type:'arrayBuffer'});
  if(!check||valid(Buffer.from(check),file))return response(503,{error:'Stored file failed readback hash verification'});
  return response(200,{assetCode:file.assetCode,staged:true,verified:true,sha256:file.sha256,state:file.state});
 }catch(e){console.error('DEC10 staging upload failed',e?.name);return response(503,{error:'Staging storage temporarily unavailable'})}
};
