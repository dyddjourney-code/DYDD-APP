import {runWaypointsWorker} from '@/lib/lifecycle/waypoints-worker';
import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {runLifecycleWorker} from '@/lib/lifecycle/worker';
export const dynamic='force-dynamic';
export const maxDuration=300;
export async function GET(request:Request){
 if(process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT!=='sandbox'||process.env.NEXT_PUBLIC_SUPABASE_URL!=='https://atemrshtshxoqnuevvqu.supabase.co'||process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF!=='atemrshtshxoqnuevvqu'||process.env.DYDD_APP_URL!=='https://dydd-online-school-sandbox-2.vercel.app'||process.env.VERCEL_PROJECT_ID&&process.env.VERCEL_PROJECT_ID!=='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH')return NextResponse.json({error:'Sandbox2 runtime boundary mismatch.'},{status:503});
 const expected=process.env.DYDD_LIFECYCLE_CRON_SECRET||process.env.CRON_SECRET,received=request.headers.get('authorization')||'';
 if(!expected||Buffer.byteLength(received)!==Buffer.byteLength('Bearer '+expected)||!timingSafeEqual(Buffer.from(received),Buffer.from('Bearer '+expected)))return NextResponse.json({error:'Unauthorized'},{status:401});
 try{const lifecycle=await runLifecycleWorker({limit:5});const response=await runWaypointsWorker();const waypoints=await response.json();const incomplete=!response.ok||lifecycle.events.errors>0||lifecycle.retries>0||waypoints.erroredEmails>0;return NextResponse.json({...lifecycle,waypoints,runtime:{sha:process.env.VERCEL_GIT_COMMIT_SHA||null,environment:'sandbox2',queue:'dydd_s2_lifecycle_jobs'}},{status:incomplete?503:200,headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Lifecycle run incomplete. Inspect durable jobs before retry; already accepted messages are not replayed.'},{status:503});}
}
export const POST=GET;
