import {BillingHttpError,billingBody,billingReply,billingUser} from '@/lib/beta/billing-http';
import {strictCheckoutInput} from '@/lib/beta/billing-config';
import {startSandbox2Checkout} from '@/lib/beta/billing-server';
export const runtime='nodejs';
export async function POST(request:Request){try{
 const user=await billingUser(request,true),input=strictCheckoutInput(await billingBody(request));
 return billingReply({url:await startSandbox2Checkout({id:user.id,email:user.email},input.capability,input.interval)});
 }catch(error){if(error instanceof BillingHttpError)return billingReply({error:error.message},error.status);return billingReply({error:error instanceof Error?error.message:'TEST checkout unavailable. No access has been granted.'},503);}}
