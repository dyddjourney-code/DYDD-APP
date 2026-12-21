import { courseAssessmentReport } from "@/lib/trails/course-assessment-report";
import { completedJourneyGifts } from "@/lib/journey/designid-gate";
import { anonymousCourseReview } from "@/lib/trails/anonymous-review";
import { sandbox2OwnerRuntime } from "@/lib/commerce/sandbox2-owner-access";
import { spiritualGiftsCourseState, spiritualGiftsTeachingModules } from "@/lib/spiritual-gifts/course-state";
import { sandbox2SceneReviewEnabled } from "@/lib/basecamp/scene-review";
import { courseCardHref, courseOrigin } from "@/lib/trails/course-origin";
import { designIdCourseReviewParams } from "@/lib/trails/course-preview";
import { ReflectionCourseShell } from "@/components/reflection-course-shell";
import { redirect } from "next/navigation";
import { requireTrailCourseAssessment } from "@/lib/trails/course-access";
import { notFound } from "next/navigation";
import {
  buildAssessmentCourseInsights,
  buildDesignIdContext,
  getLatestSnapshot,
  getAssessmentSnapshotsForUser,
} from "@/lib/assessments/student-context";
import {
  getLearningCourse,
  learningCourses,
} from "@/lib/courses/course-catalog";
import { normalizeEmail } from "@/lib/identity/email";
import {
  getHeatherReviewReport,
  getNewReviewReport,
  reviewQuery,
  withReviewQuery,
  type ReviewSearchParams,
} from "@/lib/review/heather";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AssessmentCourseNavigator } from "@/components/assessment-course-navigator";
import { FruitLifeMiniNav } from "@/components/fruitlife-mini-nav";

export const dynamic = "force-dynamic";

type LearningCoursePageProps = {
  params: Promise<{
    courseSlug: string;
  }>;
  searchParams?: Promise<
    ReviewSearchParams & {
      lane?: string;
      from?: string;
      origin?: string;
      lesson?: string;
    }
  >;
};

export function generateStaticParams() {
  return learningCourses.map((course) => ({
    courseSlug: course.slug,
  }));
}

export async function generateMetadata({ params }: LearningCoursePageProps) {
  const { courseSlug } = await params;
  const course = getLearningCourse(courseSlug);

  return {
    title: course ? `${course.title} | DYDD School` : "Course",
  };
}

