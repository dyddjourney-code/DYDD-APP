import { anonymousCourseReview } from "./anonymous-review";
import { sandbox2SceneReviewEnabled } from "@/lib/basecamp/scene-review";
import { hasSandbox2OwnerAccess, sandbox2OwnerRuntime } from '@/lib/commerce/sandbox2-owner-access';
import { testBillingEnabled } from "@/lib/commerce/test-billing-config";
import { membershipBackedCourse, requirePersonalMembershipContent } from "@/lib/commerce/account-access";
import { getLearningLesson } from "@/lib/courses/course-catalog";
import { courseCardHref, courseOrigin } from "./course-origin";
import { isOwnerCoursePreview } from "./course-preview";
import { redirect } from "next/navigation";
import type { AssessmentSnapshotSummary } from "@/lib/assessments/student-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { courseAssessmentEligibility } from "./course-eligibility";
import { hasDesignPdCourseAccess } from "@/lib/designpd/access";
import { trailDefinitions, isTrailAssessmentComplete } from "./catalog";
import { withReviewQuery, type ReviewSearchParams } from "@/lib/review/heather";
export async function requireTrailCourseAssessment({
  slug,
  snapshots,
  email,
  signedIn,
  preview,
  params,
  allowIntroduction = false,
}: {
  allowIntroduction?: boolean;
  slug: string;
  snapshots: AssessmentSnapshotSummary[];
  email: string;
  signedIn: boolean;
  preview: boolean;
  params?: ReviewSearchParams & { lane?: string; origin?: string; lesson?: string };
}) {
  const trail = trailDefinitions.find((t) => t.courseSlug === slug);
  if (!trail) return;
  if (await anonymousCourseReview()) return;
  if (isOwnerCoursePreview(params)) return;
  // Re-authenticate the real owner; caller booleans/email/preview data are not authority.
  if (signedIn && sandbox2OwnerRuntime()) {
    const db = await createSupabaseServerClient();
    const { data: { user } } = await db.auth.getUser();
    if (user && await hasSandbox2OwnerAccess(user.id)) return;
  }
  if (signedIn && (testBillingEnabled()||sandbox2OwnerRuntime()) && membershipBackedCourse(slug)) {
    const db = await createSupabaseServerClient();
    const { data: { user } } = await db.auth.getUser();
    await requirePersonalMembershipContent(user, `/courses/${slug}`);
  }
  const mini = params?.lane === "fruitlife";
  const tracksOrigin = trail.id === "designpd" || trail.id === "fruitlife-360" || trail.id === "spiritual-gifts";
  const origin = (trail.id === "fruitlife-360" || trail.id === "spiritual-gifts") ? "field-kit" : courseOrigin(params?.origin);
  const trailHref = tracksOrigin ? withReviewQuery(courseCardHref(slug, origin), params) :
    withReviewQuery(`/trailheads${mini ? "?lane=fruitlife" : ""}`, params) + `#${trail.id}`;
  const query = new URLSearchParams({ origin });
  if (mini) query.set("lane", "fruitlife");
  if (params?.lesson && getLearningLesson(slug, params.lesson)) query.set("lesson", params.lesson);
  const loginReturn = tracksOrigin ? withReviewQuery(`/courses/${slug}?${query}`, params) : trailHref;
  // Preview data never grants access to the paid expansion.
  if (trail.id === "designpd" && !signedIn)
    redirect(`/login?next=${encodeURIComponent(loginReturn)}`);
  if (!signedIn && !preview)
    redirect(`/login?next=${encodeURIComponent(loginReturn)}`);
  // Sandbox2 introduction is accessible before the assessment; later lessons are
  // gated by exact saved-result state in the page, navigator and progress API.
  if (allowIntroduction && signedIn && slug === "spiritual-gifts-service" && sandbox2OwnerRuntime()) return;
  let completed = isTrailAssessmentComplete(trail.assessmentType, snapshots);
  if (trail.id === "fruitlife-360" && signedIn) {
    // Re-authenticate here rather than accepting a caller's email or preview snapshots.
    const db = await createSupabaseServerClient();
    const { data: { user } } = await db.auth.getUser();
    completed = Boolean(user && (await courseAssessmentEligibility(trail.assessmentType, user, snapshots)).ready);
  }

  if (
    !completed ||
    (trail.id === "designpd" && !hasDesignPdCourseAccess(email, snapshots))
  ) {
    if (signedIn && sandbox2OwnerRuntime() && await sandbox2SceneReviewEnabled()) redirect(`/courses/arrival/${trail.id}`);
    redirect(trailHref);
  }
}
