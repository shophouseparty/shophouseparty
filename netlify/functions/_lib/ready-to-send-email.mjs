// HOUSEPARTY $5 ready-to-send transactional delivery email.
// CMO founder-approved and LOCKED on Dec 8, 2026.
// This module renders email copy ONLY. It does not send an email.
// Call it only after verified payment, order entitlement, and expiring secure recovery link.
export const READY_TO_SEND_EMAIL_SUBJECT = 'For immediate circulation.';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function validateOrderLink(candidate) {
  const url = new URL(candidate);
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('A secure HOUSEPARTY download link is required');
  }
  // Never email a raw Stripe Checkout session_id or publicly accessible PNG.
  if (url.hostname !== 'shophouseparty.com' || !/^\/download\/[A-Za-z0-9_-]{30,}$/.test(url.pathname) || url.search || url.hash) {
    throw new Error('Expected a private, order-specific HOUSEPARTY recovery link');
  }
  return url.href;
}

export function renderReadyToSendEmail({downloadUrl}) {
  const href = validateOrderLink(downloadUrl);
  const escapedHref = escapeHtml(href);
  const html = [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>For immediate circulation.</title></head>',
    '<body style="margin:0;padding:0;background:#F7F1E8;color:#222721;">',
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F7F1E8;border-collapse:collapse;"><tr><td align="center" style="padding:44px 20px 52px;">',
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;border-collapse:collapse;">',
    '<tr><td style="font-family:Georgia,Times New Roman,serif;font-size:36px;line-height:1.18;font-weight:400;padding:0 0 26px;">Your invitation has arrived.</td></tr>',
    "<tr><td style=\"font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.65;padding:0 0 34px;\">You're about to elevate the group chat. You know the one.</td></tr>",
    '<tr><td style="padding:0 0 34px;"><a href="' + escapedHref + '" style="background:#213E31;border-radius:2px;color:#FFF9F0;display:inline-block;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.4;text-align:center;padding:20px 28px;text-decoration:none;font-weight:600;">Download your invitation</a></td></tr>',
    '<tr><td style="font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.65;">Save it to your phone. Send it to your people. Somebody better bring ice.</td></tr>',
    '</table></td></tr></table></body></html>'
  ].join('');
  const text = [
    'Your invitation has arrived.',
    '',
    "You're about to elevate the group chat. You know the one.",
    '',
    'Download your invitation',
    href,
    '',
    'Save it to your phone. Send it to your people. Somebody better bring ice.'
  ].join('\n');
  return {subject: READY_TO_SEND_EMAIL_SUBJECT, html, text};
}
