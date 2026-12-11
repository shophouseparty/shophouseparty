# HOUSEPARTY | December 10 definitive 43-asset migration — review-only readiness report
**Date:** December 10, 2026  
**Source authority:** HOUSEPARTY_WEBSITE_STUDIO_SINGLE_FINAL_HANDOFF_43_APPROVED_2026-12-10.zip  
**Decision:** **NO GO FOR PRODUCTION** — creative-file integrity and private staging passed; complete SKU pricing, paid attachment download verification, Retro provenance, and live commerce operations remain incomplete.
**Draft PR:** https://github.com/shophouseparty/shophouseparty/pull/9  
**Netlify preview:** https://deploy-preview-9--shophouseparty.netlify.app/  
**Owner-only archive importer:** https://deploy-preview-9--shophouseparty.netlify.app/dec10-admin-import.html  
**Separate sandbox checkout tests:** https://deploy-preview-9--shophouseparty.netlify.app/dec10-test-checkout.html  

## Source verification

- 43/43 approved PNG files passed independent PNG signature, byte length, exact 3:4 dimensions, and SHA-256 verification.
- 23/23 files tracked in PACKAGE_FILES_SHA256.csv passed full-size and checksum verification.
- Collections: Disco Queen 7, Vintage 9, Retro 11, Wildcard 9, Pink Collage 7.
- 38 source-verified existing standard SKU mappings, 5 approved but unmapped creative designs.
- 14 existing standard catalog SKUs excluded or on hold: BD02, DN01, D02, D04, D05, D06, D11, D12, G04, M01, M02, A04, P02, P03.
- Exclusion detail: P03/D05/G04 removed by final Wildcard founder decision; D11 archived; D12/M01 rejected; 8 others awaiting final approved 3:4.
- **Retro 11 are creative approved and hash-verified, but still blocked for source-fidelity release QA.**
- Source-specific final replacements: BD01 => ef680e0e2863deb75233bdca6b34f5b4ef665bcb33b90546f30cb52cc489c0f1; G01 => 2910e58104a9e4d3942778ce60d49170faaee3e685400c693afb3744cea91887. Both exact 1086x1448 PNGs visually inspected with the small Invitation by HOUSEPARTY logo in right-side negative space, original title clear.
- All 43 buyer files remain private: no PNGs committed to git or public /assets, no transformation performed.

## Proposed review-branch catalog

- Draft review catalog.json includes **38 approved mapped** $5 standard records plus **4 custom-marked records**; live main remains all 52 standard + 4 custom and existing Etsy links.
- Five approved unmapped concepts intentionally NOT saleable: A01-R (Recover), PG01 (Pregame), Pink Collage Games, Girls Night and Pregame.
- New catalog entries annotate exact approved collection, SHA-256, dimensions, and release gate. No Stripe checkout enabled by creative approval alone.
- New collection filtering uses final approvedCollection, not legacy family. Pink Collage is a separate filter option in preview; fifth public style tile/navigation position remains founder decision.
- Featured gallery replacement proposals G04 -> G02, M01 -> M07, A04 -> A02; hero BD02 -> BD01; Drinks occasion tile D11 -> D13; Vintage style tile A04 -> P08; outdated D06 bundle teaser replaced. No artwork modified.
- Bundles in source are preserved but proposal shows only BND02 Pink Collage. Six of seven current bundles reference one or more blocked SKUs: BND01, BND03, BND04, BND05, BND06, BND07. No bundle has automatic ZIP entitlement or Stripe activation yet.

## Private staging status

- Built owner-only Dec10 ZIP importer and immutable SHA allowlist, using exact nested ZIP filenames and exact approved bytes.
- Import destination is **houseparty-stripe-dec10-staging** (dedicated private Netlify Blobs store, distinct from the working A01 store).
- Backend checks exact byte count, PNG IHDR dimensions, SHA-256, no overwrite and read-back hash; no public asset URLs.
- **Dec 10 founder read-back screenshot: PASS — 43/43 exact approved PNGs confirmed in private Netlify storage**, each file returned a matching approved SHA-256 via the owner-only staging verification. This supersedes the prior "not confirmed uploaded" note. The screenshot also showed a stale 0/43 upload-attempt counter; the preview UI has been patched so a successful read-back is authoritative. This is a storage integrity milestone, NOT a Stripe payment/download pass.

## Payment-to-download status

