import 'server-only';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { hasSandbox2OwnerAccess } from '@/lib/commerce/sandbox2-owner-access';
import { validatePlan, type SavedCircle } from '@/lib/circles/plan';
import { parseCircleRoster } from '@/lib/circles/operations';

export class OwnerCircleError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
type Row = Record<string, any>;
type Workspace = {
  version: 1; owner: string; circles: (SavedCircle & { user_id: string })[];
  members: Row[]; previews: Row[]; approvals: Row[]; outbox: Row[];
  consents: Row[]; callouts: Row[]; limits: Row; events: Row[]; receipts: Row[];
};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const defaults = { daily: 30, monthly: 60, burst: 5, burstWindowMinutes: 10, inviteDaily: 200, inviteBurst: 100, reportDaily: 10, reportMonthly: 50, reportBurst: 3 };
const ceiling: Row = { daily: 30, monthly: 60, burst: 5, inviteDaily: 200, inviteBurst: 100, reportDaily: 10, reportMonthly: 50, reportBurst: 3 };
function fail(message: string, status = 400): never { throw new OwnerCircleError(message, status); }
function object(input: unknown): Row {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('Choose valid Circle details.');
  if (JSON.stringify(input).length > 250000) fail('These Circle details are too large.', 413);
  return input as Row;
}
/** Only a verified real session can enter. Preview credentials never reach this authority. */
export async function ownerWorkspaceActor() {
  const client = await createSupabaseServerClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user || !await hasSandbox2OwnerAccess(user.id)) return null;
  return { userId: user.id, email: user.email || '', owner: true as const, ownerWorkspace: true as const };
}
async function authorize(userId: string) {
  const actor = await ownerWorkspaceActor();
  if (!actor) fail('Sign in with the verified Sandbox2 owner account.', 403);
  if (actor.userId !== userId || !uuid.test(userId)) fail('This workspace belongs to another account.', 403);
  return actor;
}
const base = (userId: string) => `sandbox2-circle-owner/${userId}`;
function empty(owner: string): Workspace {
  return { version: 1, owner, circles: [], members: [], previews: [], approvals: [], outbox: [], consents: [], callouts: [], limits: { ...defaults }, events: [], receipts: [] };
}
async function read(userId: string): Promise<Workspace> {
  const { data, error } = await createSupabaseAdminClient().storage.from('assessment-report-pdfs')
    .download(`${base(userId)}/workspace.json`, { cacheNonce: randomUUID() }, { cache: 'no-store' });
  if (error) {
    if (String(error.statusCode || error.status) === '404' || error.message === 'Object not found') return empty(userId);
    fail('Your teaching workspace could not be loaded.', 503);
  }
  try {
    const w = JSON.parse(await data!.text());
    if (w.version !== 1 || w.owner !== userId || !Array.isArray(w.circles) || w.circles.some((c: Row) => c.user_id !== userId)) throw Error();
    for (const key of ['members', 'previews', 'approvals', 'outbox', 'consents', 'callouts', 'events', 'receipts']) if (!Array.isArray(w[key])) throw Error();
    if (!w.limits || typeof w.limits !== 'object') throw Error();
    return w;
  } catch { return fail('Your teaching workspace needs recovery; no records were overwritten.', 503); }
}
/** Exclusive create is the lease. Never steal an expired lease: a suspended writer may resume.
 * A failed process leaves a fail-closed lock for explicit recovery, not an unsafe concurrent write.
 */
