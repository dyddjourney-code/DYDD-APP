"use client";

import { useEffect, useRef } from "react";
import s from "./fireside-atmosphere.module.css";

const flies = [[212,265],[243,245],[186,290],[530,158],[1033,205],[1082,501]];
const between = (low:number, high:number) => low + Math.random() * (high-low);

/** Real independently rescheduled light events, never a synchronized CSS loop. */
export function FiresidePoints() {
 const root = useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const timers=new Set<ReturnType<typeof setTimeout>>();
  const animations=new Set<Animation>();
  let stopped=false;
  const later=(fn:()=>void,ms:number)=>{const timer=setTimeout(()=>{timers.delete(timer);if(!stopped&&!media.matches)fn()},ms);timers.add(timer)};
  const play=(el:Element,frames:Keyframe[],duration:number)=>{
   const animation=el.animate(frames,{duration,easing:"linear",fill:"none"});
   animations.add(animation);animation.onfinish=()=>animations.delete(animation);
  };
  const reset=()=>{timers.forEach(clearTimeout);timers.clear();animations.forEach(a=>a.cancel());animations.clear()};
  const start=()=>{
   reset();if(media.matches||!root.current)return;
   root.current.querySelectorAll<HTMLElement>('[data-firefly]:not([data-firefly="bench"])').forEach(el=>{
    const flash=()=>{
     const duration=between(1500,3100),dx=between(-3,3),dy=between(-2,2);
     play(el,[{opacity:0,transform:"translate(0,0)",offset:0},{opacity:.96,offset:.18},{opacity:.27,offset:.35},{opacity:between(.65,.95),transform:`translate(${dx}px,${dy}px)`,offset:.59},{opacity:.13,offset:.81},{opacity:0,transform:`translate(${dx*.7}px,${dy}px)`,offset:1}],duration);
     later(flash,duration+between(1700,7600));
    };
    later(flash,between(80,1900));
   });
   const embers=[...root.current.querySelectorAll<HTMLElement>('[data-ember]')];
   const cluster=(group:number)=>{
    for(let j=0,count=Math.floor(between(2,4));j<count;j++)later(()=>{
     const el=embers[group*3+j],x=between(600,623)/12,y=between(402,419)/6.75;
     const rise=between(85,145)/6.75,drift=between(-12,24)/12;
     const frames=[0,.07,.18,.29,.43,.58,.73,.87,1].map((t,i)=>({offset:t,left:`${x+drift*t+Math.sin(t*8)*.22}%`,top:`${y-rise*t}%`,opacity:[0,.94,.32,.79,.19,.67,.24,.46,0][i]}));
     play(el,frames,between(2900,4300));
    },j*between(110,300));
    later(()=>cluster((group+1)%3),between(8200,14700));
   };
   later(()=>cluster(0),between(100,600));
   const bench=root.current.querySelector('[data-firefly="bench"]');
   if(bench){const landing=()=>{
    // Existing rear bench seat, reference x761/y390. Short 12x25 source-unit drift.
    play(bench,[{opacity:0,left:"62.42%",top:"54.07%",offset:0},{opacity:.95,left:"62.5%",top:"54.8%",offset:.14},{opacity:.48,left:"62.9%",top:"56.2%",offset:.4},{opacity:.9,left:"63.4%",top:"57.8%",offset:.65},{opacity:.65,left:"63.4%",top:"57.8%",offset:.8},{opacity:0,left:"63.4%",top:"57.8%",offset:1}],between(3900,5100));
    later(landing,between(15500,27000));
   };later(landing,between(350,950))}
  };
  start();media.addEventListener("change",start);
  return()=>{stopped=true;media.removeEventListener("change",start);reset()};
 },[]);
 return <div ref={root} className={s.points}>
  {flies.map(([x,y],i)=><i key={i} className={s.firefly} data-firefly={i} style={{left:`${x/12}%`,top:`${y/6.75}%`}}/>)}
  {Array.from({length:9},(_,i)=><i key={`ember${i}`} className={s.spark} data-ember={i}/>)}
  <i className={`${s.firefly} ${s.benchFly}`} data-firefly="bench"/>
 </div>;
}
