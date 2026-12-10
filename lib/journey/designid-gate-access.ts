export const journeyDesignIdGateLesson = 'identity-assessment-time-designid';
/** Stable identity boundary; an absent boundary fails closed rather than unlocking later content. */
export function journeyDesignIdAllows(slug: string, slugs: string[], complete: boolean) {
 const index=slugs.indexOf(slug),boundary=slugs.indexOf(journeyDesignIdGateLesson);
 return index>=0 && (complete || boundary>=0 && index<=boundary);
}
