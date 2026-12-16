"use client";
import { useJourneyCourseReturn, JourneyCourseReturnLink } from "./use-journey-course-return";
import { useFieldNotesCourseReturn, fieldNotesClassroomLesson } from "./use-field-notes-course-return";
import { ReviewAwareLink } from "./review-aware-link";
import { SharedFieldKitScene } from "./shared-field-kit-scene";
import { TrailSceneDetails } from "@/components/trail-scene-details";
import { TrailScenePan } from "@/components/trail-scene-pan";
import { TrailClassroomWelcome, useTrailLearnerName } from "@/components/trail-classroom-welcome";
import { DesignPdScene, DesignPdTrail, DesignPdResults, DesignPdIdentityMatrix, designPdDisplayLabel, type DesignPdIdentitySnapshot, designPdStops } from "@/components/designpd-expedition";
import designPdStyles from "./designpd-expedition.module.css";
import { FruitfulLifeTrail, FruitfulLifeScene, FruitfulLifeResults, fruitfulLifeStops } from "@/components/fruitful-life-expedition";
import { useAnonymousCourseReview } from "./anonymous-course-review";
import { SpiritualGiftsTrail, SpiritualGiftsScene, SpiritualGiftsResults, spiritualGiftsStops } from "@/components/spiritual-gifts-expedition";
import { CourseTrailNavigation, LessonPacing } from "@/components/course-trail-navigation";
import { useCourseProgress, CourseCompletionControls } from "@/components/course-progress";
import {
  useReflectionPosition,
  ReflectionAnswer,
} from "@/components/reflection-session";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CourseModule } from "@/lib/courses/course-catalog";
import { CompanionAudioCard } from "@/components/companion-audio-card";

type AssessmentInsightRow = {
  label: string;
  value: string;
};

type AssessmentCourseNavigatorProps = {
  learnerName?: string;
  designPdPrototype?: boolean;
  spiritualPrototype?: boolean;
  fruitfulImmersive?: boolean;
  immersive?: boolean;
  accent: string;
  assessmentLabel: string;
  connected: boolean;
  completionHref?: string;
  courseSlug: string;
  insights: readonly AssessmentInsightRow[];
  designIdSnapshot?: DesignPdIdentitySnapshot;
  modules: readonly CourseModule[];
  reviewQuery: string;
  showPersonalization?: boolean;
  showStandaloneLessonLink?: boolean;
};

type FlatLesson = {
  lesson: CourseModule["lessons"][number];
  lessonIndex: number;
  module: CourseModule;
  moduleIndex: number;
};

