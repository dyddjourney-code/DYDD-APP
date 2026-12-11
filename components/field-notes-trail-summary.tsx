import Link from 'next/link';
import {fieldNotesTrails} from './field-notes-catalog';
import {withReviewQuery,type ReviewSearchParams} from '@/lib/review/heather';
import styles from './field-notes-summary.module.css';
/** Course writing only: no assessment read model or parallel record store. */
export function FieldNotesTrailSummary({trailId,rounds,reviewParams,signedIn}:{trailId:string;rounds:Array<{course_slug:string;started_at:string}>;reviewParams?:ReviewSearchParams;signedIn:boolean}){
 const trail=fieldNotesTrails.find(t=>t.id===trailId)??fieldNotesTrails[0];
 const saved=rounds.filter(r=>r.course_slug===trail.courseSlug);
 const path=(href:string)=>withReviewQuery(href,reviewParams);const reflect=path(`/field-kit/reflections/${trail.courseSlug}?notes=1`);
 const logo=trail.id==='dydd-journey'?'/brand/dydd-journey-road-cartoon-hero.png':`/brand/tools/badge-icons/${trail.id==='fruitlife-360'?'fruitlife-360':trail.id}-icon.png`;
 return <main className={styles.page} data-field-notes-summary={trail.id}>
  <header className={styles.title}><img src={logo} alt="" width={66} height={66}/><div><p className={styles.eyebrow}>Your discoveries along the trail</p><h1>{trail.name}</h1><p>Revisit your course writing and earlier discoveries.</p></div></header>
  {!signedIn&&<p className={styles.notice}>Sign in to read your private reflections. No personal records are loaded while signed out. <Link href={`/login?next=${encodeURIComponent(`/base-camp?scene=fieldnotes&trail=${trail.id}`)}`} target="_top">Sign in</Link></p>}
  <section className={styles.workbook}><p className={styles.eyebrow}>Reflections &amp; workbook</p><h2>Return to what you’re discovering.</h2><p>{saved.length?`${saved.length} dated reflection ${saved.length===1?'round':'rounds'}. Your latest saved writing opens first; earlier reflections remain yours to revisit.`:'Your course workbook brings the authored questions and your saved answers together. Earlier writing is kept when you begin another round.'}</p><Link className={styles.primary} href={reflect}>Review my reflections <span aria-hidden="true">→</span></Link>{trail.id==='dydd-journey'&&<p className={styles.small}>Your private discussion reminders are kept alongside your Journey reflections. They are never automatically shared.</p>}</section>
  {trail.id==='dydd-journey'&&<section className={styles.workbook}><p className={styles.eyebrow}>Pathfinder</p><h2>A place for your next yes.</h2><p>Gather your saved reflections into separate, private declarations for the places you feel invited to serve. Your original answers remain unchanged.</p><Link target="_top" className={styles.primary} href="/pathfinder">Open my declarations →</Link></section>}<footer className={styles.footer}><Link target="_top" href={path(`${trail.courseHref}?scene=classroom&map=open`)}>Return to course →</Link></footer>
 </main>;
}
