import 'server-only';
export const sandbox2Origin='https://dydd-online-school-sandbox-2.vercel.app';
export type Sandbox2Invitation={id:string;recipient_email:string;recipient_name:string;created_at:string;redeemed_at:string|null;revoked_at:string|null;invitation_sent_at:string|null};
export type Sandbox2Response={message?:string;invitations?:Sandbox2Invitation[];link?:string};
type Request={action:'list'|'create'|'revoke'|'send'|'assign_rate';recipient_email?:string;recipient_name?:string;id?:string;request_id?:string;enabled?:boolean;reason?:string};
/** Fixed destination, no redirects, no client-supplied URLs or credentials. Call only after owner authorization. */
export async function sandbox2OwnerRequest(payload:Request):Promise<Sandbox2Response>{
 const key=process.env.DYDD_SANDBOX2_BETA_OWNER_KEY;
 if(!key)throw Error('Sandbox2 owner connection is not configured.');
 const response=await fetch(sandbox2Origin+'/api/beta/owner',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('Sandbox2 owner request failed.');
 const result=await response.json() as Sandbox2Response;
 if(!result||typeof result!=='object'||(result.invitations!==undefined&&!Array.isArray(result.invitations)))throw Error('Invalid Sandbox2 response.');
 // Never display an arbitrary remote URL as an invitation link.
 if(result.link){const link=new URL(result.link);if(link.origin!==sandbox2Origin||link.pathname!=='/login'||link.searchParams.get('mode')!=='signup'||link.searchParams.get('next')!=='/hq'||link.username||link.password)throw Error('Invalid Sandbox2 signup link.');}
 return {message:result.message,invitations:result.invitations,link:result.link};
}
