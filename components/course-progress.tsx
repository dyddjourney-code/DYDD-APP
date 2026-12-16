'use client';
import { journeyAssessmentAllows, journeyGiftsGateLesson } from '@/lib/journey/designid-gate-access';
import { useAnonymousCourseReview } from './anonymous-course-review';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useCourseProgress(courseSlug:string, slugs:string[]) {
 const anonymousReview=useAnonymousCourseReview();
 const [state,setState]=useState<{completed:string[];awards:string[];legacyComplete:boolean;complete:boolean;signedIn:boolean;reviewAllLessons?:boolean;completionAllowed?:boolean;journeyAssessmentRequired?:boolean;journeyAssessmentComplete?:boolean;journeyAssessmentSaved?:boolean;journeyCourseComplete?:boolean;journeyGiftsRequired?:boolean;journeyGiftsComplete?:boolean;journeyGiftsAssessmentSaved?:boolean;journeyGiftsCourseComplete?:boolean;journeyAssessmentLessonSlug?:string;journeyAssessmentSnapshotId?:string|null;assessmentRequired?:boolean;assessmentComplete?:boolean;assessmentSnapshotId?:string|null;assessmentCompletedAt?:string|null;gifts?:{name:string;score:number|null;definition:string;scriptures:string}[]}|null>(null);
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [failedLesson,setFailedLesson]=useState<string|null>(null);
 const completionInFlight=useRef(false);
 const activeCourse=useRef(courseSlug);activeCourse.current=courseSlug;
 const request=useCallback(async(body?:Record<string,unknown>)=>{
  if(anonymousReview){
   if(body)throw Error('Course review does not save progress.');
   const data={completed:[] as string[],awards:[] as string[],legacyComplete:false,complete:false,signedIn:false,reviewAllLessons:true,completionAllowed:false,assessmentRequired:false};
   setState(data);setError('');return data;
  }
  const params=new URLSearchParams(window.location.search);
  const query=new URLSearchParams({courseSlug});
  for(const key of ['review','key'])if(params.has(key))query.set(key,params.get(key)!);
  const response=await fetch('/api/course-progress?'+query,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({courseSlug,...body})}:{})});
  const data=await response.json();
  if(!response.ok)throw Error(data.error || 'Sign in to save your lesson checklist.');
  if(activeCourse.current===courseSlug){setState(current=>current?{...current,...data,completed:[...new Set([...current.completed,...data.completed])],awards:[...new Set([...current.awards,...data.awards])]}:data);setError('');}return data;
 },[courseSlug,anonymousReview]);
 useEffect(()=>{let current=true;setState(null);request().catch(e=>{if(current)setError(e.message);});return()=>{current=false};},[request]);
 const assessmentAllows=(slug:string)=>(!state?.assessmentRequired || state.assessmentComplete || slug===slugs[0]) && (!state || journeyAssessmentAllows(slug,slugs,state));
 const canComplete=(slug:string)=>state?.completionAllowed!==false && assessmentAllows(slug) && Boolean(state && slugs.includes(slug) && (state.legacyComplete || state.completed.includes(slug) || slugs.slice(0,slugs.indexOf(slug)).every(s=>state.completed.includes(s))));
 const canVisit=(slug:string)=>Boolean(state?.reviewAllLessons && slugs.includes(slug) && (!state.assessmentRequired || state.assessmentComplete || slug===slugs[0])) || assessmentAllows(slug) && (canComplete(slug) || Boolean(state?.journeyAssessmentRequired && (!state.journeyAssessmentComplete && slug===state.journeyAssessmentLessonSlug || state.journeyAssessmentComplete && !state.journeyGiftsComplete && slug===journeyGiftsGateLesson)));
 const complete=async(slug:string)=>{
  if(busy || completionInFlight.current || !state)return null;
  completionInFlight.current=true;setBusy(true);try{const result=await request({action:'complete-lesson',lessonSlug:slug});setFailedLesson(null);return result;}catch(e){setFailedLesson(slug);setError((e as Error).message);return null;}finally{completionInFlight.current=false;setBusy(false);}
 };
 const declareNiche=async()=>{
  if(busy || !state)return;
  setBusy(true);try{await request({action:'declare-niche'});}catch(e){setError((e as Error).message);}finally{setBusy(false);}
 };
 return {state,error,busy,failedLesson,canVisit,canComplete,complete,declareNiche,reload:()=>request().catch(e=>setError(e.message)),
  done:(slug:string)=>Boolean(state?.completed.includes(slug)),
  percent:state?Math.round(state.completed.filter(s=>slugs.includes(s)).length/slugs.length*100):0};
}
export type CourseProgress = ReturnType<typeof useCourseProgress>;
export function CourseCompletionControls({progress,lessonSlug,nextTitle,onNext,flush,completionHref="/base-camp?scene=station",nextLocked=false}:{progress:CourseProgress;lessonSlug:string;nextTitle?:string;onNext?:()=>void;flush?:()=>Promise<boolean>;completionHref?:string;nextLocked?:boolean}) {
 const anonymousReview=useAnonymousCourseReview();
 const done=progress.done(lessonSlug);
 const advanceAfterRetry=useRef(false);
 const retryLesson=useRef(lessonSlug);
 if(retryLesson.current!==lessonSlug){retryLesson.current=lessonSlug;advanceAfterRetry.current=false;}
 if(progress.state?.reviewAllLessons && progress.canVisit(lessonSlug) && !progress.canComplete(lessonSlug)) return <div className="course-completion-controls">
  <small>{anonymousReview ? "Course review · No progress or responses are saved." : "Owner review · Your lesson checklist is unchanged."}</small>
  {onNext ? <button type="button" disabled={progress.busy} onClick={async()=>{if(flush && !await flush())return;onNext();}}>Next for review: {nextTitle}</button> : <div style={{width:"100%",textAlign:"center"}}><small>End of the review lessons.</small><p><a href={completionHref}>Continue</a></p></div>}
 </div>;
 return <div className="course-completion-controls" style={!nextTitle ? {flexDirection:"column",alignItems:"stretch"} : undefined}>
  <label><input type="checkbox" checked={done} disabled={done || !progress.state || progress.busy || !progress.canComplete(lessonSlug)} onChange={async()=>{advanceAfterRetry.current=false;if(flush && !await flush())return;await progress.complete(lessonSlug);}} /> {done?'Lesson completed':'Mark this lesson complete'}</label>
  <button type="button" disabled={nextLocked || !progress.state || progress.busy || !progress.canComplete(lessonSlug) || Boolean(done && progress.state.assessmentRequired && !progress.state.assessmentComplete)} onClick={async()=>{
   advanceAfterRetry.current=true;
   if(flush && !await flush())return;
   if(!nextTitle && progress.state?.complete){window.location.assign(completionHref);return;}
   const saved=done ? progress.state : await progress.complete(lessonSlug);if(!saved)return;
   if(onNext)if(!progress.state?.assessmentRequired || progress.state.assessmentComplete)onNext();
  }}>{nextLocked?'Complete assessment and course to continue':progress.busy?'Saving…':progress.state?.assessmentRequired && !progress.state.assessmentComplete?'Complete introduction':nextTitle?`Complete & Next: ${nextTitle}`:progress.state?.complete?'Course completed':'Complete Course'}</button>
  {progress.state?.assessmentRequired && !progress.state.assessmentComplete ? <p role="status">{done ? "Your introduction is saved. Stay at the Ranger Station for your assessment." : "Before leaving the Ranger Station, complete your Spiritual Gifts assessment."} <a href="/spiritual-gifts?channel=app&lane=fruitlife">Complete your assessment</a></p> : null}
  {!nextTitle && progress.state?.complete?<div role="status" style={{width:"100%",textAlign:"center"}}><p>All lessons complete. {progress.state.legacyComplete ? "Your previous course completion is preserved; this checklist is available for review." : "Your course milestone is saved."}</p><p style={{marginTop:12}}><a href={completionHref}>Continue</a></p></div>:null}
  {progress.error?<p role="alert">{progress.error} <button type="button" disabled={progress.busy} onClick={async()=>{if(progress.failedLesson===lessonSlug){if(flush && !await flush())return;const saved=await progress.complete(lessonSlug);if(saved && advanceAfterRetry.current && (!saved.assessmentRequired || saved.assessmentComplete))onNext?.();}else await progress.reload();}}>{progress.failedLesson===lessonSlug?"Retry saving lesson":"Retry loading"}</button></p>:null}
  {!progress.state && !progress.error?<small>Loading your saved checklist…</small>:null}
 </div>;
}
export function NicheDeclarationCompletion({progress,flush}:{progress:CourseProgress;flush?:()=>Promise<boolean>}) {
 const review=useAnonymousCourseReview();
 if(review)return <p>Course review · Declarations and badges are not saved.</p>;
 return <section className="niche-declaration-completion" aria-label="Niche Declared completion">
  <h4>Niche Declared</h4><p>Save all required Pathfinder pieces and your working niche declaration, then mark it complete. No grading or timer. You can edit your words later and keep your badge.</p>
  <button type="button" disabled={!progress.state || progress.busy || progress.state.awards.includes('Niche Declared')} onClick={async()=>{if(flush && !await flush())return;await progress.declareNiche();}}>{progress.state?.awards.includes('Niche Declared')?'Niche Declared — earned':'Mark Niche Declared complete'}</button>
  {progress.error?<p role="alert">{progress.error}</p>:null}
 </section>;
}
