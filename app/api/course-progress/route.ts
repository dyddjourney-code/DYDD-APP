import { journeyAssessmentAllows } from '@/lib/journey/designid-gate-access';
import { journeyDesignIdGateState } from '@/lib/journey/designid-gate';
import { anonymousCourseReview } from "@/lib/trails/anonymous-review";
import { sandbox2OwnerRuntime } from "@/lib/commerce/sandbox2-owner-access";
import { spiritualGiftsCourseState } from "@/lib/spiritual-gifts/course-state";
import { hasSandbox2OwnerAccess } from "@/lib/commerce/sandbox2-owner-access";
import { membershipBackedCourse, personalMembershipExpired, personalRenewalPath } from "@/lib/commerce/account-access";
import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { getAssessmentSnapshotsForUser } from '@/lib/assessments/student-context';
import { hasDesignPdCourseAccess } from '@/lib/designpd/access';
import { isDyddAdminEmail } from '@/lib/admin-access';
import { trailDefinitions } from '@/lib/trails/catalog';
import { passportCurriculum, journeySlug, nicheRequiredPromptIds, lessonAvailable, courseCompleted } from '@/lib/passport/curriculum';
import { readPassportState, syncPassportAwards, awardBadges } from '@/lib/passport/state';
import { courseAssessmentEligibility } from '@/lib/trails/course-eligibility';
import { previewParams } from '@/lib/reflections/preview';
import { isSandbox } from '@/lib/environment';
import { previewProgressRequest } from '@/lib/passport/preview';

