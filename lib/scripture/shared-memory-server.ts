import 'server-only';
import designLibrary from './design-memory.json';
import { createHash, randomUUID } from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { sandboxBetaRecipientAllowed, sandboxBetaTransportBlocked } from '@/lib/email/sandbox-policy';
import { queueMemoryEmail, type MemoryMailContext, type MemoryMailResult } from './shared-memory-mail';
import type { MemoryAttempt, MemoryCard, MemoryChallenge, MemoryDelivery, MemoryMember, MemoryTemplates, MemoryTopicSet, MemoryUser, SharedMemoryState } from './shared-memory-types';

export class SharedMemoryError extends Error { constructor(message: string, public status = 400) { super(message); } }
function fail(message: string, status = 400): never { throw new SharedMemoryError(message, status); }
const prefix = 'sandbox2-scripture-memory-v1';
const bucketName = 'assessment-report-pdfs';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type ChallengeRecord = Omit<MemoryChallenge, 'role' | 'attempts' | 'leaderboard'>;
type Receipt = { key: string; actorId: string; hash: string; result: Record<string, unknown> };
type DeliveryIntent = { key: string; hash: string; actorId: string; challengeId: string; messages: Array<{memberId: string; to: string; subject: string; text: string; key: string; context?: MemoryMailContext; result?: MemoryMailResult}> };
export type MemoryWorkspace = { version: 1; sets: MemoryTopicSet[]; challenges: ChallengeRecord[]; attempts: (MemoryAttempt & {challengeId: string})[]; receipts: Receipt[]; deliveries: DeliveryIntent[] };
export const emptyMemoryWorkspace = (): MemoryWorkspace => ({version: 1, sets: [], challenges: [], attempts: [], receipts: [], deliveries: []});
export const defaultMemoryTemplates: MemoryTemplates = {
 inviteSubject: 'Join {{challenge}}', inviteBody: 'Hello {{name}},\n\nYou are invited to {{challenge}} ({{start}} through {{end}}). Sign in using your invited email, then accept: {{url}}',
 reminderSubject: 'Practice reminder: {{challenge}}', reminderBody: 'Hello {{name}},\n\nKeep practicing {{challenge}} before {{end}}. Open your challenge: {{url}}',
};
function sandboxOnly() {
 const project = process.env.VERCEL_PROJECT_ID;
 if (project ? project !== 'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH' : process.env.VERCEL && process.env.VERCEL_PROJECT_PRODUCTION_URL !== 'dydd-online-school-sandbox-2.vercel.app') fail('This memory workspace belongs to Sandbox2 only.', 503);
 if (process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT !== 'sandbox' || process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF !== 'atemrshtshxoqnuevvqu' || process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://atemrshtshxoqnuevvqu.supabase.co') fail('Scripture Memory account storage is available only in Sandbox2.', 503);
}
export async function memoryActor(): Promise<MemoryUser> {
 sandboxOnly();
 const {data: {user}, error} = await (await createSupabaseServerClient()).auth.getUser();
 if (error || !user || !user.email || !user.email_confirmed_at || user.is_anonymous) fail('Sign in with your verified account to save Scripture Memory.', 401);
 return {id: user.id, email: user.email!.trim().toLowerCase(), name: [user.user_metadata?.full_name, user.user_metadata?.name].find(value => typeof value === 'string' && value.trim())?.slice(0, 200) || user.email!.split('@')[0]};
}
export function memoryDelivery(): MemoryDelivery {
 if (!process.env.RESEND_API_KEY && !process.env.DYDD_RESEND_API_KEY) return {enabled: false, reason: 'Email provider is not configured. Invitations can still be accepted in the signed-in app.'};
 if (process.env.DYDD_SANDBOX_EMAIL_ENABLED !== 'true') return {enabled: false, reason: 'Sandbox email delivery is disabled. No invitations or reminders are sent automatically.'};
 return {enabled: true, reason: 'Explicit sends only; sandbox exact-address allowlist and suppression policy apply to every recipient.'};
}
async function readWorkspace(): Promise<MemoryWorkspace> {
 sandboxOnly();
 const {data, error} = await createSupabaseAdminClient().storage.from(bucketName).download(`${prefix}/workspace.json`, {cacheNonce: randomUUID()}, {cache: 'no-store'});
 if (error) {
  if (String(error.statusCode || error.status) === '404' || error.message === 'Object not found') return emptyMemoryWorkspace();
  fail('Saved memory could not be loaded. Retry shortly.', 503);
 }
 try {
  const w = JSON.parse(await data!.text());
  if (w.version !== 1 || !['sets','challenges','attempts','receipts','deliveries'].every(k => Array.isArray(w[k]))) throw Error();
  return w;
 } catch { return fail('Saved memory needs recovery; existing records were not overwritten.', 503); }
}
/** Exclusive Storage create serializes every read/modify/write across instances. Never steal a stale lock:
 * a suspended writer could resume. Crash recovery is an explicit operational action, not a timeout race. */
async function mutateWorkspace<T>(work: (w: MemoryWorkspace, checkpoint: () => Promise<void>) => Promise<T>): Promise<T> {
 sandboxOnly();
 const bucket = createSupabaseAdminClient().storage.from(bucketName);
 const lock = `${prefix}/workspace.lock`;
 const acquired = await bucket.upload(lock, JSON.stringify({nonce: randomUUID(), createdAt: new Date().toISOString()}), {upsert: false, contentType: 'application/json', cacheControl: '0'});
 if (acquired.error) fail('Another memory save is in progress. Retry shortly. If this persists, the save lock needs recovery.', 409);
 try {
  const w = await readWorkspace();
  const checkpoint = async () => {
   const saved = await bucket.upload(`${prefix}/workspace.json`, JSON.stringify(w), {upsert: true, contentType: 'application/json', cacheControl: '0'});
   if (saved.error) fail('Memory could not be saved. Retry the same action.', 503);
  };
  const result = await work(w, checkpoint); await checkpoint(); return result;
 } finally {
  const released = await bucket.remove([lock]);
  if (released.error) fail('Memory save completed but its lock needs recovery. Reload before retrying.', 503);
 }
}
function record(value: unknown): Record<string, any> {
 if (!value || typeof value !== 'object' || Array.isArray(value)) fail('Provide valid memory details.');
 return value as Record<string, any>;
}
function text(value: unknown, label: string, max = 200): string {
 if (typeof value !== 'string' || !value.trim() || value.length > max) fail(`Provide ${label} (up to ${max} characters).`);
 return (value as string).trim();
}
function id(value: unknown) { if (typeof value !== 'string' || !uuid.test(value)) fail('Choose a valid saved item.'); return value as string; }
function email(value: unknown) { const s = text(value, 'an email address', 254).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) fail('Provide a valid email address.'); return s; }
function revision(value: unknown, expected: number) { if (!Number.isInteger(value) || value !== expected) fail('This item changed. Reload before saving.', 409); }
function dates(start: unknown, end: unknown) {
 const parse = (v: unknown, last: boolean) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(v)) fail('Choose valid challenge dates.');
  const s = v as string, date = new Date(s.length === 10 ? s + (last ? 'T23:59:59.999Z' : 'T00:00:00.000Z') : s);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== s.slice(0,10)) fail('Choose valid challenge dates.');
  return date.toISOString();
 };
 const startsAt = parse(start, false), endsAt = parse(end, true);
 if (startsAt > endsAt) fail('The challenge end must be after its start.');
 return {startsAt, endsAt};
}
function templates(value: unknown): MemoryTemplates {
 const b = record(value); return {inviteSubject: text(b.inviteSubject, 'an invitation subject', 200), inviteBody: text(b.inviteBody, 'an invitation message', 10000), reminderSubject: text(b.reminderSubject, 'a reminder subject', 200), reminderBody: text(b.reminderBody, 'a reminder message', 10000)};
}
function memberRows(value: unknown): Array<{name: string; email: string}> {
 if (!Array.isArray(value)) fail('Provide member names and emails.');
 const rows = (value as unknown[]).map(v => {const r = record(v); return {name: text(r.name, 'a member name'), email: email(r.email)};});
 return [...new Map(rows.map(r => [r.email, r])).values()];
}
function addMembers(c: ChallengeRecord, rows: Array<{name: string; email: string}>) {
 for (const row of rows) {
  const existing = c.members.find(m => m.email === row.email);
  if (!existing) c.members.push({id: randomUUID(), userId: null, ...row, status: 'invited', acceptedAt: null});
  else if (existing.status === 'declined' || existing.status === 'removed') { existing.status = 'invited'; existing.name = row.name; existing.invitationRevision = (existing.invitationRevision || 1) + 1; }
 }
}
function findChallenge(w: MemoryWorkspace, value: unknown) { const challengeId = id(value); const c = w.challenges.find(c => c.id === challengeId); if (!c) fail('Challenge not found.', 404); return c!; }
function membership(c: ChallengeRecord, actor: MemoryUser) { return c.members.find(m => m.status === 'accepted' && m.userId === actor.id && m.email === actor.email); }
function owner(c: ChallengeRecord, actor: MemoryUser) { if (c.ownerId !== actor.id) fail('Only the challenge owner can do that.', 403); }
function accepted(c: ChallengeRecord, actor: MemoryUser) { const m = membership(c, actor); if (!m) fail('Accept this invitation using your verified invited email first.', 403); return m!; }
function active(c: ChallengeRecord, now: string) { if (now < c.startsAt || now > c.endsAt) fail('Practice results count only during this challenge timeframe.', 409); }
const normalizedWords = (value: string) => value.normalize('NFKC').toLocaleLowerCase('en-US').replace(/[’‘']/g, "").match(/[\p{L}\p{N}]+/gu) || [];
/** Ordered LCS credit, never bag-of-words credit. Exact completion requires the entire normalized sequence. */
export function scoreOrderedRecall(expected: string, answer: string) {
 const target = normalizedWords(expected), supplied = normalizedWords(answer);
 if (!target.length) fail('The saved verse has no words.');
 const dp = new Uint32Array(supplied.length + 1);
 for (const word of target) { let diagonal = 0; for (let j = 1; j <= supplied.length; j++) { const old = dp[j]; dp[j] = word === supplied[j-1] ? diagonal + 1 : Math.max(dp[j], dp[j-1]); diagonal = old; } }
 const exact = target.length === supplied.length && target.every((word, i) => word === supplied[i]);
 // Extra words reduce recall and cannot obtain 100%/completion.
 const percent = Math.round(10000 * dp[supplied.length] / Math.max(target.length, supplied.length)) / 100;
 return {percent: !exact && percent === 100 ? 99.99 : percent, correct: exact};
}
export function memoryState(w: MemoryWorkspace, actor: MemoryUser): SharedMemoryState {
 const challenges: MemoryChallenge[] = [];
 for (const c of w.challenges) {
  const own = c.ownerId === actor.id, m = c.members.find(m => m.email === actor.email && (m.status === 'invited' || m.status === 'accepted' && m.userId === actor.id));
  if (!own && !m) continue;
  const attempts = w.attempts.filter(a => a.challengeId === c.id && a.createdAt >= c.startsAt && a.createdAt <= c.endsAt);
  const leaderboard = c.members.filter(m => m.status === 'accepted' && m.userId).map(m => {
   const ownAttempts = attempts.filter(a => a.subjectId === m.userId), done = new Set(ownAttempts.filter(a => a.correct).map(a => a.cardId));
   return {userId: m.userId!, name: m.name, completed: done.size, total: c.cards.length, percent: c.cards.length ? Math.round(10000 * done.size / c.cards.length) / 100 : 0, attempts: ownAttempts.length, averageRecall: ownAttempts.length ? Math.round(100 * ownAttempts.reduce((n,a) => n+a.percent, 0) / ownAttempts.length) / 100 : 0};
  }).sort((a,b) => b.completed-a.completed || b.averageRecall-a.averageRecall || a.name.localeCompare(b.name));
  challenges.push({...c, role: own ? 'owner' : m!.status === 'invited' ? 'invited' : 'member', members: c.members.filter(member => own || member.userId === actor.id || member.email === actor.email || member.status === 'accepted').map(member => ({...member, email: own || member.email === actor.email ? member.email : ''})), attempts: attempts.filter(a => own || a.subjectId === actor.id || a.actorId === actor.id).map(({challengeId: _, ...a}) => a), leaderboard: m?.status === 'invited' && !own ? [] : leaderboard});
 }
 return {user: actor, sets: w.sets.filter(s => s.ownerId === actor.id), challenges, delivery: memoryDelivery()};
}
/** Worker must recheck current storage on EVERY retry; a saved email is never membership authority. */
export function memoryMailEligibility(w: MemoryWorkspace, context: MemoryMailContext, recipient: string, now = new Date().toISOString()): {stop?: string} {
 const c = w.challenges.find(c => c.id === context.challengeId);
 if (context.type !== 'scripture_memory' || !c || c.ownerId !== context.ownerId || c.revision !== context.revision) return {stop: 'Memory challenge changed; review a fresh message.'};
 const m = c.members.find(m => m.id === context.memberId);
 if (!m || m.email !== recipient || (m.invitationRevision || 1) !== context.invitationRevision) return {stop: 'Memory invitation or recipient changed.'};
 if (!Number.isFinite(Date.parse(context.expiresAt)) || context.expiresAt <= now || c.endsAt <= now) return {stop: 'Memory message or challenge expired.'};
 if (context.kind === 'invitation' ? m.status !== 'invited' : context.kind !== 'reminder' || m.status !== 'accepted' || !m.userId || m.reminders === false || m.userId === c.ownerId) return {stop: 'Memory membership or reminder preference changed.'};
 return {};
}
export async function memoryLifecycleEligibility(context: MemoryMailContext, recipient: string, now = Date.now()) {
 sandboxOnly();
 return memoryMailEligibility(await readWorkspace(), context, recipient, new Date(now).toISOString());
}
/** Serialize final provider submission with roster/preference edits. A provider request already
 * authorized under this lock cannot be recalled; edits acquire this same lock afterwards. */
export async function submitMemoryLifecycleEmail(context: MemoryMailContext, recipient: string, submit: () => Promise<MemoryMailResult>): Promise<MemoryMailResult> {
 return mutateWorkspace(async w => {
  const eligibility = memoryMailEligibility(w, context, recipient);
  if (eligibility.stop) return {sent:false, skipped:true, message:eligibility.stop};
  return submit();
 });
}
export async function loadSharedMemory(actor: MemoryUser) { return memoryState(await readWorkspace(), actor); }
/** Pure action boundary (except explicit delivery via injected transport). Authenticated actor comes from getUser, never request JSON. */
export async function applyMemoryAction(w: MemoryWorkspace, actor: MemoryUser, input: unknown, checkpoint: () => Promise<void> = async () => {}, transport = queueMemoryEmail, now = new Date().toISOString()): Promise<Record<string, unknown>> {
 const b = record(input);
 if (!['save_set','delete_set','create_challenge','update_challenge','invite_members','remove_member','accept_invite','decline_invite','ordered_recall','grade_partner','send_invites','send_reminders','set_reminders'].includes(b.action)) fail('Choose a supported Scripture Memory action.');
 if (b.action === 'save_set') {
  const s = record(b.set), prior = s.id === undefined ? undefined : w.sets.find(sv => sv.id === id(s.id) && sv.ownerId === actor.id);
  if (s.id !== undefined && !prior) fail('Topic set not found in your account.', 404);
  revision(s.revision, prior?.revision || 0);
  const name = text(s.name, 'a topic set name');
  if (!Array.isArray(s.cards)) fail('Save cards inside a topic set.');
  const seen = new Set<string>();
  const cards: MemoryCard[] = s.cards.map((value: unknown) => {
   const card = record(value), cardId = card.id === undefined ? randomUUID() : id(card.id);
   if (seen.has(cardId)) fail('Each card must be unique within its topic set.');
   if (card.id !== undefined && !prior?.cards.some(c => c.id === cardId)) fail('Existing card IDs must belong to this topic set. Omit IDs on new cards.', 403);
   seen.add(cardId);
   const verse = text(card.text, 'verse text', 20000); if (!normalizedWords(verse).length) fail('Verse text must contain words.');
   return {id: cardId, topic: text(card.topic, 'a topic'), subtopic: text(card.subtopic, 'a subtopic'), text: verse, reference: text(card.reference, 'a Scripture reference', 300), translation: text(card.translation, 'a translation', 100)};
  });
  const saved: MemoryTopicSet = {id: prior?.id || randomUUID(), ownerId: actor.id, name, cards, revision: (prior?.revision || 0)+1, updatedAt: now};
  if (prior) w.sets[w.sets.indexOf(prior)] = saved; else w.sets.push(saved);
  return {setId: saved.id, saved: true};
 }
 if (b.action === 'delete_set') {
  const s = w.sets.find(s => s.id === id(b.setId) && s.ownerId === actor.id); if (!s) fail('Topic set not found in your account.', 404);
  revision(b.revision, s!.revision); w.sets = w.sets.filter(set => set.id !== s!.id);
  // Challenge snapshots remain valid even if their source set is deleted.
  return {deleted: true};
 }
 if (b.action === 'create_challenge') {
  if (!Array.isArray(b.setIds)) fail('Choose saved topic sets or DESIGN verses.');
  const setIds = [...new Set<string>(b.setIds.map(id))];
  const sets = setIds.map(value => {const set = w.sets.find(s => s.id === value && s.ownerId === actor.id); if (!set) fail('Choose only topic sets saved to your own account.', 403); return set!;});
  const customCards = sets.flatMap(s => s.cards);
  const builtins: MemoryCard[] = designLibrary.cards.map(card => ({id: card.id, topic: card.topic, subtopic: card.category, text: card.text, reference: card.reference, translation: card.translation}));
  const all = [...customCards, ...builtins];
  if (b.cardIds !== undefined && (!Array.isArray(b.cardIds) || !b.cardIds.length || b.cardIds.some((value: unknown) => typeof value !== 'string' || !all.some(c => c.id === value)))) fail('Choose verses from the selected topic sets or the DESIGN library.');
  const cards = b.cardIds === undefined ? customCards : all.filter(card => b.cardIds.includes(card.id));
  if (!cards.length) fail('Choose at least one saved or DESIGN verse.');
  const setSnapshots = sets.map(set => ({id: set.id, name: set.name, cards: structuredClone(set.cards.filter(card => cards.some(chosen => chosen.id === card.id)))}));
  const c: ChallengeRecord = {id: randomUUID(), ownerId: actor.id, name: text(b.name, 'a challenge name'), ...dates(b.startsAt, b.endsAt), setIds, setSnapshots, cards: structuredClone(cards), members: [{id: randomUUID(), userId: actor.id, name: actor.name, email: actor.email, status: 'accepted', acceptedAt: now}], templates: b.templates === undefined ? {...defaultMemoryTemplates} : templates(b.templates), revision: 1, createdAt: now, updatedAt: now};
  addMembers(c, memberRows(b.members ?? [])); w.challenges.push(c);
  return {challengeId: c.id, created: true};
 }
 const c = findChallenge(w, b.challengeId);
 if (b.action === 'set_reminders') {
  const m = accepted(c, actor); if (typeof b.enabled !== 'boolean') fail('Choose a reminder preference.');
  m.reminders = b.enabled; c.updatedAt = now; return {saved: true};
 }
 if (b.action === 'update_challenge') {
  owner(c, actor); revision(b.revision, c.revision);
  const nextDates = dates(b.startsAt, b.endsAt);
  if (w.attempts.some(a => a.challengeId === c.id) && (nextDates.startsAt !== c.startsAt || nextDates.endsAt !== c.endsAt)) fail('Dates are fixed after the first recorded practice; create another challenge for a new timeframe.', 409);
  c.name = text(b.name, 'a challenge name'); c.templates = templates(b.templates); Object.assign(c, nextDates); c.revision++; c.updatedAt = now;
  return {saved: true};
 }
 if (b.action === 'invite_members') { owner(c, actor); addMembers(c, memberRows(b.members)); c.revision++; c.updatedAt = now; return {saved: true, sent: false}; }
 if (b.action === 'remove_member') {
  owner(c, actor); const memberId = id(b.memberId), member = c.members.find(m => m.id === memberId);
  if (!member) fail('Choose a member of this challenge.', 404);
  if (member.userId === c.ownerId) fail('The challenge owner cannot be removed.', 409);
  member.status = 'removed'; c.revision++; c.updatedAt = now;
  return {removed: true};
 }
 if (b.action === 'accept_invite' || b.action === 'decline_invite') {
  const m = c.members.find(m => m.email === actor.email && (m.status === 'invited' || m.status === 'accepted' && m.userId === actor.id));
  if (!m) fail('This invitation is not addressed to your verified account email.', 403);
  if (m.userId && m.userId !== actor.id) fail('This membership is already linked to another account.', 403);
  if (m.email === c.members.find(member => member.userId === c.ownerId)?.email && b.action === 'decline_invite') fail('The owner cannot decline their own challenge.', 409);
  m.userId = actor.id; m.status = b.action === 'accept_invite' ? 'accepted' : 'declined'; m.acceptedAt = b.action === 'accept_invite' ? m.acceptedAt || now : null; c.updatedAt = now; c.revision++;
  return {accepted: m.status === 'accepted'};
 }
 if (b.action === 'ordered_recall' || b.action === 'grade_partner') {
  accepted(c, actor);
  const requestId = id(b.requestId), key = `${c.id}:${actor.id}:${requestId}`, hash = createHash('sha256').update(JSON.stringify(b)).digest('hex');
  const prior = w.receipts.find(r => r.key === key && r.actorId === actor.id);
  if (prior) { if (prior.hash !== hash) fail('This action ID was already used for different practice details.', 409); return prior.result; }
  active(c, now);
  if (typeof b.cardId !== 'string') fail('Choose a verse included in this challenge.');
  const card = c.cards.find(card => card.id === b.cardId); if (!card) fail('Choose a verse included in this challenge.', 404);
  let subjectId = actor.id, score: {percent: number; correct: boolean};
  if (b.action === 'grade_partner') {
   subjectId = id(b.subjectId);
   if (subjectId === actor.id) fail('Partner grading must grade another accepted person, not yourself.', 403);
   if (!c.members.some(m => m.userId === subjectId && m.status === 'accepted')) fail('The person being graded must be an accepted challenge member.', 403);
   if (typeof b.correct !== 'boolean') fail('Choose Correct or Incorrect.');
   score = {percent: b.correct ? 100 : 0, correct: b.correct};
  } else {
   if (typeof b.answer !== 'string' || b.answer.length > 20000) fail('Provide an ordered recall answer (up to 20000 characters).');
   score = scoreOrderedRecall(card!.text, b.answer);
  }
  const attempt: MemoryAttempt & {challengeId: string} = {id: randomUUID(), challengeId: c.id, cardId: card!.id, actorId: actor.id, subjectId, mode: b.action === 'ordered_recall' ? 'ordered' : 'partner', ...score, createdAt: now};
  w.attempts.push(attempt);
  const result = {attempt, completed: score.correct, uniqueCompleted: new Set(w.attempts.filter(a => a.challengeId === c.id && a.subjectId === subjectId && a.correct && a.createdAt >= c.startsAt && a.createdAt <= c.endsAt).map(a => a.cardId)).size};
  w.receipts.push({key, actorId: actor.id, hash, result}); return result;
 }
 if (b.action === 'send_invites' || b.action === 'send_reminders') {
  owner(c, actor);
  if (b.revision !== undefined) revision(b.revision, c.revision);
  const requestId = id(b.requestId);
  if (!Array.isArray(b.memberIds) || !b.memberIds.length) fail('Choose invitation or reminder recipients explicitly.');
  const chosenIds = [...new Set<string>(b.memberIds.map(id))];
  const members = chosenIds.map(value => {
   const m = c.members.find(m => m.id === value && (b.action === 'send_invites' ? m.status === 'invited' : m.status === 'accepted' && m.userId !== actor.id && m.reminders !== false));
   if (!m) fail('Choose valid invited members, or accepted partners for reminders.'); return m!;
  });
  if (now > c.endsAt) fail('This challenge timeframe has ended.', 409);
  const base = 'https://dydd-online-school-sandbox-2.vercel.app';
  const url = `${base}/outfitter/scripture-memory?challenge=${c.id}#shared-memory`;
  const when = (date:string) => new Intl.DateTimeFormat('en-US',{timeZone:'UTC',year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(date))+' UTC';
  const render = (value: string, m: MemoryMember) => value.replace(/\{\{(name|challenge|start|end|url)\}\}/g, (_, key: string) => ({name: m.name, challenge: c.name, start: when(c.startsAt), end: when(c.endsAt), url})[key]!);
  const invite = b.action === 'send_invites';
  const messages = members.map(m => ({memberId: m.id, to: m.email, subject: render(invite ? c.templates.inviteSubject : c.templates.reminderSubject, m), text: render(invite ? c.templates.inviteBody : c.templates.reminderBody, m), key: `scripture-${c.id}-${m.id}-${m.invitationRevision || 1}-${c.revision}-${invite ? 'invite' : 'reminder-' + now.slice(0,10)}`, context: {type: 'scripture_memory' as const, challengeId: c.id, memberId: m.id, ownerId: c.ownerId, revision: c.revision, invitationRevision: m.invitationRevision || 1, kind: invite ? 'invitation' as const : 'reminder' as const, expiresAt: new Date(Math.min(Date.parse(c.endsAt), Date.parse(now) + 23*3600000)).toISOString()}}));
  if (b.dryRun === true) return {dryRun: true, sent: false, messages: await Promise.all(messages.map(async m => ({memberId: m.memberId, to: m.to, subject: m.subject, text: m.text, allowed: !await sandboxBetaTransportBlocked(m.to)})))};
  if (b.dryRun !== undefined && b.dryRun !== false) fail('Choose a valid preview option.');
  if (!memoryDelivery().enabled) fail(memoryDelivery().reason, 409);
  if ((await Promise.all(members.map(m => sandboxBetaRecipientAllowed(m.email)))).some(allowed=>!allowed)) fail('One or more recipients are outside the sandbox exact-address allowlist. No emails were sent.', 403);
  const key = `${c.id}:${actor.id}:${requestId}`, hash = createHash('sha256').update(JSON.stringify(b)).digest('hex');
  let intent = w.deliveries.find(d => d.key === key && d.actorId === actor.id);
  if (intent && intent.hash !== hash) fail('This send ID was already used for different details.', 409);
  if (!intent) { intent = {key, hash, actorId: actor.id, challengeId: c.id, messages}; w.deliveries.push(intent); await checkpoint(); }
  // Persist the immutable payload before any external effects. Retry reuses provider idempotency keys.
  for (const message of intent.messages) {
   if (message.result?.sent || message.result?.skipped || message.result?.queued) continue;
   if (!message.context) fail('This legacy delivery needs manual reconciliation before retry.', 409);
   const eligibility = memoryMailEligibility(w, message.context, message.to, now);
   if (eligibility.stop) { message.result = {sent:false, skipped:true, message:eligibility.stop}; await checkpoint(); continue; }
   const escaped = message.text.replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]!);
   message.result = await transport({to: message.to, subject: message.subject, text: message.text, html: `<div style="white-space:pre-wrap">${escaped}</div>`, idempotencyKey: message.key, deliveryContext: message.context});
   await checkpoint();
  }
  return {delivery: intent.messages.map(m => ({memberId: m.memberId, ...m.result})), sent: intent.messages.every(m => m.result?.sent), queued: intent.messages.some(m => m.result?.queued)};
 }
 return fail('Choose a supported Scripture Memory action.');
}
export async function operateSharedMemory(actor: MemoryUser, input: unknown) {
 return mutateWorkspace(async (w, checkpoint) => { const result = await applyMemoryAction(w, actor, input, checkpoint); return {...memoryState(w, actor), result}; });
}