async function mutate<T>(userId: string, work: (w: Workspace) => T): Promise<T> {
  await authorize(userId);
  const bucket = createSupabaseAdminClient().storage.from('assessment-report-pdfs');
  const lock = `${base(userId)}/workspace.lock`;
  const expires = Date.now() + 60000;
  const leased = await bucket.upload(lock, JSON.stringify({ nonce: randomUUID(), expires }), { upsert: false, contentType: 'application/json', cacheControl: '0' });
  if (leased.error) fail('Another workspace save is in progress. Retry shortly.', 409);
  try {
    const w = await read(userId);
    const result = work(w);
    if (Date.now() >= expires) fail('The workspace save lease expired. Retry.', 409);
    const text = JSON.stringify(w);
    if (text.length > 4000000) fail('Your teaching workspace storage budget is full.', 409);
    const saved = await bucket.upload(`${base(userId)}/workspace.json`, text, { upsert: true, contentType: 'application/json', cacheControl: '0' });
    if (saved.error) fail('Your teaching workspace could not be saved. Please retry.', 503);
    return result;
  } finally {
    const released = await bucket.remove([lock]);
    if (released.error) fail('The save lease could not be released. Reload before retrying.', 503);
  }
}
function circle(w: Workspace, id: unknown) {
  if (typeof id !== 'string' || !uuid.test(id)) fail('Choose a valid Circle.');
  const c = w.circles.find(c => c.id === id && c.user_id === w.owner);
  if (!c) fail('Circle not found in this teaching workspace.', 404);
  return c;
}
function home(w: Workspace) {
  return { circles: w.circles.map(c => ({ ...c, role: 'leader', leaderName: 'You' })), role: 'leader', owner: true, ownerWorkspace: true, approvals: w.approvals, limits: w.limits };
}
export async function loadOwnerCircleHome(userId: string) { await authorize(userId); return home(await read(userId)); }
export async function loadOwnerCircleDetail(userId: string, id: string) {
  await authorize(userId); const w = await read(userId), c = circle(w, id);
  const own = w.callouts.filter(r => r.circle_id === id);
  return { circle: { ...c, leaderName: 'You' }, role: 'leader', owner: true, ownerWorkspace: true,
    lifecycle: { phase: c.status === 'archived' ? 'read_only' : 'active', canCreate: c.status !== 'archived', canEnroll: c.status !== 'archived', canOperate: c.status !== 'archived', noCharge: true },
    members: w.members.filter(r => r.circle_id === id), consents: w.consents.filter(r => r.circle_id === id),
    counts: { accepted: 1, pending: w.members.filter(r => r.circle_id === id && r.status === 'invited').length },
    callouts: { counts: own.filter(r => r.marked).map(r => ({ session:r.session,lesson:r.lesson,prompt:r.prompt,count:1,total:1 })), submissions: c.plan.format === 'Cohort' ? [] : own.filter(r=>r.shareText).map(r=>({session:r.session,lesson:r.lesson,prompt:r.prompt,text:r.text})), own }, approvals: w.approvals.filter(r => r.circle_id === id),
    rosterPreviews: w.previews.filter(r => r.circle_id === id), outbox: w.outbox.filter(r => r.circle_id === id) };
}
function budget(w: Workspace, kind: string, count = 1) {
  const now = Date.now(); w.events = w.events.filter(e => now - e.at < 31 * 86400000);
  const events = w.events.filter(e => e.kind === kind);
  const sum = (ms: number) => events.filter(e => now - e.at < ms).reduce((n, e) => n + e.count, 0);
  if (kind === 'create' && (w.circles.length >= 200 || sum(86400000) + count > w.limits.daily || sum(30 * 86400000) + count > w.limits.monthly || sum(600000) + count > w.limits.burst)) fail('Your teaching Circle creation budget is full.', 409);
  if (kind === 'report' && (sum(86400000) + count > w.limits.reportDaily || sum(30 * 86400000) + count > w.limits.reportMonthly || sum(600000) + count > w.limits.reportBurst)) fail('Your teaching plan PDF budget is full. Try later.', 429);
  if (kind === 'invite' && (sum(86400000) + count > w.limits.inviteDaily || sum(600000) + count > w.limits.inviteBurst)) fail('Your held invitation budget is full.', 409);
  w.events.push({ at: now, kind, count });
}
function seats(w: Workspace, c: SavedCircle) {
  const approval = w.approvals.find(a => a.circle_id === c.id && a.status === 'approved');
  return Math.min(200, +c.plan.expectedPeople, c.plan.format === 'Cohort' ? approval?.seat_cap || 1 : 49);
}
export async function saveOwnerCirclePlan(userId: string, input: unknown) {
  const b = object(input);
  if (!uuid.test(b.id || '') || !['draft', 'active', 'archived'].includes(b.status) || !Number.isInteger(b.revision) || b.revision < 0) fail('Choose a valid Circle revision and status.');
  if (b.user_id !== undefined && b.user_id !== userId || b.userId !== undefined && b.userId !== userId || b.owner !== undefined && b.owner !== userId) fail('Circle ownership cannot be changed.', 403);
  const invalid = validatePlan(b.plan, b.status === 'active'); if (invalid) fail(invalid);
  if (+b.plan.expectedPeople > 200) fail('Teaching Circles support at most 200 seats.');
  return mutate(userId, w => {
    const prior = w.circles.find(c => c.id === b.id);
    if (prior && prior.status === b.status && isDeepStrictEqual(prior.plan, b.plan) && (b.revision === prior.revision || b.revision === prior.revision - 1 || b.revision === 0 && prior.revision === 1)) return { circle: prior };
    if (prior ? prior.revision !== b.revision : b.revision !== 0) fail('This Circle changed. Reopen it before saving.', 409);
    if (prior && w.members.filter(m => m.circle_id === prior.id && m.status === 'invited').length + 1 > Math.min(200, +b.plan.expectedPeople)) fail('Revoke held invitations before reducing seats.', 409);
    if (!prior) budget(w, 'create');
    const saved: SavedCircle & { user_id: string } = { id: b.id, user_id: userId, status: b.status, plan: b.plan, revision: (prior?.revision || 0) + 1, updated_at: new Date().toISOString() };
    if (prior) w.circles[w.circles.indexOf(prior)] = saved; else w.circles.push(saved);
    return { circle: saved };
  });
}
function roster(b: Row) {
  let csv = b.csv;
  if (csv === undefined && Array.isArray(b.rows) && b.rows.length <= 1000) {
    const quote = (s: unknown) => { if (typeof s !== 'string') fail('Provide valid roster rows.'); return '"' + (s as string).replaceAll('"', '""') + '"'; };
    csv = 'name,email\n' + b.rows.map((r: Row) => quote(r?.name) + ',' + quote(r?.email)).join('\n');
  }
  try { return parseCircleRoster(csv); } catch (e) { return fail(e instanceof Error ? e.message : 'Check your roster.'); }
}
function invite(w: Workspace, c: SavedCircle, rows: Row[]) {
  const existing = w.members.filter(m => m.circle_id === c.id && m.status === 'invited');
  const fresh = rows.filter(r => !existing.some(m => m.email === r.email));
  if (existing.length + fresh.length + 1 > seats(w, c)) fail('This Circle has insufficient approved teaching seats.', 409);
  if (fresh.length) budget(w, 'invite', fresh.length);
  for (const row of fresh) {
    const member = { id: randomUUID(), circle_id: c.id, user_id: null, email: row.email, display_name: row.name, role: 'participant', status: 'invited', delivery: 'held', expires_at: new Date(Date.now() + 7 * 86400000).toISOString() };
    w.members.push(member);
    w.outbox.push({ id: randomUUID(), circle_id: c.id, membership_id: member.id, kind: 'invitation', recipient: row.email, status: 'held', payload: { name: row.name, teachingOnly: true, redeemAvailable: false }, created_at: new Date().toISOString() });
  }
  return { invited: fresh.length, held: true, redeemAvailable: false };
}
export async function operateOwnerCircle(userId: string, input: unknown) {
  const b = object(input);
  return mutate(userId, w => {
    if (b.userId !== undefined && b.userId !== userId || b.user_id !== undefined && b.user_id !== userId) fail('Allowances apply only to your own teaching workspace.', 403);
    const key = b.idempotencyKey;
    if (key !== undefined && (typeof key !== 'string' || !key || key.length > 120)) fail('Choose a valid idempotency key.');
    const prior = key && w.receipts.find(r => r.key === key);
    if (prior) { if (!isDeepStrictEqual(prior.input, b)) fail('That action key was already used.', 409); return prior.result; }
    const run = (): Row => {
      if (['set_limits', 'set_report_limits'].includes(b.action)) {
        if (b.userId !== userId) fail('Select your own account for teaching allowances.', 403);
        const keys = b.action === 'set_limits' ? ['daily', 'monthly', 'burst', 'inviteDaily', 'inviteBurst'] : ['reportDaily', 'reportMonthly', 'reportBurst'];
        if (keys.some(k => !Number.isInteger(b[k]) || b[k] < 1 || b[k] > ceiling[k])) fail('Keep allowances within the teaching safety caps.');
        for (const k of keys) w.limits[k] = b[k]; return { saved: true, limits: w.limits };
      }
      const approvalCircle = b.action === 'approve_cohort' && b.circleId === undefined
        ? w.approvals.find(a => a.id === b.requestId && a.user_id === userId)?.circle_id : undefined;
      const c = circle(w, b.circleId ?? approvalCircle);
      if (c.status === 'archived' && !['revoke_invite','withdraw_callout'].includes(b.action) && !(b.action === 'consent' && b.people === false && b.insights === false)) fail('This teaching Circle is archived. Restore it in the planner before new activity.',409);
      if (['accept_invite', 'decline_invite', 'transfer', 'leave'].includes(b.action)) fail('Real accepted, verified teaching partners are not implemented. Held invitations cannot be redeemed or used for transfer.', 409);
      if (b.action === 'preview_roster') {
        const parsed = roster(b), id = randomUUID();
        if (w.previews.filter(p => p.circle_id === c.id).length >= 10) w.previews.splice(w.previews.findIndex(p => p.circle_id === c.id), 1);
        w.previews.push({ ...parsed, id, circle_id: c.id, consumed_at: null, created_at: new Date().toISOString() }); return { ...parsed, id, previewId: id };
      }
      if (b.action === 'invite_roster') {
        const p = w.previews.find(p => p.id === b.previewId && p.circle_id === c.id);
        if (!p || p.consumed_at || !p.canInvite) fail('Preview a valid unused roster for this Circle.', 409);
        const result = invite(w, c, p.rows); p.consumed_at = new Date().toISOString(); return result;
      }
      if (b.action === 'invite') {
        const parsed = roster({ rows: [{ name: b.name, email: b.email }] });
        if (!parsed.canInvite) fail('Provide a valid name and email.'); return invite(w, c, parsed.rows);
      }
      if (b.action === 'revoke_invite' || b.action === 'set_role') {
        const m = w.members.find(m => m.id === (b.membershipId || b.memberId) && m.circle_id === c.id);
        if (!m) fail('Choose a member of this Circle.', 404);
        if (b.action === 'set_role') {
          if (!['participant', 'facilitator'].includes(b.role)) fail('Choose participant or facilitator.');
          if (m.status !== 'accepted' || !m.user_id) fail('Only a real accepted, verified partner can hold this role.', 409);
          m.role = b.role;
        } else {
          if (m.status !== 'invited' && m.status !== 'revoked') fail('Only held invitations can be revoked.', 409);
          m.status = 'revoked'; for (const o of w.outbox.filter(o => o.membership_id === m.id && o.circle_id === c.id)) o.status = 'revoked';
        }
        return { saved: true };
      }
      if (b.action === 'consent') {
        if (typeof b.people !== 'boolean' || typeof b.insights !== 'boolean') fail('Choose explicit sharing permissions.');
        w.consents = w.consents.filter(r => r.circle_id !== c.id); w.consents.push({ circle_id: c.id, user_id: userId, people: b.people, insights: b.insights }); return { saved: true };
      }
      if (['callout', 'withdraw_callout'].includes(b.action)) {
        if ([b.session, b.lesson, b.prompt].some(v => typeof v !== 'string' || !v.trim() || v.length > 200)) fail('Choose session, lesson and prompt.');
        if (b.action === 'callout' && (typeof b.marked !== 'boolean' || typeof b.shareText !== 'boolean' || !['leader', 'circle'].includes(b.audience) || b.text !== undefined && (typeof b.text !== 'string' || b.text.length > 4000))) fail('Choose explicit callout sharing and valid text.');
        w.callouts = w.callouts.filter(r => !(r.circle_id === c.id && r.session === b.session && r.lesson === b.lesson && r.prompt === b.prompt));
        if (b.action === 'callout') w.callouts.push({ circle_id: c.id, user_id: userId, session: b.session, lesson: b.lesson, prompt: b.prompt, marked: b.marked, shareText: c.plan.format !== 'Cohort' && b.shareText, text: c.plan.format !== 'Cohort' && b.shareText ? b.text || '' : '', audience: b.audience });
        return { saved: true };
      }
      if (b.action === 'request_cohort') {
        if (c.plan.format !== 'Cohort' || ![b.organization, b.purpose, b.details, b.launchDate].every(v => typeof v === 'string' && v.trim() && v.length <= 2000) || !Number.isInteger(b.enrollment) || b.enrollment < 50 || b.enrollment > 200) fail('Provide Cohort details and 50–200 teaching seats.');
        const existing = w.approvals.find(a => a.circle_id === c.id && a.status === 'pending'); if (existing) return { request: existing };
        const request = { id: randomUUID(), circle_id: c.id, user_id: userId, organization: b.organization, purpose: b.purpose, details: b.details, launchDate: b.launchDate, enrollment: b.enrollment, status: 'pending', created_at: new Date().toISOString() };
        w.approvals.push(request); return { request };
      }
      if (b.action === 'approve_cohort') {
        const a = w.approvals.find(a => a.id === b.requestId && a.circle_id === c.id && a.user_id === userId);
        if (!a || !Number.isInteger(b.seatCap) || b.seatCap < 50 || b.seatCap > Math.min(200, a.enrollment, +c.plan.expectedPeople)) fail('Choose this Circle request and its specific teaching seat cap.');
        a.status = 'approved'; a.seat_cap = b.seatCap; return { saved: true, request: a };
      }
      return fail('Choose a supported teaching Circle action.');
    };
    const result = run();
    if (key) { if (w.receipts.length >= 2000) fail('Your action receipt budget is full.', 409); w.receipts.push({ key, input: b, result: structuredClone(result) }); }
    return result;
  });
}

/** Reserve capacity before starting Chromium, including concurrent/retried exports. */
export async function reserveOwnerCircleReport(userId: string, id: string) { return mutate(userId, w => { circle(w,id); budget(w,'report'); return {reserved:true}; }); }