export default async function LearningCoursePage({
  params,
  searchParams,
}: LearningCoursePageProps) {
  const { courseSlug } = await params;
  const query = await searchParams;
  const reviewParams = designIdCourseReviewParams(query);
  // The catalog's retired two-lesson Journey is not the canonical 71-lesson trail.
  if (courseSlug === "discover-your-divine-design") {
    redirect(withReviewQuery(`/journey${reviewParams?.lesson ? `?lesson=${encodeURIComponent(reviewParams.lesson)}` : ""}`, reviewParams));
  }
  const course = getLearningCourse(courseSlug);
  const fruitLifeLane = reviewParams?.lane === "fruitlife";
  const PersonalizationContainer = fruitLifeLane ? "section" : "details";
  const tracksOrigin = courseSlug === "designpd-alignment" || courseSlug === "fruitlife-360-formation" || courseSlug === "spiritual-gifts-service";
  const origin = (courseSlug === "fruitlife-360-formation" || courseSlug === "spiritual-gifts-service") ? "field-kit" : courseOrigin(reviewParams?.origin);
  const cardHref = withReviewQuery(tracksOrigin ? courseCardHref(courseSlug, origin) : fruitLifeLane ? "/trailheads?lane=fruitlife" : "/trailheads", reviewParams);
  const isSpiritualGifts = course?.slug === "spiritual-gifts-service";
  const spiritualPrototype = Boolean(isSpiritualGifts && await sandbox2SceneReviewEnabled());
  const isFruitLife = course?.slug === "fruitlife-360-formation";
  const fruitfulImmersive = Boolean(isFruitLife && await sandbox2SceneReviewEnabled());
  const isDesignPd = course?.slug === "designpd-alignment";
  const designPdPrototype = Boolean(isDesignPd && sandbox2OwnerRuntime() && await sandbox2SceneReviewEnabled());
  const sceneEnabled = spiritualPrototype || fruitfulImmersive || designPdPrototype;
  const hasIllustratedHeader = isSpiritualGifts || isFruitLife || isDesignPd;
  const headerClass = isDesignPd ? "designpd-course" : isFruitLife ? "fruitlife-course" : "spiritual-gifts-course";
  const trackClass = isDesignPd ? "designpd-top-racetrack" : isFruitLife ? "fruitlife-top-racetrack" : "spiritual-gifts-top-racetrack";
  const fruitLifeReviewQuery = reviewQuery(reviewParams);
  const baseCourseQuery = fruitLifeLane
    ? `?lane=fruitlife${fruitLifeReviewQuery ? `&${fruitLifeReviewQuery.slice(1)}` : ""}`
    : fruitLifeReviewQuery;
  const courseQuery = tracksOrigin ? `${baseCourseQuery}${baseCourseQuery ? "&" : "?"}origin=${origin}` : baseCourseQuery;

  if (!course) {
    notFound();
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const learnerName = String(user?.user_metadata?.full_name || user?.user_metadata?.name || "").trim().slice(0,80);
  const reviewReport = await anonymousCourseReview() ? null :
    (await getHeatherReviewReport(reviewParams)) ??
    (await getNewReviewReport(reviewParams));
  const savedAssessmentReport =
    reviewReport ??
    (user
      ? await getAssessmentSnapshotsForUser(user.id, normalizeEmail(user.email))
      : { all: [], latest: [] });
  const completedAssessmentReport = await courseAssessmentReport(savedAssessmentReport, user ?? {id:"",email:""});
  const journeySaved = query?.from === "journey" && isSpiritualGifts ? completedJourneyGifts(savedAssessmentReport.all) : undefined;
  const assessmentReport = query?.from === "journey" && isSpiritualGifts ? {all:savedAssessmentReport.all,latest:journeySaved?[journeySaved]:[]} : completedAssessmentReport;
  const accessReport =
    course.slug === "designpd-alignment" && reviewReport && user
      ? await courseAssessmentReport(await getAssessmentSnapshotsForUser(user.id, normalizeEmail(user.email)), user)
      : assessmentReport;
  await requireTrailCourseAssessment({
    allowIntroduction: spiritualPrototype,
    slug: course.slug,
    snapshots: accessReport.all,
    email: normalizeEmail(user?.email),
    signedIn: Boolean(user),
    preview: Boolean(reviewReport),
    params: reviewParams,
  });
  const spiritualState = spiritualPrototype && user ? await spiritualGiftsCourseState(user) : null;
  if (spiritualState && !spiritualState.assessmentComplete && reviewParams?.lesson && reviewParams.lesson !== course.modules[0].lessons[0].slug) {
    redirect(`/courses/${course.slug}?lesson=${course.modules[0].lessons[0].slug}`);
  }
  const insights = buildAssessmentCourseInsights(
    assessmentReport,
    course.assessmentType,
  );

  // Genuine signed-in DesignID only: PD review/demo payloads must never stand in
  // for this learner's saved identity scores. Existing access/scoring is unchanged.
  const identityReport = user ? accessReport : { all: [], latest: [] };
  const identityContext = buildDesignIdContext(identityReport);
  const designIdSnapshot = isDesignPd ? {
    connected: Boolean(user && getLatestSnapshot(identityReport, "designid")),
    primary: identityContext.primary,
    secondary: identityContext.secondary,
    scores: [
      { name: "Architect", points: identityContext.architectPts, band: identityContext.architectBand },
      { name: "Artisan", points: identityContext.artisanPts, band: identityContext.artisanBand },
      { name: "Shepherd", points: identityContext.shepherdPts, band: identityContext.shepherdBand },
      { name: "Steward", points: identityContext.stewardPts, band: identityContext.stewardBand },
    ],
  } : undefined;

  return (
    <main
      className={`course-shell course-shell-${course.accent}${hasIllustratedHeader ? ` journey-shell ${headerClass}-shell` : ""}${fruitLifeLane ? " fruitlife-release-shell" : ""}${sceneEnabled ? " sg-expedition-shell" : ""}`}
    >
      {fruitLifeLane ? (
        <FruitLifeMiniNav reviewQuery={fruitLifeReviewQuery} />
      ) : null}
      <nav className="course-nav" aria-label="Trail navigation">
        <a
          href={tracksOrigin ? cardHref : `/trailheads${courseQuery}#${course.assessmentType === "spiritual_gifts" ? "spiritual-gifts" : course.assessmentType === "fruit_360" ? "fruitlife-360" : course.assessmentType}`}
        >
          {tracksOrigin && origin === "field-kit" ? "Back to Field Kit" : "Back to Trailhead"}
        </a>
        <a href={withReviewQuery("/journey", reviewParams)}>
          Return to My Journey
        </a>
      </nav>
      {sceneEnabled ? (
        <header className="sg-course-heading"><p className="section-label">{fruitfulImmersive ? "A trail of grace & growth" : "A trail of grace & service"}</p><h1>{course.title}</h1><p>{course.tagline}</p></header>
      ) : hasIllustratedHeader ? (
        <>
          <header className={`journey-hero ${headerClass}-hero`}>
            <div>
              <h1>{course.title}</h1>
              <p className="lede">{course.tagline}</p>
            </div>
          </header>
          <nav
            className={`dydd-progress-racetrack journey-top-racetrack ${trackClass}`}
            aria-label={`${course.title} module navigation`}
          >
            <ol>
              {course.modules.map((module, index) => (
                <li key={module.slug}>
                  <a href={`/courses/${course.slug}${courseQuery}${courseQuery ? "&" : "?"}lesson=${encodeURIComponent(module.lessons[0].slug)}#${course.slug}-course-player`}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{module.title.replace(/^Module\s+\d+:\s*/i, "")}</strong>
                    <small>{module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}</small>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </>
      ) : (
        <header className="mini-course-logo-intro">
          <img src={course.logo} alt={`${course.title} logo`} />
        </header>
      )}

      {insights.rows.length ? (
        <PersonalizationContainer
          className={`mini-course-personalization mini-course-personalization-${course.accent}`}
          aria-label={`${course.title} personalization`}
        >
          {!fruitLifeLane ? <summary>Your assessment connection</summary> : null}
          <div className="course-personalization-label-row">
            <p className="section-label">Personalization</p>
            {insights.note ? (
              <p className="course-personalization-note">{insights.note}</p>
            ) : null}
          </div>
          <dl className="lesson-insight-list mini-course-insight-list">
            {insights.rows.slice(0, 5).map((row) => (
              <div key={`${row.label}-${row.value}`}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </PersonalizationContainer>
      ) : null}

      <div id={`${course.slug}-course-player`}>
        <ReflectionCourseShell courseSlug={course.slug} inlineEntry>
          <AssessmentCourseNavigator
            learnerName={learnerName}
            designPdPrototype={designPdPrototype}
            spiritualPrototype={spiritualPrototype}
            fruitfulImmersive={fruitfulImmersive}
            immersive={sceneEnabled || !fruitLifeLane}
            accent={course.accent}
            assessmentLabel={course.title}
            connected={insights.connected}
            completionHref={cardHref}
            courseSlug={course.slug}
            insights={insights.rows}
            designIdSnapshot={designIdSnapshot}
            modules={spiritualState ? spiritualGiftsTeachingModules(course.modules, spiritualState.assessmentComplete) : course.modules}
            reviewQuery={courseQuery}
            showPersonalization={false}
            showStandaloneLessonLink={false}
          />
        </ReflectionCourseShell>
      </div>
    </main>
  );
}
