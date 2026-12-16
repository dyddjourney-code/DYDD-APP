import { journeyCompletedAt } from "./designid-gate";
import { capacityReflections, capacityScore, type AppliedCapacityScores } from "@/lib/journey/applied-capacity";
import { mobileComparisonTables } from "@/lib/courses/mobile-comparison-tables";
import { buildDesignIdContext, displayDateTime, getLatestSnapshot, type StudentAssessmentReport } from "@/lib/assessments/student-context";
import { personalizeDesignIdAuthored } from "@/lib/courses/designid-authored-personalization";

const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const names = ["Architect", "Artisan", "Shepherd", "Steward"];
/** Read-only projection of the same authenticated saved report used by DesignID lessons. */
export function journeyDesignIdSnapshot(assessmentReport: StudentAssessmentReport) {
  const snapshot = getLatestSnapshot(assessmentReport, "designid");
  if (!snapshot) return '<section class="journey-designid-snapshot" aria-label="Your DesignID Snapshot"><h3>Your DesignID Snapshot</h3><p role="status">No saved DesignID report is connected here yet. Your personal results will appear here when your completed assessment is connected to this account.</p></section>';
  const payloadValue = snapshot.scores.reportPayload;
  const payload = payloadValue && typeof payloadValue === "object" && !Array.isArray(payloadValue) ? payloadValue as Record<string, unknown> : {};
  // Native/historical records can retain the complete report only in reportPayload.
  const savedSnapshot = {...snapshot, scores: {...payload, ...snapshot.scores}};
  const savedReport = {...assessmentReport, latest: assessmentReport.latest.map(row => row.id === snapshot.id ? savedSnapshot : row)};
  const report: Record<string, string> = buildDesignIdContext(savedReport);
  // The primary shadow label is not the separate integrative Potential_Shadow warning.
  report.reflectionShadow = [snapshot.scores.summary, snapshot.scores.profileLanguage, snapshot.scores.scores, payload, snapshot.scores]
    .map(section => section && typeof section === "object" && !Array.isArray(section) ? (section as Record<string, unknown>).Reflection_Shadow : "")
    .filter(value => typeof value === "string" && value.trim())[0] as string || "";
  const value = (key: string) => escape(report[key] || "Not available in your saved report.");
  const savedImage = String(payload?.Chart_Image || payload?.qc_donut || snapshot.scores.Chart_Image || "");
  const points = names.map(name => report[name.toLowerCase() + "Pts"]);
  const complete = points.every(p => p !== "" && Number.isFinite(Number(p)) && Number(p) >= 0) && points.some(p => Number(p) > 0);
  // Original PDF's Quick View doughnut: same order, palette, 58% cutout and white borders.
  // Whole saved points match the report's last-mile score-display repair; no rescoring.
  const palette = ["#D4A451", "#647C9B", "#739D5E", "#5A496B"];
  const label = escape(names.map((name,i)=>name+" "+(points[i]||"not available")).join(", "));
  // SVG uses the report's saved points verbatim: same clockwise order, palette,
  // white dividers, and 58% cutout, without relying on an external chart service.
  let offset = 0;
  const total = points.reduce((sum,p)=>sum+Number(p),0);
  const arcs = complete ? points.map((point,i) => {
    const length=Number(point)/total*100;
    const arc=`<circle cx="100" cy="100" r="79" fill="none" stroke="${palette[i]}" stroke-width="42" pathLength="100" stroke-dasharray="${length} ${100-length}" stroke-dashoffset="${-offset}" transform="rotate(-90 100 100)" />`;
    offset+=length;
    return arc;
  }).join("") : "";
  const dividers = complete ? points.map((_,i)=> {
    const angle=(points.slice(0,i).reduce((sum,p)=>sum+Number(p),0)/total*360-90)*Math.PI/180;
    return `<line x1="${100+58*Math.cos(angle)}" y1="${100+58*Math.sin(angle)}" x2="${100+100*Math.cos(angle)}" y2="${100+100*Math.sin(angle)}" stroke="#fff" stroke-width="1.5"/>`;
  }).join("") : "";
  const scoreLabels = complete ? points.map((point,i)=> {
    if(Number(point)===0)return "";
    const angle=((points.slice(0,i).reduce((sum,p)=>sum+Number(p),0)+Number(point)/2)/total*360-90)*Math.PI/180;
    return `<text x="${100+79*Math.cos(angle)}" y="${100+79*Math.sin(angle)}" text-anchor="middle" dominant-baseline="central" style="fill:#fff;font:700 11px Arial,sans-serif">${escape(point)}</text>`;
  }).join("") : "";
  const chart = complete ? `<svg data-saved-designid-doughnut viewBox="0 0 200 200" role="img" aria-label="Your saved DesignID reflection scores: ${label}">${arcs}${dividers}${scoreLabels}</svg>`
    : /^https:\/\//.test(savedImage) ? `<img src="${escape(savedImage)}" alt="Your saved DesignID reflection scores: ${label}" />` : "";

  const context = {assessmentReport: savedReport, designId:report, displayName:"", isSignedIn:true};
  let shadowRow = 0;
  const shadow = personalizeDesignIdAuthored("{{ authored.shadow_matrix }}", context)
    .replace('<thead><tr>', '<thead><tr><th scope="col" aria-label="Row"></th>')
    .replace(/<tr><td>/g, () => `<tr><th scope="row">${["A", "B", "C", "D"][shadowRow++]}</th><td>`);
  return `<section class="journey-designid-snapshot" aria-label="Your DesignID Snapshot"><h3>Your DesignID Snapshot</h3><p>DesignID assessment — ${escape(displayDateTime(journeyCompletedAt(snapshot)))}. Latest completed saved result.</p><dl class="journey-designid-labels">${[["Primary","primary"],["Secondary","secondary"],["Integrative","integrativeReflection"]].map(([label,key])=>`<div><dt>${label}</dt><dd>${value(key)}</dd></div>`).join("")}</dl><div class="journey-designid-score-layout"><section class="journey-designid-capacity"><h4>DesignID Capacity</h4><dl class="journey-designid-capacities" aria-label="Your reflection capacities">${names.map(name=>`<div data-reflection="${name.toLowerCase()}" style="border-left:4px solid ${palette[names.indexOf(name)]};padding-left:10px"><dt>${name}</dt><dd>${value(name.toLowerCase()+"Pts")} <small>· ${value(name.toLowerCase()+"Band")}</small></dd></div>`).join("")}</dl></section>${chart ? `<figure class="journey-designid-donut">${chart}<figcaption>${names.map(name=>`${name}: <strong>${value(name.toLowerCase()+"Pts")}</strong>`).join(" · ")}</figcaption></figure>` : '<p role="status">The scored wheel is not available in your saved report.</p>'}</div><h3>Your shadow reflections</h3><p class="journey-shadow-scroll-hint">Scroll across the chart to read every column.</p><div class="journey-shadow-scroll" role="region" aria-label="Your shadow reflection chart" tabindex="0">${mobileComparisonTables(shadow)}</div></section>`;
}

/** Names only, from the same saved-report projection; never substitute a demo profile. */
export function journeyReflectionNames(report: StudentAssessmentReport) {
  const snapshot = getLatestSnapshot(report, "designid");
  if (!snapshot) return { primary: "", secondary: "" };
  const payload = snapshot.scores.reportPayload;
  const scores = payload && typeof payload === "object" && !Array.isArray(payload) ? {...payload, ...snapshot.scores} : snapshot.scores;
  const context = buildDesignIdContext({...report, latest: report.latest.map(row => row.id === snapshot.id ? {...snapshot, scores} : row)});
  return {primary: context.primary || "", secondary: context.secondary || ""};
}

/** Existing canonical extraction includes historical reportPayload-only saved records. */
export function journeyCapacityScores(report: StudentAssessmentReport): AppliedCapacityScores {
  const context = buildDesignIdContext(report);
  return Object.fromEntries(capacityReflections.map(reflection => [reflection.name, capacityScore(context[reflection.key])]));
}