- Existing prior A01 *old-file* sandbox baseline passed previously. **New December 10 A01 corrected-file sandbox paid session PASS:** Stripe confirms a completed $5 payment with approved Dec10 A01 hash `b697f42b...`, and Netlify returned purchaser-entitled inline image preview HTTP 200. This verifies payment, SKU metadata, and on-page preview, **not a confirmed file saved by a customer**.
- Added separate Dec10 A01 new-file and D03 sandbox test flows, with a $5 sandbox Stripe price for each, SHA-gated Checkout, checked paid status, price/product matching, SKU metadata, exact entitlement and protected download.
- The founder's 43/43 private read-back clears file-availability for testing. New A01 paid and authorized image preview passed; its separate attachment/save test awaits confirmation. D03 attempted Checkout twice and returned 502 because account-default Stripe Managed Payments requires a product tax code not yet configured for D03. Reproduced Stripe's exact error using connected sandbox API. A test session **successfully created** after passing `managed_payments[enabled]=false`; this sandbox-only remedy was committed to the Dec10 preview and verified deployed. No live Managed Payments or tax settings changed. D03 paid purchase/download still awaits retest.
- **New Dec10 fully completed purchase-to-saved-file tests: 0/38 independently confirmed.** A01 has a verified paid session and HTTP 200 authorized PNG preview; attachment download/save needs confirmation. D03 has an open/unpaid API-created sandbox session for diagnostics and must be tested in the website after the preview fix. iOS/Android share display and email recovery remain untested.
- Other 36 mapped SKUs have no enabled December sandbox price mappings: 25 non-Retro + 11 Retro hold. Their checkout is blocked.
- Custom $25/$45 services and 5 unmapped creatives intentionally not routed to instant PNG fulfillment. User intake, review/turnaround, and manual delivery need separate QA.
- Stripe webhook verification, idempotent transactional ledger, customer email provider + secure recovery, live tax/registration decisions and live activation are not complete. These remain production blockers.

## D03 visual QA hold — December 10 founder feedback

- Stripe confirms the D03 $5 **sandbox** Checkout Session was completed and paid with the correct approved D03 SHA-256 metadata.
- The customer-provided 1080x1440 downloaded D03 PNG was independently compared against the exact D03 founder-approved source from the definitive Dec10 ZIP. Although the chat upload was re-encoded (RGB source versus RGBA upload; byte hashes differ), **every single pixel matches exactly**.
- Founder reported that the D03 artwork **looks bad**. Comparing its 3:4 download with existing 9:16 site preview indicates a visually much tighter crop/reflow; headline, glass/face and bottom typography have noticeably less breathing room.
- Thus the checkout/asset-binding worked, but **D03 is placed on FOUNDER_VISUAL_REVIEW_HOLD for any live product or migration approval**. Do not alter the PNG or silently substitute an older export. Creative Studio should review both variants and provide new explicit founder approval only if a corrected customer version is supplied.
- The recorded D03 file SHA remains the authentic Dec10 source. All other 42 approved files retain their original status. No production changes are authorized.

## Required founder review

1. Review https://deploy-preview-9--shophouseparty.netlify.app/ for catalog curation, category labels and visual substitutes.
2. Review Pink Collage placement as distinct fifth approved collection and whether BND02 alone should be merchandised during launch.
3. Confirm creative holds/exclusions and source QA resolution for 11 Retro designs.
4. **Artwork already staged (43/43 PASS).** Confirm A01 attachment download and redo the D03 sandbox purchase from the review test page after the Managed Payments fix. Extend all other approved SKUs only after price mapping and hold clearance.
5. Approve compliant live-commerce operations/tax and final product price/checkout flow before any production authorization.

## Release and rollback safeguards

- Baseline GitHub main commit before this PR: 7206c16686ab65eea07f7ad73a442f9ab7e3a5b7.
- Baseline Netlify published deploy before this PR: 6b176ab573c5ef64646aedf0.
- Current draft branch review/stripe-dec10-43-catalog is **not merged** and the Netlify deploy is review-only. No DNS changes, live product unpublishing, production Stripe activation or customer download replacements.
- Prior working A01 customer file remains untouched at its original private path/checksum, and A01 Dec10 replacement uses a separate immutable staging key.
- Before future cutover: snapshot main and approved private asset keys; check full order/returns/fulfillment, preview signoff, deploy once, monitor live test purchase.
- If defects after authorized cutover: stop newly affected checkouts, restore prior Netlify production deploy / revert PR merge, restore last known-good manifest/entitlement and verify prior A01 download, retain order logs for refunds/support. Do not delete source originals or overwrite verified buyer PNGs.

**NO GO until explicit founder publication approval and all applicable acceptance tests are green.**
