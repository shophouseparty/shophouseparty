// Sandbox session status for the Dec10 full-fidelity private download review.
import {sandboxKey,previewOnly,response} from './_lib/entitlement.mjs';
import {verifiedDec10Purchase} from './_lib/dec10-entitlement.mjs';
export default async(request,context)=>{
 if(request.method!=='GET')return response(405,{error:'Method not allowed'});
 if(!previewOnly(context))return response(404,{error:'Preview only'});
 const key=sandboxKey();if(!key)return response(503,{error:'Sandbox unavailable'});
 const id=new URL(request.url).searchParams.get('session_id')||'';
 if(!/^cs_test_[a-zA-Z0-9_]{12,200}$/.test(id))return response(403,{verified:false,error:'Invalid session'});
 try{
  const paid=await verifiedDec10Purchase(id,key);
  if(!paid)return response(403,{verified:false,error:'Purchase not authorized'});
  return response(200,{verified:true,sku:paid.sku,filename:paid.item.filename,approvedSha256:paid.item.sha256,dimensions:[paid.item.width,paid.item.height]});
 }catch(e){console.error('DEC10 session check failed',e?.name);return response(502,{verified:false,error:'Purchase verification unavailable'})}
};
