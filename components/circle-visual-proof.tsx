'use client';

import { useState } from 'react';
import { coupleReflections } from '@/lib/circles/couples-shared';
import s from './camp-circle-introduction.module.css';

// Illustrative allocations follow the native DesignID contract: four axes,
// 100 total points per person, no axis above 60. No account records are read.
const members = [
  { name: 'Rowan', points: [43, 27, 18, 12] },
  { name: 'Ellis', points: [17, 39, 28, 16] },
  { name: 'Maren', points: [21, 14, 47, 18] },
  { name: 'Callum', points: [19, 20, 23, 38] },
];
const progress = [12, 12, 11, 9, 7, 4, 0, 0];
type Sample = {title:string;essentials:{title:string;paragraphs:string[]}[]};
export function CircleVisualProof({sessions,sample,onSample}:{sessions:string[];sample:Sample;onSample:()=>void}) {
  const [selected,setSelected]=useState(-1);
  const [view,setView]=useState<'progress'|'design'>('progress');
  return <section className={s.proof} aria-label="Inside a Circle">
    <div className={s.proofHeading}><div><p className={s.kicker}>Walk together. Notice one another.</p><h2>A shared journey.<br/>Different gifts.</h2></div><div className={s.proofTabs} role="group" aria-label="Example group views"><button aria-pressed={view==='progress'} onClick={()=>setView('progress')}>Group progress</button><button aria-pressed={view==='design'} onClick={()=>setView('design')}>DesignID overlap</button></div></div>
    <div className={s.chart}>
      <div className={s.chartHeading}><h3>{view==='progress'?'Your people, moving forward.':'See how your strengths meet.'}</h3><span>Example group</span></div>
      {view==='progress'?<><div className={s.progressSummary}><strong>12</strong><span>people on the Journey</span><span>Next gathering<br/><b>Desire</b></span></div><ol className={s.sessionBars} aria-label="Example group lesson completion by session">{sessions.map((name,i)=><li key={name}><span className={s.sessionNumber}>{String(i+1).padStart(2,'0')}</span><div><span>{name}</span><div className={s.progressTrack}><i style={{width:`${progress[i]/12*100}%`}}/></div></div><strong>{progress[i]}<small> / 12</small></strong></li>)}</ol><p className={s.chartNote}>Completed assigned lessons · individual reflections stay private.</p></>:<><div className={s.memberTabs} role="group" aria-label="Compare example member"><button aria-pressed={selected===-1} onClick={()=>setSelected(-1)}>All four</button>{members.map((m,i)=><button key={m.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{m.name}</button>)}</div><div className={s.designLayout}><svg className={s.radar} viewBox="0 0 360 360" role="img" aria-label="Overlapping example DesignID allocations: Architect at top, Artisan at right, Shepherd at bottom, Steward at left. Exact saved points are listed alongside."><title>Four people. Four different allocations.</title>{[1,.75,.5,.25].map(scale=><polygon key={scale} points={`${180},${180-112*scale} ${180+112*scale},180 180,${180+112*scale} ${180-112*scale},180`} fill="none" stroke="currentColor" opacity=".22"/>)}<path d="M180 68V292M68 180H292" stroke="currentColor" opacity=".2"/>{members.map((m,j)=><polygon key={m.name} points={m.points.map((p,i)=>{const r=p/60*112;return i===0?`180,${180-r}`:i===1?`${180+r},180`:i===2?`180,${180+r}`:`${180-r},180`;}).join(' ')} fill="currentColor" fillOpacity={selected===j?.13:.035} stroke="currentColor" strokeWidth={selected===j?3:2} strokeDasharray={['none','7 3','2 3','10 3 2 3'][j]} opacity={selected===-1||selected===j?1:.3}/>)}<text x="180" y="42" textAnchor="middle">Architect</text><text x="319" y="184" textAnchor="middle">Artisan</text><text x="180" y="323" textAnchor="middle">Shepherd</text><text x="37" y="184" textAnchor="middle">Steward</text><text x="180" y="350" textAnchor="middle" className={s.radarHint}>100 points per person · 60 per lens maximum</text></svg><div className={s.overlap} role="group" aria-label="Four DesignID reflection lenses, with example saved points out of 60. Each person's allocation totals 100.">{coupleReflections.map((axis,i)=><div className={s.axis} key={axis.key}><div><strong>{axis.name}</strong><span> / 60 points</span></div>{members.map((m,j)=><div className={s.memberBar} key={m.name} data-dim={selected!==-1&&selected!==j}><span>{m.name}</span><div><i style={{width:`${m.points[i]/60*100}%`,opacity:1-j*.16}}/></div><b>{m.points[i]}</b></div>)}</div>)}</div></div><p className={s.chartNote}>Shared by choice · capacity is a reflection lens, not a performance ranking.</p></>}
    </div>
    <div className={s.guidePreview}><div><p className={s.kicker}>The Circle Field Guide</p><h2>8 session guides.</h2><ol>{sessions.map((name,i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span>{name}</li>)}</ol></div><article className={s.samplePage}><p className={s.kicker}>Session 1 · Sample</p><h3>{sample.title}</h3><h4>{sample.essentials[0].title}</h4>{sample.essentials[0].paragraphs.map(p=><p key={p}>{p}</p>)}<button className={s.textButton} onClick={onSample}>Read Session 1 sample <span aria-hidden="true">↗</span></button></article></div>
  </section>;
}
