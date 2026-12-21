import "server-only";
import { latestByAssessment, type StudentAssessmentReport } from "@/lib/assessments/student-context";
import { courseAssessmentEligibility } from "@/lib/trails/course-eligibility";

/** All historical records remain available to ownership/prerequisite checks.
 * Teaching uses exactly one latest eligible completed result per assessment,
 * never an older import, an in-progress attempt, or a prior reflection round. */
export async function courseAssessmentReport(
  report: StudentAssessmentReport,
  user: { id: string; email?: string },
): Promise<StudentAssessmentReport> {
  const latest = (await Promise.all(latestByAssessment(report.all).map(async snapshot => {
    // Pathways has no scored-completion contract in the legacy eligibility API.
    if (!["designid", "designpd", "spiritual_gifts", "fruit_360"].includes(snapshot.assessment_type)) return snapshot;
    const eligible = await courseAssessmentEligibility(snapshot.assessment_type, user, report.all);
    return eligible.reports[0];
  }))).filter((snapshot): snapshot is StudentAssessmentReport["all"][number] => Boolean(snapshot));
  return { all: report.all, latest };
}
