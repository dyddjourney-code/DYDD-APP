import { anonymousCourseReview } from "@/lib/trails/anonymous-review";
import { requirePersonalMembershipContent } from "@/lib/commerce/account-access";
import { journeySpiritualGiftsSnapshot } from "@/lib/journey/spiritual-gifts-snapshot";
import { journeySlug, latestJourneySources, sourcesForJourneyRound, type JourneyAssessmentSource } from "@/lib/reflections/journey-assessments";
import { courseAssessmentEligibility, reportCompletedAt } from "@/lib/trails/course-eligibility";
import { previewParams, previewReflectionData } from "@/lib/reflections/preview";
import { journeyDesignIdSnapshot, journeyReflectionNames, journeyCapacityScores } from "@/lib/journey/designid-snapshot";
import { getAssessmentSnapshotsForUser } from "@/lib/assessments/student-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeEmail } from "@/lib/identity/email";
import { getHeatherReviewReport, getNewReviewReport, type ReviewSearchParams } from "@/lib/review/heather";
import { isOwnerCoursePreview, designIdCourseReviewParams } from "@/lib/trails/course-preview";
import { ReflectionCourseShell } from "@/components/reflection-course-shell";
import { ReflectionAnswer } from "@/components/reflection-session";
import {
  dyddMainCourseOutline,
  dyddMainCourseStats,
} from "@/lib/journey/dydd-course-outline";
import { dyddJourney } from "@/lib/journey/dydd-journey";
import { getFacilitatorPlaybookStage } from "@/lib/journey/facilitator-playbook";
import { JourneyCourseNavigator } from "@/components/journey-course-navigator";
import { PageHelp } from "@/components/page-help";

const careLabels = {
  act: "Act",
  connect: "Connect",
  explore: "Explore",
  reflect: "Reflect",
};

type JourneyPageProps = {
  searchParams?: Promise<ReviewSearchParams & {
    message?: string;
    saved?: string;
  }>;
};

