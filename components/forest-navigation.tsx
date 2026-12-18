"use client";
import { SiteMap } from "./site-map";
import { SceneBack } from "./scene-back";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useArrivalStatus, isLearnerArrival, type ArrivalStatus } from "@/components/base-camp-arrival";
import type { CourseBookSummary } from "@/components/course-book";
import { DydiAdventure, type SceneRequest } from "@/components/dydi-adventure";
import { EnvironmentRoute } from "@/components/environment-route";
import { ReviewAwareLink } from "@/components/review-aware-link";
const entries = [{label:"Profile",href:"/profile"},{label:"Ranger Station",href:"/base-camp?scene=station"},{label:"Fireside",href:"/base-camp?scene=fireside"}];
export function ForestIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    passport: <><path d="M5 3h14v18H5V3ZM8 3v18M11 8h5M11 12h5M11 16h3"/></>,
    camp: <><path d="m3 20 9-15 9 15H3Z"/><path d="m8 20 4-7 4 7M12 5v8"/></>,
    compass: <><circle cx="12" cy="12" r="9"/><path d="m15 8-2 6-4 2 2-6 4-2ZM12 1v2M12 21v2M1 12h2M21 12h2"/></>,
    trail: <><path d="M12 3v19M4 5h12l4 3-4 3H4V5ZM8 14h12v5H8l-4-2.5L8 14Z"/></>,
    journey: <><path d="M5 21c-3-6 10-3 9-9S7 9 11 3M15 3h5v5M20 3l-6 6"/></>,
    kit: <><path d="M8 7V5a4 4 0 0 1 8 0v2M5 7h14v15H5V7ZM5 12h14M10 12v3h4v-3"/></>,
    fire: <><path d="M12 2c2 5 0 5 4 8 1-2 1-3 1-4 6 7 4 13-5 14-8-1-10-7-5-12 0 3 1 4 2 5 3-3 3-6 3-11ZM5 23l14-3M5 20l14 3"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.compass}</svg>;
}


export function ForestNavigation({children,courses,arrivalStatus,sceneReviewEnabled}:{children:ReactNode;courses:readonly CourseBookSummary[];arrivalStatus:ArrivalStatus|null;sceneReviewEnabled:boolean}) {
 const pathname=usePathname(), params=useSearchParams(), router=useRouter();
 const status=useArrivalStatus(arrivalStatus), authenticated=isLearnerArrival(status);
 const sceneAccess=authenticated||sceneReviewEnabled;
 const atCamp=["/hq","/base-camp","/"].includes(pathname);
 const [menu,setMenu]=useState(false);
 const [request,setRequest]=useState<SceneRequest|null>(null);
 const header=useRef<HTMLElement>(null), toggle=useRef<HTMLButtonElement>(null);
 function close(restore=false){setMenu(false);if(restore)toggle.current?.focus();}
 function destination(href:string){const url=new URL(href,"https://dydd.local");for(const [key,value] of params)if(!url.searchParams.has(key)&&key!=="scene"&&key!=="book")url.searchParams.append(key,value);return url.pathname+url.search+url.hash;}
 useEffect(()=>{setMenu(false);},[pathname,params]);
 useEffect(()=>{setRequest(null);},[pathname]);
 useEffect(()=>{function key(e:KeyboardEvent){if(e.key==="Escape"&&toggle.current?.getAttribute("aria-expanded")==="true")close(true);}function outside(e:PointerEvent){if(!header.current?.contains(e.target as Node))close();}document.addEventListener("keydown",key);document.addEventListener("pointerdown",outside);return()=>{document.removeEventListener("keydown",key);document.removeEventListener("pointerdown",outside);};},[]);
 useEffect(()=>{function legacy(){if(authenticated&&atCamp&&["#passport","#your-profile","#purchases"].includes(location.hash))router.replace(destination("/profile")+location.hash);}legacy();window.addEventListener("hashchange",legacy);return()=>window.removeEventListener("hashchange",legacy);},[pathname,params,authenticated]);
 return <div className={`game-world ${atCamp?"game-at-camp":"game-on-trail"}`}>
 {sceneAccess&&<><a className="forest-skip" href="#forest-content">Skip to content</a>
 <header ref={header} className="camp-navigation">
 <ReviewAwareLink className="camp-escape" href={destination("/base-camp?scene=camp")} onClick={()=>close()}>Base Camp</ReviewAwareLink>
 <button ref={toggle} className="camp-menu-toggle" aria-expanded={menu} aria-controls="camp-primary" aria-label={menu?"Close navigation":"Open navigation"} onClick={()=>setMenu(!menu)}><ForestIcon name="menu"/><span>Menu</span></button>
 <nav id="camp-primary" className={menu?"is-open":""} aria-label="Main navigation">{entries.map(item=><ReviewAwareLink key={item.label} href={destination(item.href)} onClick={e=>{close();if(atCamp&&item.href.startsWith("/base-camp?scene=")){e.preventDefault();setRequest(previous=>({stop:item.label==="Fireside"?"fireside":"station",serial:(previous?.serial??0)+1}));}}} aria-current={pathname===item.href||pathname==="/profile"&&item.label==="Profile"||pathname==="/fireside"&&item.label==="Fireside"||atCamp&&item.href.endsWith("scene="+(params.get("scene")||"camp"))?"page":undefined}>{item.label}</ReviewAwareLink>)}</nav>
 </header></>}
 {atCamp?<main id="forest-content" className="adventure-main" tabIndex={-1}><DydiAdventure sceneAccess={sceneAccess} arrivalStatus={status} request={request} courses={courses} onProfile={()=>router.push(destination("/profile"))} onPassport={()=>router.push(destination("/profile")+"#passport")}/></main>:pathname.startsWith("/outfitter")?<div id="forest-content" tabIndex={-1}>{children}{pathname==="/outfitter"&&<SceneBack fixed label="Ranger Station" href="/base-camp?scene=station"/>}</div>:(pathname==="/camp-circle"||pathname.startsWith("/camp-circle/"))?<div id="forest-content" tabIndex={-1}>{children}</div>:pathname==="/live"?<div id="forest-content" tabIndex={-1}>{children}</div>:<EnvironmentRoute pathname={pathname}><div className="game-route" id="forest-content" tabIndex={-1}><div className="game-reading">{pathname==="/profile"?<section aria-label="Profile and Passport" className="game-account-content">{children}</section>:children}</div><footer className="game-support"><ReviewAwareLink href="/contact">Contact</ReviewAwareLink><ReviewAwareLink href="/privacy">Privacy Policy</ReviewAwareLink><ReviewAwareLink href="/terms">Terms of Service</ReviewAwareLink><SiteMap/></footer></div></EnvironmentRoute>}
 </div>;
}
