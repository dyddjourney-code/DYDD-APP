"use client";
import {useEffect,useRef} from 'react';
/** A navigation intent, never a progress update. It opens the existing native map
 * once its real checklist is ready, leaving the stored lesson/answers untouched. */
export function useFieldNotesCourseReturn(ready:boolean,onOpen:()=>void){
 const opened=useRef(false),action=useRef(onOpen);action.current=onOpen;
 useEffect(()=>{if(!ready||opened.current)return;const p=new URLSearchParams(location.search);if(p.get('scene')!=='classroom'||p.get('map')!=='open')return;opened.current=true;action.current();},[ready]);
}
export function fieldNotesClassroomLesson(first:string,requested:string|null|undefined){
 if(typeof window!=='undefined'&&new URLSearchParams(location.search).get('scene')==='classroom')return first;
 return requested;
}
