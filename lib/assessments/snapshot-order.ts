import type { AssessmentSnapshotSummary } from "./student-context";

/** Submission/completion time wins; imports must not make an older run current.
 * A native run without a source timestamp uses its own creation time. Equal
 * imports resolve by creation time then ID, independent of database row order. */
export function snapshotCompletedAt(snapshot: AssessmentSnapshotSummary) {
  return snapshot.source_submitted_at && Number.isFinite(Date.parse(snapshot.source_submitted_at))
    ? snapshot.source_submitted_at : snapshot.created_at;
}
export function newestSnapshotsFirst(a: AssessmentSnapshotSummary, b: AssessmentSnapshotSummary) {
  return (Date.parse(snapshotCompletedAt(b)) || 0) - (Date.parse(snapshotCompletedAt(a)) || 0)
    || (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0)
    || b.id.localeCompare(a.id);
}
