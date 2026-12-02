"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./dydi-adventure.module.css";

export type ArrivalStatus = "guest" | "unverified" | "verified" | "review";

/** Presentation only. Login retains the existing actions and return-path policy. */
export function BaseCampArrival({status:initialStatus}:{status:ArrivalStatus|null}) {
  const [status,setStatus] = useState<ArrivalStatus|null>(initialStatus);
  const [checked,setChecked] = useState(false);
  useEffect(()=>{
    let active = true;
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/base-camp/arrival", {cache:"no-store",credentials:"same-origin",signal:controller.signal});
        if (!response.ok) throw Error("Arrival status unavailable");
        const data = await response.json();
        if (!["guest","review","verified","unverified"].includes(data.status)) throw Error("Unknown arrival status");
        if(active){setStatus(data.status);setChecked(true);}
      } catch {if(active){setStatus(null);setChecked(true);}}
    }
    void refresh();
    window.addEventListener("focus",refresh);
    return ()=>{active=false;controller.abort();window.removeEventListener("focus",refresh);};
  },[]);
  if (!checked || !status) return <section className={styles.registrationTable} aria-label="Base Camp arrival" data-arrival-status={checked?"unavailable":"checking"}><p role="status">{checked?"We couldn’t check your account status. Refresh to try again, or use the main navigation to continue.":"Checking your camp arrival…"}</p></section>;
  // Deliberately do not carry sandbox review credentials into a learner login.
  const returnTo = new URL(window.location.href);
  returnTo.pathname = "/base-camp";
  returnTo.searchParams.delete("key");
  returnTo.searchParams.delete("review");
  returnTo.searchParams.delete("book");
  returnTo.searchParams.set("scene","camp");
  const next = returnTo.pathname + returnTo.search + returnTo.hash;
  const access = (mode:string) => `/login?${new URLSearchParams({mode,next,arrival:"base-camp"})}`;
  return <section className={styles.registrationTable} aria-labelledby="arrival-heading" data-arrival-status={status}>
    <p className={styles.tableLabel}>{status==="review"?"Sandbox review · not signed in":status==="verified"?"Signed in · email confirmed":status==="unverified"?"Signed in · email not confirmed":"Base Camp registration"}</p>
    <h2 id="arrival-heading">{status==="verified"?"Welcome back to camp.":status==="review"?"Explore Base Camp.":status==="unverified"?"Finish confirming your email.":"Your journey starts here."}</h2>
    <p>{status==="verified"?"Your account is ready. Enter the Ranger Station to explore, or visit Profile for your personal details and Passport.":status==="review"?"You’re exploring the established sandbox review, not a learner account. Sign in to use your own account.":status==="unverified"?"Your account exists, but your email is not yet confirmed. If you received a confirmation link, open it to finish. You don’t need to register again.":"Register once to keep your journey, reflections and reports connected. Already registered? Sign in to return."}</p>
    <div className={styles.tableActions}>
      {(status==="guest"||status==="review")&&<><Link prefetch={false} href={access("signup")}>Register</Link><Link prefetch={false} href={access("signin")}>Sign in</Link></>}
      {status==="unverified"&&<><Link prefetch={false} href={access("signin")}>Return to sign in</Link><Link prefetch={false} href="/contact">Need help?</Link></>}
    </div>
  </section>;
}
