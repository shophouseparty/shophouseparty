// HOUSEPARTY A01 preview-only fulfillment endpoint.
// Approved 3:4 customer PNG must be stored privately under this exact Netlify Blobs key.
// Never put this buyer asset into the public /assets folder.
import {getStore} from '@netlify/blobs';
import {createHash} from 'node:crypto';
const STORE = 'houseparty-private-customer-files';
const ASSET_KEY = 'a01/HOUSEPARTY_DQ_A01-Party_D03_v002_APPROVED_GROUP_CHAT_1080x1440_v001.png';
const EXPECTED_HASH = '7647517ae2713b1d335f5bd90a95843951077e54a115f3509892bda864037c61';
const PRICE_ID = 'price_1UkV6UFEruDglSuoxYanf1Qt';
const PRODUCT_ID = 'prod_Vm3CP7EsCISy1q';
const failure = (status,message) => new Response(message,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}});
async function stripeGet(path,key) {
 const response = await fetch('https://api.stripe.com/v1/'+path,{headers:{Authorization:'Bearer '+key}});
 if(!response.ok)throw new Error('Stripe API request unsuccessful');
 return response.json();
}
export default async (request,context) => {
 if(request.method!=='GET')return failure(405,'Method not allowed');
 // This endpoint must never serve live customers until production has separately passed QA.
 if(context.deploy?.context!=='deploy-preview')return failure(404,'Not available');
 const secret = Netlify.env.get('STRIPE_SECRET_KEY');
 if(!secret?.startsWith('sk_test_'))return failure(503,'Sandbox delivery unavailable');
 const sessionId = new URL(request.url).searchParams.get('session_id')||'';
 if(!/^cs_test_[a-zA-Z0-9_]{12,200}$/.test(sessionId))return failure(403,'Purchase could not be verified');
 try {
  const session = await stripeGet('checkout/sessions/'+encodeURIComponent(sessionId),secret);
  if(session.livemode!==false||session.mode!=='payment'||session.status!=='complete'||session.payment_status!=='paid'||session.currency!=='usd'||session.amount_total!==500||session.client_reference_id!=='A01'||session.metadata?.website_product_id!=='A01'||session.metadata?.creative_artwork_id!=='DQ:A01')return failure(403,'Purchase could not be verified');
  const list = await stripeGet('checkout/sessions/'+encodeURIComponent(sessionId)+'/line_items?limit=10&expand[]=data.price.product',secret);
  if(list.has_more||list.data?.length!==1)return failure(403,'Wrong product');
  const line=list.data[0];
  const product=typeof line.price?.product==='string'?line.price.product:line.price?.product?.id;
  if(line.quantity!==1||line.price?.id!==PRICE_ID||product!==PRODUCT_ID)return failure(403,'Wrong product');
  const store=getStore({name:STORE,consistency:'strong'});
  const blob=await store.get(ASSET_KEY,{type:'arrayBuffer'});
  if(!blob)return failure(503,'Approved customer download is not yet available');
  const hash=createHash('sha256').update(Buffer.from(blob)).digest('hex');
  if(hash!==EXPECTED_HASH)return failure(503,'Approved file integrity check failed');
  return new Response(blob,{status:200,headers:{
   'Content-Type':'image/png',
   'Content-Disposition':'attachment; filename="HOUSEPARTY_A01_Party-at-Ours_1080x1440.png"',
   'Content-Length':String(blob.byteLength),
   'Cache-Control':'private, no-store, max-age=0',
   'X-Content-Type-Options':'nosniff',
   'X-Robots-Tag':'noindex, nofollow',
   'Referrer-Policy':'no-referrer'
  }});
 } catch(error) {
  console.error('A01 private download verification failed');
  return failure(502,'Download verification temporarily unavailable');
 }
};