function flattenModules(modules: readonly CourseModule[]) {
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

function renderLessonBodyBlock(
  block: CourseModule["lessons"][number]["body"][number],
) {
  if (typeof block === "string") {
    return <p key={block}>{block}</p>;
  }

  if (block.kind === "scripture") {
    const lines = Array.isArray(block.text) ? block.text : [block.text];
    return (
      <blockquote className="lesson-scripture-callout" key={lines.join("|")}>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </blockquote>
    );
  }

  if (block.kind === "image") {
    return (
      <figure
        className={`lesson-body-image${block.fit === "contain" ? " contain" : ""}`}
        key={block.src}
      >
        <img src={block.src} alt={block.alt} loading="lazy" />
      </figure>
    );
  }

  if (block.kind === "list") {
    return (
      <ul className="lesson-body-list" key={block.items.join("|")}>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  return (
    <h3 className="lesson-body-subheading" key={block.text}>
      {block.text}
    </h3>
  );
}

export function AssessmentCourseNavigator({
  learnerName,
  designPdPrototype = false,
  spiritualPrototype = false,
  fruitfulImmersive = false,
  immersive = true,
  accent,
  assessmentLabel,
  connected,
  completionHref,
  courseSlug,
  insights,
  designIdSnapshot,
  modules,
  reviewQuery,
  showPersonalization = true,
  showStandaloneLessonLink = true,
}: AssessmentCourseNavigatorProps) {
  const displayName = useTrailLearnerName(learnerName);
  const designPdImmersive = designPdPrototype && courseSlug === "designpd-alignment";
  const sceneEnabled = spiritualPrototype || fruitfulImmersive || designPdImmersive;
  const anonymousReview=useAnonymousCourseReview();
  const Scene = designPdImmersive ? DesignPdScene : fruitfulImmersive ? FruitfulLifeScene : SpiritualGiftsScene;
  const Trail = designPdImmersive ? DesignPdTrail : fruitfulImmersive ? FruitfulLifeTrail : SpiritualGiftsTrail;
  const sceneStops = designPdImmersive ? designPdStops : fruitfulImmersive ? fruitfulLifeStops : spiritualGiftsStops;
  const [sceneView, setSceneView] = useState<"arrival" | "transition" | "reader">("arrival");
  const workbookOpen = sceneView === "reader";
  const [sceneMapOpen, setSceneMapOpen] = useState(false);
  const sceneMapRef = useRef<HTMLDialogElement | null>(null);
  const sceneMapOpener = useRef<HTMLButtonElement | null>(null);
  const flatLessons = useMemo(() => flattenModules(modules), [modules]);
  const savedPosition = useReflectionPosition();
  const checklistSlugs = useMemo(() => flatLessons.map(item => item.lesson.slug), [flatLessons]);
  const checklist = useCourseProgress(courseSlug, checklistSlugs);
  const journeyReturnHref = useJourneyCourseReturn(courseSlug === "spiritual-gifts-service" ? "gifts" : null);
  const results = (compact = true) => designPdImmersive ? <DesignPdResults connected={connected} insights={insights} compact={compact} reviewQuery={reviewQuery} /> : fruitfulImmersive ? <FruitfulLifeResults connected={connected} insights={insights} compact={compact} /> : <SpiritualGiftsResults progress={checklist} compact={true} />;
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
      const saved = fieldNotesClassroomLesson(flatLessons[0]?.lesson.slug, new URLSearchParams(window.location.search).get("lesson") ?? (anonymousReview ? null : localStorage.getItem(`dydd-course-${courseSlug}`)));
      const match = flatLessons.find((item) => item.lesson.slug === saved);
      if (match) {
        setActiveSlug(match.lesson.slug);
        setOpenModules([match.module.slug]);
      }
      if (!match && flatLessons[0])
        if (!anonymousReview) localStorage.setItem(
          `dydd-course-${courseSlug}`,
          flatLessons[0].lesson.slug,
        );
    } catch {
      /* Storage is optional; learning stays available. */
    }
  }, [flatLessons, courseSlug]);
  const [openModules, setOpenModules] = useState<string[]>(modules[0] ? [modules[0].slug] : []);
  const activeLessonRef = useRef<HTMLElement | null>(null);
  const activeIndex = Math.max(
    0,
    flatLessons.findIndex((item) => item.lesson.slug === (checklist.canVisit(activeSlug) ? activeSlug : checklistSlugs.find(slug => !checklist.done(slug) && checklist.canVisit(slug)) ?? checklistSlugs[0])),
  );
  const active = flatLessons[activeIndex] ?? flatLessons[0];
  const previous = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const next =
    activeIndex < flatLessons.length - 1 ? flatLessons[activeIndex + 1] : null;
  const progress = checklist.percent;
  useFieldNotesCourseReturn(Boolean(checklist.state),()=>{setActiveSlug(flatLessons[0]?.lesson.slug??"");setSceneView("arrival");setSceneMapOpen(true);sceneMapRef.current?.showModal();});

  // Every module entry is a new place, including restored routes and boundary Next.
  // A transition only resolves to arrival: it can never open teaching automatically.
  useEffect(() => {
    if (!sceneEnabled) return;
    setSceneView("transition");
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    const timer = window.setTimeout(() => {
      setSceneView("arrival");
      window.requestAnimationFrame(() => {
        if (!document.querySelector("dialog[open]")) document.querySelector<HTMLButtonElement>(".sg-workbook-toggle")?.focus({preventScroll:true});
      });
    }, duration);
    document.querySelector(".sg-immersive-environment")?.scrollTo({top:0});
    return () => window.clearTimeout(timer);
  }, [sceneEnabled, active?.moduleIndex]);

  if (!active) {
    return null;
  }

  const returnToScene = async () => {
    if (savedPosition.flush && !await savedPosition.flush()) return false;
    setSceneView("arrival");
    window.requestAnimationFrame(() => document.querySelector(".sg-immersive-environment")?.scrollTo({top:0}));
    return true;
  };
  const setLesson = async (item: FlatLesson, completedAdvance = false) => {
    if (spiritualPrototype && checklist.state?.assessmentRequired && !checklist.state.assessmentComplete && item.moduleIndex > 0) return false;
    if (!completedAdvance && !checklist.canVisit(item.lesson.slug)) return false;
    if (savedPosition.flush && !await savedPosition.flush()) return false;
    if (sceneEnabled && item.moduleIndex !== active.moduleIndex) {
      // Enter transition atomically with the destination; never expose a transient
      // "arrival" render before the module effect has installed its hold timer.
      setSceneView("transition");
      document.querySelector(".sg-immersive-environment")?.scrollTo({top:0});
    }
    setActiveSlug(item.lesson.slug);
    savedPosition.recordPosition?.(item.lesson.slug);
    try {
      if (!anonymousReview) localStorage.setItem(`dydd-course-${courseSlug}`, item.lesson.slug);
    } catch {}
    setOpenModules((current) =>
      current.includes(item.module.slug)
        ? current
        : [...current, item.module.slug],
    );
    window.setTimeout(() => {
      activeLessonRef.current?.scrollIntoView({ block: "start" });
      if (sceneEnabled) { const heading = activeLessonRef.current?.querySelector<HTMLElement>("h2"); (activeLessonRef.current?.hidden ? document.querySelector<HTMLElement>(".sg-workbook-toggle") : heading)?.focus({ preventScroll: true }); }
    }, 0);
    return true;
  };

  const toggleModule = (moduleSlug: string) => {
    setOpenModules((current) =>
      current.includes(moduleSlug)
        ? current.filter((slug) => slug !== moduleSlug)
        : [...current, moduleSlug],
    );
  };

  // Initial book framing moves/scales the original scene and its ink together.
  // No source artwork, page angle, learner state or DesignPD presentation changes.
  const sceneCamera = fruitfulImmersive ? ([{}, {focusX:.52,focusY:.78}, {zoom:3,narrowZoom:2.1,focusX:.42,focusY:.65}, {zoom:2,narrowZoom:1.8,focusX:.46,focusY:.63}, {zoom:1.6,narrowZoom:1.25,focusX:.82,focusY:.845}][active.moduleIndex]) : spiritualPrototype ? ([{}, {focusX:.55,focusY:.78}, {focusX:.73,focusY:.745}, {focusX:.45,focusY:.68}, {focusX:.83,focusY:.57}, {}][active.moduleIndex]) : undefined;

  return (
    <section
      className={`journey-course-walkthrough assessment-course-walkthrough assessment-course-${accent}${designPdImmersive ? ` ${designPdStyles.environment}` : ""}${sceneEnabled ? ` sg-immersive-environment ${workbookOpen ? "sg-workbook-open" : "sg-arrived"}` : ""}`}
      data-scene-state={sceneEnabled ? sceneView : undefined}
      data-scene-module={sceneEnabled ? active.moduleIndex + 1 : undefined}
      aria-label={`${assessmentLabel} course walkthrough`}
    >
      {sceneEnabled ? <>
        <div key={active.moduleIndex} className="sg-scene-art" aria-hidden="true" style={{backgroundImage:`url("${sceneStops[active.moduleIndex].image}")`}} />
        {!workbookOpen && active.moduleIndex === 0 && <TrailClassroomWelcome trail={assessmentLabel} />}
        {active.moduleIndex > 0 && <TrailScenePan {...(sceneCamera ?? {})} source={sceneStops[active.moduleIndex].image} ratio={spiritualPrototype && active.moduleIndex===2 ? .75 : spiritualPrototype && active.moduleIndex===3 ? 2/3 : 1.5} enabled={!workbookOpen && sceneView === "arrival"} />}
        {spiritualPrototype && active.moduleIndex === 1 ? (!workbookOpen && sceneView === "arrival" && <SharedFieldKitScene course="gifts" learnerName={displayName}/>) : !designPdImmersive && <TrailSceneDetails trail={fruitfulImmersive ? "fruitful" : "gifts"} moduleIndex={active.moduleIndex} learnerName={displayName} moduleTitle={active.module.title} selectedLessonTitle={active.lesson.title} selectedLessonBody={active.lesson.body} hidden={workbookOpen || sceneView !== "arrival"} />}
        <div className="sg-environment-bar"><ReviewAwareLink href="/base-camp?scene=classroom" aria-label="Back to Discovery Center">←</ReviewAwareLink><button ref={sceneMapOpener} type="button" className="sg-scene-map-opener" disabled={!checklist.state || checklist.busy} aria-label="Open trail map and journal" onClick={() => { setSceneMapOpen(true); sceneMapRef.current?.showModal(); }}>Map</button></div>
        <dialog ref={sceneMapRef} className="sg-scene-map" aria-label="Trail map and journal" onClose={() => {setSceneMapOpen(false); sceneMapOpener.current?.focus();}}>
          <button type="button" className="sg-map-close" onClick={() => sceneMapRef.current?.close()}>Return to place</button>
          {sceneMapOpen && <>
            <Trail modules={modules} activeModule={active.moduleIndex} progress={checklist} onSelect={async index => {
              const module = modules[index];
              const target = flatLessons.find(item => item.module.slug === module.slug && !checklist.done(item.lesson.slug) && checklist.canVisit(item.lesson.slug)) ?? flatLessons.find(item => item.module.slug === module.slug && checklist.canVisit(item.lesson.slug));
              if (target && await setLesson(target)) { sceneMapRef.current?.close(); await returnToScene(); }
            }} />
            {results(false)}
          </>}
        </dialog>
        {/* Saved progress lives in the shared trail header; report details remain in Map. */}
        {!checklist.state && checklist.error && <div className="sg-scene-retry" role="alert"><p>{checklist.error}</p><button type="button" onClick={()=>void checklist.reload()}>Retry loading trail</button></div>}
        <Scene disabled={!checklist.state || checklist.busy} moduleTitle={active.module.title} learnerName={displayName} moduleIndex={active.moduleIndex} open={workbookOpen} onToggle={async () => {
          if (workbookOpen) { await returnToScene(); return; }
          if (!anonymousReview && spiritualPrototype && checklist.state && !checklist.state.assessmentComplete && active.moduleIndex === 0) { window.location.assign("/courses/arrival/spiritual-gifts?desk=1"); return; }
          setSceneView("reader");
          window.setTimeout(() => {
            activeLessonRef.current?.scrollIntoView({block:"start"});
            activeLessonRef.current?.querySelector<HTMLElement>("h2")?.focus({preventScroll:true});
          }, 0);
        }} />
      </> : null}
      <JourneyCourseReturnLink href={journeyReturnHref} complete={Boolean(checklist.state?.complete)} />
      <CourseTrailNavigation immersive={immersive} current={active.module.title} position={activeIndex + 1} total={flatLessons.length} completed={checklistSlugs.filter(slug => checklist.done(slug)).length}>
      <aside className="journey-course-index assessment-course-index">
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
                  <div className="journey-section-accordion assessment-lesson-accordion">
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
                              <span>{`Lesson ${lessonIndex + 1}`}</span>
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
      </CourseTrailNavigation>

      <article
        className={`journey-active-lesson assessment assessment-active-lesson assessment-active-${accent}`}
        ref={activeLessonRef}
        id={sceneEnabled ? "sg-learning-workbook" : undefined}
        hidden={sceneEnabled && !workbookOpen}
      >
        {sceneEnabled && results()}
        <header>
          <div>
            <p className="section-label">
              Module {active.moduleIndex + 1} / Lesson {active.lessonIndex + 1}
            </p>
            <h2 tabIndex={sceneEnabled ? -1 : undefined}>{active.lesson.title}</h2>
          </div>
        </header>

        <section
          className="journey-active-section-marker"
          aria-label="Current module"
        >
          <span>
            Module {active.moduleIndex + 1}:{" "}
            {active.module.title.replace(/^Module\s+\d+:\s*/i, "")}
          </span>
        </section>

        {immersive ? <LessonPacing lessonKey={active.lesson.slug} hasAudio={Boolean(active.lesson.companionMoment)} /> : null}

        <div className="journey-active-body has-care">
          <section className="journey-teaching-card assessment-teaching-card">
            <p className="section-label">Lesson focus</p>
            <div className="journey-active-focus" aria-label="Lesson focus">
              {active.lesson.focus.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            <CompanionAudioCard collapsible={false} moment={active.lesson.companionMoment} />
            {courseSlug === "designpd-alignment" &&
              (["unpacking-your-report", "planning", "deciding", "doing"].includes(active.module.slug)) ? (
              <section className="personal-walkthrough assessment-personal-walkthrough designpd-lesson-tendencies" aria-label="Your saved DesignPD tendencies">
                <p className="section-label">Your DesignPD result</p>
                <h3>{active.module.slug === "unpacking-your-report" ? "How you Plan, Decide, and Do" : `Your ${active.module.slug} tendency`}</h3>
                <dl className="lesson-insight-list designpd-tendency-list">
                  {(active.module.slug === "unpacking-your-report" ? ["Plan", "Decide", "Do"] : [active.module.slug === "planning" ? "Plan" : active.module.slug === "deciding" ? "Decide" : "Do"]).map(label => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{designPdDisplayLabel(insights.find(row => row.label === label)?.value ?? "Not available in your saved report")}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}


            {showPersonalization ? (
              <section className="personal-walkthrough assessment-personal-walkthrough">
                <p className="section-label">Assessment connection</p>
                <h3>
                  {connected
                    ? "Connected data can speak into this lesson."
                    : "Ready for connected data."}
                </h3>
                {insights.length ? (
                  <dl className="lesson-insight-list">
                    {insights.slice(0, 6).map((row) => (
                      <div key={`${row.label}-${row.value}`}>
                        <dt>{row.label}</dt>
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>
                    Once this assessment is connected, this space can carry the
                    learner's report language beside the teaching.
                  </p>
                )}
              </section>
            ) : null}

            <div
              className={
                active.lesson.slug === "different-approaches" && spiritualPrototype
                  ? "assessment-lesson-content gifts-different-approaches"
                  : active.lesson.image
                  ? "assessment-lesson-content with-image"
                  : "assessment-lesson-content"
              }
            >
              {active.lesson.image && !(spiritualPrototype && active.lesson.slug === "different-approaches") ? (
                <figure
                  className={`assessment-lesson-image${active.lesson.image.fit === "contain" ? " contain" : ""}`}
                >
                  <img
                    src={active.lesson.image.src}
                    alt={active.lesson.image.alt}
                    loading="lazy"
                  />
                  {active.lesson.image.caption?.length ? (
                    <figcaption>
                      {active.lesson.image.caption.map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </figcaption>
                  ) : null}
                </figure>
              ) : null}
              <section
                className="lesson-source readable-lesson-body"
                aria-label="Lesson body"
              >
                {spiritualPrototype && active.lesson.slug === "different-approaches" ? <>
                  <div className="gifts-approaches-intro">
                    {active.lesson.image && <figure className="assessment-lesson-image"><img src={active.lesson.image.src} alt={active.lesson.image.alt} loading="lazy"/></figure>}
                    <div><p className="section-label">{active.lesson.title}</p>{renderLessonBodyBlock(active.lesson.body[0])}</div>
                  </div>
                  <div className="gifts-ministry-expressions">
                    {renderLessonBodyBlock(active.lesson.body[1])}
                    <div>{active.lesson.body.slice(2,5).map(renderLessonBodyBlock)}</div>
                  </div>
                  {active.lesson.body.slice(5).map(renderLessonBodyBlock)}
                </> : <><p className="section-label">{active.lesson.title}</p>{active.lesson.body.map(renderLessonBodyBlock)}</>}
              </section>
            </div>

            {designPdImmersive && active.lesson.slug === "built-from-your-designid" && <DesignPdIdentityMatrix snapshot={designIdSnapshot} />}

            {active.lesson.reflectionPrompt ? (
              <ReflectionAnswer questionId={active.lesson.slug} entryPoint />
            ) : null}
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
          <CourseCompletionControls progress={checklist} lessonSlug={active.lesson.slug} nextTitle={next?.lesson.title} onNext={next ? () => { void setLesson(next, true); } : undefined} flush={savedPosition.flush} completionHref={journeyReturnHref ?? "/base-camp?scene=station"} />
          {showStandaloneLessonLink ? (
            <a
              href={withReview(
                `/learn/${courseSlug}/${active.lesson.slug}`,
                reviewQuery,
              )}
            >
              Open lesson route
            </a>
          ) : null}
        </footer>
      </article>
    </section>
  );
}
