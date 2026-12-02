"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { trailDefinitions } from "@/lib/trails/catalog";
import dynamic from "next/dynamic";
import { ReviewAwareLink } from "@/components/review-aware-link";
import styles from "./course-book.module.css";

const TrailDetails = dynamic(() => import("@/components/trail-details").then(module => module.TrailDetails), {
  loading: () => <p role="status">Loading trail guide…</p>,
});

export type CourseBookSummary = { slug: string; title: string; description: string; hrefBase: string; logo: string };

// Presentation only: this order does not alter the course catalog or access rules.
const visibleTrailOrder = ["discover-your-divine-design", "designid-foundations", "spiritual-gifts-service", "fruitlife-360-formation", "designpd-alignment"] as const;

export function CourseBook({ onClose, courses: availableCourses }: { onClose: () => void; courses: readonly CourseBookSummary[] }) {
  const courses = visibleTrailOrder.flatMap(slug => {
    const course = availableCourses.find(item => item.slug === slug);
    return course ? [course] : [];
  });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onCloseRef = useRef(onClose);
  const backdropPress = useRef(false);
  const [selected, setSelected] = useState(0);
  const [turn, setTurn] = useState<{ from: number; to: number; serial: number } | null>(null);
  const turnSerial = useRef(0);

  // A decorative leaf turns over the real, immediately available destination.
  // It never owns links, focus, or a second copy of the accessible panel.
  useEffect(() => {
    if (!turn) return;
    const timer = window.setTimeout(() => setTurn(null), 940);
    return () => window.clearTimeout(timer);
  }, [turn]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const freeze = () => { if (preference.matches) setTurn(null); };
    preference.addEventListener("change", freeze);
    return () => preference.removeEventListener("change", freeze);
  }, []);

  function turnTo(next: number) {
    if (next === selected || next < 0 || next >= courses.length) return;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || dialogRef.current?.closest('[data-motion="reduced"]');
    setTurn(quiet ? null : { from: selected, to: next, serial: ++turnSerial.current });
    setSelected(next);
  }
  const id = useId();
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const before=document.body.style.overflow;document.body.style.overflow="hidden";
    const trap=(event: globalThis.KeyboardEvent)=>{
      if(event.key!=="Tab" || (event.target as HTMLElement).closest("dialog") !== dialog)return;
      const items=[...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]')].filter(e=>e.getClientRects().length>0);
      const first=items[0],last=items.at(-1),active=document.activeElement;
      if(!dialog.contains(active)||(event.shiftKey&&active===first)||(!event.shiftKey&&active===last)){
        event.preventDefault();(event.shiftKey?last:first)?.focus();
      }
    };
    dialog.addEventListener("keydown",trap);
    return () => {
      dialog.removeEventListener("keydown",trap);document.body.style.overflow=before;if (dialog.open) dialog.close();
      // Browser Back can unmount the book while its canonical guide is open.
      // Nested effect cleanup runs after this owner; restore its lock only once
      // every descendant has settled, without unlocking another live modal.
      queueMicrotask(()=>{if(!document.querySelector("dialog[open]"))document.body.style.overflow=before;});
    };
  }, []);

  function closeBook() {
    dialogRef.current?.close();
    onCloseRef.current();
  }

  function selectTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % courses.length; break;
      case "ArrowLeft": next = (index - 1 + courses.length) % courses.length; break;
      case "Home": next = 0; break;
      case "End": next = courses.length - 1; break;
      default: return;
    }
    event.preventDefault();
    turnTo(next);
    tabRefs.current[next]?.focus();
  }

  function isExterior(event: { clientX: number; clientY: number }) {
    const bounds = dialogRef.current?.getBoundingClientRect();
    return Boolean(bounds && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom));
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      data-course-book=""
      onCancel={(event) => { if (event.target !== event.currentTarget) return; event.preventDefault(); closeBook(); }}
      onPointerDown={(event) => { backdropPress.current = event.target === event.currentTarget && isExterior(event); }}
      onClick={(event) => {
        if (event.target === event.currentTarget && backdropPress.current && isExterior(event)) closeBook();
        backdropPress.current = false;
      }}
    >
      <header className={styles.header}>
        <div>
          <p className={styles.imprint}>Discovery Center · Field Library</p>
          <nav className={styles.locationLinks} aria-label="Return to camp">
          <ReviewAwareLink href="/base-camp?scene=camp" onClick={event=>{event.preventDefault();const url=new URL(location.href);url.pathname="/base-camp";url.searchParams.set("scene","camp");url.searchParams.delete("book");location.assign(url.pathname+url.search+url.hash);}}>Base Camp</ReviewAwareLink>
          <ReviewAwareLink href="/base-camp?scene=station" onClick={event=>{event.preventDefault();const url=new URL(location.href);url.pathname="/base-camp";url.searchParams.set("scene","station");url.searchParams.delete("book");location.assign(url.pathname+url.search+url.hash);}}>Ranger Station</ReviewAwareLink>
          </nav>
          <h2 id={`${id}-title`}>Explore trails</h2>
          <p className={styles.subtitle}>Trails book</p>
          <p id={`${id}-description`} className={styles.srOnly}>Use the trail tabs to turn pages. Review each trail’s access, difficulty, and guide before following its course or assessment.</p>
        </div>
        <button type="button" className={styles.close} onClick={closeBook} aria-label="Close trails book and return to Discovery Center" autoFocus>
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className={styles.tabs} role="tablist" aria-label="Trails">
        {courses.map((course, index) => (
          <button
            key={course.slug}
            ref={(node) => { tabRefs.current[index] = node; }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            className={styles.tab}
            data-course-tab={course.slug}
            onClick={() => turnTo(index)}
            onKeyDown={(event) => selectTab(event, index)}
          >
            <span className={styles.tabNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            {course.title}
          </button>
        ))}
      </div>
      <div className={styles.bookBody} data-page-direction={turn ? (turn.to > turn.from ? "forward" : "backward") : "rest"}>
      <span className={styles.binding} aria-hidden="true" />
      {courses.map((course, index) => {
        const trail = trailDefinitions.find((item) => item.courseSlug === course.slug);
        const journey = course.slug === "discover-your-divine-design";
        return (
          <section
            key={course.slug}
            id={`${id}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            tabIndex={0}
            hidden={selected !== index}
            className={styles.spread}
          >
            <div className={styles.leftPage}>
              <p className={styles.eyebrow}>Trail {String(index + 1).padStart(2, "0")}</p>
              <img className={styles.logo} src={course.logo} alt="" width={240} height={128} />
              <h3>{course.title}</h3>
              <p className={styles.description}>{course.description}</p>
              <div className={styles.permit}>
                <p className={styles.eyebrow}>Permit &amp; access</p>
                <p>{journey ? "The Journey is included in your app access. Optional assessment expansions are separate; DesignPD is not required to begin."
                  : trail?.id === "designpd" ? "$15 optional expansion after DesignID. The unlocked DesignPD report includes access to its connected course. Checkout is currently coming soon for new purchases; already-unlocked reports retain course access."
                  : trail?.id === "fruitlife-360" ? "The Fruitful Life 360 assessment and connected course are included in your monthly subscription."
                  : "Assessment and connected course are included in your app access."}</p>
                <p className={styles.prerequisite}>{trail?.prerequisite ?? "No assessment needed to begin. Explore the connected assessments as you go."}</p>
              </div>
              <span className={styles.pageNumber} aria-hidden="true">{String(index * 2 + 1).padStart(2, "0")}</span>
            </div>
            <div className={styles.rightPage}>
              <p className={styles.eyebrow}>Your trail guide</p>
              <h4>Know the trail</h4>
              <div className={styles.difficulty}>
                <span className={styles.difficultyMarker} data-rating={trail?.rating ?? "Challenging"} aria-hidden="true" />
                <div><span className={styles.factLabel}>Trail commitment</span><strong>{trail?.rating ?? "Challenging"}</strong>
                <p>{trail?.ratingNote ?? "A deeper commitment to discovery, reflection, and faithful action—one step at a time."}</p></div>
              </div>
              <dl className={styles.facts}>
                <div><dt>Terrain</dt><dd>{trail?.terrain ?? "Guided teaching, personal reflection, and everyday application"}</dd></div>
                <div><dt>Gear to bring</dt><dd>{trail?.gear ?? "Discover Your Divine Design book and a place to reflect"}</dd></div>
                <div><dt>Best for</dt><dd>{trail?.bestFor ?? "Anyone seeking clarity about their God-given design and purpose"}</dd></div>
              </dl>
              <div className={styles.furtherExploration}>
                <p className={styles.eyebrow}>Further exploration</p>
                {selected === index ? <TrailDetails trailId={trail?.id ?? "journey"} /> : null}
              </div>
              <div className={styles.actions}>
                <ReviewAwareLink className={styles.primaryLink} data-course-link={course.slug} href={journey ? "/journey" : course.hrefBase}>
                  {journey ? "Open the Journey" : "Open the course"}<span aria-hidden="true"> →</span>
                </ReviewAwareLink>
                {trail ? <ReviewAwareLink className={styles.textLink} data-course-link={`${course.slug}-assessment`} href={trail.assessmentHref}>Open {trail.name} {trail.id === "designpd" ? "report" : "assessment"}<span aria-hidden="true"> →</span></ReviewAwareLink> : null}
                <ReviewAwareLink className={styles.textLink} data-course-link={`${course.slug}-trailheads`} href={trail ? `/trailheads#${trail.id}` : "/trailheads"}>View Trailheads<span aria-hidden="true"> →</span></ReviewAwareLink>
              </div>
              <p className={styles.accessNote}>Course access and assessment requirements are checked on the destination page.</p>
              <span className={styles.pageNumber} aria-hidden="true">{String(index * 2 + 2).padStart(2, "0")}</span>
            </div>
          </section>
        );
      })}
      {turn && <div key={turn.serial} className={`${styles.turningLeaf} ${turn.to > turn.from ? styles.forward : styles.backward}`} aria-hidden="true" data-turning-leaf="">
        <div className={styles.leafFront}>
          <span className={styles.eyebrow}>Trail {String(turn.from + 1).padStart(2, "0")}</span>
          <img className={styles.logo} src={courses[turn.from].logo} alt="" width={240} height={128} />
          <h3>{courses[turn.from].title}</h3>
          <p>{courses[turn.from].description}</p>
          <span className={styles.leafCurl} />
        </div>
        <div className={styles.leafBack}>
          <span className={styles.eyebrow}>Trail {String(turn.to + 1).padStart(2, "0")}</span>
          <h3>{courses[turn.to].title}</h3>
          <p>{courses[turn.to].description}</p>
        </div>
      </div>}
      </div>
      <nav className={styles.pageNavigation} aria-label="Turn trails book pages">
        <button type="button" onClick={() => turnTo(selected - 1)} disabled={selected === 0}>← Previous trail</button>
        <span role="status" aria-live="polite" aria-atomic="true">Trail {selected + 1} of {courses.length}</span>
        <button type="button" onClick={() => turnTo(selected + 1)} disabled={selected === courses.length - 1}>Next trail →</button>
      </nav>
      <footer className={styles.footer}>
        <span>Discover Your Divine Design</span>
        <ReviewAwareLink href="/assessments" data-course-link="assessments">Explore assessments →</ReviewAwareLink>
      </footer>
    </dialog>
  );
}
