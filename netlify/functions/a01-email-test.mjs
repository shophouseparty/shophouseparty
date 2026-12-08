// Owner-only preview QA for founder-locked HOUSEPARTY transactional email.
// No payment action and NO email is sent.
import {READY_TO_SEND_EMAIL_SUBJECT,renderReadyToSendEmail} from './_lib/ready-to-send-email.mjs';
const OWNER='6b130eaba403ac015f19f2a3';
const answer=(status,x)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex,nofollow'}});
export default async (req,ctx)=>{
 if(req.method!=='GET')return answer(405,{error:'Method not allowed'});
 if(ctx.deploy?.context!=='deploy-preview'||ctx.user?.id!==OWNER)return answer(403,{error:'Owner-only review'});
 try {
  const link='https://shophouseparty.com/download/'+('T'.repeat(48));
  const rendered=renderReadyToSendEmail({downloadUrl:link});
  const expectedText=[
    'Your invitation has arrived.',
    '',
    "You're about to elevate the group chat. You know the one.",
    '',
    'Download your invitation',
    link,
    '',
    'Save it to your phone. Send it to your people. Somebody better bring ice.'
  ].join('\n');
  const copy=rendered.subject==='For immediate circulation.'&&rendered.subject===READY_TO_SEND_EMAIL_SUBJECT&&rendered.text===expectedText;
  const html=['Your invitation has arrived.',"You're about to elevate the group chat. You know the one.",'Download your invitation','Save it to your phone. Send it to your people. Somebody better bring ice.'].every(s=>rendered.html.includes(s));
  const invalid=[
    'http://shophouseparty.com/download/'+('T'.repeat(48)),
    'https://stripe.com/download/'+('T'.repeat(48)),
    'https://shophouseparty.com/.netlify/functions/commerce-download?session_id=cs_test_ABC123',
    'https://shophouseparty.com/assets/a01.png',
    'https://shophouseparty.com/download/short'
  ].every(href=>{try{renderReadyToSendEmail({downloadUrl:href});return false}catch(e){return true}});
  const passed=copy&&html&&invalid;
  return answer(passed?200:409,{passed,checks:{locked_subject_and_text:copy,locked_html_copy:html,unsafe_download_links_rejected:invalid},emailSent:false});
 }catch(error){return answer(503,{passed:false,error:'Template QA failed',emailSent:false})}
};
