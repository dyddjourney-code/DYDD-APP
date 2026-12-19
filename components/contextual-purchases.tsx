"use client";
import {useEffect,useState} from "react";
import {AssessmentTimingDisclosure} from "@/components/assessment-timing-status";
import {isSandbox} from "@/lib/environment";
import {designPdPendingUnlockMessage} from "@/lib/designpd/generation";
import {useSearchParams} from "next/navigation";
import Link from "next/link";
import {ReviewAwareLink} from "@/components/review-aware-link";
import {TestSubscriptionControls} from "@/components/test-subscription-controls";
import {TestCheckoutButton} from "@/app/memberships/checkout-button";
type Access = {renewalReview:boolean;personal:boolean;lifetime:boolean;leadership:boolean;count:number;couples:boolean;verified:boolean};
function LegacyContextualPurchases({area,circleId,format,preview=false,personalActionLabel="Start personal membership"}:{area:"personal"|"circles"|"designpd";circleId?:string;format?:string;preview?:boolean;personalActionLabel?:string}) {
 const params=useSearchParams(),[access,setAccess]=useState<Access|null>(null),[state,setState]=useState(preview?"preview":"loading"),[error,setError]=useState("");
 const reviewing=preview||Boolean(params.get("review"));
 useEffect(()=>{
  let live=true;setAccess(null);setError("");setState("loading");
  if(reviewing){setState("preview");return;}
  fetch("/api/stripe/test-purchase-options"+(circleId?"?circleId="+encodeURIComponent(circleId):""),{cache:"no-store"}).then(async r=>{
   const body=await r.json();if(!live)return;
   if(r.status===401){setState("signin");return;}
   if(!r.ok)throw Error(body.error||"Your access could not be checked.");
   setAccess(body);setState("ready");
  }).catch(e=>{if(live){setError(e.message);setState("error");}});
  return()=>{live=false;};
 },[circleId,reviewing]);
 const destination=area==="personal"?"/hq#purchases":area==="designpd"?"/designpd":"/camp-circle/my-circles"+(circleId?"?circle="+circleId:"");
 const canBuy=state==="ready"&&access?.verified;
 const signin=(label:string)=><Link className="button primary" href={"/login?next="+encodeURIComponent(destination)}>{label}</Link>;
 const startPersonal=canBuy?<TestCheckoutButton capability="personal" label={personalActionLabel}/>:state==="preview"||state==="signin"?signin(personalActionLabel):null;
 const personal=<article className="purchase-offer personal-membership-offer"><p className="section-label">Your personal journey</p><h3>Personal membership</h3><p className="purchase-price">$10 <span>/ month</span></p><p>Discover how God has uniquely designed you—and take practical steps to live with greater purpose in your relationships, work, and service.</p><ul><li>Discover Your Divine Design (DYDD) Journey</li><li>DesignID assessment and class</li><li>Fruitful Life 360 assessment and class</li><li>Spiritual Gifts assessment and class</li><li>Waypoints</li><li>Free seats for eligible live virtual events identified as included with Personal membership</li></ul><p className="purchase-fine-print">Check each live virtual event’s listing for membership inclusion. Not all events are included.</p>{isSandbox()?<AssessmentTimingDisclosure/>:null}{access?.personal?<p className="purchase-active">{access.lifetime?"Included in your lifetime personal all-access. No payment needed.":"Your personal membership is active."}</p>:<>{startPersonal}</>}</article>;
 return <section className="contextual-purchases" aria-label={area==="personal"?"Personal membership purchase":area==="designpd"?"DesignPD purchase":"Circle purchase options"}>
  {area==="circles"&&!access?.personal&&<p className="purchase-prerequisite"><strong>A Personal membership is required to continue.</strong> <ReviewAwareLink href="/hq#purchases">Go to Base Camp Purchases</ReviewAwareLink>.</p>}
  <div className="purchase-offer-grid">
  {area==="personal"?personal:area==="designpd"?<article className="purchase-offer"><p className="section-label">Plan · Decide · Do</p><h3>DesignPD report + supporting course</h3>{!isSandbox()?<p className="purchase-price">$15 <span>/ saved DesignID result · one time</span></p>:null}<ul><li>Your practical Plan, Decide, Do report</li><li>The supporting DesignPD course</li><li>Reopen and download your purchased report</li></ul><p>{isSandbox()?designPdPendingUnlockMessage:"Complete DesignID first. Each new DesignID result can be unlocked separately."}</p>{reviewing?signin("Unlock DesignPD report"): <ReviewAwareLink className="button primary" href="/designid">Start DesignID</ReviewAwareLink>}</article>:<>
   {(!format||format!=="Couple")&&<article className="purchase-offer"><p className="section-label">Lead a Small Group or Class</p><h3>Circle Leadership</h3><p className="purchase-price">$20 <span>/ month · additional</span></p><ul><li>Lead your own Small Group or Class Circle</li><li>$10/month at 10 qualifying paid participants</li><li>$0/month at 20 qualifying paid participants</li></ul><p className="purchase-fine-print">Discounts are rechecked at renewal. Your personal membership stays separate.</p>{access&&<p>{access.count} qualifying paid participants · next renewal estimate ${access.count>=20?0:access.count>=10?10:20}/month.</p>}{access?.leadership?<p className="purchase-active">Circle Leadership is active.</p>:canBuy&&access?.personal?<TestCheckoutButton capability="circle_leadership" label="Start Circle Leadership"/>:state==="preview"||state==="signin"?signin("Start Circle Leadership"):<ReviewAwareLink className="button secondary" href="/hq#purchases">Go to Base Camp Purchases</ReviewAwareLink>}</article>}
   {(!format||format==="Couple")&&<article className="purchase-offer"><p className="section-label">Journey as a couple</p><h3>Couples Circle</h3><p className="purchase-price">$5 <span>/ saved couple · one time</span></p><ul><li>Unlock the selected Couples Circle</li><li>Both people use their own personal memberships</li></ul><p className="purchase-fine-print">This unlock applies only to this couple, not every Circle.</p>{access?.couples?<p className="purchase-active">This Couples Circle is unlocked.</p>:circleId&&canBuy&&access?.personal?<TestCheckoutButton capability="couples_circle" scopeId={circleId} label="Unlock this Couples Circle"/>:!circleId?<ReviewAwareLink className="button secondary" href="/camp-circle/my-circles#start-circle">Set up a Couples Circle</ReviewAwareLink>:state==="preview"||state==="signin"?signin("Unlock this Couples Circle"):<ReviewAwareLink className="button secondary" href="/hq#purchases">Go to Base Camp Purchases</ReviewAwareLink>}</article>}
  </>}
  </div>
  {area!=="personal"&&state==="preview"&&<p className="purchase-fine-print">Sign in with your own account to continue to checkout.</p>}
  {access?.renewalReview&&<p role="alert">Your leadership renewal needs billing review. Your personal membership is unchanged.</p>}
  {state==="loading"&&<p role="status">Checking your current access…</p>}
  {access&&!access.verified&&<p>Verify your account email before purchasing. <Link href="/login">Return to sign in</Link>.</p>}
  {error&&<p role="alert">{error} <button type="button" className="button secondary" onClick={()=>window.location.reload()}>Try again</button></p>}
  {params.get("checkout")==="returned"&&<p role="status">Your payment is being confirmed. <a href={destination}>Refresh access</a>.</p>}
  {params.get("checkout")==="cancelled"&&<p role="status">Checkout cancelled. No new access was granted.</p>}
  {!reviewing&&area!=="personal"&&<TestSubscriptionControls area={area}/>}
  {area!=="personal"&&<small className="purchase-test-note">Sandbox test payments · No real charges</small>}
 </section>;
}