export const dynamic='force-dynamic';
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
async function actor(){const db=await createSupabaseServerClient();return (await db.auth.getUser()).data.user;}
function courseView(state:Awaited<ReturnType<typeof readPassportState>>,slug:string) {
 const canonical=new Set(passportCurriculum.find(c=>c.slug===slug)?.lessons.map(l=>l.slug)??[]);
 const completed=state.progress.filter(p=>p.course_slug===slug && canonical.has(p.lesson_slug)).map(p=>p.lesson_slug);
 const legacyComplete=state.legacyCourses.includes(slug) || slug===journeySlug && state.legacyJourney;
 return {completed,legacyComplete,complete:legacyComplete || courseCompleted(slug,completed),awards:state.awards.map(a=>a.badge_key)};
}
export async function GET(request:Request){
 if(await anonymousCourseReview())return reply({signedIn:false,reviewAllLessons:true,completionAllowed:false,completed:[],awards:[],legacyComplete:false,complete:false});
 const preview=previewParams(new URL(request.url));
 if(preview && isSandbox() && sandbox2OwnerRuntime() && new URL(request.url).searchParams.get('courseSlug')===journeySlug)return reply({signedIn:false,reviewAllLessons:true,completionAllowed:false,completed:[],awards:[],legacyComplete:false,complete:false,...journeyDesignIdGateState([])});
 if(preview && isSandbox() && !(sandbox2OwnerRuntime() && new URL(request.url).searchParams.get('courseSlug')==='spiritual-gifts-service'))return previewProgressRequest(request,preview);
 const user=await actor();if(!user)return reply({signedIn:false,completed:[],awards:[]},401);
 const slug=new URL(request.url).searchParams.get('courseSlug')??'';
 if(!passportCurriculum.some(c=>c.slug===slug))return reply({error:'Unknown course.'},400);
 try{
  const gifts=slug==='spiritual-gifts-service' && sandbox2OwnerRuntime();
  const journey=slug===journeySlug && sandbox2OwnerRuntime();
  const journeyGate=journey?journeyDesignIdGateState((await getAssessmentSnapshotsForUser(user.id,user.email??'')).all,await readPassportState(user),passportCurriculum):{};
  const reviewAllLessons=await hasSandbox2OwnerAccess(user.id);
  // Teaching preview is not a completed report. Project the existing report
  // eligibility so an owner without Fruitful evidence uses read-only Next,
  // instead of repeatedly POSTing a completion the unchanged server rejects.
  const completionAllowed=slug==='fruitlife-360-formation' && reviewAllLessons
    ? (await courseAssessmentEligibility('fruit_360',user,[])).ready : undefined;
  return reply({signedIn:true,reviewAllLessons,...courseView(gifts?await readPassportState(user):await syncPassportAwards(user),slug),...(completionAllowed===undefined?{}:{completionAllowed}),...(gifts?await spiritualGiftsCourseState(user):{}),...journeyGate});}catch(e){return reply({error:(e as Error).message},503);}
}
export async function POST(request:Request){
 if(await anonymousCourseReview())return reply({error:"Course review cannot save progress."},401);
 const origin=request.headers.get('origin');
 if(origin && origin!==new URL(request.url).origin)return reply({error:'Open your course on this site before saving.'},403);
 if(request.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Cross-site request refused.'},403);
 const preview=previewParams(new URL(request.url));
 const previewBody=preview && isSandbox() ? await request.clone().json().catch(()=>null) : null;
 if(preview && isSandbox() && sandbox2OwnerRuntime() && previewBody?.courseSlug===journeySlug)return reply({error:'Course review cannot save progress.'},403);
 if(preview && isSandbox() && !(sandbox2OwnerRuntime() && previewBody?.courseSlug==='spiritual-gifts-service'))return previewProgressRequest(request,preview);
 const user=await actor();if(!user)return reply({error:'Sign in to save your lesson checklist.'},401);
 const b=await request.json().catch(()=>null);
 if(!b || !passportCurriculum.some(c=>c.slug===b.courseSlug))return reply({error:'Unknown course.'},400);
 try {
  if(membershipBackedCourse(b.courseSlug) && await personalMembershipExpired(user))return reply({error:'Renew your personal membership to continue. Saved progress is preserved.',renewalUrl:personalRenewalPath('/courses/'+b.courseSlug)},402);
  const state=await readPassportState(user),db=createSupabaseAdminClient();
  const journeyGate=b.courseSlug===journeySlug && sandbox2OwnerRuntime()?journeyDesignIdGateState((await getAssessmentSnapshotsForUser(user.id,user.email??'')).all,state,passportCurriculum):null;
  if(journeyGate && (b.action==='declare-niche' && (!journeyGate.journeyAssessmentComplete || !journeyGate.journeyGiftsComplete) || b.action==='complete-lesson' && !journeyAssessmentAllows(b.lessonSlug,passportCurriculum.find(c=>c.slug===journeySlug)!.lessons.map(l=>l.slug),journeyGate)))return reply({error:'Complete the saved assessment and its corresponding course before continuing beyond Assessment Time.'},403);
  if(b.action==='declare-niche'){
   if(b.courseSlug!==journeySlug)return reply({error:'Open the Journey to complete your declaration.'},400);
   const round=await db.from('reflection_rounds').select('id').eq('user_id',user.id).eq('course_slug',journeySlug).order('started_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle();
   if(round.error)throw Error('Your saved Pathfinder pieces could not be checked. Please try again.');
   const entries=round.data ? await db.from('reflection_entries').select('question_id,response,revision').eq('user_id',user.id).eq('round_id',round.data.id).in('question_id',nicheRequiredPromptIds).order('revision',{ascending:false}) : {data:[],error:null};
   if(entries.error)throw Error('Your saved Pathfinder pieces could not be checked. Please try again.');
   const latest=new Map<string,string>();for(const e of entries.data??[])if(!latest.has(e.question_id))latest.set(e.question_id,e.response);
   const missing=nicheRequiredPromptIds.filter(id=>!latest.get(id)?.trim());
   if(missing.length)return reply({error:'Save all required Pathfinder pieces and your working niche declaration before marking Niche Declared.',missing},409);
   await awardBadges(user.id,[{key:'Niche Declared',evidence:{roundId:round.data!.id,promptIds:nicheRequiredPromptIds,source:'explicit_declaration_completion'}}]);
  } else if(b.action==='complete-lesson'){
   const gifts=b.courseSlug==='spiritual-gifts-service' && sandbox2OwnerRuntime();
   if(gifts && !(await spiritualGiftsCourseState(user)).assessmentComplete && b.lessonSlug!==passportCurriculum.find(c=>c.slug===b.courseSlug)!.lessons[0].slug)return reply({error:'Complete your Spiritual Gifts assessment at the Ranger Station before leaving for the trail.'},403);
   const view=courseView(state,b.courseSlug);
   const exists=passportCurriculum.find(c=>c.slug===b.courseSlug)!.lessons.some(l=>l.slug===b.lessonSlug);
   if(!exists)return reply({error:'Unknown lesson.'},400);
   if(!view.legacyComplete && !lessonAvailable(b.courseSlug,b.lessonSlug,view.completed))return reply({error:'Complete the earlier lessons before moving forward.'},409);
   const trail=trailDefinitions.find(t=>t.courseSlug===b.courseSlug);
   if(trail && !(gifts && b.lessonSlug===passportCurriculum.find(c=>c.slug===b.courseSlug)!.lessons[0].slug)){
    const snapshots=trail.assessmentType==='fruit_360' ? {all:[]} : await getAssessmentSnapshotsForUser(user.id,user.email??'');
    const {ready}=await courseAssessmentEligibility(trail.assessmentType,user,snapshots.all);
    // Keep the sandbox owner's already-approved universal teaching preview;
    // preview/access is never assessment evidence and cannot award a result.
    if(!(isSandbox() && isDyddAdminEmail(user.email)) && (!ready || trail.id==='designpd' && !hasDesignPdCourseAccess(user.email,snapshots.all)))return reply({error:'Complete this trail’s report before saving course progress.'},403);
   }
   const saved=await db.from('passport_lesson_completions').upsert({user_id:user.id,course_slug:b.courseSlug,lesson_slug:b.lessonSlug},{onConflict:'user_id,course_slug,lesson_slug',ignoreDuplicates:true});
   if(saved.error)throw Error('Your lesson could not be saved. Please try again.');
  } else return reply({error:'Unknown progress action.'},400);
  return reply({signedIn:true,...courseView(await syncPassportAwards(user),b.courseSlug),...(journeyGate??{}),...(b.courseSlug==='spiritual-gifts-service' && sandbox2OwnerRuntime()?{reviewAllLessons:await hasSandbox2OwnerAccess(user.id),...await spiritualGiftsCourseState(user)}:{})});
 }catch(e){return reply({error:(e as Error).message},503);}
}
