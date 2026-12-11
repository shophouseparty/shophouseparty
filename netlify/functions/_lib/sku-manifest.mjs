// HOUSEPARTY private commerce registry. Only SKUs with a verified approved
// buyer file AND Stripe sandbox price may be marked enabled.
// Adding a catalog item requires confirming the exact customer SHA-256 and product IDs.
export const PRODUCTS = Object.freeze({
 A01:Object.freeze({
   sku:'A01',
   creativeId:'DQ:A01',
   title:'Party at Ours — Disco Queen',
   stripeProductId:'prod_Vm3CP7EsCISy1q',
   stripePriceId:'price_1UkV6UFEruDglSuoxYanf1Qt',
   amount:500,
   currency:'usd',
   customerFileKey:'a01/HOUSEPARTY_DQ_A01-Party_D03_v002_APPROVED_GROUP_CHAT_1080x1440_v001.png',
   customerFileSha256:'7647517ae2713b1d335f5bd90a95843951077e54a115f3509892bda864037c61',
   customerFileSize:2020078,
   customerFilename:'HOUSEPARTY_A01_Party-at-Ours_1080x1440.png',
   enabled:true
 })
});
export function findProduct(id){return Object.hasOwn(PRODUCTS,id)&&PRODUCTS[id].enabled?PRODUCTS[id]:null}
