# HOUSEPARTY | Stripe direct-commerce migration

As-of: 2026-12-08. Source: current repo catalog.json on review/a01-concept03-fulfillment.

## Grounded storefront inventory

- `catalog.json` contains **56 product records**: 52 standard ready-to-send invitations plus 4 custom-marked records.
- `catalog.json` contains **7 bundles**, listed separately, at $12/$14/$16/$19/$19/$19/$69.
- All 56 product records currently use Etsy URLs, as do all 7 bundles.
- Current live site must retain Etsy until founder approves the direct-checkout launch.
- A01 $5 Stripe sandbox hosted Checkout payment has been tested as paid.
- A01 approved group-chat PNG 1080x1440 has been uploaded to private Netlify Blobs (one successful upload reported); server-side download still requires end-to-end verification.
- A01 original 9:16 artwork and exact disco-ball/phone logo must be installed on success-page design; no stand-ins.

## Release gates

1. **A01 fulfillment pilot (preview)**: fully correct Concept 03 desktop/mobile; exact approved logo and unmodified 9:16 art; Stripe session validation; correct 3:4 customer download; payment/invalid-session/no-file/forged-product tests; mobile file saving.
2. **Storefront commerce model**: approved SKU-to-Stripe-price manifest. No string-derived product IDs, price changes, or customer-file mixups. All approved 3:4 file exports in private storage with verified per-file checksums. Create/test one-time payment sessions for each approved SKU; a 52-item batch may only ship after exhaustive asset and mapping audit.
3. **Custom $25 order path**: choose preapproved collection/design/occasion, collect personalization details, email and fulfillment status securely; explicit proof + one consolidated revision, delivery method and turnaround terms; no instant-download promise for made-to-order items.
4. **$45 invitation + social kit**: separate checkout and structured customer intake; clear package deliverables (invite, IG feed/story, reminder); delivery and revisions per established offer.
5. **Seven bundles**: audit contents, approved constituent files, current product/pricing positioning, entitlements and individual download vs ZIP experience. Decide which are active/retired; don't silently import.
6. **Payments operations**: decide and set tax collection/registrations and Stripe Tax where legally appropriate; refund policy, terms/privacy, contact/support, receipt and fulfillment email; live-mode account activation and distinct production environment secrets; test disputes/refunds and duplicate/repeated fulfillment.
7. **Customer UX**: preserve mobile gallery filters, previous/next navigation, sticky purchase bar; replace every Etsy link only when its SKU has verified Stripe checkout and customer delivery; test all links, mobile and desktop.
8. **Launch protocol**: data QA + preview sign-off, backup / rollback, founder approval, controlled production cutover with live $5 purchase and actual bank/receipt check, monitoring. Don't merge until approved.

## Pilot implementation caveats

- The A01 upload utility is restricted to Netlify-authenticated account owner and deploy-preview contexts and validates SHA-256 plus dimensions.
- The `a01-download` endpoint requires a valid paid sandbox session and the exact approved A01 price/product, and checks private file hash before delivery.
- The customer return page has functional verification/download plumbing but does not yet include approved original 9:16 artwork or the exact official wordmark; **do not claim Concept 03 pixel-matched**.
- A01 paid download and server function need runtime QA after current deployment. No production migration authorized.
