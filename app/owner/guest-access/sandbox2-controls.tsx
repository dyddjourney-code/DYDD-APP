'use client';
import {useActionState} from 'react';
import {sendSandbox2Invitation,revokeSandbox2Invitation,assignSandbox2BaseRate} from './sandbox2-actions';
import s from './guest-access.module.css';
export function Sandbox2InvitationControls({id,requestId,sent}:{id:string;requestId:string;sent:boolean}){
 const [sendState,send,pendingSend]=useActionState(sendSandbox2Invitation,{message:''});
 const [revokeState,revoke,pendingRevoke]=useActionState(revokeSandbox2Invitation,{message:''});
 return <><form action={send}><input type="hidden" name="id" value={id}/><input type="hidden" name="request_id" value={requestId}/><button className={s.primary} disabled={pendingSend||pendingRevoke}>{pendingSend?'Requesting…':sent?'Resend Sandbox2 invitation':'Send Sandbox2 invitation'}</button>{sendState.message?<p role="status">{sendState.message}</p>:null}</form><form action={revoke}><input type="hidden" name="id" value={id}/><button className={s.danger} disabled={pendingSend||pendingRevoke}>{pendingRevoke?'Revoking…':'Revoke Sandbox2 invitation'}</button>{revokeState.message?<p role="status">{revokeState.message}</p>:null}</form></>;
}

export function Sandbox2OwnerRateControl(){
 const [state,action,pending]=useActionState(assignSandbox2BaseRate,{message:''});
 return <details className={s.help}><summary>Owner-selected base rate · Sandbox2 TEST only</summary><p>For an exact invited email (new or existing account): $2.99/month or $29.99/year instead of $4.99/month or $49.99/year. My Circles is separate. This does not create free access or change an existing subscription.</p><form action={action} className={s.form}><label>Invited account email<input name="recipient_email" type="email" required maxLength={254}/></label><label>New checkout eligibility<select name="enabled" defaultValue="enable"><option value="enable">Enable owner-selected base rate</option><option value="disable">Disable owner-selected base rate</option></select></label><label>Private audit reason<input name="reason" required minLength={8} maxLength={500}/></label><button disabled={pending}>{pending?'Saving…':'Save owner rate eligibility'}</button>{state.message?<p role="status">{state.message}</p>:null}{state.link?<p><a href={state.link} target="_blank" rel="noreferrer">Open Sandbox2 registration</a><br/><code className={s.url}>{state.link}</code></p>:null}</form><p>No email or payment is sent. Existing beta/family full-free grants, including Circles, remain independent.</p></details>;
}
