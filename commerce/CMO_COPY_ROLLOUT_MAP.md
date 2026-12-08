# HOUSEPARTY | CMO copy rollout map
Source of truth: [CMO customer-experience copy v1](./CMO_CUSTOMER_EXPERIENCE_COPY_v1.md), received December 8, 2026.

Status: **PREVIEW-ONLY. Not a production authorization.**

## Applied and testable now

| Surface | Copy source | Repo implementation | Status |
| --- | --- | --- | --- |
| A01 $5 product description | Section 1 | `stripe-a01-pilot.html` | Updated in sandbox preview |
| A01 $5 primary CTA | `Get the invite — $5` | `stripe-a01-pilot.html` | Updated in sandbox preview |
| $5 fulfillment reassurance | `Digital PNG · Ready to text · No shipping` | `stripe-a01-pilot.html` | Updated in sandbox preview |
| Checkout reassurance | `Secure checkout powered by Stripe…` | `stripe-a01-pilot.html` | Updated in sandbox preview |
| Catalog return | `Keep browsing` | `stripe-a01-pilot.html` | Updated in sandbox preview |
| Post-purchase A01 page | Four locked strings in Concept 03 | `stripe-a01-result.html` | **Locked; do not rewrite** |

A01 sandbox product page now calls `commerce-checkout` with verified SKU `A01`; approved visual preview retrieved from checksum-validated `a01-design-asset`. It remains conspicuously labeled sandbox/no real charge.

## Prepared for Stripe cutover; do NOT show to production customers yet

| Existing UI | Files / likely selectors | CMO v1 replacement | Launch gate |
| --- | --- | --- | --- |
| Header shopping link | `index.html` `.nav-etsy` | `Shop invitations` -> `#shop` | All active purchase paths ready |
| Product cards | `app.js` `renderProducts()` | `Get the invite — $5` | Enabled SKU manifest, secure file for each product |
| Preview modal CTA | `app.js` `showProduct()`; `index.html` `#dialog-purchase-link` | `Get the invite — $5` | Secure Stripe checkout for each SKU |
| Sticky mobile purchase bar | `index.html` `#dialog-purchase-link` | `Get the invite — $5` | Same verified checkout, thumb UX QA |
| Custom offer card | `index.html` `.custom-invite` | `Make it yours — $25` -> custom brief | Brief intake + confirmation before payment |
| $45 offer card | `index.html` corresponding offer card | `Get the full kit — $45` -> custom brief | Brief intake + confirmation before payment |
| Custom form | New section/page | `Tell us about your night.`, `Send my details` | Store encrypted/minimized intake, spam protection, owner notification and queue |
| How It Works | `index.html` `#how-it-works` | CMO Section 6 steps 01–03 | End-to-end download and customs ready |
| FAQs | `index.html` `.faq-list` | CMO Section 4 | Email recovery available and policy founder-approved |
| Footer/header/shop metadata | `index.html`, `app.js`, `catalog.json` | Remove outdated Etsy promises and links | No routes depend on Etsy |
| Customer announcement | Website after go-live | `The shop has come home.` | Live checkout & delivery verified by real purchase |

## Required functional gates behind CMO promises

**Email A: 'We'll also email your download link.'** MUST NOT be published before a reliable, verified, time-bounded email entitlement/recovery mechanism is deployed. Do not email the raw `session_id` as a permanent password-equivalent bearer token. Use secure purchase-linked capability tokens or a verified email recovery path, with controlled lifetime/rotation and logs. A hosted Checkout success-page is not a substitute for webhook-based receipts/fulfillment.

**Custom orders:** The CMO copy explicitly says: `Made to order, not an instant download. We'll confirm your details and turnaround before payment.` Therefore implement *brief submitted -> owner review and quote/turnaround -> Stripe payment link -> order confirmation -> proof -> revision -> delivery*, not an instant $25/$45 one-click checkout that takes payment without intake/confirmation. Confirm expected proof date before sending Email B.

**Refund policy:** The policy in CMO Section 4 is **proposed, founder approval required**. Do not publish as finalized until founder and Commerce Chair confirm compliance and operational handling.

**Tax and live payments:** Do not assume tax-exempt; complete live Stripe account, verified product prices, registrations/Stripe Tax decisions, support/refunds and distinction between test/live secrets. Stripe sandbox is not authorization for real charges.

**Seven legacy bundles:** Current `catalog.json` contains 7 bundles with varying prices. No universal `$5` CTA should be applied to bundles. Separate approved SKU/entitlement/fulfillment mapping is required.

**All 52 ready-to-send products:** Need exact 3:4 approved customer assets and SHA-256/ID mapping from Creative Studio before enabling the new direct purchase CTA. If a product lacks verified fulfillment, preserve its existing legitimate purchase path until cutover or explicitly mark it unavailable, never route to the wrong file.

## Website Studio review checklist

- [ ] CMO copy in preview matches approved source and keeps locked Concept 03 copy untouched.
- [ ] A01 checkout test using reusable route `commerce-checkout`, successful return, downloaded exact 3:4 file.
- [ ] Product card, modal, sticky bar CTA all route consistently; no Etsy fallback after full launch.
- [ ] Phone/tablet/desktop visual QA; safe back-navigation and recovery states.
- [ ] Checkout receipts, download email, replay-safe webhook order ledger, custom order workflow live.
- [ ] Sales tax, live account, refunds, delivery policies reviewed with Commerce Chair.
- [ ] Founder reviews final cutover preview before production merge.
