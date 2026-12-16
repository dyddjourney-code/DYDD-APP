/** Navigation-only context: never accepts a caller-provided redirect URL. */
export type JourneyReturnTrail = "designid" | "gifts";
export function isJourneyOrigin(value: unknown): value is "journey" {
  return value === "journey";
}
const trails = {
  designid: { course: "designid-foundations", first: "welcome-to-designid", unpack: "identity-the-designid-lens-what-is-in-the-report-19" },
  gifts: { course: "spiritual-gifts-service", first: "welcome-to-spiritual-gifts", unpack: "gifts-unpack-your-spiritual-gifts-59" },
} as const;
export function journeyCourseStart(trail: JourneyReturnTrail) {
  const target = trails[trail];
  return `/courses/${target.course}?from=journey&lesson=${target.first}`;
}
export function journeyCourseReturn(trail: JourneyReturnTrail) {
  return `/journey?lesson=${trails[trail].unpack}`;
}
