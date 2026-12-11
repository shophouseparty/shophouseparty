// Dec10 PREVIEW-ONLY paid entitlement verification; independent of locked A01 pilot.
import {DEC10_BY_SKU} from './dec10-manifest.mjs';
import {eligibleDec10Price} from './dec10-prices.mjs';
import {stripeGet} from './entitlement.mjs';
export async function verifiedDec10Purchase(id,key){
 if(!/^cs_test_[a-zA-Z0-9_]{12,200}$/.test(id||''))return null;
 const checkout=await stripeGet('checkout/sessions/'+encodeURIComponent(id),key);
 const sku=checkout.client_reference_id;
 const item=DEC10_BY_SKU[sku];
 const price=eligibleDec10Price(sku);
 if(!item||!price||item.state!=='STAGING_QA_PENDING')return null;
 if(checkout.livemode!==false||checkout.mode!=='payment'||checkout.status!=='complete'||checkout.payment_status!=='paid'||checkout.currency!==price.currency||checkout.amount_total!==price.amount)return null;
 if(checkout.metadata?.website_product_id!==sku||checkout.metadata?.creative_artwork_id!==price.creativeId||checkout.metadata?.dec10_asset_sha256!==item.sha256)return null;
 const list=await stripeGet('checkout/sessions/'+encodeURIComponent(id)+'/line_items?limit=10&expand[]=data.price.product',key);
 if(list.has_more||list.data?.length!==1)return null;
 const line=list.data[0];
 const productId=typeof line.price?.product==='string'?line.price.product:line.price?.product?.id;
 if(line.quantity!==1||line.price?.id!==price.stripePriceId||productId!==price.stripeProductId)return null;
 return {sku,item,price};
}
