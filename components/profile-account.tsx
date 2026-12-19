'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { TestSubscriptionControls } from './test-subscription-controls';
import { isSandbox2Billing, Sandbox2Billing } from './contextual-purchases';

type Access = { personal: boolean; leadership: boolean; lifetime: boolean; verified: boolean };
type Purchase = { id: string; capability: string; status: string; purchasedAt: string; recurring: boolean };
const purchaseLabels: Record<string, string> = { personal: 'DYDD Membership', circle_leadership: 'Camp Circles', designpd: 'DesignPD report + course', fruitlife_360: 'Fruitful Life 360', couples_circle: 'Couples Circle' };
const tiers = [
  { title: 'Free Access', price: 'No subscription', intro: 'Begin with Spiritual Gifts and get to know the trail.', benefits: ['Spiritual Gifts assessment and saved results', 'Spiritual Gifts course'], detail: 'Explore your gifts, reflect on how you serve, and return to your saved results. Assessment timing rules still apply.' },
  { title: 'DYDD Membership', price: '$4.99 / month', intro: 'Walk the Discover Your Divine Design Journey at your own pace.', benefits: ['The Discover Your Divine Design Journey', 'DesignID assessment, report and course', 'Fruitful Life 360 assessment and course', 'Spiritual Gifts assessment and course', 'DesignPD report and supporting course, built from your saved DesignID result', 'Waypoints', 'Eligible live virtual events marked as included with membership'], detail: 'DesignPD is included in your subscription, with no separate $15 charge. Complete DesignID first. Check the individual event listing: not every event is included. Your saved results and journey records stay connected to your account.' },
  { title: 'DYDD Membership + Camp Circles', price: '$9.99 / month add-on', intro: 'Do life together, with the main DYDD Journey as your shared path.', benefits: ['Everything in DYDD Membership', 'Camp Circles leadership for a Small Group or Class', 'The existing eight-session Circle sequence', 'Circle Field Guide and leader resources', 'My Circles planning and session workspace'], detail: 'The add-on is $9.99/month, in addition to DYDD Membership at $4.99/month: $14.98/month combined. Circle members use their own accounts and applicable access. Existing Circle formats, consent and participation rules remain in place.' },
];

