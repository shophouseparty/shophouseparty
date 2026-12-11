// Preview-only reusable checkout for manifest-approved $5 ready-to-send SKUs.
// Live-mode tax, receipts, and payment configuration require separate founder approval.
import {findProduct} from './_lib/sku-manifest.mjs';
import {sandboxKey,previewOnly,response} from './_lib/entitlement.mjs';
export default async(request,context)=>{
 if(request.method!=='POST')return response(405,{error:'Method not allowed'});
 if(!previewOnly(context))return response(404,{error:'Preview only'});
 const key=sandboxKey();if(!key)return response(503,{error:'Stripe sandbox unavailable'});
 const url=new URL(request.url);
 if(request.headers.get('origin')!==url.origin)return response(403,{error:'Incorrect origin'});
 let body;
 try{body=await request.json()}catch(e){return response(400,{error:'Invalid request body'})}
 const sku=typeof body?.sku==='string'?body.sku:'';
 const product=findProduct(sku);
 if(!product)return response(404,{error:'This product is not yet available for direct checkout'});
 const params=new URLSearchParams({
  mode:'payment',
  'line_items[0][price]':product.stripePriceId,
  'line_items[0][quantity]':'1',
  'metadata[website_product_id]':product.sku,
  'metadata[creative_artwork_id]':product.creativeId,
  client_reference_id:product.sku,
  success_url:url.origin+'/stripe-a01-result.html?session_id={CHECKOUT_SESSION_ID}',
  cancel_url:url.origin+'/#shop'
 });
 try{
  const result=await fetch('https://api.stripe.com/v1/checkout/sessions',{
   method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/x-www-form-urlencoded'},
   body:params.toString()
  });
  const data=await result.json();
  if(!result.ok||typeof data.url!=='string'||!data.url.startsWith('https://checkout.stripe.com/'))return response(502,{error:'Unable to start sandbox checkout'});
  return response(200,{url:data.url});
 }catch(e){return response(502,{error:'Stripe checkout unavailable'})}
};
