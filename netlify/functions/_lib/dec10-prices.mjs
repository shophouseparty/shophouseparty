// Restricted December 10 preview sandbox SKU+Price allowlist.
// No SKU becomes available solely because Creative Studio approved a PNG.
// All items need private SHA-verified staging + approved Stripe sandbox price + entitlement QA.
// Prices are NOT live. Do not modify the existing A01 technical baseline registry.
export const DEC10_SANDBOX_PRICES = Object.freeze({
 A01: Object.freeze({sku:'A01',creativeId:'DQ:A01',stripeProductId:'prod_Vm3CP7EsCISy1q',stripePriceId:'price_1UkV6UFEruDglSuoxYanf1Qt',amount:500,currency:'usd'}),
 D03: Object.freeze({sku:'D03',creativeId:'DQ:D03',stripeProductId:'prod_Vmm2peh8HMoiiR',stripePriceId:'price_1UlCUMFEruDglSuoxUysclEF',amount:500,currency:'usd'})
});
export function eligibleDec10Price(sku){return Object.hasOwn(DEC10_SANDBOX_PRICES,sku)?DEC10_SANDBOX_PRICES[sku]:null}
