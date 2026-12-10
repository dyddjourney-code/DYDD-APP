"use client";
import { ReviewAwareLink } from "./review-aware-link";
import { useEffect,useState } from 'react';
import { TrailClassroomWelcome } from './trail-classroom-welcome';
import styles from './trail-classroom.module.css';
export function TrailAssessmentClassroom({trail,assessmentHref,courseHref,beginAtDesk=false,journeyEntry=false,hasSavedResult=false}:{trail:string;assessmentHref:string;courseHref:string;beginAtDesk?:boolean;journeyEntry?:boolean;hasSavedResult?:boolean}) {
 const [stage,setStage]=useState<'welcome'|'desk'|'assessment'>('welcome');
 useEffect(()=>{if(!beginAtDesk)return;const timer=window.setTimeout(()=>setStage('desk'),80);return()=>window.clearTimeout(timer);},[beginAtDesk]);
 useEffect(()=>{if(stage!=='assessment')return;document.querySelector<HTMLIFrameElement>('iframe[data-trail-assessment]')?.focus();},[stage]);
 return <main className={`${styles.classroom} ${stage==='desk'?styles.desk:''}`} aria-label={`${trail} Discovery Classroom`}>
  <div className={styles.art} aria-hidden="true" />
  <ReviewAwareLink className={styles.back} href="/base-camp?scene=classroom" aria-label="Back to Discovery Center">←</ReviewAwareLink>
  {stage==='welcome'&&<><TrailClassroomWelcome trail={trail}/><button className={styles.start} onClick={()=>setStage(journeyEntry?'assessment':'desk')}>{journeyEntry?'Start assessment':'Start'}</button>{journeyEntry&&hasSavedResult?<ReviewAwareLink className={styles.savedJourney} href="/journey?lesson=identity-assessment-time-designid">Your saved DesignID result counts · Return to Journey</ReviewAwareLink>:null}</>}
  {stage==='desk'&&<section className={styles.cover} aria-label={`${trail} assessment cover`}><span aria-hidden="true">✥</span><h1>{trail}</h1><p>Your assessment<br/>Discovery Classroom</p><button onClick={()=>setStage('assessment')}>Take it now</button><small>Pause, reflect, and begin with curiosity.</small></section>}
  {stage==='assessment'&&<section className={styles.assessment} aria-label={`${trail} assessment on your desk`}><header><strong>{trail} · Your assessment desk</strong><nav><button onClick={()=>setStage(journeyEntry?'welcome':'desk')}>Back to desk</button><a href={assessmentHref} target="_top">Open assessment</a><ReviewAwareLink href={courseHref} target="_top">Proceed to the trail →</ReviewAwareLink>{journeyEntry?<ReviewAwareLink href="/journey?lesson=identity-assessment-time-designid" target="_top">Return to Journey</ReviewAwareLink>:null}</nav></header><iframe data-trail-assessment src={assessmentHref} title={`${trail} original assessment`} /></section>}
 </main>;
}
