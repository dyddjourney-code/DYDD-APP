"use client";
import { learnerReference } from "@/lib/journey/learner-reference";
import { JourneyGiftsSnapshot } from "./journey-gifts-snapshot";
import { journeyAssessmentAllows } from "@/lib/journey/designid-gate-access";
import { useFieldNotesCourseReturn, fieldNotesClassroomLesson } from "./use-field-notes-course-return";
import { useAnonymousCourseReview } from "./anonymous-course-review";
import { TrailScenePan } from "./trail-scene-pan";
import { TrailContourMap } from "./trail-contour-map";
import { SharedFieldKitScene, sharedFieldKitImage } from "./shared-field-kit-scene";
import { TrailClassroomWelcome, useTrailLearnerName } from "@/components/trail-classroom-welcome";
import { LessonPacing } from "@/components/course-trail-navigation";
import { useCourseProgress, CourseCompletionControls, NicheDeclarationCompletion } from "@/components/course-progress";
import { JourneyAppliedCapacity } from "@/components/journey-applied-capacity";
import { appliedCapacitySlug, type AppliedCapacityScores } from "@/lib/journey/applied-capacity";
import { expertiseLessons } from "@/lib/journey/expertise-lessons";
import { journeyReviewLessons } from "@/lib/journey/review-lessons";
import { JourneyReviewCare, JourneyReviewPrayer } from "@/components/journey-review-care";
import { JourneyExpertiseCare, JourneyExpertiseBody } from "@/components/journey-expertise-lesson";
import { JourneyOneAnotherCare } from "@/components/journey-one-another-care";
import { JourneyCareDirections } from "@/components/journey-care-directions";
import {
  useReflectionPosition,
  ReflectionAnswer,
  ReflectionNicheBuilder,
} from "@/components/reflection-session";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ReviewAwareLink } from "@/components/review-aware-link";
import { JourneyIdentityBelieversCare } from "@/components/journey-identity-believers-care";
import { JourneyWhoWhoseCare } from "@/components/journey-who-whose-care";
import { JourneyCareIntroduction } from "@/components/journey-care-introduction";
import { JourneyLessonBody } from "@/components/journey-lesson-body";
import { CompanionAudioCard } from "@/components/companion-audio-card";
import type { CareStep } from "@/lib/journey/dydd-journey";
import type {
  DyddCourseModule,
  DyddCourseUnit,
  DyddCourseUnitType,
} from "@/lib/journey/dydd-course-outline";

import styles from "./journey-course-navigator.module.css";

type JourneyCourseNavigatorProps = {
  learnerName?: string;
  modules: DyddCourseModule[];
  designIdSnapshotHtml: string;
  spiritualGiftsSnapshotHtml?: string;
  capacityScores: AppliedCapacityScores;
  reflectionNames: {primary: string; secondary: string};
};

type SectionGroup = {
  title: string;
  units: DyddCourseUnit[];
};

type FlatUnit = {
  module: DyddCourseModule;
  moduleIndex: number;
  section: string;
  sectionIndex: number;
  unit: DyddCourseUnit;
  unitIndex: number;
};

const typeClass: Record<DyddCourseUnitType, string> = {
  "assessment-link": "assessment",
  completion: "completion",
  "designid-reflection": "designid",
  normal: "normal",
  orientation: "orientation",
  pathfinder: "pathfinder",
  "workbook-checkpoint": "workbook",
};

const careLabels: Record<CareStep, string> = {
  act: "Act",
  connect: "Connect",
  explore: "Explore",
  reflect: "Reflect",
};

const careOrder: CareStep[] = ["connect", "act", "reflect", "explore"];

// The eight environments follow the existing eight modules; they do not create lessons.
const journeyScenes = [
  { image: "/brand/trail-world/classroom.webp", place: "Discovery Classroom", description: "Welcome to the DYDD Journey. Take your place and prepare for the trail ahead." },
  { image: sharedFieldKitImage, place: "The DESIGN Field Kit", description: "Inside the Field Kit hut, discover the six parts of your divine design." },
  { image: "/brand/journey-scenes/identity.webp", place: "Across the bridge", description: "Pause above the river. Your Journey summit rises beyond the trail ahead." },
  { image: "/brand/journey-scenes/expertise.webp", place: "The jungle trail", description: "The bridge and ranger station fall behind as the path leads into the jungle." },
  { image: "/brand/journey-scenes/story.webp", place: "The first high point", description: "Look across the valley toward the Journey and Expedition peaks." },
  { image: "/brand/journey-scenes/desire.webp", place: "The mountain corner", description: "Round the trail's bend as the sheer face of the Journey peak draws closer." },
  { image: "/brand/journey-scenes/gifts.webp", place: "Ready for the climb", description: "At the foot of the final ascent, gather the equipment for the climb ahead." },
  { image: "/brand/journey-scenes/niche.webp", place: "The Journey summit", description: "Look back from 3,200 feet. The ranger station lies far below, where your journey began." },
];

