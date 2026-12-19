'use client';
import {useActionState} from 'react';
import {sendSandbox2Invitation,revokeSandbox2Invitation} from './sandbox2-actions';
import s from './guest-access.module.css';
export function Sandbox2InvitationControls({id,requestId,sent}:{id:string;requestId:string;sent:boolean}){
 const [sendState,send,pendingSend]=useActionState(sendSandbox2Invitation,{message:''});
 const [revokeState,revoke,pendingRevoke]=useActionState(revokeSandbox2Invitation,{message:''});
 return <><form action={send}><input type="hidden" name="id" value={id}/><input type="hidden" name="request_id" value={requestId}/><button className={s.primary} disabled={pendingSend||pendingRevoke}>{pendingSend?'Requesting…':sent?'Resend Sandbox2 invitation':'Send Sandbox2 invitation'}</button>{sendState.message?<p role="status">{sendState.message}</p>:null}</form><form action={revoke}><input type="hidden" name="id" value={id}/><button className={s.danger} disabled={pendingSend||pendingRevoke}>{pendingRevoke?'Revoking…':'Revoke Sandbox2 invitation'}</button>{revokeState.message?<p role="status">{revokeState.message}</p>:null}</form></>;
}
