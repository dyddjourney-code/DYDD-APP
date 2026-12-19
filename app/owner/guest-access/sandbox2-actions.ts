'use server';
import {revalidatePath} from 'next/cache';
import {requireGuestAccessOwner} from './actions';
import {isPrivateOwnerConsole} from '@/lib/private-owner';
import {validateIndividualRecipient} from '@/lib/public-assessments/individual-guest-access';
import {guestSessionId} from '@/lib/public-assessments/guest-capability';
import {sandbox2OwnerRequest,type Sandbox2Response} from './sandbox2-proxy';
export type Sandbox2State={message:string;link?:string};
async function owner(){if(!isPrivateOwnerConsole())throw Error('Sandbox2 beta access is available only in the private owner console.');await requireGuestAccessOwner();}
export async function listSandbox2Invitations():Promise<Sandbox2Response>{
 await owner();return sandbox2OwnerRequest({action:'list'});
}
export async function createSandbox2Invitation(_state:Sandbox2State,form:FormData):Promise<Sandbox2State>{
 await owner();
 try{
  const recipient=validateIndividualRecipient(String(form.get('recipient_email')||''),String(form.get('recipient_name')||''));
  if(!recipient.recipient_name)throw Error('Enter the volunteer’s name.');
  const result=await sandbox2OwnerRequest({action:'create',recipient_email:recipient.recipient_email,recipient_name:recipient.recipient_name});
  revalidatePath('/owner/guest-access');
  return {message:'Sandbox2 invitation created. No email was sent. Access activates after ordinary login with the exact invited, verified email. Existing published-app lifetime access is unchanged.',link:result.link};
 }catch{return {message:'Sandbox2 invitation could not be created. Check the recipient and Sandbox2 configuration, then refresh before retrying.'};}
}
export async function revokeSandbox2Invitation(_state:Sandbox2State,form:FormData):Promise<Sandbox2State>{
 await owner();
 try{await sandbox2OwnerRequest({action:'revoke',id:guestSessionId(String(form.get('id')||''))});revalidatePath('/owner/guest-access');return {message:'Sandbox2 invitation revoked. Published-app grants and saved work are unchanged.'};}
 catch{return {message:'Sandbox2 invitation could not be revoked. Refresh and check its status.'};}
}
export async function sendSandbox2Invitation(_state:Sandbox2State,form:FormData):Promise<Sandbox2State>{
 await owner();
 try{await sandbox2OwnerRequest({action:'send',id:guestSessionId(String(form.get('id')||'')),request_id:guestSessionId(String(form.get('request_id')||''))});revalidatePath('/owner/guest-access');return {message:'Sandbox2 invitation email requested. Inbox delivery is not confirmed; review the invitation status.'};}
 catch{return {message:'Sandbox2 email request could not be confirmed. Refresh before retrying with the same request.'};}
}