import {
  getWorkbookExperience,
  isNicheBuilderUnit,
} from "@/lib/journey/workbook-experience";
function cleanLessonMainIdea(
  unit: DyddCourseUnit,
  hasWorkbookExperience: boolean,
) {
  if (hasWorkbookExperience) {
    return unit.lessonMainIdea.replace(
      "the attached workbook section",
      "the CARE reflection below",
    );
  }

  return unit.lessonMainIdea
    .replace(
      " with enough clarity and warmth that the learner is ready to answer the attached workbook section",
      " with enough clarity and warmth that the learner can take the next step",
    )
    .replace(
      " and make the next part of the journey feel clear, doable, and personal",
      " and make the next part of the journey feel clear, doable, and personal",
    );
}

function cleanTeachingBlock(block: string, hasWorkbookExperience: boolean) {
  if (hasWorkbookExperience) {
    return block.replace(
      "attach the relevant workbook section at the bottom",
      "complete the CARE reflection below",
    );
  }

  return block.replace(
    "invite a small act of reflection, then attach the relevant workbook section at the bottom so progress is captured in one place",
    "invite a small act of reflection, then move to the next right step when the lesson is complete",
  );
}

function groupSections(module: DyddCourseModule) {
  return module.units.reduce<SectionGroup[]>((groups, unit) => {
    const last = groups[groups.length - 1];

    if (last?.title === unit.section) {
      last.units.push(unit);
      return groups;
    }

    groups.push({
      title: unit.section,
      units: [unit],
    });
    return groups;
  }, []);
}

function flattenModules(modules: DyddCourseModule[]) {
  return modules.flatMap((module, moduleIndex) =>
    groupSections(module).flatMap((section, sectionIndex) =>
      section.units.map((unit, unitIndex) => ({
        module,
        moduleIndex,
        section: section.title,
        sectionIndex,
        unit,
        unitIndex,
      })),
    ),
  );
}

