import 'server-only';
import type Stripe from 'stripe';
import {betaRuntime,sandbox2BetaOrigin} from './access';
import {assertTestBilling} from '@/lib/commerce/test-billing-config';
export type BillingCapability='base'|'circles';
export type BillingInterval='month'|'year';
export type BillingTier='standard'|'owner_selected'|'ten_paying';
export type BillingSpec={key:string;capability:BillingCapability;interval:BillingInterval;tier:BillingTier;price:string;product:string;amount:number};
export const billingCatalog:Record<string,BillingSpec>={
 base_monthly:{key:'base_monthly',capability:'base',interval:'month',tier:'standard',price:'price_1UoUZ6ABW64O7Vgms1Cca8rO',product:'prod_VqAuM3RgAmzUCc',amount:499},
 base_yearly:{key:'base_yearly',capability:'base',interval:'year',tier:'standard',price:'price_1UoUZ6ABW64O7VgmeA4bMu2T',product:'prod_VqAuM3RgAmzUCc',amount:4999},
 base_owner_monthly:{key:'base_owner_monthly',capability:'base',interval:'month',tier:'owner_selected',price:'price_1UoUZ6ABW64O7Vgm5Ydw9hTT',product:'prod_VqAuM3RgAmzUCc',amount:299},
 base_owner_yearly:{key:'base_owner_yearly',capability:'base',interval:'year',tier:'owner_selected',price:'price_1UoUZ6ABW64O7Vgm8GsacL0B',product:'prod_VqAuM3RgAmzUCc',amount:2999},
 circles_monthly:{key:'circles_monthly',capability:'circles',interval:'month',tier:'standard',price:'price_1UoUZ7ABW64O7VgmOXKqZ6Hs',product:'prod_VqAuBgxhIwhdSy',amount:999},
 // Filled by independently verified TEST catalog readback; no coupon or caller price.
 circles_ten_monthly:{key:'circles_ten_monthly',capability:'circles',interval:'month',tier:'ten_paying',price:'price_1UoUfZABW64O7VgmNCouDqBG',product:'prod_VqAuBgxhIwhdSy',amount:499},
};
export function assertSandbox2BillingIdentity(){if(!betaRuntime())throw Error('Sandbox2 billing identity isolation failed.');}
export function assertSandbox2Billing(){assertTestBilling();assertSandbox2BillingIdentity();}
export const sandbox2BillingOrigin=()=>{assertSandbox2Billing();return sandbox2BetaOrigin;};
export function selectBillingSpec(capability:BillingCapability,interval:BillingInterval,ownerEligible:boolean,count:number){
 if(capability==='circles'){if(interval!=='month')throw Error('Circles is monthly only.');if(count>=20)throw Error('Circles is included while twenty paying participants qualify.');return billingCatalog[count>=10?'circles_ten_monthly':'circles_monthly'];}
 return billingCatalog[`base_${ownerEligible?'owner_':''}${interval==='year'?'yearly':'monthly'}`];
}
export function validateBillingPrice(price:Stripe.Price,spec:BillingSpec){
 const product=typeof price.product==='string'?price.product:price.product.id;
 if(!spec.price||price.id!==spec.price||price.livemode!==false||!price.active||product!==spec.product||price.currency!=='usd'||price.unit_amount!==spec.amount||price.type!=='recurring'||price.recurring?.interval!==spec.interval||price.recurring.interval_count!==1||price.billing_scheme!=='per_unit'||price.custom_unit_amount||price.transform_quantity||price.tiers_mode)throw Error('Sandbox2 TEST catalog verification failed.');
}
export function strictCheckoutInput(body:unknown):{capability:BillingCapability;interval:BillingInterval}{
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Choose a membership.');
 const b=body as Record<string,unknown>;
 if(typeof b.capability!=='string'||typeof b.interval!=='string'||Object.keys(b).some(k=>!['capability','interval'].includes(k))||!['base','circles'].includes(String(b.capability))||!['month','year'].includes(String(b.interval))||b.capability==='circles'&&b.interval!=='month')throw Error('Choose a valid membership and interval.');
 return b as {capability:BillingCapability;interval:BillingInterval};
}
