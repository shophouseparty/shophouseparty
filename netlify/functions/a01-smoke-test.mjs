// Owner-only smoke test, preview-only. Never exposes the customer's session id or image bytes.
// Checks the EXACT production-gated A01 download function using an existing paid test session.
import download from './a01-download.mjs';
import commerceDownload from './commerce-download.mjs';
const OWNER_ID='6b130eaba403ac015f19f2a3';
const json=(status,value)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
export default async (request,context)=>{
 if(request.method!=='POST')return json(405,{error:'Method not allowed'});
 if(context.deploy?.context!=='deploy-preview'||context.user?.id!==OWNER_ID)return json(403,{error:'Owner-only preview test'});
 if(request.headers.get('origin')!==new URL(request.url).origin)return json(403,{error:'Incorrect origin'});
 const key=Netlify.env.get('STRIPE_SECRET_KEY');
 if(!key?.startsWith('sk_test_'))return json(503,{error:'Stripe sandbox unavailable'});
 try{
  const response=await fetch('https://api.stripe.com/v1/checkout/sessions?limit=30',{
   headers:{Authorization:'Bearer '+key}
  });
  if(!response.ok)throw Error('Stripe list request failed');
  const sessions=(await response.json()).data||[];
  const paid=sessions.find(s=>s.livemode===false&&s.client_reference_id==='A01'&&s.status==='complete'&&s.payment_status==='paid'&&s.amount_total===500);
  if(!paid)return json(409,{error:'No completed $5 A01 sandbox purchase found',passed:false});
  const validReq=new Request(new URL('/.netlify/functions/a01-download?session_id='+encodeURIComponent(paid.id),request.url),{method:'GET'});
  const authorized=await download(validReq,context);
  if(authorized.status!==200){
    const message=await authorized.text();
    return json(409,{passed:false,checks:{sandbox_purchase:true,secure_download:false},message:message.slice(0,160)});
  }
  const body=Buffer.from(await authorized.arrayBuffer());
  const genericAuthorized=await commerceDownload(validReq,context);
  const genericFile=genericAuthorized.status===200?Buffer.from(await genericAuthorized.arrayBuffer()):null;
  const matchesReusableDownload=genericAuthorized.status===200&&genericFile&&genericFile.equals(body);
  const goodContentType=authorized.headers.get('content-type')==='image/png';
  const goodLength=body.length===2020078;
  const valid=goodContentType&&goodLength;
  // Non-session forged request must be denied.
  const badReq=new Request(new URL('/.netlify/functions/a01-download?session_id=forged',request.url),{method:'GET'});
  const forbidden=await download(badReq,context);
  const genericForbidden=await commerceDownload(badReq,context);
  const deny=forbidden.status===403&&genericForbidden.status===403;
  return json(valid&&deny&&matchesReusableDownload?200:409,{
   passed:valid&&deny&&matchesReusableDownload,
   checks:{sandbox_purchase:true,paid_product_verified:true,private_asset_download:valid,reusable_catalog_delivery:!!matchesReusableDownload,forged_session_rejected:deny},
   message:valid&&deny&&matchesReusableDownload?'A01 paid Stripe checkout and private PNG download passed server-side smoke test.':'One or more checks failed.'
  });
 }catch(error){
  console.error('A01 owner smoke test failed',error?.name);
  return json(502,{passed:false,error:'Server-side smoke test could not complete'});
 }
};