export function JourneyCourseNavigator({
  learnerName: authenticatedName,
  modules,
  designIdSnapshotHtml,
  spiritualGiftsSnapshotHtml,
  reflectionNames,
  capacityScores,
}: JourneyCourseNavigatorProps) {
  const learnerName = useTrailLearnerName(authenticatedName);
  const [curriculumOpen, setCurriculumOpen] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const mapDialogRef = useRef<HTMLDialogElement>(null);
  const mapToggleRef = useRef<HTMLButtonElement>(null);
  const mapTitleId = useId();
  const arrivalRef = useRef<HTMLElement | null>(null);
  const continueRef = useRef<HTMLButtonElement | null>(null);
  const curriculumId = useId();
  const curriculumDrawerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (curriculumOpen) curriculumDrawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [curriculumOpen]);
  const [curriculumReady, setCurriculumReady] = useState(false);
  const curriculumToggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { setCurriculumReady(true); }, []);
  const moduleSections = useMemo(
    () =>
      modules.map((module) => ({ module, sections: groupSections(module) })),
    [modules],
  );
  const anonymousReview=useAnonymousCourseReview();
  const flatUnits = useMemo(() => flattenModules(modules), [modules]);
  const savedPosition = useReflectionPosition();
  const checklistSlugs = useMemo(() => flatUnits.map(item => item.unit.slug), [flatUnits]);
  const checklist = useCourseProgress("discover-your-divine-design", checklistSlugs);
  useEffect(() => {
    if (!savedPosition.roundId) return;
    const requested = fieldNotesClassroomLesson(flatUnits[0]?.unit.slug, new URLSearchParams(window.location.search).get("lesson") ?? savedPosition.lessonSlug);
    const match =
      flatUnits.find((item) => item.unit.slug === requested) ?? flatUnits[0];
    if (match) {
      setActiveSlug(match.unit.slug);
      setOpenModules([match.module.slug]);
      setOpenSections([`${match.module.slug}-${match.section}`]);
    }
  }, [savedPosition.roundId]);
  const [activeSlug, setActiveSlug] = useState(flatUnits[0]?.unit.slug ?? "");
  useEffect(() => {
    try {
      const saved = fieldNotesClassroomLesson(flatUnits[0]?.unit.slug, new URLSearchParams(window.location.search).get("lesson") ?? (anonymousReview ? null : localStorage.getItem("dydd-journey-position")));
      const match = flatUnits.find((item) => item.unit.slug === saved);
      if (match) {
        setActiveSlug(match.unit.slug);
        setOpenModules([match.module.slug]);
        setOpenSections([`${match.module.slug}-${match.section}`]);
      }
      if (!match && flatUnits[0])
        if (!anonymousReview) localStorage.setItem("dydd-journey-position", flatUnits[0].unit.slug);
    } catch {
      /* Storage is optional; learning stays available. */
    }
  }, [flatUnits]);
  const [openModules, setOpenModules] = useState<string[]>(modules[0] ? [modules[0].slug] : []);
  const [openSections, setOpenSections] = useState<string[]>(flatUnits[0] ? [`${flatUnits[0].module.slug}-${flatUnits[0].section}`] : []);
  const activeLessonRef = useRef<HTMLElement | null>(null);
  const activeIndex = Math.max(
    0,
    flatUnits.findIndex((item) => item.unit.slug === (checklist.canVisit(activeSlug) ? activeSlug : checklistSlugs.find(slug => !checklist.done(slug) && checklist.canVisit(slug)) ?? (checklist.state?.journeyAssessmentRequired && !checklist.state.journeyAssessmentComplete ? checklist.state.journeyAssessmentLessonSlug : undefined) ?? checklistSlugs.find(slug => checklist.canVisit(slug)) ?? checklistSlugs[0])),
  );
  // Forward-only authoring rule: keep previously approved lessons unchanged.
  const connectedTrailBoundary = flatUnits.findIndex(
    (item) => item.unit.slug === "expertise-connecting-identity-and-expertise-32",
  );
  const beforeConnectedTrailBoundary = connectedTrailBoundary >= 0 && activeIndex < connectedTrailBoundary;
  const active = flatUnits[activeIndex] ?? flatUnits[0];
  const previous = activeIndex > 0 ? flatUnits[activeIndex - 1] : null;
  const next =
    activeIndex < flatUnits.length - 1 ? flatUnits[activeIndex + 1] : null;
  const progress = checklist.percent;
  useFieldNotesCourseReturn(Boolean(checklist.state)&&curriculumReady,()=>{setReaderOpen(false);setActiveSlug(flatUnits[0]?.unit.slug??"");setCurriculumOpen(false);mapDialogRef.current?.showModal();});
  const isAppliedCapacity = active.unit.slug === appliedCapacitySlug;
  const isDesignIdLens = active.unit.slug === "identity-the-designid-lens-what-is-in-the-report-19";
  const isDesignReflectionsLove = active.unit.slug === "identity-the-design-reflections-and-love-21";
  const isWhoWhose = active.unit.slug === "identity-who-vs-whose-16";
  const expertiseLesson = expertiseLessons[active.unit.slug];
  const reviewLesson = journeyReviewLessons[active.unit.slug];
  const isOneAnother = active.unit.slug === "identity-reflections-and-one-anothering-23";
  const isNeighbor = active.unit.slug === "identity-love-your-neighbor-as-yourself-22";
  const usesApprovedLessonFormat = Boolean(reviewLesson) || isAppliedCapacity || Boolean(expertiseLesson) || isOneAnother || isNeighbor || isDesignReflectionsLove || isWhoWhose || ["identity-good-works-17", "identity-niche-18", "identity-identity-among-believers-20"].includes(active.unit.slug);
  const isIdentityPathfinder = active.unit.row === 24;
  const isExpertisePathfinder = active.unit.slug === "expertise-niche-preparation-expertise-33";
  const isPathfinder = active.unit.type === "pathfinder";
  const isCareIntroduction = active.unit.slug === "what-is-dydd-how-to-c-a-r-e-10";
  const workbookExperience = active ? getWorkbookExperience(active) : null;
  const lessonMainIdea = cleanLessonMainIdea(
    active.unit,
    Boolean(workbookExperience),
  );
  const showNicheBuilder = active ? isNicheBuilderUnit(active) : false;
  const wrapLessonImage = active.unit.slug === "what-is-dydd-d-e-s-i-g-n-9" || usesApprovedLessonFormat || isIdentityPathfinder || isExpertisePathfinder;
  const lessonArtwork = active.unit.media?.type === "image" && active.unit.media.image ? (
    <figure className={`journey-lesson-image ${styles.lessonImage}`}>
      <img src={active.unit.media.image} alt={active.unit.media.label} />
      {active.unit.media.additionalImages?.map(image => <img key={image.image} src={image.image} alt={image.label} />)}
    </figure>
  ) : null;
  const lessonFocus = active.unit.focus?.length
    ? active.unit.focus.flatMap((item) =>
        item.split(/[,;\n]+|(?<=\?)\s+(?=[A-Z])/).map((focus) => focus.trim()).filter(Boolean),
      )
    : [lessonMainIdea];

  if (!active) {
    return null;
  }

  const setLesson = async (item: FlatUnit, completedAdvance = false, openReader = false, enterScene = false) => {
    if (checklist.state?.journeyAssessmentRequired && !checklist.state.reviewAllLessons && !journeyAssessmentAllows(item.unit.slug, checklistSlugs, checklist.state)) return;
    if (!completedAdvance && !checklist.canVisit(item.unit.slug)) return;
    if (savedPosition.flush && !await savedPosition.flush()) return;
    const crossingModule = item.module.slug !== active.module.slug;
    const shouldRead = !enterScene && (openReader || !crossingModule);
    setReaderOpen(shouldRead);
    const sectionKey = `${item.module.slug}-${item.section}`;
    setActiveSlug(item.unit.slug);
    setCurriculumOpen(false);
    mapDialogRef.current?.close();
    savedPosition.recordPosition?.(item.unit.slug);
    try {
      if (!anonymousReview) localStorage.setItem("dydd-journey-position", item.unit.slug);
    } catch {}
    setOpenModules((current) =>
      current.includes(item.module.slug)
        ? current
        : [...current, item.module.slug],
    );
    setOpenSections((current) =>
      current.includes(sectionKey) ? current : [...current, sectionKey],
    );
    window.setTimeout(() => {
      const target = shouldRead ? activeLessonRef.current : arrivalRef.current;
      target?.scrollIntoView({ block: "start" });
      target?.focus({ preventScroll: true });
    }, 0);
  };

  const toggleModule = (moduleSlug: string) => {
    setOpenModules((current) =>
      current.includes(moduleSlug)
        ? current.filter((slug) => slug !== moduleSlug)
        : [...current, moduleSlug],
    );
  };

  const toggleSection = (sectionKey: string) => {
    setOpenSections((current) =>
      current.includes(sectionKey)
        ? current.filter((key) => key !== sectionKey)
        : [...current, sectionKey],
    );
  };

  const scene = journeyScenes[active.moduleIndex] ?? journeyScenes[0];

  const closeReader = async () => {
    if (savedPosition.flush && !await savedPosition.flush()) return;
    activeLessonRef.current?.querySelectorAll("audio").forEach(audio => audio.pause());
    setReaderOpen(false);
    window.setTimeout(() => continueRef.current?.focus(), 0);
  };

  return (
    <section
      data-journey-reader-open={readerOpen}
      className={`${styles.classroom} journey-course-walkthrough dydd-journey-walkthrough${usesApprovedLessonFormat || isPathfinder ? " journey-who-whose-walkthrough" : ""}${active.unit.slug === "identity-the-designid-lens-what-is-in-the-report-19" ? " journey-designid-lens-walkthrough" : ""}`}
      aria-label="Guided course walkthrough"
    >
      {active.moduleIndex > 0 && <TrailScenePan ratio={1.5} source={scene.image} enabled={!readerOpen} />}
      <div className={styles.readerScene} aria-hidden="true" style={{backgroundImage:`url("${scene.image}")`}} />
      {!readerOpen && <ReviewAwareLink className={styles.backToKit} href="/base-camp?scene=classroom" aria-label="Back to Discovery Center">←</ReviewAwareLink>}
      <div className={styles.trailToolbar}>
        <div className={styles.trailProgress} aria-label={`Your trail ${activeIndex + 1} of ${flatUnits.length}`}>
          <strong>Your trail {activeIndex + 1}/{flatUnits.length}</strong>
          <span>{checklist.state?.completed.length ?? 0}/{flatUnits.length} lessons completed</span>
          <progress value={progress} max={100} aria-label="Journey lesson completion" />
        </div>
        <div className={styles.trailActions}>
          {readerOpen && <button ref={curriculumToggleRef} type="button" className={styles.outlineButton} disabled={!curriculumReady} aria-controls={curriculumId} aria-expanded={curriculumOpen} onClick={() => setCurriculumOpen(open => !open)}>Course Outline</button>}
          <button ref={mapToggleRef} type="button" className={styles.mapButton} disabled={!curriculumReady} aria-haspopup="dialog" onClick={() => { setCurriculumOpen(false); mapDialogRef.current?.showModal(); }}>Map</button>
        </div>
      </div>
      {!readerOpen ? <section ref={arrivalRef} tabIndex={-1} className={styles.arrival} aria-label={`${active.module.title} arrival`} data-journey-scene={active.moduleIndex + 1}>
        {active.moduleIndex !== 1 && <picture>{active.moduleIndex === 0 ? <source media="(max-width:600px)" srcSet="/brand/trail-world/classroom-mobile.webp" /> : null}<img className={styles.sceneImage} src={scene.image} alt={scene.place} /></picture>}
        {active.moduleIndex === 1 ? <SharedFieldKitScene course="journey" learnerName={learnerName}/> : <div className={styles.sceneLight} aria-hidden="true" />}
        {active.moduleIndex === 0 ? <TrailClassroomWelcome trail="DYDD Journey" /> : null}
        <div className={styles.arrivalCopy}>
          <button ref={continueRef} className={active.moduleIndex === 0 ? "discovery-classroom-continue" : undefined} type="button" disabled={!curriculumReady || checklist.busy || !checklist.canVisit(active.unit.slug)} onClick={() => { void setLesson(active, false, true); }}>Continue with {active.module.title}</button>
        </div>
      </section> : null}
      <dialog ref={mapDialogRef} className={styles.mapDialog} aria-labelledby={mapTitleId} onClose={() => mapToggleRef.current?.focus()} onClick={event => { if (event.target === event.currentTarget) mapDialogRef.current?.close(); }}>
        <header className={styles.mapHeader}>
          <div><h2 id={mapTitleId}>Journey Map</h2><p>{checklist.state?.completed.length ?? 0} of {flatUnits.length} lessons completed</p></div>
          <button type="button" aria-label="Close Journey Map" onClick={() => mapDialogRef.current?.close()}>Close</button>
        </header>
        <TrailContourMap trail="journey" activeModule={active.moduleIndex} modules={modules.map(module => ({title: module.title, completed: flatUnits.filter(item=>item.module.slug===module.slug).every(item=>checklist.done(item.unit.slug)), available: flatUnits.some(item => item.module.slug === module.slug && checklist.canVisit(item.unit.slug)) && !checklist.busy}))} onSelect={index => {
          const target = flatUnits.find(item => item.moduleIndex === index && !checklist.done(item.unit.slug) && checklist.canVisit(item.unit.slug)) ?? flatUnits.find(item => item.moduleIndex === index && checklist.canVisit(item.unit.slug));
          if(target) void setLesson(target, false, false, true);
        }} />
        <nav className={styles.savedReports} aria-label="Saved assessment reports">
          {designIdSnapshotHtml && active.module.slug !== "gifts" && <ReviewAwareLink href="/courses/report/designid?from=journey">Open my saved DesignID report</ReviewAwareLink>}
          {spiritualGiftsSnapshotHtml && active.module.slug !== "gifts" && <ReviewAwareLink href="/courses/report/spiritual-gifts?from=journey">Open my saved Spiritual Gifts report</ReviewAwareLink>}
        </nav>
      </dialog>
      <nav ref={curriculumDrawerRef} hidden={!curriculumOpen} className={styles.curriculum} aria-label="Journey Course Outline" aria-busy={!curriculumReady} onKeyDown={event => { if (event.key === "Escape" && curriculumOpen) { setCurriculumOpen(false); curriculumToggleRef.current?.focus(); } }}>
        <button className={styles.mobileToggle} disabled={!curriculumReady} type="button" aria-expanded={curriculumOpen} aria-controls={curriculumId} onClick={() => { setCurriculumOpen(false); curriculumToggleRef.current?.focus(); }}>
          <span><strong>Course Outline</strong><small>Module {active.moduleIndex + 1} · Section {active.moduleIndex + 1}.{active.sectionIndex + 1} · Lesson {active.unitIndex + 1}</small></span>
          <span aria-hidden="true">{curriculumOpen ? "−" : "+"}</span>
        </button>
      <aside id={curriculumId} className={`journey-course-index ${styles.index}`} data-mobile-open={curriculumOpen}>
        <div className="journey-course-index-heading">
          <p className="section-label">Course Outline</p>
          <h2>Modules &amp; lessons</h2>
        </div>
        <div
          className="journey-course-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Course completion"
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="journey-course-progress-label">
          Lesson {activeIndex + 1} of {flatUnits.length} · {checklist.state?.completed.length ?? 0} completed
        </p>

        <div className="journey-module-accordion">
          {moduleSections.map(({ module, sections }, moduleIndex) => {
            const moduleActive = module.slug === active.module.slug;
            const moduleOpen = openModules.includes(module.slug);
            return (
              <section
                className={`${moduleOpen ? "open" : ""} ${moduleActive ? "current" : ""}`}
                key={module.slug}
              >
                <button
                  className="journey-module-toggle"
                  disabled={!curriculumReady}
                  aria-expanded={moduleOpen}
                  onClick={() => toggleModule(module.slug)}
                  type="button"
                >
                  <span>{String(moduleIndex + 1).padStart(2, "0")}</span>
                  <strong>{module.title}</strong>
                  <small>{module.units.length} lessons</small>
                </button>
                {moduleOpen ? (
                  <div className="journey-section-accordion">
                    {sections.map((section, sectionIndex) => {
                      const sectionActive = moduleActive && section.title === active.section;
                      const sectionKey = `${module.slug}-${section.title}`;
                      const sectionOpen = openSections.includes(sectionKey);
                      return (
                        <section
                          className={`${sectionOpen ? "open" : ""} ${sectionActive ? "current" : ""}`}
                          key={sectionKey}
                        >
                          <button
                            className="journey-section-toggle"
                            disabled={!curriculumReady}
                            aria-expanded={sectionOpen}
                            onClick={() => toggleSection(sectionKey)}
                            type="button"
                          >
                            <span>
                              {moduleIndex + 1}.{sectionIndex + 1}
                            </span>
                            <strong>{section.title}</strong>
                            <small>{section.units.length} lessons</small>
                          </button>
                          {sectionOpen ? (
                            <ol>
                              {section.units.map((unit) => {
                                const flatUnit = flatUnits.find(
                                  (item) => item.unit.slug === unit.slug,
                                );
                                return (
                                  <li key={unit.slug}>
                                    <button
                                      className={
                                        unit.slug === active.unit.slug
                                          ? "active"
                                          : ""
                                      }
                                      aria-current={unit.slug === active.unit.slug ? "step" : undefined}
                                      disabled={!checklist.canVisit(unit.slug) || checklist.busy}
                                      onClick={() =>
                                        flatUnit
                                          ? setLesson(flatUnit)
                                          : undefined
                                      }
                                      type="button"
                                    >
                                      {!["identity-who-vs-whose-16", "identity-good-works-17", "identity-niche-18"].includes(unit.slug) ? <span className={typeClass[unit.type]}>
                                        {unit.typeLabel}
                                      </span> : null}
                                      <strong>{unit.title}</strong><small className="lesson-checklist-status">{checklist.done(unit.slug) ? "Completed" : checklist.canVisit(unit.slug) ? "Ready to explore" : "Complete earlier lessons"}</small>
                                    </button>
                                  </li>
                                );
                              })}
                            </ol>
                          ) : null}
                        </section>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </aside>
      </nav>

      <article
        hidden={!readerOpen}
        className={`journey-active-lesson ${typeClass[active.unit.type]}${usesApprovedLessonFormat || isIdentityPathfinder || isExpertisePathfinder ? " journey-who-whose-lesson" : ""}${isOneAnother || isNeighbor ? " journey-neighbor-lesson" : ""}${expertiseLesson || reviewLesson ? " journey-expertise-lesson" : ""}${reviewLesson ? " journey-review-lesson" : ""}${isAppliedCapacity ? " journey-applied-capacity-lesson" : ""}${isDesignReflectionsLove ? " journey-design-love-lesson" : ""}${active.unit.slug === "identity-identity-among-believers-20" ? " journey-identity-believers-lesson" : ""}`}
        ref={activeLessonRef}
        tabIndex={-1}
      >
        <button className={styles.closeReader} type="button" onClick={() => { void closeReader(); }}>Close lesson · Return to scene</button>
        <header>
          <div>
            <p className="section-label">
              Module {active.moduleIndex + 1} / Section {active.moduleIndex + 1}
              .{active.sectionIndex + 1} / Lesson {active.unitIndex + 1}
            </p>
            <h2>{active.unit.title}</h2>
            {!isAppliedCapacity && !isPathfinder && !isDesignReflectionsLove && !expertiseLesson && !isOneAnother && !isNeighbor ? <p>{lessonMainIdea}</p> : null}
          </div>
          <div className="journey-active-meta">
            {!usesApprovedLessonFormat ? <span>{active.unit.typeLabel}</span> : null}
            <span>{usesApprovedLessonFormat && !isDesignReflectionsLove && !expertiseLesson && !reviewLesson && !isOneAnother && !isNeighbor && active.unit.slug !== "identity-identity-among-believers-20" ? "3–5 minutes" : active.unit.duration}</span>
            {active.unit.bookPages ? (
              <span>{learnerReference("Book " + active.unit.bookPages)}</span>
            ) : null}
            {active.unit.workbookPages ? (
              <span>{learnerReference("Workbook " + active.unit.workbookPages)}</span>
            ) : null}
          </div>
        </header>

        <LessonPacing lessonKey={active.unit.slug} hasAudio={Boolean(active.unit.companionMoment)} />

        <div className={`journey-active-body has-care${active.module.slug === "niche" || active.unit.slug.includes("niche") || isPathfinder ? " journey-niche-prose" : ""}`}>
          <section className="journey-teaching-card assessment-teaching-card">
            {lessonFocus.some(item => item.trim()) ? <><p className="section-label">Lesson focus</p>
            <div className="journey-active-focus" aria-label="Lesson focus">
              {(isDesignIdLens ? ["DesignID results"] : lessonFocus).map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div></> : null}

            {active.module.slug === "gifts" && spiritualGiftsSnapshotHtml && !["gifts-the-spiritual-gifts-assessment-with-dydd-57","gifts-what-are-and-are-not-the-spiritual-gifts-58","gifts-assessment-time-spiritual-gifts"].includes(active.unit.slug) ? <JourneyGiftsSnapshot snapshotHtml={spiritualGiftsSnapshotHtml} variant={active.unit.slug === "gifts-unpack-your-spiritual-gifts-59" ? "unpack" : "compact"} /> : null}

            {isDesignIdLens ? (
              <div className="journey-designid-return">
                <div className="journey-designid-intro"><div><h3>Welcome back to the Journey</h3>
                <p>In the DesignID course, you explored your primary and secondary reflections, how they come together in your integrative reflection, and the shadow patterns to notice under pressure. You also discovered how your capacity can feel natural, steady, stretched, or draining.</p>
                <p>Now bring those discoveries into everyday life. Review your personal snapshot below as a mirror, not a box, then use CARE to connect what you learned with one faithful next step.</p>
                </div>{lessonArtwork}</div>
                <div dangerouslySetInnerHTML={{ __html: designIdSnapshotHtml }} />
              </div>
            ) : null}

            {active.unit.companionMomentPosition !== "after-teaching" ? (
              <CompanionAudioCard key={active.unit.slug} moment={active.unit.companionMoment} showDuration={!isCareIntroduction && !usesApprovedLessonFormat} />
            ) : null}

            {isAppliedCapacity ? <JourneyAppliedCapacity scores={capacityScores} /> : null}
            {!isAppliedCapacity && !isDesignIdLens ? <div className={`assessment-lesson-content${isCareIntroduction ? " journey-care-introduction-layout" : " with-image"}${wrapLessonImage ? " journey-wrap-pilot" : ""}`}>
              {!isCareIntroduction && !wrapLessonImage ? lessonArtwork : null}
              <section
                className="lesson-source readable-lesson-body"
                aria-label="Lesson body"
              >
                {!isCareIntroduction && wrapLessonImage ? lessonArtwork : null}
                {!isPathfinder && !expertiseLesson && !reviewLesson && !isOneAnother && !isNeighbor && !["identity-good-works-17", "identity-niche-18", "identity-the-design-reflections-and-love-21"].includes(active.unit.slug) ? <h3 className="lesson-body-subheading">{active.unit.title}</h3> : null}
                {active.unit.contentStatus === "draft" ? (
                  <p role="status">Lesson content is being prepared.</p>
                ) : isCareIntroduction && active.unit.lessonBody ? (
                  <JourneyCareIntroduction blocks={active.unit.lessonBody} />
                ) : expertiseLesson ? (
                  <JourneyExpertiseBody blocks={expertiseLesson.lessonBody} />
                ) : active.unit.lessonBody ? (
                  <JourneyLessonBody blocks={active.unit.lessonBody} identityPathfinder={isIdentityPathfinder} closingCallout={active.unit.slug === "identity-niche-18"} />
                ) : active.unit.slug === "identity-the-designid-lens-what-is-in-the-report-19" ? null : active.unit.teachingBlocks.map((block) => (
                  <p key={block}>
                    {cleanTeachingBlock(block, Boolean(workbookExperience))}
                  </p>
                ))}
              </section>
            </div> : null}

            {active.unit.companionMomentPosition === "after-teaching" ? (
              <CompanionAudioCard key={active.unit.slug} moment={active.unit.companionMoment} showDuration={!isCareIntroduction && !usesApprovedLessonFormat} />
            ) : null}
            {active.unit.closingScripture ? (
              <blockquote className="journey-closing-scripture">
                <p>“{active.unit.closingScripture.text}”</p>
                <cite>{active.unit.closingScripture.reference}</cite>
              </blockquote>
            ) : null}
          </section>

          {active.unit.slug === "identity-assessment-time-designid" ? <section className={styles.assessmentStep} aria-label="DesignID assessment step"><div><h2>Discover your DesignID</h2><p>Open your DesignID book on the classroom desk and choose Start assessment. A saved, completed result and the DesignID course open the next Journey lessons. Your existing result and completed course count; resume any unfinished course lessons.</p></div><ReviewAwareLink className="button primary" href="/courses/arrival/designid?from=journey">Enter the DesignID Classroom</ReviewAwareLink></section> : null}

          {/* Keep the overview in class; connected trails remain available at the assessment introductions. */}
          {active.unit.slug === "gifts-assessment-time-spiritual-gifts" ? <section className={styles.assessmentStep} aria-label="Spiritual Gifts assessment step"><div><h2>Discover your Spiritual Gifts</h2><p>Complete your assessment, then walk the Spiritual Gifts course before returning to unpack your gifts here. Your existing completed assessment and course count; there is no required retake.</p></div><ReviewAwareLink className="button primary" href="/courses/arrival/spiritual-gifts?from=journey">Enter the Spiritual Gifts Classroom</ReviewAwareLink><button type="button" disabled={checklist.busy} onClick={()=>{void checklist.reload();}}>Check my assessment and course</button><p role="status">{checklist.state?.journeyGiftsComplete ? "Your assessment and course are complete. Continue to Unpack Your Spiritual Gifts." : "Complete your saved Spiritual Gifts assessment and course to continue."}</p></section> : null}

          {beforeConnectedTrailBoundary && active.module.slug !== "gifts" && !isDesignIdLens && !isDesignReflectionsLove && !isOneAnother && active.unit.slug !== "what-is-dydd-dydd-assessments-11" && active.unit.slug !== "identity-assessment-time-designid" && active.unit.contentStatus !== "draft" && (active.unit.type === "assessment-link" ||
          active.unit.type === "designid-reflection" ||
          active.unit.slug.includes("spiritual-gifts-assessment")) ? (
            <aside className="trail-fieldkit-note">
              <div>
                <p className="section-label">A connected trail</p>
                <h2>
                  {active.unit.slug.includes("spiritual-gifts")
                    ? "Explore your Spiritual Gifts"
                    : (active.unit.type === "designid-reflection" || active.unit.assessmentTarget === "designid")
                      ? "Bring your DesignID into the Journey"
                      : "Discover your connected assessments"}
                </h2>
                <p>
                  Take the assessment, explore your results, and walk its
                  course. Your place in this Journey will be here when you
                  return.
                </p>
              </div>
              <ReviewAwareLink
                className="button primary"
                href={`/trailheads?from=journey${active.unit.slug.includes("spiritual-gifts") ? "#spiritual-gifts" : (active.unit.type === "designid-reflection" || active.unit.assessmentTarget === "designid") ? "#designid" : ""}`}
                onClick={() => {
                  try {
                    if (!anonymousReview) localStorage.setItem(
                      "dydd-journey-position",
                      active.unit.slug,
                    );
                  } catch {}
                }}
              >
                Open Connected Trail
              </ReviewAwareLink>
            </aside>
          ) : null}

          {["niche-encouraged-by-74", "niche-congratulations-75", "niche-whats-next-77"].includes(active.unit.slug) && <aside className={styles.builderEntry}><h3>Your Pathfinder declaration</h3><p>Gather your existing saved answers into a private, living document for each expression of service. Return here to review or edit the same source answers.</p><ReviewAwareLink className="button primary" href="/pathfinder">Open my declarations</ReviewAwareLink></aside>}

          {isAppliedCapacity ? null : reviewLesson?.kind === "care" ? <JourneyReviewCare lesson={reviewLesson} /> : expertiseLesson ? <JourneyExpertiseCare lesson={expertiseLesson} reflectionNames={reflectionNames} /> : isOneAnother ? <JourneyOneAnotherCare /> : active.unit.slug === "identity-identity-among-believers-20" ? <JourneyIdentityBelieversCare /> : isWhoWhose ? <JourneyWhoWhoseCare /> : workbookExperience ? (
            <section
              className={`journey-active-workbook ${workbookExperience.kind}${(isDesignIdLens || isDesignReflectionsLove) ? " journey-who-whose-care journey-designid-lens-care" : ""}`}
            >
              <JourneyCareDirections pathfinder={workbookExperience.kind === "pathfinder"} />
              <div className="journey-care-heading">
                <div>
                  <p className="section-label">
                    {workbookExperience.kind === "pathfinder"
                      ? "PATHFINDER"
                      : workbookExperience.kind === "designid"
                        ? "DesignID CARE reflection"
                        : "Workbook CARE reflection"}
                  </p>
                  <h3>{workbookExperience.title}</h3>
                  {reviewLesson?.pathfinderIntroBlocks ? <div className="journey-authored-pathfinder-intro">{reviewLesson.pathfinderIntroBlocks.map((block, index) => block.type === "list" ? <ul key={index}>{block.items?.map(item => <li key={item}>{item}</li>)}</ul> : <p key={index}>{block.text}</p>)}</div> : <p>{workbookExperience.purpose.replace("Preserve this Pathfinder line so it can be pulled into the final niche builder.", "Preserve this Pathfinder line as a working piece of your niche declaration.")}</p>}
                  {workbookExperience.sourceRef ? (
                    <span>{learnerReference(workbookExperience.sourceRef)}</span>
                  ) : null}
                </div>
                {workbookExperience.marker ? (
                  <figure className="journey-care-marker">
                    <img
                      src={workbookExperience.marker.image}
                      alt={workbookExperience.marker.alt}
                    />
                    <figcaption>{workbookExperience.marker.label}</figcaption>
                  </figure>
                ) : null}
              </div>

              {isPathfinder ? <div className="journey-pathfinder-waypoints">
                {workbookExperience.prompts.map((prompt, index) => <section className="journey-pathfinder-waypoint" key={prompt.id}>
                  <span className="journey-pathfinder-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div><h4>{prompt.label}</h4>{prompt.helper ? <p>{prompt.helper}</p> : null}<ReflectionAnswer questionId={prompt.id} showQuestion={false} /></div>
                </section>)}
              </div> : isDesignIdLens || isDesignReflectionsLove ? (
                <div className="journey-care-response-grid">
                  {careOrder.filter(stage => workbookExperience.care[stage] || workbookExperience.prompts.some(p => p.careStep === stage)).map(stage => <section className={`journey-care-response-cell ${stage}`} key={stage} data-care-stage={stage}>
                    <h4>{careLabels[stage]}</h4>
                    <div className="journey-care-response-content">{workbookExperience.care[stage] ? <p>{workbookExperience.care[stage]}</p> : null}
                      {workbookExperience.prompts.filter(p => p.careStep === stage).map(p => <ReflectionAnswer care key={p.id} questionId={p.id} />)}
                    </div>
                  </section>)}
                </div>
              ) : <>
              <div className="journey-care-process">
                {careOrder
                  .filter((careStep) => workbookExperience.care[careStep])
                  .map((careStep) => (
                    <section key={careStep}>
                      <span>{careLabels[careStep]}</span>
                      <p>{workbookExperience.care[careStep]}</p>
                    </section>
                  ))}
              </div>

              <div className="journey-care-entry-grid">
                {workbookExperience.prompts.map((prompt) => (
                  <div key={prompt.id}>
                    {prompt.helper ? <small>{prompt.helper}</small> : null}
                    <ReflectionAnswer care questionId={prompt.id} />
                  </div>
                ))}
              </div>

              </>}

              {isExpertisePathfinder ? <p className="journey-pathfinder-closing">Keep the words that best express what you can offer today and what God is still developing. You can return to these pieces as your niche declaration takes shape.</p> : null}
              {showNicheBuilder ? <><ReflectionNicheBuilder /><NicheDeclarationCompletion progress={checklist} flush={savedPosition.flush} /></> : null}
            </section>
          ) : null}
          {reviewLesson && reviewLesson.kind !== "care" ? <section className="journey-review-closing"><JourneyReviewPrayer lesson={reviewLesson} />{reviewLesson.nextStep ? <p>{reviewLesson.nextStep}</p> : null}</section> : null}
        </div>

        {active.unit.notes && !isPathfinder ? (
          <p className="journey-active-note">{active.unit.notes}</p>
        ) : null}

        {active.unit.slug === "identity-assessment-time-designid" && checklist.state?.journeyAssessmentRequired ? <p role="status" className={styles.assessmentGateStatus}>{checklist.state.journeyAssessmentComplete ? "Your DesignID assessment and course are complete. You can continue with the Journey." : checklist.state.reviewAllLessons ? "Owner review · You may review the lessons without creating an assessment result. Learners need saved DesignID scores to continue." : "Complete your DesignID assessment and the corresponding course to open the next Journey lessons."} {!checklist.state.journeyAssessmentComplete && <button type="button" disabled={checklist.busy} onClick={()=>{void checklist.reload();}}>Check for my saved result</button>}</p> : null}
        <footer className="journey-active-pagination">
          {previous ? (
            <button onClick={() => setLesson(previous)} type="button">
              Previous: {previous.unit.title}
            </button>
          ) : (
            <span>First lesson</span>
          )}
          <CourseCompletionControls progress={checklist} nextLocked={Boolean(next && checklist.state?.journeyAssessmentRequired && !checklist.state.reviewAllLessons && !journeyAssessmentAllows(next.unit.slug, checklistSlugs, checklist.state))} lessonSlug={active.unit.slug} nextTitle={next?.unit.title} onNext={next ? () => { void setLesson(next, true); } : undefined} flush={savedPosition.flush} />
        </footer>
      </article>
    </section>
  );
}
