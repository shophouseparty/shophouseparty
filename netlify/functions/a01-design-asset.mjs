// Owner-only verified creative intake and preview-only delivery.
// Creative preview PNGs are not the restricted 3:4 customer file.
import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
const OWNER='6b130eaba403ac015f19f2a3';
const STORE='houseparty-private-customer-files';
const config={
 logo:{key:'a01/preview/logo.png',name:'Houseparty disco ball telephone wordmark.png',size:555089,w:2048,h:682,hash:'51a6315227aa16d784569ae497cc3be2a441e30b34d8eb887a2150739ad0c915'},
 master:{key:'a01/preview/master.png',name:'HOUSEPARTY_A01-Party_D03_Layout_v002_APPROVED.png',size:2626907,w:1080,h:1920,hash:'2559a605beffdc6c508e831daa0f2b4e6bdf9bbcc7426d90a54f3819514886b4'}
};
const json=(status,obj)=>new Response(JSON.stringify(obj),{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex,nofollow','Content-Type':'application/json'}});
const valid=(buf,cfg)=>{
 if(buf.length!==cfg.size||buf.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||buf.subarray(12,16).toString('ascii')!=='IHDR'||buf.readUInt32BE(16)!==cfg.w||buf.readUInt32BE(20)!==cfg.h)return false;
 const found=Buffer.from(createHash('sha256').update(buf).digest('hex'),'hex');
 const target=Buffer.from(cfg.hash,'hex');
 return timingSafeEqual(found,target);
};
export default async(request,context)=>{
 if(context.deploy?.context!=='deploy-preview')return json(404,{error:'Review-only endpoint'});
 const url=new URL(request.url);const cfg=config[url.searchParams.get('type')];
 if(!cfg)return json(400,{error:'Unknown creative asset'});
 if(request.method!=='GET'&&request.method!=='POST')return json(405,{error:'Method not allowed'});
 if(request.method==='POST'&&(context.user?.id!==OWNER||request.headers.get('origin')!==url.origin))return json(403,{error:'Owner access required'});
 try{
  const store=getStore({name:STORE,consistency:'strong'});
  if(request.method==='POST'){
   if(request.headers.get('content-type')?.split(';')[0]!=='image/png')return json(415,{error:'PNG required'});
   if(Number(request.headers.get('content-length'))>cfg.size)return json(413,{error:'Invalid file size'});
   const data=Buffer.from(await request.arrayBuffer());
   if(!valid(data,cfg))return json(422,{error:'File does not match approved creative checksum'});
   const exists=await store.get(cfg.key,{type:'arrayBuffer'});
   if(exists&&!valid(Buffer.from(exists),cfg))return json(409,{error:'Stored artwork does not match the approved file. No overwrite'});
   if(!exists)await store.set(cfg.key,new Blob([data],{type:'image/png'}),{onlyIfNew:true});
   const reread=await store.get(cfg.key,{type:'arrayBuffer'});
   if(!reread||!valid(Buffer.from(reread),cfg))return json(503,{error:'Storage verification failed'});
   return json(200,{ready:true,message:cfg.name+' securely saved; SHA-256 verified'});
  }
  const blob=await store.get(cfg.key,{type:'arrayBuffer'});
  if(!blob)return json(404,{error:'Approved creative asset not uploaded'});
  if(!valid(Buffer.from(blob),cfg))return json(503,{error:'Creative asset checksum mismatch'});
  return new Response(blob,{headers:{'Content-Type':'image/png','Cache-Control':'private, max-age=60','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
 }catch(error){console.error('A01 approved design asset failure',error?.name);return json(503,{error:'Preview asset unavailable'});}
};
