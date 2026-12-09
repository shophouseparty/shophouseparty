// Shared sandbox commerce verification. Server-side source of truth: Stripe.
import {findProduct} from './sku-manifest.mjs';
export function sandboxKey(){
 const key=Netlify.env.get('STRIPE_SECRET_KEY');
 return key?.startsWith('sk_test_')?key:null;
}
export function previewOnly(context){return context.deploy?.context==='deploy-preview'}
export function response(status,value){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}})}
export async function stripeGet(path,key){
 const result=await fetch('https://api.stripe.com/v1/'+path,{headers:{Authorization:'Bearer '+key}});
 if(!result.ok)throw Error('Stripe API request failed');
 return result.json();
}
export async function paidEntitlement(sessionId,key){
 if(!/^cs_test_[a-zA-Z0-9_]{12,200}$/.test(sessionId))return null;
 const session=await stripeGet('checkout/sessions/'+encodeURIComponent(sessionId),key);
 const sku=session.client_reference_id;
 const product=findProduct(sku);
 if(!product||session.livemode!==false||session.mode!=='payment'||session.status!=='complete'||session.payment_status!=='paid'||session.currency!==product.currency||session.amount_total!==product.amount||session.metadata?.website_product_id!==product.sku||session.metadata?.creative_artwork_id!==product.creativeId)return null;
 const list=await stripeGet('checkout/sessions/'+encodeURIComponent(sessionId)+'/line_items?limit=10&expand[]=data.price.product',key);
 if(list.has_more||list.data?.length!==1)return null;
 const item=list.data[0];
 const productId=typeof item.price?.product==='string'?item.price.product:item.price?.product?.id;
 if(item.quantity!==1||item.price?.id!==product.stripePriceId||productId!==product.stripeProductId)return null;
 return product;
}
