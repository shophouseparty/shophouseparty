# HOUSEPARTY A01 sandbox test checklist

- Existing sandbox Stripe product: `prod_Vm3CP7EsCISy1q`
- Existing one-time $5 USD price: `price_1UkV6UFEruDglSuoxYanf1Qt`
- Web product A01 / creative DQ:A01
- Preview-only `STRIPE_SECRET_KEY` is configured in Netlify Functions environment (never commit the value)
- Test checkout button on `/stripe-a01-pilot.html` should open hosted Stripe Checkout using a test card
- Verify the resulting session's paid status in Stripe sandbox
- Current return page is NOT proof of payment, and it does NOT deliver a file
- Implement authenticated, payment-verified digital delivery before enabling commerce on public catalogue
- Do not merge to main or replace Etsy until owner approves verified end-to-end delivery
