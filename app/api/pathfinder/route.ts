import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { uuid, validSave } from '@/lib/pathfinder/validation';
export const dynamic = 'force-dynamic';
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(request:Request){
 try {
  const db=await createSupabaseServerClient(); const {data:{user}}=await db.auth.getUser();
  if(!user)return reply({error:'Sign in to open Pathfinder.'},401);
  const id=new URL(request.url).searchParams.get('id');if(id!==null&&!uuid(id))return reply({error:'Invalid declaration ID.'},400);
  // Explicit pages avoid the Data API's default row limit silently hiding drafts/history.
  const declarations:unknown[]=[];
  for(let from=0;;from+=500){let query=db.from('pathfinder_declarations').select('id,document,revision,archived_at,updated_at').eq('user_id',user.id).order('updated_at',{ascending:false}).order('id').range(from,from+499);if(id)query=query.eq('id',id);const page=await query;if(page.error)throw page.error;declarations.push(...page.data);if(page.data.length<500)break;}
  if(id){const versions:unknown[]=[];for(let from=0;;from+=500){const page=await db.from('pathfinder_versions').select('declaration_id,document,revision,archived_at,mutation_id,created_at').eq('user_id',user.id).eq('declaration_id',id).order('revision',{ascending:false}).range(from,from+499);if(page.error)throw page.error;versions.push(...page.data);if(page.data.length<500)break;}return reply({userId:user.id,declarations,versions});}
  return reply({userId:user.id,declarations});
 }catch{return reply({error:'Pathfinder could not load. Please try again.'},503);}
}
export async function POST(request:Request){
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin||request.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Cross-site request refused.'},403);
 try{
  const db=await createSupabaseServerClient();const {data:{user}}=await db.auth.getUser();if(!user)return reply({error:'Sign in to save Pathfinder.'},401);
  // Stream with a hard cap, including requests without Content-Length.
  const reader=request.body?.getReader();if(!reader)return reply({error:'Missing request body.'},400);
  const chunks:Uint8Array[]=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>262144){await reader.cancel();return reply({error:'Declaration exceeds 256KB.'},400);}chunks.push(value);}
  let body:unknown;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{return reply({error:'Invalid JSON.'},400);}
  if(!validSave(body))return reply({error:'Invalid declaration. Check title, sections, blocks and source captures.'},400);
  const {data,error}=await db.rpc('pathfinder_save',{p_id:body.id,p_expected_revision:body.expectedRevision,p_mutation_id:body.mutationId,p_document:body.document,p_archived:body.archived??(body.action==='archive'?true:null)});
  if(error)throw error;
  if(data?.conflict)return reply({error:data.error,declaration:data.declaration},409);
  return reply(data);
 }catch{return reply({error:'Pathfinder could not save. Your draft has not been discarded; please retry.'},503);}
}
