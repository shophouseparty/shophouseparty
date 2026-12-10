// Founder-final December 10, preview sandbox only. No live or direct A01 replacement.
// Tax/merchant-of-record decision for production is still pending. Disable Managed Payments
// explicitly ONLY in this sandbox QA path; the D03 test product lacks the tax code required by
// account-default Managed Payments. Live checkout MUST choose tax/MOR mode explicitly.
import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
import {DEC10_BY_SKU} from './_lib/dec10-manifest.mjs';
import {eligibleDec10Price} from './_lib/dec10-prices.mjs';
import {sandboxKey,previewOnly,response} from './_lib/entitlement.mjs';
const STORE='houseparty-stripe-dec10-staging';
function exactAsset(buffer,file){
 if(!buffer||buffer.length!==file.size)return false;
 const hash=Buffer.from(createHash('sha256').update(buffer).digest('hex'),'hex');
 const approved=Buffer.from(file.sha256,'hex');
 return hash.length===approved.length&&timingSafeEqual(hash,approved);
}
export default async(request,context)=>{
 if(request.method!=='POST')return response(405,{error:'Method not allowed'});
 if(!previewOnly(context))return response(404,{error:'Preview only'});
 const key=sandboxKey();if(!key)return response(503,{error:'Sandbox unavailable'});
 const url=new URL(request.url);
 if(request.headers.get('origin')!==url.origin)return response(403,{error:'Incorrect origin'});
 let sku='';
 try{sku=(await request.json())?.sku||''}catch{return response(400,{error:'Invalid JSON'})}
 const artwork=DEC10_BY_SKU[sku],price=eligibleDec10Price(sku);
 if(!artwork||!price||artwork.state!=='STAGING_QA_PENDING')return response(404,{error:'This item is awaiting fulfillment QA'});
 try{
  const store=getStore({name:STORE,consistency:'strong'});
  const bytes=await store.get(artwork.privateKey,{type:'arrayBuffer'});
  if(!bytes||!exactAsset(Buffer.from(bytes),artwork))return response(409,{error:'Approved customer file has not been verified in private staging'});
  const params=new URLSearchParams({
   mode:'payment','managed_payments[enabled]':'false','line_items[0][price]':price.stripePriceId,'line_items[0][quantity]':'1',
   client_reference_id:sku,'metadata[website_product_id]':sku,
   'metadata[creative_artwork_id]':price.creativeId,
   'metadata[dec10_asset_sha256]':artwork.sha256,
   success_url:url.origin+'/dec10-result.html?session_id={CHECKOUT_SESSION_ID}',
   cancel_url:url.origin+'/#shop'
  });
  const res=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/x-www-form-urlencoded'},body:params.toString()});
  const body=await res.json();
  if(!res.ok||typeof body.url!=='string'||!body.url.startsWith('https://checkout.stripe.com/')){
   // Preview-only diagnostic: never expose request headers, keys, or customer data.
   const issue=body?.error;
   console.warn('DEC10 Stripe Checkout rejected', {status:res.status,code:issue?.code||'unknown',param:issue?.param||null,type:issue?.type||'unknown'});
   return response(502,{error:'Stripe sandbox Checkout could not start',diagnosticCode:typeof issue?.code==='string'?issue.code:'stripe_request_failed'});
  }
  return response(200,{url:body.url,sku});
 }catch(e){console.error('DEC10 checkout unavailable',e?.name);return response(503,{error:'Unable to launch sandbox checkout'})}
};
