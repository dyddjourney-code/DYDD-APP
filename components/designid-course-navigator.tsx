"use client";
import { useFieldNotesCourseReturn, fieldNotesClassroomLesson } from "./use-field-notes-course-return";
import { ReviewAwareLink } from "./review-aware-link";
import { useAnonymousCourseReview } from "./anonymous-course-review";
import { TrailScenePan } from "./trail-scene-pan";
import { TrailContourMap } from "./trail-contour-map";
import { useTrailLearnerName } from "@/components/trail-classroom-welcome";
import styles from "./designid-river-scenes.module.css";
import { TrailClassroomWelcome } from "@/components/trail-classroom-welcome";
import { LessonPacing } from "@/components/course-trail-navigation";
import { useCourseProgress, CourseCompletionControls } from "@/components/course-progress";
import { DesignIdAuthoredBody } from "@/components/designid-authored-body";
import { DesignIdWelcomeBody } from "@/components/designid-welcome-body";
import type { ReflectionQuestion } from "@/lib/reflections/catalog";
import {
  useReflectionPosition,
  ReflectionAnswer,
} from "@/components/reflection-session";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CompanionMoment } from "@/lib/courses/companion-moments";
import { CompanionAudioCard } from "@/components/companion-audio-card";


/** Nine arrivals, never a replacement curriculum: all thirteen stable lessons remain. */
export const designIdRiverStops = [
  { id: "classroom", title: "Welcome to DesignID", image: "/brand/trail-world/classroom.webp", alt: "A clear, welcoming Discovery Classroom with an empty learner desk and no instructor", elevation: 600, lessons: ["welcome-to-designid"] },
  { id: "launch", title: "The river launch", image: "/brand/designid-river/launch.webp", alt: "Yellow rafts, paddles, helmets and life vests prepared beside the turquoise jungle river", elevation: 400, lessons: ["biblical-foundation", "saved-by-grace", "on-purpose-for-purpose"] },
  { id: "overview", title: "What’s in the report", image: "/brand/designid-river/overview.webp", alt: "A representative report cover rests on a raft seat on calm water between jungle and mountains", elevation: 360, lessons: ["what-is-in-the-report"] },
  { id: "profile", title: "The first river bend", image: "/brand/designid-river/profile.webp", alt: "The raft approaches gentle category one rapids around the first bend", elevation: 320, lessons: ["your-design-profile"] },
  { id: "capacity", title: "Beneath the bridge", image: "/brand/designid-river/capacity.webp", alt: "Category two whitewater beneath the valley's timber footbridge", elevation: 250, lessons: ["reflection-capacity"] },
  { id: "integrated", title: "Calm beyond the bridge", image: "/brand/designid-river/integrated.webp", alt: "Quiet river with the bridge and its rapids now behind the raft", elevation: 230, lessons: ["integrative-reflections"] },
  { id: "learning", title: "Beside Camp Circles", image: "/brand/designid-river/learning.webp", alt: "Side view of a raft beneath Camp Circles on the higher jungle bank", elevation: 200, lessons: ["learning-and-contribution"] },
  { id: "shadow", title: "Through the whitewater", image: "/brand/designid-river/shadow.webp", alt: "A raft navigates technical category four whitewater over a modest river drop, not a mountain waterfall", elevation: 160, lessons: ["shadow-reflections"] },
  { id: "exit", title: "The river opens ahead", image: "/brand/designid-river/exit.webp", alt: "Calm downstream water with the distant bridge, mountains on the left and jungle on the right", elevation: 100, lessons: ["beautiful-journey", "exploring-the-dydd-ecosystem", "call-to-arms"] },
] as const;
function riverStop(slug: string) { return designIdRiverStops.find(stop => (stop.lessons as readonly string[]).includes(slug)) ?? designIdRiverStops[0]; }

type DesignIdLessonView = {
  authored?: boolean;
  bodyHtml: string;
  images: readonly { src: string; alt: string }[];
  companionMoment?: CompanionMoment;
  focus: readonly string[];
  personalizedNotes: readonly string[];
  slug: string;
  summary: string;
  title: string;
};

type DesignIdModuleView = {
  lessons: readonly DesignIdLessonView[];
  slug: string;
  title: string;
};

