"use client";
import { useAnonymousCourseReview } from "./anonymous-course-review";
import { journeySlug, journeyAssessmentTypes, sourcesForJourneyRound } from "@/lib/reflections/journey-assessments";
import { retiredPathfinderCanonical } from "@/lib/journey/pathfinder";
import { isSandbox } from '@/lib/environment';
import { CircleLessonCallout } from '@/components/circle-lesson-callout';
import { careDiscussionIds, discussionCourse, type DiscussionReminder } from '@/lib/reflections/discussion-catalog';
import { ReviewAwareLink } from "@/components/review-aware-link";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { reflectionReviewQuestions, type ReflectionQuestion } from "@/lib/reflections/catalog";
import type {
  ReflectionData,
  ReflectionEntry,
  ReflectionRound,
} from "@/lib/reflections/types";
function reflectionFetch(input: string, init?: RequestInit) {
  const url = new URL(input, window.location.origin);
  const current = new URLSearchParams(window.location.search);
  for (const name of ["review", "key", "notes"]) { const value = current.get(name); if (value) url.searchParams.set(name,value); }
  return fetch(url.pathname + url.search, init);
}
const date = (value: string) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
function ReflectionText({ text }: { text: string }) {
  return (
    <>
      {text
        .split(
          /(\/field-kit\/reflections\/[a-z0-9-]+\?round=[0-9a-f-]+#reflection-[a-zA-Z0-9%._~-]+)/g,
        )
        .map((part, index) =>
          part.startsWith("/field-kit/reflections/") ? (
            <ReviewAwareLink key={index} href={part}>
              Open source reflection
            </ReviewAwareLink>
          ) : (
            part
          ),
        )}
    </>
  );
}
type Session = {
  inlineEntry: boolean;
  setup: ReactNode;
  courseSlug: string;
  data: ReflectionData;
  round: ReflectionRound | null;
  loading: boolean;
  error: string;
  questions: ReflectionQuestion[];
  drafts: Record<string, string>;
  setDraft: (id: string, value: string) => void;
  save: (q: ReflectionQuestion) => Promise<boolean>;
  automatic: boolean;
  savingLesson: boolean;
  flush: () => Promise<boolean>;
  statuses: Record<string, string>;
  readOnly: boolean;
  recordPosition: (lessonSlug: string) => void;
  reload: () => Promise<void>;
  discussionEnabled: boolean;
  discussionQuestionIds: string[];
  reminderError: string;
  reminders: DiscussionReminder[];
  reminderDrafts: Record<string, { marked: boolean; note: string }>;
  reminderStatuses: Record<string, string>;
  setReminder: (id: string, marked: boolean, note: string) => void;
  saveReminder: (id: string) => Promise<boolean>;
};
const Context = createContext<Session | null>(null);
const empty: ReflectionData = {
  rounds: [],
  entries: [],
  reports: [],
  canStart: false,
  signedIn: false,
};
/** Anonymous content review uses only component memory: no API, round, or account writes. */
export function ReflectionSession(props: Parameters<typeof SavedReflectionSession>[0]) {
 const review=useAnonymousCourseReview();
 return review ? <AnonymousReflectionSession {...props}/> : <SavedReflectionSession {...props}/>;
}
function AnonymousReflectionSession({courseSlug,questions,children}:Parameters<typeof SavedReflectionSession>[0]) {
 const [drafts,setDrafts]=useState<Record<string,string>>({});
 const round:ReflectionRound={id:'anonymous-review',course_slug:courseSlug,last_lesson_slug:null,questions,assessment_snapshot_id:null,assessment_label:null,source:'anonymous-review',started_at:'2026-12-09T00:00:00Z',updated_at:'2026-12-09T00:00:00Z'};
 const noop=async()=>true;
 const session:Session={inlineEntry:true,setup:null,courseSlug,data:{...empty,rounds:[round],preview:true},round,loading:false,error:'',questions,drafts,setDraft:(id,value)=>setDrafts(d=>({...d,[id]:value})),save:noop,automatic:true,savingLesson:false,flush:noop,statuses:{},readOnly:false,recordPosition:()=>{},reload:async()=>{},discussionEnabled:false,discussionQuestionIds:[],reminderError:'',reminders:[],reminderDrafts:{},reminderStatuses:{},setReminder:()=>{},saveReminder:noop};
 return <Context.Provider value={session}><p role="status">Course review · Explore every lesson without signing in. Reflections stay only on this page; nothing is saved to an account.</p>{children}</Context.Provider>;
}
function SavedReflectionSession({
  courseSlug,
  questions,
  children,
  compactControls = false,
  inlineEntry = false,
}: {
  courseSlug: string;
  questions: ReflectionQuestion[];
  children: ReactNode;
  compactControls?: boolean;
  inlineEntry?: boolean;
}) {
  const [data, setData] = useState<ReflectionData>(empty),
    [selected, setSelected] = useState(""),
    [drafts, setDrafts] = useState<Record<string, string>>({}),
    [statuses, setStatuses] = useState<Record<string, string>>({}),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [creating, setCreating] = useState(false),
    [report, setReport] = useState("");
  const journey = courseSlug === journeySlug;
  const [assessmentChoices, setAssessmentChoices] = useState<Record<string, string>>({});
  const assessmentEntry = ["designid-foundations", "spiritual-gifts-service", "fruitlife-360-formation", "designpd-alignment"].includes(courseSlug);
  const contextualEntry = inlineEntry && assessmentEntry;
  const discussionEnabled = isSandbox() && courseSlug === discussionCourse;
  const [discussionQuestionIds, setDiscussionQuestionIds] = useState<string[]>([]);
  const [reminderError, setReminderError] = useState('');
  const [reminders, setReminders] = useState<DiscussionReminder[]>([]);
  const [reminderDrafts, setReminderDrafts] = useState<Record<string, { marked: boolean; note: string }>>({});
  const [reminderStatuses, setReminderStatuses] = useState<Record<string, string>>({});
  const reminderRef = useRef(reminders); reminderRef.current = reminders;
  const reminderDraftRef = useRef(reminderDrafts); reminderDraftRef.current = reminderDrafts;
  const reminderTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const saveReminderRef = useRef<(id: string) => Promise<boolean>>(async () => false);
  // Course lessons commit at explicit lesson boundaries; Field Kit keeps explicit editing.
  const automatic = compactControls || inlineEntry;
  const [savingLesson, setSavingLesson] = useState(false);
  const [saveError, setSaveError] = useState("");
  const pendingFlush = useRef<Promise<boolean> | null>(null);
  const dirty = useRef(false),
    busy = useRef(new Set<string>()),
    draftRef = useRef(drafts);
  draftRef.current = drafts;
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const saveRef = useRef<(q: ReflectionQuestion) => Promise<boolean>>(async () => false);
  const flushRef = useRef<() => Promise<boolean>>(async () => true);
  const entriesRef = useRef<ReflectionData["entries"]>([]);
  entriesRef.current = data.entries;
  const positionQueue = useRef<Promise<void>>(Promise.resolve());
  const round = data.rounds.find((r) => r.id === selected) ?? null;
  const latest = useMemo(() => {
    const map: Record<string, ReflectionEntry> = {};
    for (const e of data.entries.filter((e) => e.round_id === selected))
      if (!map[e.question_id] || map[e.question_id].revision < e.revision)
        map[e.question_id] = e;
    return map;
  }, [data.entries, selected]);
  const reminderDirty = () => Object.entries(reminderDraftRef.current).some(([id, value]) => {
    const prior = reminderRef.current.find(r => r.round_id === selected && r.question_id === id);
    return value.marked !== (prior?.marked ?? false) || value.note !== (prior?.note ?? '');
  });
  dirty.current = reminderDirty() || Object.entries(drafts).some(
    ([id, value]) => value !== (latest[id]?.response ?? ""),
  );
  const readOnly = Boolean(
    round && (data.rounds[0]?.id !== round.id || data.nextAssessmentReportId),
  );
  const reload = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await reflectionFetch(
        `/api/course-reflections?courseSlug=${encodeURIComponent(courseSlug)}`,
        { cache: "no-store" },
      );
      let body = await r.json();
      if (!r.ok) throw Error(body.error);
      if (automatic && courseSlug === "discover-your-divine-design" && body.signedIn && !body.rounds.length) {
        const setup = await reflectionFetch("/api/course-reflections", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "ensure-round", courseSlug }),
        });
        const result = await setup.json();
        if (!setup.ok) throw Error(result.error);
        body = { ...body, rounds: [result.round] };
      }
      if (body.nextAssessmentReportId) {
        const sync = await reflectionFetch("/api/course-reflections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "sync-round", courseSlug }),
        });
        const synced = await sync.json();
        if (!sync.ok) throw Error(synced.error);
        const fresh = await reflectionFetch(
          `/api/course-reflections?courseSlug=${encodeURIComponent(courseSlug)}`,
          { cache: "no-store" },
        );
        body = await fresh.json();
        if (!fresh.ok) throw Error(body.error);
      }
      if (discussionEnabled && body.signedIn) {
        try {
          const response = await reflectionFetch(`/api/course-reflections/discussion?courseSlug=${encodeURIComponent(courseSlug)}`, { cache: 'no-store' });
          const saved = await response.json();
          if (!response.ok) throw Error(saved.error);
          reminderRef.current = saved.reminders;
          setReminders(saved.reminders); setDiscussionQuestionIds(saved.enabledQuestionIds ?? []); setReminderError('');
        } catch (e) { setReminderError(e instanceof Error ? e.message : 'Could not load discussion reminders.'); }
        // An optional reminder outage must not prevent opening/saving the actual workbook.
      }
      setData(body);
      const requestedRound = automatic ? null : new URLSearchParams(window.location.search).get("round");
      setSelected((current) =>
        body.rounds.some((r: ReflectionRound) => r.id === current)
          ? current
          : (body.rounds.find((r: ReflectionRound) => r.id === requestedRound)
              ?.id ??
            body.rounds[0]?.id ??
            ""),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load reflections.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void reload();
  }, [courseSlug]); // One isolated session per course.
  useEffect(() => {
    // The same-origin Field Notes host calls this before closing its iframe.
    const hostWindow = window as unknown as { fieldNotesCanLeave?: () => boolean };
    const canLeave = () => {
      if (busy.current.size) return false;
      if (!dirty.current) return true;
      if (!window.confirm("You have unsaved reflections. Leave without saving?")) return false;
      dirty.current = false;
      for (const timer of Object.values(reminderTimers.current)) clearTimeout(timer);
      return true;
    };
    hostWindow.fieldNotesCanLeave = canLeave;
    const unload = (e: BeforeUnloadEvent) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const navigate = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (automatic && link && link.target !== "_blank" && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0 && dirty.current) {
        // Same-document anchors do not leave the lesson.
        if (link.pathname === window.location.pathname && link.search === window.location.search && link.hash) return;
        if (link.hasAttribute("download")) return;
        const href = link.href;
        e.preventDefault(); e.stopPropagation();
        void flushRef.current().then(ok => { if (ok) window.location.assign(href); });
        return;
      }
      const a = (e.target as Element).closest?.("a[href]");
      if (
        a &&
        (a as HTMLAnchorElement).target !== "_blank" &&
        dirty.current &&
        (new URL((a as HTMLAnchorElement).href).pathname !== window.location.pathname || new URL((a as HTMLAnchorElement).href).search !== window.location.search) &&
        !canLeave()
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", navigate, true);
    // Chromium's cancellable Navigation API also covers same-document browser Back/Forward.
    // Other browsers use a capture-phase popstate guard before app-router unmount.
    const browserNavigation = (window as unknown as { navigation?: EventTarget & { traverseTo: (key: string) => unknown } }).navigation;
    let resumingTraversal = false;
    const traverse = (event: Event) => {
      const e = event as Event & { navigationType: string; destination: { key: string; url: string } };
      if (resumingTraversal || e.navigationType !== "traverse" || !dirty.current || !e.cancelable) return;
      const destination = new URL(e.destination.url);
      if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;
      e.preventDefault();
      if (!automatic) {
        if (!canLeave()) return;
        resumingTraversal = true; browserNavigation?.traverseTo(e.destination.key); resumingTraversal = false; return;
      }
      void flushRef.current().then(ok => {
        if (!ok) return;
        resumingTraversal = true;
        browserNavigation?.traverseTo(e.destination.key);
        resumingTraversal = false;
      });
    };
    browserNavigation?.addEventListener("navigate", traverse);
    const mountedUrl = window.location.href;
    const fallbackTraverse = (event: PopStateEvent) => {
      if (browserNavigation || !dirty.current) return;
      const destination = window.location.href;
      const target = new URL(destination), mounted = new URL(mountedUrl);
      if (target.pathname === mounted.pathname && target.search === mounted.search) return;
      event.stopImmediatePropagation();
      // Restore the mounted lesson while saving; failure must not leave its URL/UI.
      window.history.pushState(window.history.state, "", mountedUrl);
      if (!automatic) { if (canLeave()) window.location.assign(destination); }
      else void flushRef.current().then(ok => { if (ok) window.location.assign(destination); });
    };
    window.addEventListener("popstate", fallbackTraverse, true);
    return () => {
      if (hostWindow.fieldNotesCanLeave === canLeave) delete hostWindow.fieldNotesCanLeave;
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", navigate, true);
      browserNavigation?.removeEventListener("navigate", traverse);
      window.removeEventListener("popstate", fallbackTraverse, true);
    };
  }, []);
  const setRoundUrl = (id: string) => {
    if (window.location.pathname.startsWith("/field-kit/reflections/")) {
      const url = new URL(window.location.href);
      url.searchParams.set("round", id);
      window.history.replaceState(null, "", url);
    }
  };
  useEffect(() => {
    const reveal = () => {
      if (!window.location.hash.startsWith("#reflection-")) return;
      let anchor: HTMLElement | null;
      try {
        anchor = document.getElementById(
          decodeURIComponent(window.location.hash.slice(1)),
        );
      } catch {
        return;
      }
      if (!anchor) return;
      let parent = anchor.parentElement;
      while (parent) {
        if (parent instanceof HTMLDetailsElement) parent.open = true;
        parent = parent.parentElement;
      }
      requestAnimationFrame(() => anchor?.scrollIntoView({ block: "start" }));
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [selected, loading]);
  const changeRound = (id: string) => {
    if (busy.current.size) return;
    if (
      dirty.current &&
      !window.confirm(
        "You have unsaved reflections. Switch rounds without saving?",
      )
    )
      return;
    for (const timer of Object.values(reminderTimers.current)) clearTimeout(timer);
    setReminderDrafts({}); reminderDraftRef.current = {}; setReminderStatuses({});
    setDrafts({});
    setStatuses({});
    setSelected(id);
    setRoundUrl(id);
  };
  const newRound = async (journeyAssessmentIds?: string[]) => {
    if (busy.current.size || creating) return;
    if (
      dirty.current &&
      !window.confirm(
        "You have unsaved reflections. Begin a new round without saving them?",
      )
    )
      return;
    setCreating(true);
    setError("");
    try {
      const r = await reflectionFetch("/api/course-reflections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "new-round",
          courseSlug,
          assessmentSnapshotId: report || null,
          ...(journeyAssessmentIds ? { journeyAssessmentIds } : {}),
        }),
      });
      const b = await r.json();
      if (!r.ok) throw Error(b.error);
      setData((d) => ({ ...d, rounds: [b.round, ...d.rounds] }));
      setReminderDrafts({}); reminderDraftRef.current = {}; setReminderStatuses({});
      for (const timer of Object.values(reminderTimers.current)) clearTimeout(timer);
      setSelected(b.round.id);
      setRoundUrl(b.round.id);
      setDrafts({});
      setStatuses({});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not begin round.");
    } finally {
      setCreating(false);
    }
  };
  const save = (q: ReflectionQuestion): Promise<boolean> => {
    clearTimeout(timers.current[q.id]);
    if (!round || readOnly) return Promise.resolve(false);
    const savingRound = round.id;
    const task = positionQueue.current.catch(() => {}).then(async () => {
      const previous = entriesRef.current.filter(e => e.round_id === savingRound && e.question_id === q.id).sort((a,b) => b.revision-a.revision)[0];
      const value = draftRef.current[q.id] ?? previous?.response ?? "";
      if (value === (previous?.response ?? "")) {
        if (automatic) setStatuses(s => ({ ...s, [q.id]: "Saved" }));
        return true;
      }
      busy.current.add(q.id);
      setStatuses(s => ({ ...s, [q.id]: "Saving…" }));
      try {
        const r = await reflectionFetch("/api/course-reflections", {
          method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "save", courseSlug, roundId: savingRound, questionId: q.id, response: value, expectedRevision: previous?.revision ?? 0 }),
        });
        const b = await r.json();
        if (!r.ok) throw Error(b.error);
        if(!b.entry || b.entry.round_id!==savingRound || b.entry.question_id!==q.id || b.entry.response!==value || !Number.isSafeInteger(b.entry.revision))throw Error("Your save was not confirmed. Your draft is still here; try again.");
        const entries = [...entriesRef.current.filter(e => e.id !== b.entry.id), b.entry];
        entriesRef.current = entries;
        dirty.current = reminderDirty() || Object.entries(draftRef.current).some(([id, text]) => {
          const saved = entries.filter(e => e.round_id === savingRound && e.question_id === id).sort((a,b) => b.revision-a.revision)[0];
          return text !== (saved?.response ?? "");
        });
        setData(d => ({ ...d, entries }));
        setStatuses(s => ({ ...s, [q.id]: (draftRef.current[q.id] ?? value) === value ? (automatic ? "Saved" : data.preview ? "Saved to your preview workbook" : "Saved to your account") : "Unsaved changes" }));
        return true;
      } catch (e) {
        setStatuses(s => ({ ...s, [q.id]: e instanceof Error ? e.message : "Could not save. Your draft is still here. Please try again." }));
        return false;
      } finally { busy.current.delete(q.id); }
    });
    positionQueue.current = task.then(() => {});
    return task;
  };
  saveRef.current = save;
  const saveReminder = (id: string): Promise<boolean> => {
    clearTimeout(reminderTimers.current[id]);
    if (!round || readOnly || !discussionEnabled) return Promise.resolve(false);
    const roundId = round.id;
    const task = positionQueue.current.catch(() => {}).then(async () => {
      const draft = reminderDraftRef.current[id];
      if (!draft) return true;
      const previous = reminderRef.current.find(r => r.round_id === roundId && r.question_id === id);
      if (draft.marked === (previous?.marked ?? false) && draft.note === (previous?.note ?? '')) return true;
      busy.current.add('reminder-' + id);
      setReminderStatuses(s => ({ ...s, [id]: 'Saving…' }));
      try {
        const r = await reflectionFetch('/api/course-reflections/discussion', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ courseSlug, roundId, questionId: id, ...draft, expectedRevision: previous?.revision ?? 0 }) });
        const b = await r.json();
        if (!r.ok) throw Error(b.error);
        if(!b.reminder || b.reminder.round_id!==roundId || b.reminder.question_id!==id || b.reminder.marked!==draft.marked || b.reminder.note!==draft.note || !Number.isSafeInteger(b.reminder.revision))throw Error('Your reminder save was not confirmed. Your draft is still here; try again.');
        const next = [...reminderRef.current.filter(v => !(v.round_id === roundId && v.question_id === id)), b.reminder];
        reminderRef.current = next; setReminders(next);
        dirty.current = reminderDirty() || Object.entries(draftRef.current).some(([id, text]) => {
          const saved = entriesRef.current.filter(e => e.round_id === roundId && e.question_id === id).sort((a,b) => b.revision-a.revision)[0];
          return text !== (saved?.response ?? "");
        });
        setReminderStatuses(s => ({ ...s, [id]: reminderDraftRef.current[id]?.note === draft.note && reminderDraftRef.current[id]?.marked === draft.marked ? 'Saved' : 'Unsaved changes' }));
        return true;
      } catch (e) { setReminderStatuses(s => ({ ...s, [id]: e instanceof Error ? e.message : 'Could not save reminder. Please try again.' })); return false; }
      finally { busy.current.delete('reminder-' + id); }
    });
    positionQueue.current = task.then(() => {});
    return task;
  };
  saveReminderRef.current = saveReminder;
  const flush = (): Promise<boolean> => {
    if (pendingFlush.current) return pendingFlush.current;
    const task = (async () => {
      setSavingLesson(true);
      setSaveError("");
      try {
        const changed = questions.filter(q => Object.hasOwn(draftRef.current, q.id));
        let ok = true;
        for (const q of changed) if (!await saveRef.current(q)) ok = false;
        for (const id of Object.keys(reminderDraftRef.current)) if (!await saveReminderRef.current(id)) ok = false;
        if (!ok) setSaveError("Your changes have not all been saved. Your drafts are still here. Stay on this lesson and retry before leaving.");
        return ok;
      } finally { setSavingLesson(false); }
    })();
    pendingFlush.current = task;
    void task.finally(() => { pendingFlush.current = null; });
    return task;
  };
  flushRef.current = flush;
  useEffect(() => () => { for (const timer of [...Object.values(timers.current), ...Object.values(reminderTimers.current)]) clearTimeout(timer); }, []);
  const recordPosition = (lessonSlug: string) => {
    if (!round || readOnly) return;
    const roundId = round.id;
    setData((d) => ({
      ...d,
      rounds: d.rounds.map((r) =>
        r.id === roundId ? { ...r, last_lesson_slug: lessonSlug } : r,
      ),
    }));
    positionQueue.current = positionQueue.current
      .catch(() => {})
      .then(async () => {
        const response = await reflectionFetch("/api/course-reflections", {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "position",
            courseSlug,
            roundId,
            lessonSlug,
          }),
        });
        if (!response.ok)
          throw Error(
            "Could not save your course position. Your reflection answers are unaffected.",
          );
      })
      .catch((e) => setError(e.message));
  };
  const reportSelector = (
    <details className="reflection-report-link">
      <summary>Choose an earlier assessment (optional)</summary>
      <p>Your latest completed assessment is selected automatically. Choose an earlier report only when you want a separate walkthrough for it. Existing reflections keep their original assessment.</p>
      <label>
        Report
        <select value={report} onChange={(e) => setReport(e.target.value)} disabled={creating}>
          <option value="">Latest completed assessment (automatic)</option>
          {data.reports.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
      </label>
    </details>
  );
  const setup = (
    <div className="reflection-entry-setup">
      <h3>Your private reflections</h3>
      <p>Choose Start my reflections once to open your private workbook. {data.reports.length ? "Your latest completed assessment connects automatically; no separate connection step is needed." : "No separate report-selection step is needed."} Continue to the next lesson to save your changes, and find these same answers in Field Notes.</p>
      {loading ? <p role="status">Loading your reflections…</p> : !data.signedIn ? (
        <p><ReviewAwareLink href={`/login?next=${encodeURIComponent(`/courses/${courseSlug}`)}`}>Sign in to save your reflections</ReviewAwareLink></p>
      ) : data.canStart ? <>
        <button className="button primary" type="button" onClick={() => void newRound()} disabled={creating}>
          {creating ? "Beginning…" : "Start my reflections"}
        </button>
        {reportSelector}
      </> : <p>Begin this trail at <ReviewAwareLink href="/trailheads">Trailheads</ReviewAwareLink>; its completed report opens your reflections.</p>}
      {error ? <p role="alert">{error} <button type="button" onClick={() => void reload()}>Try loading again</button></p> : null}
    </div>
  );
  const session: Session = {
    inlineEntry: contextualEntry,
    setup,
    discussionEnabled, discussionQuestionIds, reminderError, reminders, reminderDrafts, reminderStatuses, saveReminder,
    setReminder: (id, marked, note) => {
      reminderDraftRef.current = { ...reminderDraftRef.current, [id]: { marked, note } };
      setReminderDrafts(reminderDraftRef.current); dirty.current = true;
      setReminderStatuses(s => ({ ...s, [id]: 'Unsaved changes' }));
      clearTimeout(reminderTimers.current[id]);
      if (!automatic) reminderTimers.current[id] = setTimeout(() => { void saveReminderRef.current(id); }, 700);
    },
    courseSlug,
    data,
    round,
    loading,
    error,
    // Current activities follow source; earlier walkthroughs retain their actual snapshot.
    questions: reflectionReviewQuestions(courseSlug, round?.questions ?? questions, !round || round.id === data.rounds[0]?.id),
    drafts,
    setDraft: (id, value) => {
      draftRef.current = { ...draftRef.current, [id]: value };
      dirty.current = true;
      setDrafts(draftRef.current);
      setStatuses((s) => ({ ...s, [id]: "Unsaved changes" }));
    },
    save,
    automatic,
    savingLesson,
    flush,
    statuses,
    readOnly,
    recordPosition,
    reload,
  };
  const journeySources = round ? sourcesForJourneyRound(round, data.journeyReports ?? []) : [];
  const currentJourneySources = data.rounds[0] ? sourcesForJourneyRound(data.rounds[0], data.journeyReports ?? []) : [];
  const journeySourcePanel = journey && data.signedIn && !loading ? <section className="journey-assessment-sources" aria-label="Assessment sources">
    <h2>Assessment sources for this round</h2>
    <p>Your Journey brings together DesignID and Spiritual Gifts. Available results connect automatically when you begin. Your saved writing stays private to your account; Circle leaders do not receive these answers.</p>
    {round && !round.source.startsWith("journey-assessments-v1:") ? <p>For earlier rounds without recorded connections, the sources below are the latest unambiguous results completed by the round’s start date—not newer results.</p> : null}
    <ul>{journeyAssessmentTypes.map(type => {
      const title = type === 'designid' ? 'DesignID' : 'Spiritual Gifts';
      const source = journeySources.find(r => r.assessmentType === type);
      return <li key={type}><strong>{title}:</strong> {source?.label ?? 'No result recorded for this round. Continue reflecting, or choose an available assessment below; no retake is required.'}</li>;
    })}</ul>
    {round?.id === data.rounds[0]?.id && (data.journeyReports ?? []).some(r => !journeySources.some(source => source.id === r.id)) ? <details>
      <summary>Choose different or newer assessment results</summary>
      <p>This is separate from starting fresh writing with the same results. Choose which DesignID or Spiritual Gifts result to use in a new, empty round. Your current and earlier rounds keep their saved writing and original assessment sources.</p>
      {journeyAssessmentTypes.map(type => <label key={type}>{type === 'designid' ? 'DesignID result' : 'Spiritual Gifts result'}
        <select value={assessmentChoices[type] ?? journeySources.find(r => r.assessmentType === type)?.id ?? ''} onChange={e => setAssessmentChoices(c => ({...c, [type]: e.target.value}))}>
          <option value="">No result connected</option>
          {journeySources.filter(r => r.assessmentType === type && !(data.journeyReports ?? []).some(available => available.id === r.id)).map(r => <option key={r.id} value={r.id}>{r.label} (original saved reference; report unavailable)</option>)}
          {(data.journeyReports ?? []).filter(r => r.assessmentType === type).map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
      </label>)}
      <button type="button" className="button secondary" disabled={creating} onClick={() => void newRound(journeyAssessmentTypes.map(type => assessmentChoices[type] ?? journeySources.find(r => r.assessmentType === type)?.id ?? '').filter(Boolean))}>Use selected assessment results in a new round</button>
    </details> : null}
  </section> : null;
  const controls = (
    <section className="reflection-round-bar" aria-label="Reflection rounds">
      {assessmentEntry ? null : compactControls ? (
        <p>
          Your CARE reflections stay editable here and in Field Notes. Both places
          use the same saved answers.
        </p>
      ) : (
        <div>
          <p className="section-label">Your private workbook</p>
          <h2>Reflections for this walk.</h2>
          <p>
            Save what you discover. Your current walkthrough stays editable. Earlier
            reflections stay intact and read-only. A new reflection round starts
            fresh writing; you do not need to retake an assessment.
          </p>
        </div>
      )}
      {loading ? (
        <p role="status">Loading your reflection history…</p>
      ) : !data.signedIn ? (
        <p>
          <a
            href={`/login?next=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname : "/field-kit")}`}
          >
            Sign in to save your reflections
          </a>
          . Preview answers are not saved.
        </p>
      ) : (
        <div className="reflection-round-controls">
          {data.rounds.length > 0 ? (
            <label>
              Reflection round
              <select
                disabled={Object.values(statuses).includes("Saving…")}
                value={selected}
                onChange={(e) => changeRound(e.target.value)}
              >
                {data.rounds.map((r, i) => (
                  <option key={r.id} value={r.id}>
                    {date(r.started_at)}
                    {i === 0 ? " — current round" : " — previous round"}
                    {r.source === "legacy" ? " (earlier saved work)" : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>No saved rounds yet. Begin your first round to write here.</p>
          )}
          {data.canStart ? (
            <>
              {assessmentEntry ? reportSelector : journey ? null : <label>
                Assessment for a fresh walkthrough
                <select
                  value={report}
                  onChange={(e) => setReport(e.target.value)}
                >
                  <option value="">Latest completed assessment (automatic)</option>
                  {data.reports.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>}
              <button
                className={assessmentEntry ? "button secondary" : "button primary"}
                type="button"
                onClick={() => void newRound()}
                disabled={
                  creating || Object.values(statuses).includes("Saving…")
                }
              >
                {creating
                  ? "Beginning…"
                  : data.rounds.length
                    ? assessmentEntry ? "Start a fresh set of reflections" : "Start a new reflection round"
                    : "Start my reflections"}
              </button>
            </>
          ) : (
            <p>
              Begin this trail at <ReviewAwareLink href="/trailheads">Trailheads</ReviewAwareLink>; its
              completed report opens new reflection rounds.
            </p>
          )}
          {round?.assessment_label ? (
            <p>Connected report: {round.assessment_label}</p>
          ) : null}
          {readOnly ? (
            <p>
              You’re reading a previous round. Choose the current round to
              continue writing, or begin a new one.
            </p>
          ) : null}
        </div>
      )}
      {error ? (
        <p className="form-message error" role="alert">
          {error}{" "}
          <button type="button" onClick={() => void reload()}>
            Try loading again
          </button>
        </p>
      ) : null}
    </section>
  );
  return (
    <Context.Provider value={session}>
      {!automatic ? <details className="reflection-workbook-settings"><summary>Past reflections</summary>{controls}</details> : null}
      {journey && !automatic ? <>
        <details className="reflection-workbook-settings"><summary>Assessment sources</summary>{journeySourcePanel}</details>
        {!loading && data.signedIn && !data.rounds.length ? <p>No saved Journey responses yet. <ReviewAwareLink href="/journey">Open the Journey to begin your private reflections</ReviewAwareLink>. Available assessment results connect automatically; no retake is required.</p> : null}
      </> : null}
      {automatic && (saveError || savingLesson) ? <p className="reflection-lesson-save-state" role={saveError ? "alert" : "status"}>
        {saveError || (savingLesson ? "Saving your lesson reflections…" : "Take your time. Changed answers save together when you complete or leave this lesson—not while typing or moving between boxes. To close or reload the browser, save your lesson first.")}
        {saveError ? <> <button type="button" disabled={savingLesson} onClick={() => void flush()}>Retry saving lesson</button></> : null}
      </p> : null}
      {automatic && !saveError && !savingLesson ? <details className="reflection-save-guidance"><summary>Reflections save when you continue</summary><p>Take your time. Changed answers save together when you complete or leave this lesson—not while typing or moving between boxes. To close or reload the browser, save your lesson first.</p></details> : null}
      {children}
      {contextualEntry && data.rounds.length > 0 ? <details className="reflection-workbook-settings">
        <summary>Reflection workbook · Previous reflections and fresh sets</summary>
        <p><ReviewAwareLink href={`/field-kit/reflections/${courseSlug}`}>Open my reflection workbook</ReviewAwareLink></p>
        {controls}
      </details> : null}
    </Context.Provider>
  );
}
export function ReflectionAnswer({
  questionId,
  showQuestion = true,
  reading = false,
  entryPoint = false,
  care = false,
}: {
  questionId: string;
  showQuestion?: boolean;
  reading?: boolean;
  entryPoint?: boolean;
  care?: boolean;
}) {
  const inputId = useId();
  const [editingHere, setEditingHere] = useState(false);
  const s = useContext(Context);
  useEffect(() => setEditingHere(false), [s?.round?.id]);
  if (!s) return null;
  const q = s.questions.find((q) => q.id === questionId);
  if (!q) return null;
  const retiredCanonical = s.courseSlug === "discover-your-divine-design" ? retiredPathfinderCanonical(q.id) : undefined;
  const entries = s.data.entries
    .filter((e) => e.round_id === s.round?.id && e.question_id === q.id)
    .sort((a, b) => b.revision - a.revision);
  const current = entries[0];
  const value = s.drafts[q.id] ?? current?.response ?? "";
  const previous = s.data.rounds
    .filter(
      (r) =>
        r.id !== s.round?.id &&
        (!s.round || new Date(r.started_at) <= new Date(s.round.started_at)),
    )
    .map((r) => ({
      round: r,
      question: r.questions.find((item) => item.id === q.id),
      entry: s.data.entries
        .filter((e) => e.round_id === r.id && e.question_id === q.id)
        .sort((a, b) => b.revision - a.revision)[0],
    }));
  return (
    <section className="reflection-answer" data-question={q.id}>
      {showQuestion ? <h3>{q.prompt}</h3> : null}
      {current?.prompt && current.prompt !== q.prompt ? <p className="reflection-original-question">Question when saved: {current.prompt}</p> : null}
      {retiredCanonical && !s.readOnly ? <p className="reflection-retired-pathfinder">This earlier answer is preserved for history. <ReviewAwareLink href={`/journey?lesson=${s.questions.find(q => q.id === retiredCanonical)?.lessonSlug ?? "niche-pathfinder-preparing-your-niche-declaration-68"}`}>Edit the shared Pathfinder answer</ReviewAwareLink>.</p> : null}
      {s.inlineEntry && !s.round ? (entryPoint ? s.setup : <p>Begin your reflections at the first reflection in this lesson.</p>) : <>
      {s.error ? <p role="alert">{s.error} <button type="button" onClick={() => void s.reload()}>Try again</button></p> : null}
      {!s.loading && !s.data.signedIn && !s.data.preview ? <p><a href={`/login?next=${encodeURIComponent("/journey")}`}>Sign in to save your reflections</a></p> : null}
      {s.loading ? (
        <p>Loading answer…</p>
      ) : s.readOnly || Boolean(retiredCanonical) || (reading && !editingHere) ? (
        <>
          <p className="reflection-read-answer">
            <ReflectionText text={value || "Not answered in this round."} />
          </p>
          {current ? <small>Saved {date(current.saved_at)}</small> : null}
          {!reading && !s.readOnly && !retiredCanonical && s.round ? (
            <button
              className="button secondary"
              type="button"
              onClick={() => setEditingHere(true)}
            >
              {current?.response ? "Edit reflection" : "Add reflection"}
            </button>
          ) : null}
        </>
      ) : (
        <>
          {s.data.preview ? <small>Review only · Not saved. Reloading or leaving this course clears your writing.</small> : s.automatic && !care ? <small>Saved when you complete or leave this lesson. You can edit again when you return.</small> : null}
          <label htmlFor={inputId}>
            <span className={care ? "journey-care-answer-label" : undefined}>Your reflection</span>
            <textarea
              id={inputId}
              value={value}
              maxLength={8000}
              rows={5}
              disabled={!s.round || s.loading || s.savingLesson}
              onChange={(e) => s.setDraft(q.id, e.target.value)}
              placeholder={
                s.round
                  ? care ? "Your reflection…" : "Write what you want to remember…"
                  : s.automatic ? "Your workbook is opening…" : "Begin a reflection round above to write here."
              }
            />
          </label>
          {s.round ? (
            <div className="reflection-answer-actions">
              {(!s.automatic || (s.statuses[q.id] && !["Saved", "Saving…", "Unsaved changes"].includes(s.statuses[q.id]))) ? <button
                type="button"
                className="button secondary"
                disabled={s.statuses[q.id] === "Saving…" || s.loading || s.savingLesson}
                onClick={() => void (s.automatic ? s.flush() : s.save(q))}
              >
                {s.automatic ? "Try saving again" : "Save reflection"}
              </button> : null}
              <span role="status">
                {s.statuses[q.id] ??
                  (current
                    ? `Saved ${date(current.saved_at)}`
                    : "Not answered yet")}
              </span>
            </div>
          ) : null}
        </>
      )}
      </>}
      <DiscussionControl questionId={q.id} />
      {previous.length ? (
        <details className="reflection-history">
          <summary>View previous dated reflections ({previous.length})</summary>
          {previous.map(({ round, entry, question }) => (
            <article key={round.id}>
              <h4>{date(round.started_at)}</h4>
              {round.assessment_label ? (
                <small>{round.assessment_label}</small>
              ) : null}
              {question && question.prompt !== q.prompt ? (
                <p>Question then: {entry?.prompt ?? question.prompt}</p>
              ) : null}
              <p className="reflection-read-answer">
                {entry?.response ||
                  (question
                    ? "Not answered in this round."
                    : "This question was not part of this round.")}
              </p>
            </article>
          ))}
        </details>
      ) : null}
      {entries.length > 1 ? (
        <details className="reflection-history">
          <summary>Earlier edits in this round ({entries.length - 1})</summary>
          {entries.slice(1).map((e) => (
            <article key={e.id}>
              <small>
                {date(e.saved_at)} · Revision {e.revision}
              </small>
              {e.prompt && e.prompt !== q.prompt ? <p>Question when saved: {e.prompt}</p> : null}
              <p className="reflection-read-answer">
                {e.response || "Answer left blank."}
              </p>
            </article>
          ))}
        </details>
      ) : null}
    </section>
  );
}
function DiscussionControl({ questionId }: { questionId: string }) {
  const s = useContext(Context);
  const noteId = useId();
  const [noteOpen, setNoteOpen] = useState(false);
  if (!s?.discussionEnabled || !careDiscussionIds.has(questionId) || !s.round || s.loading) return null;
  if (s.reminderError) return <div className="discussion-control"><small role="alert">{s.reminderError}</small><button type="button" onClick={() => void s.reload()}>Try loading reminders again</button></div>;
  const saved = s.reminders.find(r => r.round_id === s.round!.id && r.question_id === questionId);
  const current = s.reminderDrafts[questionId] ?? saved ?? { marked: false, note: '' };
  const status = s.reminderStatuses[questionId];
  const eligible = s.discussionQuestionIds.includes(questionId);
  if (!eligible && !current.marked && !current.note) return null;
  return <div className="discussion-control">
    {eligible || current.marked ? <button type="button" className="discussion-mark" aria-pressed={current.marked} disabled={s.readOnly || s.savingLesson} onClick={() => { s.setReminder(questionId, !current.marked, current.note); }}>
      <span aria-hidden="true">{current.marked ? '◆' : '◇'}</span> {current.marked ? 'Remove discussion reminder' : 'Take to Class'}
    </button> : null}
    {!eligible ? <small>Saved discussion reminder · Your Circle is no longer active for this lesson.</small> : null}
    {current.marked ? <>
      <small>Private reminder · Not posted or sent to your class.</small>
      {eligible && !noteOpen && !current.note ? <button className="discussion-add-note" type="button" onClick={() => setNoteOpen(true)}>Add a note (optional)</button> : <label htmlFor={noteId}>Discussion note (optional)<textarea id={noteId} className="discussion-note" rows={2} maxLength={1000} value={current.note} disabled={!eligible || s.readOnly || s.savingLesson} placeholder="What would you like to discuss?" onChange={e => s.setReminder(questionId, true, e.target.value)} onBlur={() => { if (!s.automatic) void s.saveReminder(questionId); }} /></label>}
    </> : null}
    {status ? <small role="status">{status}</small> : null}
    {status && !['Saved', 'Saving…', 'Unsaved changes'].includes(status) ? <button type="button" onClick={() => void (s.automatic ? s.flush() : s.saveReminder(questionId))}>Try saving reminder again</button> : null}
    {eligible ? <CircleLessonCallout questionId={questionId} disabled={s.readOnly || s.savingLesson} /> : null}
  </div>;
}
export function ReflectionWorkbook() {
  const [editing, setEditing] = useState(false);
  const [moduleFilter, setModuleFilter] = useState("");
  const [answerFilter, setAnswerFilter] = useState("all");
  const [discussionOnly, setDiscussionOnly] = useState(false);
  useEffect(() => { if (new URLSearchParams(window.location.search).get('view') === 'discussion') setDiscussionOnly(true); }, []);
  const [exportScope, setExportScope] = useState("round");
  const [exportStatus, setExportStatus] = useState("");
  const [exporting, setExporting] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const workbook = useRef<HTMLDivElement>(null);
  const s = useContext(Context);
  useEffect(() => setEditing(false), [s?.round?.id]);
  const answered = useMemo(() => {
    const latest: Record<string, ReflectionEntry> = {};
    for (const entry of s?.data.entries ?? []) {
      if (entry.round_id !== s?.round?.id) continue;
      if (
        !latest[entry.question_id] ||
        latest[entry.question_id].revision < entry.revision
      )
        latest[entry.question_id] = entry;
    }
    return new Set(
      (s?.questions ?? [])
        .filter((q) => (s?.drafts[q.id] ?? latest[q.id]?.response ?? "").trim())
        .map((q) => q.id),
    );
  }, [s?.data.entries, s?.round?.id, s?.drafts, s?.questions]);
  if (!s) return null;
  const dirtyQuestions = s.questions.filter((q) => {
    const latest = s.data.entries
      .filter((e) => e.round_id === s.round?.id && e.question_id === q.id)
      .sort((a, b) => b.revision - a.revision)[0];
    return (
      s.drafts[q.id] !== undefined &&
      s.drafts[q.id] !== (latest?.response ?? "")
    );
  });
  const dirtyReminders = Object.entries(s.reminderDrafts).filter(([id, value]) => {
    const saved = s.reminders.find(r => r.round_id === s.round?.id && r.question_id === id);
    return value.marked !== (saved?.marked ?? false) || value.note !== (saved?.note ?? "");
  });
  const unsavedCount = dirtyQuestions.length + dirtyReminders.length;
  const lastSavedAt = s.data.entries.filter(e=>e.round_id===s.round?.id).map(e=>e.saved_at).sort((a,b)=>Date.parse(b)-Date.parse(a))[0] ?? s.round?.updated_at;
  const exportSaved = async (email: boolean) => {
    setExporting(true);
    setExportStatus("");
    try {
      const query = new URLSearchParams({
        courseSlug: s.courseSlug,
        scope: exportScope,
        round: s.round?.id ?? "",
      });
      const response = await reflectionFetch(`/api/course-reflections/export?${query}`, {
        method: email ? "POST" : "GET",
      });
      if (!response.ok) {
        const body = await response.json();
        throw Error(body.error ?? "Could not export reflections.");
      }
      if (email) {
        const body = await response.json();
        if (body.sent !== true || !body.email) throw Error(body.error ?? "Email was not sent. Please try again.");
        setExportStatus(`Sent to ${body.email}. Check your inbox.`);
      } else {
        const blob = await response.blob(),
          url = URL.createObjectURL(blob),
          link = document.createElement("a");
        link.href = url;
        link.download =
          response.headers
            .get("Content-Disposition")
            ?.match(/filename="([^"]+)"/)?.[1] ?? "dydd-reflections.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setExportStatus(
          "Text file downloaded. It includes saved questions and answers, including unanswered questions.",
        );
      }
    } catch (error) {
      setExportStatus(
        error instanceof Error
          ? error.message
          : "Could not export. Please try again.",
      );
    } finally {
      setExporting(false);
    }
  };
  const saveAll = async () => {
    if (savingAll) return;
    setSavingAll(true);
    try {
      await s.flush();
    } finally {
      setSavingAll(false);
    }
  };
  const modules = [...new Set(s.questions.map((q) => q.moduleTitle))];
  const hasAnswer = (q: ReflectionQuestion) => answered.has(q.id);
  const isMarked = (id: string) => s.reminderDrafts[id]?.marked ?? s.reminders.find(r => r.round_id === s.round?.id && r.question_id === id)?.marked ?? false;
  const visibleQuestions = s.questions.filter(
    (q) =>
      (!discussionOnly || isMarked(q.id) || (s.reminderDrafts[q.id] && s.reminderStatuses[q.id] !== "Saved")) &&
      (!moduleFilter || q.moduleTitle === moduleFilter) &&
      (answerFilter === "all" ||
        hasAnswer(q) === (answerFilter === "answered")),
  );
  const toggleSections = (open: boolean) => {
    workbook.current
      ?.querySelectorAll<HTMLDetailsElement>(
        "details.reflection-module, details.reflection-lesson",
      )
      .forEach((section) => {
        section.open = open;
      });
  };
  return (
    <div className="reflection-workbook" ref={workbook}>
      {s.discussionEnabled && (s.discussionQuestionIds.length > 0 || s.reminders.some(r => r.marked)) ? <section className="discussion-view" id="discussion-reminders" aria-label="My discussion reminders">
        <h2>DYDD Discussion</h2>
        <p>Private reminders for your next conversation. Nothing is shared.</p>
        <p role="status">{s.reminderError ? "Discussion reminders could not be loaded." : Object.values(s.reminderStatuses).includes("Saving…") ? "Saving discussion reminders…" : dirtyReminders.length ? "Unsaved discussion changes" : "Discussion reminders saved"}</p>
        <button type="button" className="button secondary" aria-pressed={discussionOnly} onClick={() => { setDiscussionOnly(v => !v); setModuleFilter(''); setAnswerFilter('all'); }}>{discussionOnly ? 'Show all reflections' : `View discussion reminders (${s.questions.filter(q => isMarked(q.id)).length})`}</button>
      </section> : null}
      {!discussionOnly ? <>
      <div className="reflection-workbook-toolbar">
        <div>
          <p className="section-label">Explore your workbook</p>
          <h2>Choose a module. Open a lesson.</h2>
          <p>
            {editing
              ? "Save each reflection when you finish editing."
              : "Read your latest saved answers. Choose Edit reflections to make changes."}
          </p>
        </div>
        {!s.readOnly && s.round ? (
          <button
            className="button secondary"
            type="button"
            onClick={() => { if (!editing || !unsavedCount || window.confirm("You have unsaved reflections. Keep editing to save them, or switch to reading your draft?")) setEditing(value => !value); }}
          >
            {editing ? "Read reflections" : "Edit reflections"}
          </button>
        ) : null}
      </div>
      <p role="status" className="reflection-lesson-save-state">{savingAll || s.savingLesson ? "Saving…" : s.loading ? "Loading…" : s.error ? "Could not load reflections" : !s.round ? "No saved reflections yet" : unsavedCount ? "Unsaved changes" : "Saved"}{lastSavedAt ? ` · ${date(lastSavedAt)}` : ""}</p>
      {!s.readOnly && s.round ? (
        <div className="reflection-review-edit-bar">
          <p>
            Current walkthrough: edit any reflection here or in the course. Both
            use the same saved answer. Earlier walkthroughs stay read-only.
          </p>
          {unsavedCount ? (
            <>
              <button
                className="button primary"
                type="button"
                disabled={
                  savingAll || Object.values(s.statuses).includes("Saving…")
                }
                onClick={() => void saveAll()}
              >
                {savingAll
                  ? "Saving changes…"
                  : `Save all changes (${unsavedCount})`}
              </button>
              <p role="status">
                {unsavedCount} unsaved{" "}
                {unsavedCount === 1 ? "change" : "changes"}.
                Downloads and email include saved answers only.
              </p>
            </>
          ) : null}
        </div>
      ) : null}
      {s.data.signedIn && s.data.rounds.length ? (
        <section
          className="reflection-export-controls"
          aria-label="Take your reflections with you"
        >
          <div>
            <h3>Take your reflections with you</h3>
            <p>
              Download a text file or email your saved questions and answers to
              your account email.
            </p>
          </div>
          <label>
            Include
            <select
              value={exportScope}
              onChange={(e) => setExportScope(e.target.value)}
            >
              <option value="round">This dated walkthrough</option>
              <option value="course">All walkthroughs in this workbook</option>
              <option value="all">All my reflection workbooks</option>
            </select>
          </label>
          <div className="reflection-export-actions">
            <button
              className="button secondary"
              type="button"
              disabled={exporting || s.loading}
              onClick={() => void exportSaved(false)}
            >
              {exporting ? "Preparing…" : "Download text"}
            </button>
            <button
              className="button secondary"
              type="button"
              disabled={exporting || s.loading || s.savingLesson || savingAll || s.data.preview || unsavedCount > 0}
              title={s.data.preview ? "Preview mode does not send email; use Download text." : undefined}
              onClick={() => void exportSaved(true)}
            >
              Email me a copy
            </button>
          </div>
          {s.data.preview ? <p>Preview mode: saves and text downloads work. Email is not sent from previews.</p> : null}
          {exportStatus ? <p role="status">{exportStatus}</p> : null}
        </section>
      ) : null}
      <details className="reflection-browse-disclosure"><summary>Find a reflection</summary><div
        className="reflection-browse-controls"
        aria-label="Filter reflections"
      >
        <label>
          Module
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
          >
            <option value="">All modules</option>
            {modules.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Show
          <select
            value={answerFilter}
            onChange={(e) => setAnswerFilter(e.target.value)}
          >
            <option value="all">All reflections</option>
            <option value="answered">Answered</option>
            <option value="unanswered">Not answered yet</option>
          </select>
        </label>
        <div className="reflection-section-actions">
          <button type="button" onClick={() => toggleSections(true)}>
            Expand all
          </button>
          <button type="button" onClick={() => toggleSections(false)}>
            Collapse all
          </button>
        </div>
      </div></details>
      </> : null}
      <p className="reflection-filter-count" role="status">
        {visibleQuestions.length} of {s.questions.length} reflections ·{" "}
        {modules.length} modules
      </p>
      <div className="reflection-module-list" key={s.round?.id ?? "preview"}>
        {modules.map((title, index) => {
          const questions = visibleQuestions.filter(
            (q) => q.moduleTitle === title,
          );
          const allQuestions = s.questions.filter(
            (q) => q.moduleTitle === title,
          );
          const lessons = [...new Set(allQuestions.map((q) => q.lessonSlug))];
          return (
            <details
              open={discussionOnly || allQuestions.some(hasAnswer) ? true : undefined}
              className={`reflection-module${title === "Niche" ? " reflection-module-niche" : ""}`}
              key={title}
              hidden={!questions.length}
            >
              <summary>
                <span className="reflection-module-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="reflection-module-heading">
                  <strong>{title}</strong>
                  <small>
                    {lessons.length}{" "}
                    {lessons.length === 1 ? "lesson" : "lessons"} ·{" "}
                    {allQuestions.filter(hasAnswer).length} of{" "}
                    {allQuestions.length} answered
                  </small>
                </span>
                <span className="reflection-disclosure" aria-hidden="true" />
              </summary>
              <div className="reflection-module-content">
                {title === "Niche" ? (
                  <p className="reflection-niche-note">
                    Your purpose, Pathfinder discoveries, and working niche
                    declaration—together in their own space.
                  </p>
                ) : null}
                {lessons.map((lessonSlug) => {
                  const lessonQuestions = allQuestions.filter(
                    (q) => q.lessonSlug === lessonSlug,
                  );
                  const visible = questions.filter(
                    (q) => q.lessonSlug === lessonSlug,
                  );
                  return (
                    <details
                      open={discussionOnly || lessonQuestions.some(hasAnswer) ? true : undefined}
                      className="reflection-lesson"
                      key={lessonSlug}
                      hidden={!visible.length}
                    >
                      <summary>
                        <span>
                          <strong>{lessonQuestions[0].lessonTitle}</strong>
                          <small>
                            {lessonQuestions.length}{" "}
                            {lessonQuestions.length === 1
                              ? "reflection"
                              : "reflections"}{" "}
                            · {lessonQuestions.filter(hasAnswer).length}{" "}
                            answered
                          </small>
                        </span>
                        <span
                          className="reflection-disclosure"
                          aria-hidden="true"
                        />
                      </summary>
                      {lessonQuestions.map((q) => (
                        <article
                          key={q.id}
                          className="reflection-workbook-question"
                          id={`reflection-${q.id}`}
                          hidden={!visible.some((item) => item.id === q.id)}
                        >
                          <ReflectionAnswer
                            questionId={q.id}
                            reading={!editing}
                          />
                        </article>
                      ))}

                    </details>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
      <EarlierActivityAnswers />
      {!visibleQuestions.length ? (
        <p className="reflection-filter-empty">
          {discussionOnly ? "No discussion reminders in this view yet. Your saved private reminders will remain here after a Circle ends." : "No reflections match this view. Choose another module or show all reflections."}
        </p>
      ) : null}
    </div>
  );
}

/** Retired prompts are history, not unanswered work to complete or editable activities. */
function EarlierActivityAnswers() {
  const s = useContext(Context);
  if (!s?.round || s.round.id !== s.data.rounds[0]?.id || s.courseSlug !== "discover-your-divine-design") return null;
  const active = new Set(s.questions.map(q => q.id));
  const entries = s.data.entries.filter(e => e.round_id === s.round!.id && !active.has(e.question_id));
  const ids = [...new Set(entries.map(e => e.question_id))];
  if (!ids.length) return null;
  return <details className="reflection-history reflection-earlier-activities">
    <summary>Earlier activity answers ({ids.length})</summary>
    <p>Saved answers from earlier activities are preserved here. They are not part of the current activity list and remain available in your text download.</p>
    {ids.map(id => {
      const revisions = entries.filter(e => e.question_id === id).sort((a, b) => b.revision - a.revision);
      const current = revisions[0];
      return <article key={id} id={`reflection-${id}`}>
        <h3>{current.lesson_title}</h3>
        <p>{current.prompt}</p>
        <p className="reflection-read-answer"><ReflectionText text={current.response || "Answer left blank."} /></p>
        <small>Saved {date(current.saved_at)} · Revision {current.revision}</small>
        {revisions.length > 1 ? <details><summary>Earlier edits ({revisions.length - 1})</summary>
          {revisions.slice(1).map(entry => <article key={entry.id}><p>{entry.prompt}</p><p className="reflection-read-answer"><ReflectionText text={entry.response || "Answer left blank."} /></p><small>Saved {date(entry.saved_at)} · Revision {entry.revision}</small></article>)}
        </details> : null}
      </article>;
    })}
  </details>;
}

const sourceExperiences = [
  { slug: "discover-your-divine-design", title: "DYDD Journey" },
  { slug: "designid-foundations", title: "DesignID" },
  { slug: "spiritual-gifts-service", title: "Spiritual Gifts" },
  { slug: "fruitlife-360-formation", title: "Fruitful Life 360" },
  { slug: "designpd-alignment", title: "DesignPD" },
];
export function ReflectionNicheBuilder() {
  const session = useContext(Context);
  const dialog = useRef<HTMLDialogElement>(null);
  const sourceRequest = useRef(0);
  const [sourceSlug, setSourceSlug] = useState(sourceExperiences[0].slug),
    [source, setSource] = useState<ReflectionData | null>(null),
    [sourceRound, setSourceRound] = useState(""),
    [sourceError, setSourceError] = useState(""),
    [sourceLoading, setSourceLoading] = useState(false);
  const currentRound = source?.rounds.find((r) => r.id === sourceRound);
  const openSource = () => {
    dialog.current?.showModal();
    void loadSource(sourceSlug);
  };
  const loadSource = async (slug: string) => {
    const requestId = ++sourceRequest.current;
    setSourceLoading(true);
    setSourceError("");
    setSource(null);
    setSourceSlug(slug);
    try {
      const r = await reflectionFetch(
        `/api/course-reflections?courseSlug=${encodeURIComponent(slug)}`,
        { cache: "no-store" },
      );
      const b = await r.json();
      if (!r.ok) throw Error(b.error);
      if (requestId !== sourceRequest.current) return;
      setSource(b);
      setSourceRound(b.rounds[0]?.id ?? "");
    } catch (e) {
      if (requestId !== sourceRequest.current) return;
      setSourceError(
        e instanceof Error ? e.message : "Could not load Field Kit.",
      );
    } finally {
      if (requestId === sourceRequest.current) setSourceLoading(false);
    }
  };
  if (!session) return null;
  const add = (q: ReflectionQuestion, entry: ReflectionEntry) => {
    const previous =
      session.drafts["niche-working-declaration"] ??
      session.data.entries
        .filter(
          (e) =>
            e.round_id === session.round?.id &&
            e.question_id === "niche-working-declaration",
        )
        .sort((a, b) => b.revision - a.revision)[0]?.response ??
      "";
    const attribution = `[${sourceExperiences.find((s) => s.slug === sourceSlug)?.title} · ${date(currentRound!.started_at)} · ${q.prompt}]`;
    const sourceUrl = `/field-kit/reflections/${sourceSlug}?round=${currentRound!.id}#reflection-${encodeURIComponent(q.id)}`;
    const text = `${previous}${previous ? "\n\n" : ""}${entry.response}\n${attribution}\nSource: ${sourceUrl}`;
    if (text.length > 8000) {
      setSourceError(
        "The declaration is full (8,000 characters). Shorten the draft before adding more.",
      );
      return;
    }
    session.setDraft("niche-working-declaration", text);
  };
  return (
    <section className="journey-niche-builder" aria-label="Niche builder">
      <p className="section-label">Build your niche</p>
      <h4>Bring your discoveries into one declaration.</h4>
      <p>
        Revisit reports and dated reflections without leaving your draft. Add an
        insight with its source, then shape it into your own words.
      </p>
      <button className="button secondary" type="button" onClick={openSource}>
        Open my Field Kit
      </button>
      <ReflectionAnswer questionId="niche-working-declaration" />
      <dialog
        ref={dialog}
        className="fieldkit-source-dialog"
        aria-labelledby="fieldkit-source-title"
      >
        <header>
          <h2 id="fieldkit-source-title">My Field Kit</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close Field Kit"
          >
            Close
          </button>
        </header>
        <label>
          Experience
          <select
            value={sourceSlug}
            onChange={(e) => void loadSource(e.target.value)}
          >
            {sourceExperiences.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <ReviewAwareLink
          href={`/field-kit#${sourceSlug === "discover-your-divine-design" ? "artifacts" : `collection-${sourceSlug.startsWith("designid") ? "designid" : sourceSlug.startsWith("designpd") ? "designpd" : sourceSlug.startsWith("spiritual") ? "spiritual-gifts" : "fruitlife-360"}`}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open report collection in another tab
        </ReviewAwareLink>
        {sourceLoading ? <p role="status">Loading reflections…</p> : null}
        {sourceError ? <p role="alert">{sourceError}</p> : null}
        {source?.rounds.length ? (
          <>
            <label>
              Dated reflection round
              <select
                value={sourceRound}
                onChange={(e) => setSourceRound(e.target.value)}
              >
                {source.rounds.map((r) => (
                  <option key={r.id} value={r.id}>
                    {date(r.started_at)}
                  </option>
                ))}
              </select>
            </label>
            {currentRound?.assessment_label ? (
              <p>{currentRound.assessment_label}</p>
            ) : null}
            {(currentRound ? reflectionReviewQuestions(sourceSlug, currentRound.questions, currentRound.id === source?.rounds[0]?.id) : []).map((q) => {
              const e = source.entries
                .filter(
                  (e) => e.round_id === sourceRound && e.question_id === q.id,
                )
                .sort((a, b) => b.revision - a.revision)[0];
              return (
                <article key={q.id}>
                  <small>
                    {q.moduleTitle} · {q.lessonTitle}
                  </small>
                  <h3>{q.prompt}</h3>
                  <p className="reflection-read-answer">
                    {e?.response || "Not answered in this round."}
                  </p>
                  {e?.response && q.id !== "niche-working-declaration" ? (
                    <button
                      type="button"
                      disabled={!session.round || session.readOnly || session.savingLesson}
                      onClick={() => add(q, e)}
                    >
                      Add this insight to my draft
                    </button>
                  ) : null}
                </article>
              );
            })}
          </>
        ) : !sourceLoading && !sourceError ? (
          <p>
            No saved reflections for this experience yet. Your niche draft stays
            open while you explore.
          </p>
        ) : null}
      </dialog>
    </section>
  );
}

export function useReflectionPosition() {
  const s = useContext(Context);
  return {
    roundId: s?.round?.id,
    lessonSlug: s?.round?.last_lesson_slug,
    recordPosition: s?.recordPosition,
    flush: s?.automatic ? s.flush : undefined,
  };
}
