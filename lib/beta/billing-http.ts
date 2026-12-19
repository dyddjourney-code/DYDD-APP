import 'server-only';
import {NextResponse} from 'next/server';
import {createSupabaseServerClient} from '@/lib/supabase/server';
import {assertSandbox2Billing,assertSandbox2BillingIdentity} from './billing-config';
export class BillingHttpError extends Error{constructor(message:string,public status:number){super(message);}}
export const billingReply=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
export async function billingUser(request:Request,mutation=false){
 if(mutation)assertSandbox2Billing();else assertSandbox2BillingIdentity();
 if(mutation&&(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('sec-fetch-site')==='cross-site'))throw new BillingHttpError('Open billing from your signed-in account.',403);
 const {data:{user},error}=await(await createSupabaseServerClient()).auth.getUser();
 if(error||!user?.email_confirmed_at||user.is_anonymous)throw new BillingHttpError('Sign in with a verified account.',401);return user;
}
export async function billingBody(request:Request){
 if(Number(request.headers.get('content-length')||0)>2048)throw Error('Billing request too large.');
 const raw=await request.text();if(raw.length>2048)throw Error('Billing request too large.');return JSON.parse(raw);
}
