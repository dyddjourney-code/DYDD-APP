"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./dydi-adventure.module.css";

export type ArrivalStatus = "guest" | "unverified" | "verified" | "review";
export function isLearnerArrival(status:ArrivalStatus|null) {return status==="verified"||status==="unverified";}

/** Server-verified identity, refreshed across cached layouts; review never unlocks camp. */
export function useArrivalStatus(initialStatus:ArrivalStatus|null) {
  const [status,setStatus]=useState<ArrivalStatus|null>(initialStatus);
  useEffect(()=>{
    let active=true;
    const controller=new AbortController();
    async function refresh(){
      try {
        const response=await fetch("/api/base-camp/arrival",{cache:"no-store",credentials:"same-origin",signal:controller.signal});
        if(!response.ok)throw Error("Arrival unavailable");
        const data=await response.json();
        if(!["guest","review","verified","unverified"].includes(data.status))throw Error("Unknown arrival");
        if(active)setStatus(data.status);
      } catch {if(active)setStatus(null);}
    }
    void refresh();window.addEventListener("focus",refresh);window.addEventListener("pageshow",refresh);
    return()=>{active=false;controller.abort();window.removeEventListener("focus",refresh);window.removeEventListener("pageshow",refresh);};
  },[initialStatus]);
  return status;
}

/** Existing login actions remain authoritative; this panel creates no session. */
export function BaseCampArrival({status}:{status:ArrivalStatus|null}) {
  const params=useSearchParams();
  const [hash,setHash]=useState("");
  useEffect(()=>{setHash(location.hash);},[]);
  if(isLearnerArrival(status))return null;
  const query=new URLSearchParams(params.toString());
  for(const key of ["key","review","book","lane","next"])query.delete(key);
  query.set("scene","camp");
  let next="/base-camp?"+query+hash;
  // Preserve the existing lesson/invitation return when a protected route sent
  // the visitor here; this never unlocks the scene or accepts another origin.
  const requested=params.get("next");
  if(requested?.startsWith("/")&&!requested.startsWith("//")&&!/[\\\u0000-\u001f]/.test(requested)){
    const target=new URL(requested,"https://camp.invalid");
    if(target.origin==="https://camp.invalid"&&!/^\/(?:login|auth|reset-password|base-camp)(?:\/|$)/.test(target.pathname)){
      target.searchParams.delete("review");target.searchParams.delete("key");
      next=target.pathname+target.search+(target.hash||hash);
    }
  }
  const access=(mode:string)=>`/login?${new URLSearchParams({mode,next,arrival:"base-camp"})}`;
  return <section className={styles.registrationTable} aria-labelledby="arrival-heading" data-arrival-status={status??"unavailable"}>
    <h2 id="arrival-heading">Welcome to Discover Your Divine Design.</h2>
    <p>We're excited to help you explore.</p>
    <p>Please sign in or register for a new account.</p>
    <div className={styles.tableActions}>
      <Link prefetch={false} href={access("signin")}>Sign in</Link>
      <Link prefetch={false} href={access("signup")}>Register</Link>
    </div>
  </section>;
}