// The database ref is SHARED by S1+S2. Only an explicit S2 build namespace selects this UI.
export function isSandbox2Billing() {
 return isSandbox() && process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF === "atemrshtshxoqnuevvqu" && process.env.NEXT_PUBLIC_DYDD_BILLING_NAMESPACE === "sandbox2";
}
type BetaBillingStatus = {
 baseActive:boolean;circlesActive:boolean;ownerDiscountEligible:boolean;qualifyingParticipants:number;
 subscriptions:{id:string;capability:string;status:string;cancelAtPeriodEnd:boolean;periodEnd:string|null}[];
 betaFree:boolean;configured:boolean;legacySubscriptionsPresent?:boolean;
};
export function Sandbox2Billing({area="all",preview=false,management=false}:{area?:"personal"|"circles"|"all";preview?:boolean;management?:boolean}) {
 const params=useSearchParams();
 const reviewing=preview||Boolean(params.get("review"));
 const [status,setStatus]=useState<BetaBillingStatus|null>(null),[loading,setLoading]=useState(!reviewing),[error,setError]=useState(""),[busy,setBusy]=useState("");
 const [interval,setInterval]=useState<"month"|"year">("month");
 const [signedOut,setSignedOut]=useState(false);
 async function load(signal?:AbortSignal) {
  const response=await fetch("/api/beta/billing",{cache:"no-store",signal});
  const body=await response.json();
  if(response.status===401){setSignedOut(true);return;}
  if(!response.ok)throw Error(body.error||"Your billing status could not be checked.");
  setStatus(body);setSignedOut(false);
 }
 useEffect(()=>{if(reviewing)return;const controller=new AbortController();
  load(controller.signal).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return()=>controller.abort();
 },[reviewing]);
 async function checkout(capability:"base"|"circles") {
  setBusy(capability);setError("");try {
   const response=await fetch("/api/beta/billing/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({capability,interval:capability==="circles"?"month":interval})});
   const body=await response.json();if(!response.ok||!body.url)throw Error(body.error||"Checkout could not be opened.");
   const url=new URL(body.url);if(url.protocol!=="https:"||url.hostname!=="checkout.stripe.com")throw Error("Checkout URL could not be verified.");
   window.location.assign(url.toString());
  } catch(e){setError((e as Error).message);setBusy("");}
 }
 async function cancel(subscriptionId:string) {
  setBusy(subscriptionId);setError("");try {
   const response=await fetch("/api/beta/billing/cancel",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subscriptionId})});
   const body=await response.json();if(!response.ok)throw Error(body.error||"Cancellation could not be completed.");
   await load();
  }catch(e){setError((e as Error).message);}finally{setBusy("");}
 }
 const action=(capability:"base"|"circles",label:string)=>reviewing||signedOut?<Link className="button primary" href="/login?next=%2Fhq%23purchases">Sign in to continue</Link>:<button type="button" className="button primary" disabled={loading||!status?.configured||Boolean(busy)||(capability==="circles"&&!status?.baseActive)} onClick={()=>checkout(capability)}>{busy===capability?"Opening checkout…":label}</button>;
 const basePrice=status?.ownerDiscountEligible?(interval==="year"?"29.99":"2.99"):(interval==="year"?"49.99":"4.99");
 return <section className="contextual-purchases" aria-label={management?"Sandbox2 subscription management":"Sandbox2 membership options"}>
  {loading&&<p role="status">Checking your billing status…</p>}
  {error&&<p role="alert">{error} <button type="button" className="button secondary" onClick={()=>window.location.reload()}>Try again</button></p>}
  {status?.betaFree&&<p className="purchase-active">Your full beta access, including My Circles, is free. No subscription is required.</p>}
  {status&&!status.configured&&<p>Paid checkout is not available yet. Your existing access is unchanged.</p>}
  {!management&&<div className="purchase-offer-grid">
   {area!=="circles"&&<article className="purchase-offer"><p className="section-label">Your personal journey</p><h3>DYDD Membership</h3>
    <label>Billing interval <select value={interval} onChange={e=>setInterval(e.target.value as "month"|"year")}><option value="month">Monthly · ${status?.ownerDiscountEligible?"2.99":"4.99"}</option><option value="year">Yearly · ${status?.ownerDiscountEligible?"29.99":"49.99"}</option></select></label>
    <p className="purchase-price">${basePrice} <span>/ {interval==="year"?"year":"month"}</span></p>
    {status?.ownerDiscountEligible&&<p>Owner pricing applies to your account.</p>}
    <p>The DYDD Journey, DesignID, Fruitful Life 360, Spiritual Gifts, DesignPD and supporting courses, Waypoints, and eligible live events. My Circles is a separate add-on.</p>
    {status?.baseActive?<p className="purchase-active">Your DYDD Membership is active.</p>:action("base","Start DYDD Membership")}
   </article>}
   {area!=="personal"&&<article className="purchase-offer"><p className="section-label">Lead a Small Group or Class</p><h3>Camp Circles</h3><p className="purchase-price">${status&&status.qualifyingParticipants>=20?"0.00":status&&status.qualifyingParticipants>=10?"4.99":"9.99"} <span>/ month · additional</span></p>
    <ul><li>10 qualifying paying participants in your own Circles: $4.99/month</li><li>20 qualifying paying participants in your own Circles: free</li><li>Free beta/family members do not count toward paying-participant tiers</li></ul>
    <p>DYDD Membership is required. Participant pricing is rechecked at renewal.</p>
    {status&&<p>{status.qualifyingParticipants} qualifying paying participants · next renewal estimate ${status.qualifyingParticipants>=20?"0.00":status.qualifyingParticipants>=10?"4.99":"9.99"}/month.</p>}
    {status?.circlesActive?<p className="purchase-active">Camp Circles is active.</p>:action("circles","Add Camp Circles")}
   </article>}
  </div>}
  {management&&<>{reviewing||signedOut?<p>Sign in with your own account to see your subscriptions and billing dates.</p>:status?.subscriptions.length?<ul className="profile-billing-history">{status.subscriptions.map(subscription=><li key={subscription.id}><strong>{subscription.capability==="base"?"DYDD Membership":"Camp Circles"}</strong><p>{subscription.status}{subscription.periodEnd?` · ${subscription.cancelAtPeriodEnd?"Access through":"Current period ends"} ${new Date(subscription.periodEnd).toLocaleDateString("en-US",{timeZone:"UTC"})}`:""}</p>{subscription.cancelAtPeriodEnd?<p>Cancellation scheduled. Access continues through the paid period.</p>:["active","trialing","past_due"].includes(subscription.status)&&<button type="button" className="button secondary" disabled={Boolean(busy)} onClick={()=>cancel(subscription.id)}>{busy===subscription.id?"Scheduling cancellation…":"Cancel at period end"}</button>}</li>)}</ul>:!loading&&<p>No new Sandbox2 subscriptions found. Existing records and separately granted access are unchanged.</p>}</>}
  {management&&status?.legacySubscriptionsPresent&&<details><summary>Manage existing subscriptions</summary><p>Your previous billing agreement is unchanged. Existing subscriptions keep their original terms.</p><TestSubscriptionControls area="personal"/><TestSubscriptionControls area="circles"/></details>}
  <small className="purchase-test-note">Sandbox2 test billing · No real charges</small>
 </section>;
}
export function ContextualPurchases(props:Parameters<typeof LegacyContextualPurchases>[0]) {
 if(!isSandbox2Billing())return <LegacyContextualPurchases {...props}/>;
 if(props.area==="designpd")return <section className="contextual-purchases"><h3>DesignPD report + supporting course</h3><p>Included with DYDD Membership. Complete DesignID first.</p><ReviewAwareLink className="button primary" href="/designpd">Open DesignPD</ReviewAwareLink></section>;
 return <Sandbox2Billing area={props.area} preview={props.preview}/>;
}
