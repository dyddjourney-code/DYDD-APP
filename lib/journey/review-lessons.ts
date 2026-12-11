import storyDesire from "@/content/journey/story-desire-review-2026-11-19.json";
import giftsNiche from "@/content/journey/gifts-niche-review-2026-11-19.json";
import legacyKeys from "@/content/journey/four-sections-legacy-keys-2026-11-19.json";
import type { JourneyLessonBlock } from "./dydd-course-outline";
import type { CareStep, JourneyPrompt } from "./dydd-journey";

type Draft = {
  title: string; focus: string[]; lessonMainIdea: string;
  lessonBody: JourneyLessonBlock[]; careIntro: string; careTitle?: string;
  care: {stage: CareStep; explanation: string; prompt: string; questionId?: string}[];
  prayer: string; nextStep: string; sources: string[];
  activityRemoved?: boolean; authoredActivity?: boolean; pathfinderIntro?: string; pathfinderIntroBlocks?: ({type: "paragraph"; text: string} | {type: "list"; items: string[]})[];
};
type Legacy = {type: string; prompts: JourneyPrompt[]; module: string; sourceRow: number};
export type JourneyReviewLesson = Draft & {
  kind: "care" | "pathfinder" | "completion" | "teaching";
  prompts: JourneyPrompt[];
};
const stages: CareStep[] = ["connect", "act", "reflect", "explore"];
const drafts = {...storyDesire, ...giftsNiche} as unknown as Record<string, Draft>;
export const journeyReviewLessons: Record<string, JourneyReviewLesson> = Object.fromEntries(
  Object.entries(drafts).map(([slug, draft]) => {
    const legacy = (legacyKeys as unknown as Record<string, Legacy>)[slug];
    const kind = legacy.type === "pathfinder" ? "pathfinder" : legacy.type === "completion" ? "completion" : "care";
    if (draft.activityRemoved) return [slug, {...draft, kind: "teaching" as const, prompts: []}];
    // Pathfinder keeps its exact canonical declaration fields and distinct established rhythm.
    if (kind !== "care") return [slug, {...draft, kind, prompts: legacy.prompts}];
    const used = new Set<string>();
    const activeItems = draft.authoredActivity ? draft.care.filter(c => c.prompt.trim()) : stages.map(stage => draft.care.find(c => c.stage === stage)!);
    const prompts: JourneyPrompt[] = activeItems.map(item => {
      const stage = item.stage;
      const old = item.questionId ? legacy.prompts.find(p => p.id === item.questionId) : legacy.prompts.find(p => !used.has(p.id) && p.careStep === stage)
        ?? (stage === "connect" ? legacy.prompts.find(p => !used.has(p.id) && !p.careStep) : undefined);
      if (old) used.add(old.id);
      return {id: item.questionId ?? old?.id ?? slug + "-care-" + stage, careStep: stage,
        label: item.prompt, responseType: "long_text"};
    });
    // Ordinary drafts retain additional fields. Explicit source replacements define active fields only;
    // historical keys/answers remain in persisted snapshots and earlier-activity exports.
    for (const old of legacy.prompts) if (!draft.authoredActivity && !used.has(old.id)) prompts.push({...old, careStep: old.careStep ?? "reflect"});
    return [slug, {...draft, kind, prompts}];
  })
);
