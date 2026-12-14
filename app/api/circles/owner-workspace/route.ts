import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/circles/server';
import { ownerWorkspaceActor, loadOwnerCircleHome, loadOwnerCircleDetail, saveOwnerCirclePlan, operateOwnerCircle, reserveOwnerCircleReport, OwnerCircleError } from '@/lib/circles/owner-workspace';
import { savedOwnerTeachingPlans, copyOwnerTeachingPlan } from '@/lib/circles/owner-saved-plans';
import content from '@/lib/circles/field-guide-content.json';
import { circlePlanHtml } from '@/lib/circles/pdf';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 120;
const headers = { 'Cache-Control':'private, no-store', Vary:'Cookie', 'Referrer-Policy':'no-referrer', 'X-Content-Type-Options':'nosniff' };
const reply = (body:unknown,status=200)=>NextResponse.json(body,{status,headers});
const failed = (e:unknown)=>e instanceof OwnerCircleError?reply({error:e.message},e.status):reply({error:'Your private owner Circle workspace could not be checked. Please retry.'},503);
export async function GET(request:Request){
 try{
  const actor=await ownerWorkspaceActor();
  if(!actor)return reply({error:'This private workspace requires your verified Sandbox2 owner account.'},403);
  const q=new URL(request.url).searchParams,id=q.get('circleId')||q.get('circle');
  if(q.has('guide')){
   if(!id)return reply({error:'Choose your started owner Circle.'},400);
   const detail=await loadOwnerCircleDetail(actor.userId,id);
   if(detail.circle.status!=='active')return reply({error:'Start your Circle before opening its leader Field Guide.'},404);
   return reply({content});
  }
  return reply(id?await loadOwnerCircleDetail(actor.userId,id):{...await loadOwnerCircleHome(actor.userId),userId:actor.userId,savedTeachingPlans:await savedOwnerTeachingPlans(actor.userId)});
 }catch(e){return failed(e);}
}
export async function POST(request:Request){
 if(!sameOrigin(request)||request.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Open your owner Circle workspace on this site to make changes.'},403);
 try{
  const actor=await ownerWorkspaceActor();
  if(!actor)return reply({error:'This private workspace requires your verified Sandbox2 owner account.'},403);
  const raw=await request.text();if(raw.length>250000)return reply({error:'This Circle request is too large.'},413);
  let body;try{body=JSON.parse(raw);}catch{return reply({error:'Check your Circle details.'},400);}
  if(new URL(request.url).searchParams.has('export')){
   const detail=await loadOwnerCircleDetail(actor.userId,body?.circleId);
   await reserveOwnerCircleReport(actor.userId,body?.circleId);
   let browser;
   try{
    const chromium=await import('@sparticuz/chromium'),puppeteer=await import('puppeteer-core');
    browser=await puppeteer.default.launch({args:chromium.default.args,executablePath:await chromium.default.executablePath(),headless:true});
    const page=await browser.newPage();await page.setRequestInterception(true);page.on('request',r=>r.abort());
    await page.setContent(circlePlanHtml(detail.circle.plan),{waitUntil:'load'});
    const bytes=await page.pdf({format:'Letter',printBackground:true});
    return new NextResponse(new Uint8Array(bytes),{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="owner-circle-plan.pdf"'}});
   }finally{await browser?.close();}
  }
  if(body?.action==='import_saved_plan')return reply(await copyOwnerTeachingPlan(actor.userId,body.sourceId,body.id));
  return reply(body?.action?await operateOwnerCircle(actor.userId,body):await saveOwnerCirclePlan(actor.userId,body));
 }catch(e){return failed(e);}
}