type DesignIdCourseNavigatorProps = {
  modules: readonly DesignIdModuleView[];
  reflectionQuestions: ReflectionQuestion[];
  reviewQuery: string;
};

type FlatDesignIdLesson = {
  lesson: DesignIdLessonView;
  lessonIndex: number;
  module: DesignIdModuleView;
  moduleIndex: number;
};

function flattenModules(modules: readonly DesignIdModuleView[]) {
  return modules.flatMap((module, moduleIndex) =>
    module.lessons.map((lesson, lessonIndex) => ({
      lesson,
      lessonIndex,
      module,
      moduleIndex,
    })),
  );
}

function withReview(path: string, reviewQuery: string) {
  return `${path}${reviewQuery}`;
}

export function DesignIdCourseNavigator({
  modules,
  reflectionQuestions,
  reviewQuery,
}: DesignIdCourseNavigatorProps) {
  const [readerOpen, setReaderOpen] = useState(false);
  const [reportFocus, setReportFocus] = useState<string[]>([]);
  const mapDialog = useRef<HTMLDialogElement>(null);
  const outlineDialog = useRef<HTMLDialogElement>(null);
  const outlineOpener = useRef<HTMLButtonElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  // This is the already-personalized, authenticated source, not invented scores.
  useEffect(() => {
    const welcome = modules.flatMap(module => module.lessons).find(lesson => lesson.slug === "welcome-to-designid");
    const doc = new DOMParser().parseFromString(welcome?.bodyHtml ?? "", "text/html");
    setReportFocus(Array.from(doc.querySelectorAll(".designid-welcome-snapshot dl > div"))
      .map(row => `${row.querySelector("dt")?.textContent ?? ""}: ${row.querySelector("dd")?.textContent ?? ""}`)
      .filter(text => !/not available|{{|pending/i.test(text)));
  }, [modules]);
  const displayName = useTrailLearnerName();
  const anonymousReview=useAnonymousCourseReview();
  const flatLessons = useMemo(() => flattenModules(modules), [modules]);
  const savedPosition = useReflectionPosition();
  const checklistSlugs = useMemo(() => flatLessons.map(item => item.lesson.slug), [flatLessons]);
  const checklist = useCourseProgress("designid-foundations", checklistSlugs);
  useEffect(() => {
    if (!savedPosition.roundId) return;
    const requested = fieldNotesClassroomLesson(flatLessons[0]?.lesson.slug, new URLSearchParams(window.location.search).get("lesson") ?? savedPosition.lessonSlug);
    const match =
      flatLessons.find((item) => item.lesson.slug === requested) ??
      flatLessons[0];
    if (match) {
      setActiveSlug(match.lesson.slug);
      setOpenModules([match.module.slug]);
    }
  }, [savedPosition.roundId]);
  const [activeSlug, setActiveSlug] = useState(
    flatLessons[0]?.lesson.slug ?? "",
  );
  useEffect(() => {
    try {
      const saved = fieldNotesClassroomLesson(flatLessons[0]?.lesson.slug, new URLSearchParams(window.location.search).get("lesson") ?? (anonymousReview ? null : localStorage.getItem("dydd-course-designid-foundations")));
      const match = flatLessons.find((item) => item.lesson.slug === saved);
      if (match) {
        setActiveSlug(match.lesson.slug);
        setOpenModules([match.module.slug]);
      }
      if (!match && flatLessons[0])
        if (!anonymousReview) localStorage.setItem(
          "dydd-course-designid-foundations",
          flatLessons[0].lesson.slug,
        );
    } catch {}
  }, [flatLessons]);
  const [savingReflection, setSavingReflection] = useState(false);
  const saveReflection = async () => {
    if (!savedPosition.flush || savingReflection) return;
    setSavingReflection(true);
    try { await savedPosition.flush(); } finally { setSavingReflection(false); }
  };
  const [openModules, setOpenModules] = useState<string[]>(modules[0] ? [modules[0].slug] : []);
  const activeLessonRef = useRef<HTMLElement | null>(null);
  const activeIndex = Math.max(
    0,
    flatLessons.findIndex((item) => item.lesson.slug === (checklist.canVisit(activeSlug) ? activeSlug : checklistSlugs.find(slug => !checklist.done(slug)) ?? checklistSlugs[0])),
  );
  const active = flatLessons[activeIndex] ?? flatLessons[0];
  const previous = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const next =
    activeIndex < flatLessons.length - 1 ? flatLessons[activeIndex + 1] : null;
  const progress = checklist.percent;
  useFieldNotesCourseReturn(Boolean(checklist.state),()=>{setActiveSlug(flatLessons[0]?.lesson.slug??"");setReaderOpen(false);mapDialog.current?.showModal();});
  const stop = riverStop(active?.lesson.slug ?? "");

  if (!active) {
    return null;
  }

  const setLesson = async (item: FlatDesignIdLesson, completedAdvance = false, openAtStop = false, holdArrival = false) => {
    if (!completedAdvance && !checklist.canVisit(item.lesson.slug)) return;
    if (savedPosition.flush && !await savedPosition.flush()) return;
    const changesScene = riverStop(item.lesson.slug).id !== stop.id;
    setReaderOpen(!holdArrival && (openAtStop || (!changesScene && readerOpen)));
    mapDialog.current?.close();
    outlineDialog.current?.close();
    setActiveSlug(item.lesson.slug);
    savedPosition.recordPosition?.(item.lesson.slug);
    try {
      if (!anonymousReview) localStorage.setItem(
        "dydd-course-designid-foundations",
        item.lesson.slug,
      );
    } catch {}
    setOpenModules((current) =>
      current.includes(item.module.slug)
        ? current
        : [...current, item.module.slug],
    );
    window.setTimeout(() => {
      if (!holdArrival && (openAtStop || (!changesScene && readerOpen))) {
        // Keep the held scene visible above the mobile paper on entry. The
        // course scroller, not the fixed artwork, owns subsequent lesson scroll.
        activeLessonRef.current?.closest<HTMLElement>("[data-designid-stop]")?.scrollTo({ top: 0, behavior: "instant" });
        activeLessonRef.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
      } else continueButton.current?.focus({ preventScroll: true });
    }, 0);
  };

  const toggleModule = (moduleSlug: string) => {
    setOpenModules((current) =>
      current.includes(moduleSlug)
        ? current.filter((slug) => slug !== moduleSlug)
        : [...current, moduleSlug],
    );
  };

  const closeReader = async () => {
    if (savedPosition.flush && !await savedPosition.flush()) return;
    setReaderOpen(false);
    window.setTimeout(() => continueButton.current?.focus({ preventScroll: true }), 0);
  };
  const openReader = () => { void setLesson(active, false, true); };
  const reportHref = "/courses/report/designid";

  return (
    <section
      className={`${styles.course} journey-course-walkthrough designid-course-walkthrough ${active.lesson.slug === "welcome-to-designid" || active.lesson.authored ? "designid-welcome-walkthrough" : ""}`}
      aria-label="DesignID course walkthrough"
      data-designid-stop={stop.id}
      data-reader-open={readerOpen}
    >
      {stop.id !== "classroom" && <TrailScenePan ratio={1.5} source={stop.image} enabled={!readerOpen} />}
      <div className={styles.world}>
        <div className={styles.imagePlane} key={stop.id}>
          <picture>{stop.id === "classroom" ? <source media="(max-width:600px)" srcSet="/brand/trail-world/classroom-mobile.webp" /> : null}<img className={styles.sceneImage} src={stop.image} alt="" fetchPriority="high" /></picture>
          {stop.id === "overview" && <svg className={styles.reportCover} viewBox="0 0 1200 800" aria-label="DesignID Field Notes report book">
            <a href={reportHref} className={styles.reportBookLink} aria-label="Open my saved DesignID report">
              <g transform="matrix(.30 -.08 .12 .19 49 652)">
                <rect x="0" y="0" width="400" height="490" rx="8" fill="#234033" />
                <path d="M16 12v466" stroke="#142a21" strokeWidth="12" />
                <rect x="28" y="20" width="352" height="450" rx="3" fill="none" stroke="#b89f68" strokeWidth="2" />
                <text x="205" y="82" textAnchor="middle" fill="#e0ca91" fontSize="20" letterSpacing="3" fontFamily="Georgia">DYDD</text>
                <image href="/brand/designid-logo.webp" x="68" y="123" width="270" height="125" preserveAspectRatio="xMidYMid meet" />
                <text x="205" y="302" textAnchor="middle" fill="#f0ddb0" fontSize="38" fontFamily="Georgia">FIELD NOTES</text>
                <path d="M82 327h246" stroke="#b89f68" />
                <text x="205" y="370" textAnchor="middle" fill="#e1d3b2" fontSize="20" fontFamily="Georgia">{displayName?.split(/\s+/)[0] || "Your personal field report"}</text>
                <text x="205" y="432" textAnchor="middle" fill="#c7ba97" fontSize="16" letterSpacing="2" fontFamily="Georgia">IDENTITY · PURPOSE</text>
              </g>
            </a>
          </svg>}
          {stop.id === "classroom" && <TrailClassroomWelcome trail="DesignID" />}
          {stop.id !== "classroom" && <div className={styles.waterMask} data-water={stop.id}><div className={styles.waterFlow} /><div className={styles.foam} /></div>}
        </div>
      </div>
      <ReviewAwareLink className={styles.back} href="/base-camp?scene=classroom" aria-label="Back to Discovery Center">←</ReviewAwareLink>
      {<button className={styles.mapButton} type="button" disabled={!checklist.state || checklist.busy} aria-haspopup="dialog" aria-controls="designid-river-map" onClick={() => mapDialog.current?.showModal()}>Map</button>}
      {!readerOpen && <section className={styles.arrival} aria-label={stop.title} aria-description={stop.alt}>
        <button ref={continueButton} className={`${styles.continueButton} ${stop.id === "classroom" ? "discovery-classroom-continue" : ""}`} type="button" disabled={!checklist.state || checklist.busy || !checklist.canVisit(active.lesson.slug)} onClick={openReader}>Continue with {stop.id === "launch" || stop.id === "exit" ? active.module.title.replace(/^Module\s+\d+:\s*/i, "") : flatLessons.find(item => item.lesson.slug === stop.lessons[0])?.lesson.title}</button>
        {!checklist.state && <span role="status">{checklist.error || "Loading your saved trail…"}</span>}
        {checklist.error && <button type="button" onClick={() => void checklist.reload()}>Retry loading trail</button>}
      </section>}
      <dialog ref={mapDialog} id="designid-river-map" className={styles.mapDialog} aria-labelledby="designid-map-title" onClick={event => { if (event.target === event.currentTarget) mapDialog.current?.close(); }}>
        <header className={styles.mapHeading}><h2 id="designid-map-title">Your DesignID river trail</h2><button type="button" aria-label="Close map" onClick={() => mapDialog.current?.close()}>×</button></header>
        <p>Your trail {activeIndex + 1}/{flatLessons.length} · {checklistSlugs.filter(slug => checklist.done(slug)).length} completed</p>
        <div className={styles.progress} role="progressbar" aria-label="Saved lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
        <section className={styles.results} aria-label="Your connected DesignID results">
          <strong>{reportFocus.length ? "Assessment completed · results connected" : "Your DesignID results"}</strong>
          {reportFocus.length ? reportFocus.map(item => <p key={item}>{item}</p>) : <p>Open your Field Kit to view your saved results. No report values are assumed here.</p>}
          <a href={reportHref}>Open my report</a>
        </section>
        <TrailContourMap trail="designid" activeModule={active.moduleIndex} modules={modules.map(module => ({title:module.title,completed:module.lessons.every(lesson=>checklist.done(lesson.slug)),stopIndex:designIdRiverStops.findIndex(scene => scene.lessons.some(slug => module.lessons.some(lesson => lesson.slug === slug))),available:module.lessons.some(lesson => checklist.canVisit(lesson.slug)) && !checklist.busy}))} onSelect={index => {
          const first=flatLessons.find(item => item.module.slug === modules[index]?.slug && checklist.canVisit(item.lesson.slug));
          if(first) void setLesson(first,false,false,true);
        }} />
        <ol className={styles.stopList} aria-label="Course modules">{modules.map((module, index) => {
          const first = flatLessons.find(item => item.module.slug === module.slug && checklist.canVisit(item.lesson.slug));
          const done = module.lessons.every(lesson => checklist.done(lesson.slug));
          const available = Boolean(first);
          const status = !checklist.state ? checklist.error ? "Unavailable" : "Loading" : done ? "Completed" : available ? checklist.state.reviewAllLessons ? "Review" : "Ready" : "Locked";
          return <li key={module.slug}><button type="button" aria-current={index === active.moduleIndex ? "step" : undefined} disabled={!available || checklist.busy} onClick={() => { if (first) { void setLesson(first, false, false, true); } }}><span>{module.title}</span><small>{status} · {module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}</small></button></li>;
        })}</ol>


      </dialog>

      <dialog ref={outlineDialog} className={`${styles.mapDialog} ${styles.outlineDialog}`} aria-label="Course Outline" onClose={() => outlineOpener.current?.focus()} onClick={event => { if (event.target === event.currentTarget) outlineDialog.current?.close(); }}>
        <header className={styles.mapHeading}><h2>Course Outline</h2><button type="button" aria-label="Close Course Outline" onClick={() => outlineDialog.current?.close()}>×</button></header>
      <aside className="journey-course-index designid-course-index">
        <div className="journey-course-index-heading">
          <p className="section-label">Course Outline</p>
          <h2>Choose a module and lesson.</h2>
        </div>
        <div
          className="journey-course-progress"
          aria-label="Current lesson progress"
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="journey-course-progress-label">
          Lesson {activeIndex + 1} of {flatLessons.length} · {checklist.state?.completed.length ?? 0} completed
        </p>

        <div className="journey-module-accordion">
          {modules.map((module, moduleIndex) => {
            const moduleActive = module.slug === active.module.slug;
            const moduleOpen = openModules.includes(module.slug);

            return (
              <section
                className={`${moduleOpen ? "open" : ""} ${moduleActive ? "current" : ""}`}
                key={module.slug}
              >
                <button
                  className="journey-module-toggle"
                  aria-expanded={moduleOpen}
                  onClick={() => toggleModule(module.slug)}
                  type="button"
                >
                  <span>{String(moduleIndex + 1).padStart(2, "0")}</span>
                  <strong>
                    {module.title.replace(/^Module\s+\d+:\s*/i, "")}
                  </strong>
                  <small>{module.lessons.length} lessons</small>
                </button>
                {moduleOpen ? (
                  <div className="journey-section-accordion designid-lesson-accordion">
                    <ol>
                      {module.lessons.map((lesson, lessonIndex) => {
                        const flatLesson = flatLessons.find(
                          (item) => item.lesson.slug === lesson.slug,
                        );

                        return (
                          <li key={lesson.slug}>
                            <button
                              className={
                                lesson.slug === active.lesson.slug
                                  ? "active"
                                  : ""
                              }
                              disabled={!checklist.canVisit(lesson.slug) || checklist.busy}
                              onClick={() =>
                                flatLesson ? setLesson(flatLesson) : undefined
                              }
                              type="button"
                            >
                              <span className="designid">
                                Lesson {lessonIndex + 1}
                              </span>
                              <strong>{lesson.title}</strong><small className="lesson-checklist-status">{checklist.done(lesson.slug) ? "Completed" : checklist.canVisit(lesson.slug) ? "Ready to explore" : "Complete earlier lessons"}</small>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </aside>
      </dialog>

      {readerOpen && <button type="button" className={styles.closeReader} onClick={() => void closeReader()}>Close lesson</button>}

      {readerOpen && <div className={styles.readerProgress}><strong>Your trail {activeIndex + 1}/{flatLessons.length}</strong><span>{checklistSlugs.filter(slug=>checklist.done(slug)).length} lessons completed</span><button ref={outlineOpener} className={styles.outlineButton} type="button" disabled={!checklist.state || checklist.busy} aria-haspopup="dialog" onClick={() => outlineDialog.current?.showModal()}>Course Outline</button><div role="progressbar" aria-label="Saved DesignID lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{width:`${progress}%`}} /></div></div>}
      {readerOpen && <article
        className={`journey-active-lesson designid designid-active-lesson ${active.lesson.slug === "welcome-to-designid" ? "designid-welcome-lesson" : ""}`}
        ref={activeLessonRef}
      >
        <header>
          <div>
            <p className="section-label">
              Module {active.moduleIndex + 1} / Lesson {active.lessonIndex + 1}
            </p>
            <h2 tabIndex={-1}>{active.lesson.title}</h2>

          </div>
          <div className="journey-active-meta">
            <span>DesignID</span>
            <span>{active.lesson.slug === "welcome-to-designid" ? `Module ${active.moduleIndex + 1}` : active.module.title}</span>
            {active.lesson.slug === "welcome-to-designid" ? <><span>Welcome</span><span>3–5 minutes</span></> : null}
          </div>
        </header>

        {active.lesson.slug !== "welcome-to-designid" ? <section
          className="journey-active-section-marker"
          aria-label="Current module"
        >
          <span>{active.module.title}</span>

        </section> : null}

        <LessonPacing lessonKey={active.lesson.slug} hasAudio={Boolean(active.lesson.companionMoment)} />

        <div className="journey-active-body has-care">
          <section className="journey-teaching-card designid-teaching-card">
            <p className="section-label">Lesson focus</p>
            <div className="journey-active-focus" aria-label="Lesson focus">
              {active.lesson.focus.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            <CompanionAudioCard moment={active.lesson.companionMoment} />

            {active.lesson.slug === "welcome-to-designid" ? <DesignIdWelcomeBody bodyHtml={active.lesson.bodyHtml} image={active.lesson.images[0]} /> : active.lesson.authored ? <DesignIdAuthoredBody bodyHtml={active.lesson.bodyHtml} images={active.lesson.images} compactIntro={active.lesson.slug === "your-design-profile"} capacityIntro={active.lesson.slug === "reflection-capacity"} /> : <div className="assessment-lesson-content designid-lesson-content with-image">
              <aside className="designid-lesson-artwork" aria-label="Lesson artwork">
                {active.lesson.images.map((image) => (
                  <figure className="assessment-lesson-image contain" key={image.src}>
                    <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${image.alt} full size`}>
                      <img src={image.src} alt={image.alt} loading="lazy" />
                    </a>
                    <figcaption><span>Open image full size</span></figcaption>
                  </figure>
                ))}
              </aside>
              <section className="lesson-source readable-lesson-body designid-clean-lesson" aria-label="Lesson body">
                <h3 className="lesson-body-subheading">{active.lesson.title}</h3>
                <div className="designid-semantic-body" dangerouslySetInnerHTML={{ __html: active.lesson.bodyHtml }} />
              </section>
            </div>}
            {active.lesson.slug !== "welcome-to-designid" && !active.lesson.authored ? <details className="designid-report-connection">
              <summary>Connect this lesson to your report</summary>
              <ul>{active.lesson.personalizedNotes.map((item) => <li key={item}>{item}</li>)}</ul>
            </details> : null}
            {reflectionQuestions.some(q => q.lessonSlug === active.lesson.slug) ? <section className="designid-lesson-reflections" aria-label="Lesson reflections">
              <p className="section-label">Reflect and apply</p>
              {anonymousReview ? <p>Course review · Try the reflections on this page. Nothing is saved; leaving or reloading clears your writing.</p> : <p>Use Save reflection to save without leaving. Complete &amp; Next also saves your reflections before opening the next lesson. If saving fails, you stay here and can retry. Save before closing or reloading.</p>}

            {reflectionQuestions
              .filter((q) => q.lessonSlug === active.lesson.slug)
              .map((q, index) => (
                <ReflectionAnswer key={q.id} questionId={q.id} entryPoint={index === 0} />
              ))}
              {!anonymousReview && savedPosition.roundId && savedPosition.flush ? <button className="button secondary designid-save-reflection" type="button" disabled={savingReflection} onClick={() => void saveReflection()}>{savingReflection ? "Saving…" : "Save reflection"}</button> : null}
            </section> : null}
          </section>
        </div>

        <footer className="journey-active-pagination">
          {previous ? (
            <button onClick={() => setLesson(previous)} type="button">
              Previous: {previous.lesson.title}
            </button>
          ) : (
            <span>First lesson</span>
          )}
          <CourseCompletionControls progress={checklist} lessonSlug={active.lesson.slug} nextTitle={next?.lesson.title} onNext={next ? () => { void setLesson(next, true); } : undefined} flush={savedPosition.flush} completionHref="/base-camp?scene=station" />

        </footer>
      </article>}
    </section>
  );
}
