export const journeyDesignIdGateLesson = 'identity-assessment-time-designid';
/** Stable identity boundary; an absent boundary fails closed rather than unlocking later content. */
export function journeyDesignIdAllows(slug: string, slugs: string[], complete: boolean) {
 const index=slugs.indexOf(slug),boundary=slugs.indexOf(journeyDesignIdGateLesson);
 return index>=0 && (complete || boundary>=0 && index<=boundary);
}

export const journeyGiftsGateLesson = 'gifts-assessment-time-spiritual-gifts';
export type JourneyGateAccess = {journeyAssessmentRequired?:boolean;journeyAssessmentComplete?:boolean;journeyGiftsRequired?:boolean;journeyGiftsComplete?:boolean};
export function journeyAssessmentAllows(slug:string, slugs:string[], state:JourneyGateAccess) {
 if(state.journeyAssessmentRequired && !journeyDesignIdAllows(slug,slugs,Boolean(state.journeyAssessmentComplete)))return false;
 const index=slugs.indexOf(slug),boundary=slugs.indexOf(journeyGiftsGateLesson);
 return index>=0 && (!state.journeyGiftsRequired || state.journeyGiftsComplete || boundary>=0 && index<=boundary);
}
