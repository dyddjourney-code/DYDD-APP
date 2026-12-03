"use client";

import { useEffect, useRef } from "react";
import s from "./fireside-atmosphere.module.css";

// Source-space clearings: the original six, plus five forest/path companions.
const flies = [[212,265],[243,245],[186,290],[530,158],[1033,205],[1082,501],
 [149,272],[264,300],[196,330],[245,355],[313,229]];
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
   root.current.querySelectorAll<HTMLElement>('[data-firefly]:not([data-firefly="bench"]):not([data-firefly="blanket"])').forEach(el=>{
    const flash=()=>{
     const duration=between(1500,3100),dx=between(-3,3),dy=between(-2,2);
     play(el,[{opacity:0,transform:"translate(0,0)",offset:0},{opacity:.96,offset:.18},{opacity:.27,offset:.35},{opacity:between(.65,.95),transform:`translate(${dx}px,${dy}px)`,offset:.59},{opacity:.13,offset:.81},{opacity:0,transform:`translate(${dx*.7}px,${dy}px)`,offset:1}],duration);
     later(flash,duration+between(1700,7600));
    };
    later(flash,between(80,1900));
   });
   const embers=[...root.current.querySelectorAll<HTMLElement>('[data-ember]')];
   const cluster=(group:number)=>{
    for(let j=0,count=Math.floor(between(4,7));j<count;j++)later(()=>{
     const el=embers[group*6+j],x=between(600,623),y=between(402,419);
     const rise=between(90,165),drift=between(-18,29),spin=between(80,170);
     const bounds=root.current!.getBoundingClientRect();
     // Only transform/opacity animate; launch anchors remain on the actual fire.
     el.style.left=`${x/12}%`;el.style.top=`${y/6.75}%`;
     const frames=[0,.07,.18,.29,.43,.58,.73,.87,1].map((t,i)=>({offset:t,
      transform:`translate(${(drift*t+Math.sin(t*8)*2.6)*bounds.width/1200}px,${-rise*t*bounds.height/675}px) rotate(${t*spin}deg)`,
      opacity:[0,1,.55,.94,.38,.86,.48,.72,0][i]}));
     play(el,frames,between(2600,4200));
    },j*between(100,230));
    // More frequent bursts, still with occasional longer natural pauses.
    later(()=>cluster((group+1)%4),Math.random()<.2?between(5800,7600):between(2600,4200));
   };
   later(()=>cluster(0),between(100,600));
   const blanket=root.current.querySelector('[data-firefly="blanket"]');
   if(blanket){const rest=()=>{
    // A separate visitor resting on the woven blanket of the nearer left bench.
    // No flight path: its position stays fixed while its light gently flares.
    play(blanket,[{opacity:0,offset:0},{opacity:1,offset:.16},{opacity:.4,offset:.38},
     {opacity:.98,offset:.62},{opacity:.63,offset:.79},{opacity:0,offset:1}],between(2400,3900));
    later(rest,between(8500,17000));
   };later(rest,between(500,1700))}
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
  {Array.from({length:24},(_,i)=><i key={`ember${i}`} className={s.spark} data-ember={i} data-tone={i%3} data-piece={i%4===0?"ember":"spark"}/>)}
  <i className={s.firefly} data-firefly="blanket" style={{left:`${286/12}%`,top:`${458/6.75}%`}}/>
  <i className={s.firefly} data-firefly="bench"/>
 </div>;
}
