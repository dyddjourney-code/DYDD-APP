import {NextResponse} from 'next/server';
import {createSupabaseServerClient} from '@/lib/supabase/server';
import {pathfinderAliases} from '@/lib/journey/pathfinder';
import {reflectionReviewQuestions} from '@/lib/reflections/catalog';
import {getAssessmentSnapshotsForUser,snapshotHighlights} from '@/lib/assessments/student-context';
import {journeyDesignIdSnapshot} from '@/lib/journey/designid-snapshot';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(){
 const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return json({error:'Sign in to read your saved sources.'},401);
 const rounds=await s.from('reflection_rounds').select('id,started_at,questions').eq('user_id',user.id).eq('course_slug','discover-your-divine-design').order('started_at',{ascending:false}).order('id',{ascending:false});
 if(rounds.error)return json({error:'Your sources could not be loaded. Try again.'},503);
 const entries:Record<string,unknown>[]=[];
 if(rounds.data.length)for(let from=0;;from+=1000){const page=await s.from('reflection_entries').select('id,round_id,question_id,response,revision,saved_at,prompt,lesson_slug,lesson_title').eq('user_id',user.id).in('round_id',rounds.data.map(r=>r.id)).order('id').range(from,from+999);if(page.error)return json({error:'Your saved answers could not be loaded.'},503);entries.push(...page.data);if(page.data.length<1000)break;}
 const questions=reflectionReviewQuestions('discover-your-divine-design',[],true);
 const sources=rounds.data.flatMap((round,index)=>{
 const definitions=index===0?questions:round.questions as typeof questions;
 return definitions.flatMap(q=>{const canonical=entries.filter(e=>e.round_id===round.id&&e.question_id===q.id).sort((a,b)=>Number(b.revision)-Number(a.revision))[0];const legacy=pathfinderAliases.find(a=>a.canonical===q.id)?.legacy;const entry=canonical??(legacy?entries.filter(e=>e.round_id===round.id&&e.question_id===legacy).sort((a,b)=>Number(b.revision)-Number(a.revision))[0]:undefined);return entry&&String(entry.response).trim()?[{...entry,prompt:q.prompt,lesson_slug:q.lessonSlug,lesson_title:q.lessonTitle,module:q.moduleTitle,current:index===0,roundDate:round.started_at}]:[];});
 });
 const report=await getAssessmentSnapshotsForUser(user.id,user.email??'');
 const gifts=report.latest.find(r=>r.assessment_type==='spiritual_gifts');
 return json({sources,designIdHtml:journeyDesignIdSnapshot(report),gifts:gifts?{id:gifts.id,date:gifts.source_submitted_at??gifts.created_at,highlights:snapshotHighlights(gifts)}:null});
}
