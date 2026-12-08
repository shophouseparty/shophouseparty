// HOUSEPARTY A01 Stripe sandbox pilot. No customer delivery is authorized here.
const PRICE_ID = 'price_1UkV6UFEruDglSuoxYanf1Qt';
export default async function handler(request) {
  if (request.method !== 'POST') return new Response('Method not allowed', {status:405});
  const secret = Netlify.env.get('STRIPE_SECRET_KEY');
  if (!secret || !secret.startsWith('sk_test_')) return Response.json({error:'Stripe sandbox key not configured.'},{status:503});
  const url = new URL(request.url);
  if (!(url.hostname === 'shophouseparty.com' || url.hostname.endsWith('.netlify.app')))
    return Response.json({error:'Unexpected website origin.'},{status:403});
  const base = url.origin;
  const params = new URLSearchParams({
    mode:'payment',
    'line_items[0][price]':PRICE_ID,
    'line_items[0][quantity]':'1',
    'metadata[website_product_id]':'A01',
    'metadata[creative_artwork_id]':'DQ:A01',
    client_reference_id:'A01',
    success_url:base+'/stripe-a01-result.html?session_id={CHECKOUT_SESSION_ID}',
    cancel_url:base+'/#shop'
  });
  try {
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions',{
      method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/x-www-form-urlencoded'},
      body:params.toString()
    });
    const data = await response.json();
    if (!response.ok || !data.url) {
      console.error('A01 sandbox checkout error:', data.error?.type || response.status);
      return Response.json({error:'Unable to start sandbox checkout.'},{status:502});
    }
    return Response.json({url:data.url},{headers:{'Cache-Control':'no-store'}});
  } catch(err) {
    console.error('A01 sandbox checkout unavailable');
    return Response.json({error:'Unable to reach checkout.'},{status:502});
  }
}
