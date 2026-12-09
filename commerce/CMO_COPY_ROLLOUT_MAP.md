# HOUSEPARTY | CMO Copy Implementation Map — v2

**Current source of truth:** [CMO founder-approved Stripe copy v2](./CMO_CUSTOMER_EXPERIENCE_COPY_v2.md) (December 8, 2026).  
**Archived superseded wording:** [CMO v1](./CMO_CUSTOMER_EXPERIENCE_COPY_v1.md), retained for recovery/reference only.  
**Build status:** PREVIEW-ONLY. No live copy or checkout migration authorized.

## Protected final copy

**A01 post-purchase Concept 03 (LOCKED, unchanged):**
- The group chat is calling.
- Your invitation is ready to enter the chat
- Download your invitation
- Save it. Text it. Come over.

**Ready-to-send transactional email (NEWLY APPROVED AND LOCKED):**
- Subject: For immediate circulation.
- Your invitation has arrived.
- You're about to elevate the group chat. You know the one.
- Download your invitation
- Save it to your phone. Send it to your people. Somebody better bring ice.

The email intentionally has a different closing line from the on-site screen. Never merge, swap or paraphrase.

## Implemented in review branch

| Surface | Repo file | Status |
|---|---|---|
| A01 Concept 03 confirmation | stripe-a01-result.html | Locked, unchanged |
| A01 ready-to-send product | stripe-a01-pilot.html | v2 recommended headline/reassurance in sandbox preview |
| How It Works | index.html / #how-it-works | v2 recommended steps 01/02 and founder-approved benchmark step 03 in preview |
| Delivery-email HTML/plain text | netlify/functions/_lib/ready-to-send-email.mjs | Exact LOCKED template implemented; no sending performed |
| Delivery-email visual review | email-a01-preview.html | Noindex preview with deliberately inactive CTA |
| Product catalog Etsy links | catalog.json, app.js, index.html | UNCHANGED, awaiting verified Stripe mappings |
| $25/$45 storefront/custom CTA | index.html | UNCHANGED, awaiting managed order intake + founder review |
| Refund policy | No live policy update | HOLD: founder and Commerce Chair approval |

## Email is NOT yet live: mandatory engineering tasks

The renderer exports renderReadyToSendEmail({downloadUrl}), with:
- Exact approved HTML and plain-text copy, brand palette #F7F1E8 / #222721 / #213E31.
- Input validation that only accepts a long opaque download capability at https://shophouseparty.com/download/[TOKEN].
- Explicit refusal to construct emails from a raw Stripe session_id or a public PNG URL.

**No transactional emails are sent at this stage.** Next tasks:
1. Stripe-signed webhook verification, idempotent paid-order creation and reliable retry handling.
2. Purchase-linked, time-limited capability issuance + secure download-recovery endpoint; never assume success-page redirect is durable entitlement.
3. Connect transactional email provider and verify sender/domain authentication, bounce/failed-send monitoring, deliverability; keys stay server-side.
4. Send ONLY after confirmed payment AND verified SKU/file entitlement; implement secure link recovery.
5. QA sandbox email/mobile save, invalid/expired links, order mismatch, duplicate events, refunds/revocations, no payment.
6. Live environment requires founder approval and Commerce Chair live-readiness gate.

## Approved vs. recommended

- **Founder-approved:** A01 success lines (exact); ready-to-send transactional email subject/body (exact); How It Works step 03 exact wording.
- **Recommended, in preview for review:** $5 product headline "Your social calendar called.", support "It wants better invitations.", CTA "Get the invite — $5", reassurance "Instant download. Group-chat ready. Zero postage.", checkout headline "Let's make this official."; How It Works steps 01/02.
- **Recommended, not yet published:** $25 "Make it yours — $25", $45 "The whole affair — $45", custom-order emails, missing-download support, and "A change of address." announcement.
- **HOLD:** Refund/cancellation policy requires founder and Commerce Chair approval.

## No Etsy cutover until fulfillment

Etsy references in cards, modal/sticky buy bar, bundles, header/footer, FAQs, noscript, and custom offers remain untouched in production. Current catalog: 52 standard products, 4 custom-marked records, 7 bundles. Not every bundle is approved for migration. Do not globally replace URLs before exact SKU/file/Stripe mapping is verified.

## Review checklist

- [ ] Verify A01 preview v2 product copy while preserving Concept 03.
- [ ] Compare delivery-email subject and body to exact CMO v2 source.
- [ ] Confirm renderer rejects non-HOUSEPARTY links and Stripe session URL exposure.
- [ ] Review email on desktop and mobile.
- [ ] Add secure webhook/entitlement/email delivery; complete sandbox end-to-end email test.
- [ ] Secure live account, tax, support readiness with Commerce Chair.
- [ ] Final founder approval before production merge.
