import { journeyCompletedAt } from "./designid-gate";
import { displayDateTime, getLatestSnapshot, snapshotSection, type StudentAssessmentReport } from '@/lib/assessments/student-context';

const escape = (value: unknown) => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');

/** Serializable, read-only projection of the latest completed owned saved result selected by Journey. */
export type JourneySpiritualGiftsSnapshotData = {
  date: string;
  topGifts: string[];
  /** Canonical authenticated artifact renderer, not a reconstructed report. */
  snapshotHref: string;
};

export function journeySpiritualGiftsSnapshotData(report: StudentAssessmentReport): JourneySpiritualGiftsSnapshotData | null {
  const snapshot = getLatestSnapshot(report, 'spiritual_gifts');
  if (!snapshot) return null;
  const summary = snapshotSection(snapshot, 'summary');
  const payload = snapshot.scores.reportPayload && typeof snapshot.scores.reportPayload === 'object' && !Array.isArray(snapshot.scores.reportPayload) ? snapshot.scores.reportPayload as Record<string, unknown> : {};
  const top = Array.isArray(snapshot.scores.topGifts) ? snapshot.scores.topGifts : [];
  // Preserve saved rank, including partial native/historical topGifts records.
  const topGifts = [1, 2, 3, 4, 5].flatMap(rank => {
    const gift = top[rank - 1];
    const name = gift && typeof gift === 'object' && 'label' in gift && typeof gift.label === 'string' && gift.label.trim()
      ? gift.label : summary[`Top${rank}_Name`] ?? payload[`Top${rank}_Name`] ?? snapshot.scores[`Top${rank}_Name`];
    return typeof name === 'string' && name.trim() ? [name] : [];
  });
  return {
    date: displayDateTime(journeyCompletedAt(snapshot)),
    topGifts,
    snapshotHref: `/api/artifacts/${encodeURIComponent(snapshot.id)}/download?view=snapshot`,
  };
}

/**
 * Backward-compatible HTML plus encoded compact data for JourneyGiftsSnapshot.
 * The modal must use snapshotHref: this compact HTML is not the artifact report.
 */
export function journeySpiritualGiftsSnapshot(report: StudentAssessmentReport) {
  const data = journeySpiritualGiftsSnapshotData(report);
  if (!data) return '<section class="journey-gifts-snapshot" aria-label="Your Spiritual Gifts"><h3>Your Spiritual Gifts</h3><p role="status">No completed Spiritual Gifts result is connected yet. Return to Assessment Time to complete your assessment and course. Your existing completed result counts.</p></section>';
  return `<section class="journey-gifts-snapshot" data-gifts-snapshot="${escape(encodeURIComponent(JSON.stringify(data)).replaceAll("'", "%27"))}" aria-label="Your Spiritual Gifts"><h3>Your Spiritual Gifts</h3><p>${escape(data.date)}</p>${data.topGifts.length ? `<ul>${data.topGifts.map(name => `<li>${escape(name)}</li>`).join('')}</ul>` : '<p>Your saved report is connected; individual gift labels are not available in this result version.</p>'}</section>`;
}