export function ProfileAccount({ name, email, preview = false, granted = false, billingEnabled = false }: { name: string; email: string; preview?: boolean; granted?: boolean; billingEnabled?: boolean }) {
  const sandbox2 = isSandbox2Billing();
  const [access, setAccess] = useState<Access | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(!preview && billingEnabled && !sandbox2);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<number | 'history' | 'timing' | 'subscribe' | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  function open(value: typeof modal) { opener.current = document.activeElement as HTMLElement; setModal(value); }
  function close() { dialog.current?.close(); setModal(null); opener.current?.focus(); }
  useEffect(() => { if (modal !== null) dialog.current?.showModal(); }, [modal]);
  useEffect(() => {
    if (preview || !billingEnabled) return;
    const controller = new AbortController();
    async function load() {
      const results = await Promise.allSettled([
        ...(sandbox2 ? [] : [fetch('/api/stripe/test-purchase-options', { cache: 'no-store', signal: controller.signal }).then(async r => { const b = await r.json(); if (!r.ok) throw Error(b.error || 'Your access could not be checked.'); setAccess(b); })]),
        fetch('/api/commerce/purchases', { cache: 'no-store', signal: controller.signal }).then(async r => { const b = await r.json(); if (!r.ok) throw Error(b.error || 'History could not be checked.'); setPurchases(b.purchases || []); }),
      ]);
      if (!controller.signal.aborted) { setError(results.filter(r => r.status === 'rejected').map(r => (r as PromiseRejectedResult).reason?.message).join(' ')); setLoading(false); }
    }
    void load(); return () => controller.abort();
  }, [preview, billingEnabled, sandbox2]);
  const personal = granted || access?.personal || access?.lifetime;
  const current = personal ? access?.leadership ? 2 : 1 : 0;
  let content: ReactNode = null;
  let title = '';
  if (typeof modal === 'number') { const tier = tiers[modal]; title = tier.title; content = <><p className="account-modal-price">{tier.price}</p><p>{tier.intro}</p><ul>{tier.benefits.map(b => <li key={b}>{b}</li>)}</ul><p>{tier.detail}</p>{modal === current && !preview && !loading ? <p className="account-current">Your current access</p> : modal > 0 ? <button className="button primary" onClick={() => setModal('subscribe')}>{modal === 2 ? 'Review upgrade' : 'Review subscription'}</button> : <Link className="button primary" href="/spiritual-gifts">Explore Spiritual Gifts</Link>}</>; }
  if (modal === 'history') { title = 'Billing history'; content = <>{preview ? <p>Sign in with your own account to see your billing history.</p> : loading ? <p role="status">Loading your history…</p> : purchases.length ? <ul className="profile-billing-history">{purchases.map(p => <li key={p.id}><strong>{purchaseLabels[p.capability] || p.capability}</strong><span>{new Date(p.purchasedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })} · {p.status} · {p.recurring ? 'subscription' : 'one-time purchase'}</span></li>)}</ul> : <p>No completed purchases found.</p>}{error && <p role="alert">{error}</p>}<p>Your existing purchase records and separately granted access are retained.</p></>; }
  if (modal === 'subscribe') { title = 'Subscription review'; content = <><p>The membership options shown here are $4.99/month for DYDD Membership and a $9.99/month Camp Circles add-on ($14.98/month combined).</p><p>Checkout for these updated offers is not available yet. Your current billing agreement is unchanged. No payment or subscription change has been made.</p><p>You can manage your existing subscription in Subscription &amp; Billing.</p></>; }
  if (sandbox2 && modal === 'history') { title = 'Subscription records'; content = <><Sandbox2Billing preview={preview} management/><section aria-label="Existing purchase history"><h4>Existing purchase records</h4>{content}</section></>; }
  if (sandbox2 && modal === 'subscribe') { title = 'Membership options'; content = <Sandbox2Billing preview={preview}/>; }
  if (modal === 'timing') { title = 'Assessment Timing Rules'; content = <><p>Your results are a starting point for growth. Take time to pray, reflect, work through the course, and invite meaningful conversations before assessing again.</p><ul><li><strong>DesignID:</strong> at least 90 days between completed assessments. Around six months of reflection and development is recommended.</li><li><strong>Spiritual Gifts:</strong> 30 days between completed assessments.</li><li><strong>Fruitful Life 360 self-assessment:</strong> 30 days between completed assessments.</li><li><strong>Fruitful Life 360 observer rounds:</strong> up to three distinct rounds in a rolling 90 days. Different groups may be active together; each observer submits once per round.</li><li><strong>Observer reports:</strong> at most one new generation per round every 24 hours.</li><li><strong>DesignPD:</strong> builds from your DesignID result, with no separate questionnaire or timer. An eligible later DesignID result can support an update. DesignPD is included in your subscription.</li></ul><p>These intervals guide reflection and development; they are not scientific validity requirements. Opening or resuming a draft, retrying a failed submission, and viewing or downloading saved reports do not use an assessment attempt.</p><p>Your saved results and downloads remain connected to your account, subject to their existing access rules.</p><Link href="/assessment-timing/request" className="button secondary">Request an early retake</Link></>; }
  return <>
    <details className="profile-account-section" id="purchases">
      <summary><span><small>Your membership &amp; records</small><strong>Account</strong></span><span className="profile-disclosure-mark" aria-hidden="true">+</span></summary>
      <div className="profile-account-body">
        <dl className="profile-identity"><div><dt>Name</dt><dd>{name}</dd></div><div><dt>Email</dt><dd>{email}</dd></div></dl>
        <div className="profile-account-columns">
          <section aria-labelledby="your-access-title"><p className="section-label">Your trail pass</p><h3 id="your-access-title">Your Access</h3><p className="profile-offer-note">Offer pricing below does not change your existing billing agreement.</p>
            {loading && <p role="status">Checking your access…</p>}
            {preview && <p>Preview account. Sign in to check your personal access.</p>}
            {error && <p role="alert">{error}</p>}
            {sandbox2 ? <><article className="profile-access-row"><div><h4>{tiers[0].title}</h4><p>{tiers[0].price}</p><p>{tiers[0].intro}</p></div><button className="button secondary" onClick={() => open(0)}>Explore Free Access</button></article><Sandbox2Billing preview={preview}/></> : tiers.map((tier, i) => <article className="profile-access-row" key={tier.title}><div><h4>{tier.title}</h4><p>{tier.price}</p>{i === 2 && <small>$14.98 / month combined</small>}{!preview && !loading && (access || granted) && i === current && <span className="account-current">Current access</span>}</div><div className="profile-access-actions"><button className="button secondary" onClick={() => open(i)} aria-label={`Explore ${tier.title}`}>Explore</button>{i > current && !loading && !preview && <button className="button primary" onClick={() => open('subscribe')}>{i === 1 ? 'Subscribe' : 'Upgrade'}</button>}</div></article>)}
          </section>
          <section className="profile-billing" aria-labelledby="subscription-billing-title"><p className="section-label">Your account, kept together</p><h3 id="subscription-billing-title">Subscription &amp; Billing</h3>{sandbox2 ? <Sandbox2Billing preview={preview} management/> : preview ? <p>Sign in to see your subscription and actual billing dates.</p> : billingEnabled ? <><TestSubscriptionControls area="personal" /><TestSubscriptionControls area="circles" /></> : <p>Subscription details are not available here. Your existing access is unchanged.</p>}<button className="button secondary" onClick={() => open('history')}>Billing history</button></section>
        </div>
        <button className="profile-timing-link" onClick={() => open('timing')}>Assessment Timing Rules <span aria-hidden="true">↗</span></button>
      </div>
    </details>
    <dialog className="profile-account-modal" ref={dialog} aria-labelledby="profile-account-modal-title" onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget) close(); }}><header><div><p className="section-label">Ranger records</p><h2 id="profile-account-modal-title">{title}</h2></div><button className="button secondary" autoFocus onClick={close} aria-label="Close account details">Close</button></header><div className="profile-modal-content">{content}</div></dialog>
  </>;
}