export default async function JourneyPage({ searchParams }: JourneyPageProps) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const reviewParams = designIdCourseReviewParams(params);
  if (!await anonymousCourseReview() && !isOwnerCoursePreview(reviewParams)) await requirePersonalMembershipContent(user, "/journey");
  const allAssessmentReport = await anonymousCourseReview() ? {all: [], latest: []} : (await getHeatherReviewReport(reviewParams)) ?? (await getNewReviewReport(reviewParams)) ?? (user ? await getAssessmentSnapshotsForUser(user.id, normalizeEmail(user.email)) : {all: [], latest: []});
  // Teaching personalization and saved writing use the same round-specific sources.
  const eligibleSources: JourneyAssessmentSource[] = (await Promise.all((["designid", "spiritual_gifts"] as const).map(async assessmentType => {
    const eligible = await courseAssessmentEligibility(assessmentType, user ?? {id:"",email:""}, allAssessmentReport.all);
    return eligible.reports.map(r => ({id:r.id, assessmentType, completedAt: reportCompletedAt(r), label: assessmentType}));
  }))).flat();
  const preview = await anonymousCourseReview() ? null : previewParams(params ?? {});
  let currentRound = preview ? (await previewReflectionData(preview, journeySlug)).rounds[0] : null;
  if (!preview && user) {
    const savedRound = await supabase.from("reflection_rounds").select("*").eq("user_id", user.id).eq("course_slug", journeySlug).order("started_at", {ascending:false}).order("id", {ascending:false}).limit(1).maybeSingle();
    if (savedRound.error) throw Error("Could not open your saved Journey assessment sources. Please reload; your reflections are unchanged.");
    currentRound = savedRound.data;
  }
  const sources = currentRound ? sourcesForJourneyRound(currentRound, eligibleSources) : latestJourneySources(eligibleSources);
  const chosen = allAssessmentReport.all.filter(r => sources.some(source => source.id === r.id));
  const assessmentReport = {all: chosen, latest: chosen};
  const designIdSnapshotHtml = journeyDesignIdSnapshot(assessmentReport);
  const spiritualGiftsSnapshotHtml = journeySpiritualGiftsSnapshot(assessmentReport);

  return (
    <main className="journey-shell dydd-journey-class">
      <header className="journey-hero">
        <div>
          <p className="eyebrow">Full DYDD journey</p>
          <h1>{dyddJourney.title}</h1>
          <p className="lede">You are on purpose, for purpose.</p>
        </div>
      </header>

      <section
        className="dydd-progress-racetrack journey-top-racetrack"
        aria-label="Journey module quick reference"
      >
        <ol>
          {dyddMainCourseOutline.map((module, index) => (
            <li key={module.slug}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{module.title}</strong>
              <small>{module.units.length} units</small>
            </li>
          ))}
        </ol>
      </section>

      <PageHelp
        items={[
          "Use the course map to move lesson by lesson through the full DYDD class.",
          "Workbook prompts sit at the bottom of the matching lesson so each entry can become part of the learner record.",
          "Pathfinder lessons collect niche language chapter by chapter for the final declaration.",
        ]}
        title="How to walk the Journey"
      />

      <ReflectionCourseShell courseSlug="discover-your-divine-design" compactControls>
        <JourneyCourseNavigator learnerName={String(user?.user_metadata?.full_name || user?.user_metadata?.name || "").trim().slice(0,80)} modules={dyddMainCourseOutline} designIdSnapshotHtml={designIdSnapshotHtml} spiritualGiftsSnapshotHtml={spiritualGiftsSnapshotHtml} reflectionNames={journeyReflectionNames(assessmentReport)} capacityScores={journeyCapacityScores(assessmentReport)} />

        {params?.saved ? (
          <p className="journey-save-notice">
            Saved {params.saved} workbook responses.
          </p>
        ) : params?.message ? (
          <p className="journey-save-notice">{params.message}</p>
        ) : null}

        {/* Retain the historical source appendix in Git, not in the learner DOM.
            Mounting its duplicate workbook fields also mounts their effects on phones. */}
        {false && <>
        <details className="journey-advanced-planning">
          <summary>
            <span>Course architecture</span>
            <strong>
              Open the source materials, outline stats, and progress model
            </strong>
          </summary>
          <section
            className="journey-source-band"
            aria-label="Source materials"
          >
            <div>
              <p className="section-label">Source material</p>
              <h2>Built from the real class, book, and workbook.</h2>
            </div>
            <ul>
              {dyddJourney.sourceMaterials.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </section>

          <section
            className="dydd-course-overview"
            aria-label="DYDD course map overview"
          >
            <div className="dydd-course-heading">
              <p className="section-label">Main course outline</p>
              <h2>A complete lesson path from welcome to niche declaration.</h2>
              <p>
                The uploaded spreadsheet is now translated into explicit course
                units with content indicators, workbook attachments, DesignID
                reflections, assessment steps, and Pathfinder checkpoints.
              </p>
            </div>
            <dl className="dydd-course-stats">
              <div>
                <dt>{dyddMainCourseStats.moduleCount}</dt>
                <dd>Modules</dd>
              </div>
              <div>
                <dt>{dyddMainCourseStats.unitCount}</dt>
                <dd>Lessons and checkpoints</dd>
              </div>
              <div>
                <dt>{dyddMainCourseStats.designIdReflectionCount}</dt>
                <dd>DesignID reflections</dd>
              </div>
              <div>
                <dt>{dyddMainCourseStats.pathfinderCount}</dt>
                <dd>Pathfinder moments</dd>
              </div>
            </dl>
          </section>

          <section
            className="dydd-progress-racetrack"
            aria-label="Course progress preview"
          >
            <div>
              <p className="section-label">Progress model</p>
              <h2>
                Built for solo learners now and Camp Circle visibility later.
              </h2>
              <p>
                Each unit has a stable slug and type, so progress can eventually
                be shown for every person without exposing private workbook
                entries.
              </p>
            </div>
            <ol>
              {dyddMainCourseOutline.map((module, index) => (
                <li key={module.slug}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{module.title}</strong>
                  <small>{module.units.length} units</small>
                </li>
              ))}
            </ol>
          </section>
        </details>

        <details className="journey-advanced-planning">
          <summary>
            <span>Advanced build layer</span>
            <strong>
              Open the legacy workbook, CARE, facilitator, and Dydi planning
              structure
            </strong>
          </summary>
          <section
            className="journey-chapter-nav"
            aria-label="Journey chapter shortcuts"
          >
            {dyddJourney.stages.map((stage, index) => (
              <a href={`#${stage.slug}`} key={stage.slug}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{stage.title}</strong>
                <small>{stage.classWeek}</small>
              </a>
            ))}
          </section>

          <section className="journey-stage-stack" aria-label="Journey stages">
            {dyddJourney.stages.map((stage) => {
              const playbookStage = getFacilitatorPlaybookStage(stage.slug);

              return (
                <article
                  className="journey-stage"
                  id={stage.slug}
                  key={stage.slug}
                >
                  <div className="journey-stage-intro">
                    <p className="section-label">{stage.classWeek}</p>
                    <h2>{stage.title}</h2>
                    <p>{stage.summary}</p>
                    <small>{stage.sourcePages}</small>
                  </div>

                  {stage.assessmentCallouts?.length ? (
                    <div className="journey-assessment-callouts">
                      {stage.assessmentCallouts.map((callout) => (
                        <section key={`${stage.slug}-${callout.assessment}`}>
                          <span>{callout.assessment}</span>
                          <h3>{callout.title}</h3>
                          <p>{callout.body}</p>
                        </section>
                      ))}
                    </div>
                  ) : null}

                  {stage.sampleLessons?.length ? (
                    <section
                      className="journey-sample-lessons"
                      aria-label={`${stage.title} sample lessons`}
                    >
                      <div className="journey-sample-lessons-heading">
                        <p className="section-label">
                          Course receiving structure
                        </p>
                        <h3>
                          Sample lessons that can sit above the workbook flow.
                        </h3>
                        <p>
                          These are starter lesson blocks for the course map you
                          are building now: module introduction, teaching media,
                          practical focus, and the handoff into CARE or
                          Pathfinder.
                        </p>
                      </div>
                      <div className="journey-sample-lesson-grid">
                        {stage.sampleLessons.map((lesson, lessonIndex) => (
                          <article
                            className="journey-sample-lesson"
                            key={lesson.title}
                          >
                            <div className="journey-sample-copy">
                              <div className="journey-sample-title-row">
                                <p className="section-label">
                                  {lesson.eyebrow}
                                </p>
                                <h4>{lesson.title}</h4>
                                <span>{lesson.duration}</span>
                              </div>
                              <p className="journey-lesson-summary">
                                {lesson.summary}
                              </p>

                              {lesson.anchorVerse ? (
                                <blockquote className="journey-lesson-verse">
                                  <p>{lesson.anchorVerse.text}</p>
                                  <cite>{lesson.anchorVerse.reference}</cite>
                                </blockquote>
                              ) : null}

                              <section
                                className="journey-lesson-focus"
                                aria-label={`${lesson.title} focus`}
                              >
                                <p className="section-label">Lesson focus</p>
                                <ul>
                                  {lesson.focus.map((item) => (
                                    <li key={item}>{item}</li>
                                  ))}
                                </ul>
                              </section>

                              <div className="journey-lesson-teaching-stack">
                                {lesson.teachingSections.map((section) => (
                                  <section
                                    key={`${lesson.title}-${section.title}`}
                                  >
                                    <p className="section-label">
                                      {section.label}
                                    </p>
                                    <h5>{section.title}</h5>
                                    {section.body.map((paragraph) => (
                                      <p key={paragraph}>{paragraph}</p>
                                    ))}
                                  </section>
                                ))}
                              </div>

                              <section
                                className="journey-lesson-practice"
                                aria-label={`${lesson.title} practice`}
                              >
                                <p className="section-label">
                                  {lesson.practice.title}
                                </p>
                                <strong>{lesson.practice.prompt}</strong>
                              </section>

                              <p className="journey-lesson-next">
                                <span>Next</span>
                                {lesson.nextStep}
                              </p>
                            </div>
                            <figure
                              className={
                                lesson.mediaType === "video"
                                  ? "journey-sample-media video"
                                  : "journey-sample-media"
                              }
                            >
                              {lesson.image ? (
                                <img
                                  src={lesson.image}
                                  alt={lesson.mediaLabel ?? lesson.title}
                                />
                              ) : null}
                              {lesson.mediaType === "video" ? (
                                <span
                                  aria-hidden="true"
                                  className="journey-video-play"
                                >
                                  <svg fill="none" viewBox="0 0 42 42">
                                    <circle
                                      cx="21"
                                      cy="21"
                                      r="20"
                                      fill="#fffaf0"
                                      stroke="#243f27"
                                      strokeWidth="2"
                                    />
                                    <path
                                      d="m18 14 11 7-11 7V14Z"
                                      fill="#476b42"
                                      stroke="#243f27"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </span>
                              ) : null}
                              <figcaption>
                                Lesson{" "}
                                {String(lessonIndex + 1).padStart(2, "0")} media
                                space
                              </figcaption>
                            </figure>
                          </article>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  <details className="journey-build-accordion">
                    <summary>
                      <span>Build notes</span>
                      <strong>
                        Open the video, interaction, Dydi, and database planning
                        layer
                      </strong>
                    </summary>
                    <div className="journey-stage-grid">
                      <section>
                        <h3>Video intro</h3>
                        <p>{stage.videoIntro}</p>
                      </section>
                      <section>
                        <h3>Interactive moves</h3>
                        <ul>
                          {stage.contentMoves.map((move) => (
                            <li key={move}>{move}</li>
                          ))}
                        </ul>
                      </section>
                      <section>
                        <h3>Dydi context</h3>
                        <p>{stage.dydiContext}</p>
                      </section>
                      <section>
                        <h3>Database record</h3>
                        <p>{stage.databaseRecord}</p>
                      </section>
                    </div>
                  </details>

                  {playbookStage ? (
                    <details
                      className="journey-facilitator-card"
                      aria-label={`${stage.title} facilitator playbook`}
                    >
                      <summary className="journey-facilitator-heading">
                        <div
                          className="host-playbook-icon mini"
                          aria-hidden="true"
                        >
                          <svg fill="none" viewBox="0 0 64 64">
                            <path
                              d="M13 12h25a10 10 0 0 1 10 10v30H23a10 10 0 0 1-10-10Z"
                              fill="#fffaf0"
                              stroke="#243f27"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="3"
                            />
                            <path
                              d="M22 22h17M22 30h15M22 38h11"
                              stroke="#739d5e"
                              strokeLinecap="round"
                              strokeWidth="3"
                            />
                            <path
                              d="m45 12 7-5 4 8-7 5Z"
                              fill="#d4a451"
                              stroke="#6f4d20"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="3"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="section-label">
                            John's facilitator playbook
                          </p>
                          <h3>
                            {playbookStage.session}: {playbookStage.title}
                          </h3>
                        </div>
                      </summary>
                      <div className="facilitator-coach-grid">
                        <section>
                          <span>In the moment</span>
                          <ul>
                            {playbookStage.inTheMoment.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </section>
                        <section>
                          <span>Prepare next</span>
                          <ul>
                            {playbookStage.prepareNext.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </section>
                        <section>
                          <span>Email queue</span>
                          <ul>
                            {playbookStage.emails.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </section>
                        <section>
                          <span>Pull from appendix</span>
                          <ul>
                            {playbookStage.resources.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </section>
                      </div>
                    </details>
                  ) : null}

                  <div className="journey-workbook-form">
                    <div className="journey-section-stack">
                      {stage.sections.map((section, sectionIndex) => (
                        <details key={section.slug} open={sectionIndex === 0}>
                          <summary>
                            <span>{section.sourceRef}</span>
                            <strong>{section.title}</strong>
                            <small>{section.purpose}</small>
                          </summary>
                          <div className="journey-care-grid">
                            {Object.entries(section.care).map(
                              ([careStep, body]) => (
                                <section key={`${section.slug}-${careStep}`}>
                                  <span>
                                    {
                                      careLabels[
                                        careStep as keyof typeof careLabels
                                      ]
                                    }
                                  </span>
                                  <p>{body}</p>
                                </section>
                              ),
                            )}
                          </div>
                          <div className="journey-prompt-grid">
                            {section.prompts.map((prompt) => (
                              <ReflectionAnswer
                                key={prompt.id}
                                questionId={prompt.id}
                              />
                            ))}
                          </div>
                        </details>
                      ))}
                    </div>

                    {stage.pathfinder ? (
                      <section className="journey-pathfinder-card">
                        <div>
                          <p className="section-label">Pathfinder</p>
                          <h3>{stage.pathfinder.title}</h3>
                          <p>{stage.pathfinder.body}</p>
                        </div>
                        <div className="journey-prompt-grid">
                          {stage.pathfinder.prompts.map((prompt) => (
                            <ReflectionAnswer
                              key={prompt.id}
                              questionId={prompt.id}
                            />
                          ))}
                        </div>
                      </section>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </section>
        </details>
        </>}

      </ReflectionCourseShell>
    </main>
  );
}
