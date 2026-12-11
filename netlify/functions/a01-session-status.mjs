// Stripe Sandbox A01 purchase confirmation — verifies directly with Stripe.
// No download access is granted by this endpoint.
const PRICE_ID = 'price_1UkV6UFEruDglSuoxYanf1Qt';
const PRODUCT_ID = 'prod_Vm3CP7EsCISy1q';
const headers = {'Cache-Control':'no-store', 'Content-Type':'application/json; charset=utf-8', 'Referrer-Policy':'no-referrer'};
const json = (value, status = 200) => new Response(JSON.stringify(value), {status, headers});
const stripeGet = async (path, key) => {
 const response = await fetch('https://api.stripe.com/v1/'+path, {headers:{Authorization:'Bearer '+key}});
 if (!response.ok) throw new Error('Stripe verification failed');
 return response.json();
};
export default async (request) => {
 if (request.method !== 'GET') return json({verified:false}, 405);
 const key = Netlify.env.get('STRIPE_SECRET_KEY');
 if (!key?.startsWith('sk_test_')) return json({verified:false}, 503);
 const sessionId = new URL(request.url).searchParams.get('session_id') || '';
 if (!/^cs_test_[a-zA-Z0-9_]{12,200}$/.test(sessionId)) return json({verified:false}, 400);
 try {
  const session = await stripeGet('checkout/sessions/'+encodeURIComponent(sessionId),key);
  if (session.livemode !== false || session.mode !== 'payment' || session.payment_status !== 'paid' || session.status !== 'complete' || session.currency !== 'usd' || session.amount_total !== 500 || session.client_reference_id !== 'A01' || session.metadata?.website_product_id !== 'A01' || session.metadata?.creative_artwork_id !== 'DQ:A01') return json({verified:false}, 403);
  const lines = await stripeGet('checkout/sessions/'+encodeURIComponent(sessionId)+'/line_items?limit=10&expand[]=data.price.product',key);
  if (lines.has_more || lines.data?.length !== 1) return json({verified:false}, 403);
  const line = lines.data[0];
  if (line.quantity !== 1 || line.price?.id !== PRICE_ID || (typeof line.price?.product === 'string' ? line.price.product : line.price?.product?.id) !== PRODUCT_ID) return json({verified:false}, 403);
  return json({verified:true, product:'A01', fulfillment_ready:false});
 } catch (error) {
  console.error('A01 checkout verification error');
  return json({verified:false},502);
 }
};
