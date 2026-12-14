const assert = require('node:assert/strict');
const load = require('../scripts/fruitlife-test-load.cjs');
const owner = 'bf8d59a6-69f6-4b30-82ad-fa722c3879a4';
const id = '10000000-0000-4000-8000-000000000001';
const other = '10000000-0000-4000-8000-000000000002';
let actor = { id: owner, email: 'willoughby.john@gmail.com' }, allowed = true, failSave = false;
const files = new Map(), downloads = [], writes = [], buckets = [], calls = { db: 0, rpc: 0, mail: 0 };
const bucket = {
 async download(path, options, fetchOptions) {
  downloads.push({ path, options, fetchOptions });
  return files.has(path) ? { data: new Blob([files.get(path)]), error: null } : { data: null, error: { statusCode: '404' } };
 },
 async upload(path, body, options) {
  writes.push({ path, options });
  if (!options.upsert && files.has(path)) return { error: { statusCode: '409' } };
  if (failSave && path.endsWith('workspace.json')) return { error: { statusCode: '500' } };
  files.set(path, String(body)); return { error: null };
 },
 async remove(paths) { paths.forEach(p => files.delete(p)); return { error: null }; }
};
const db = {
 storage: { from(name) { buckets.push(name); return bucket; } },
 from() { calls.db++; throw Error('Forbidden shared DB access'); },
 rpc() { calls.rpc++; throw Error('Forbidden RPC'); }
};
const mocks = {
 '@/lib/supabase/admin': { createSupabaseAdminClient: () => db },
 '@/lib/supabase/server': { createSupabaseServerClient: async () => ({ auth: { getUser: async () => ({ data: { user: actor }, error: null }) } }) },
 '@/lib/commerce/sandbox2-owner-access': { hasSandbox2OwnerAccess: async id => allowed && id === owner },
 '@/lib/email/sender': { sendEmail: () => { calls.mail++; throw Error('Forbidden email'); } }
};
const api = load('lib/circles/owner-workspace.ts', mocks);
const { blankCirclePlan } = load('lib/circles/plan.ts', mocks);
const plan = { ...blankCirclePlan(), name: 'Private owner teaching', startDate: '2026-12-20' };
const path = `sandbox2-circle-owner/${owner}/workspace.json`;
const lock = `sandbox2-circle-owner/${owner}/workspace.lock`;
const op = input => api.operateOwnerCircle(owner, { circleId: id, ...input });
const denied = (promise, status) => assert.rejects(promise, e => e instanceof api.OwnerCircleError && e.status === status);
(async () => {
 actor = null; assert.equal(await api.ownerWorkspaceActor(), null);
 await denied(api.loadOwnerCircleHome(owner), 403);
 actor = { id: other, email: 'willoughby.john@gmail.com' }; assert.equal(await api.ownerWorkspaceActor(), null);
 actor = { id: owner, email: 'willoughby.john@gmail.com' }; allowed = false;
 await denied(api.loadOwnerCircleHome(owner), 403); allowed = true;
 await denied(api.loadOwnerCircleHome(other), 403);
 assert.equal(downloads.length, 0, 'Denied authority never touches Storage');
 assert.deepEqual((await api.loadOwnerCircleHome(owner)).circles, [], 'Never clone real Circles');
 let saved = await api.saveOwnerCirclePlan(owner, { id, revision: 0, status: 'active', plan });
 assert.equal(saved.circle.revision, 1);
 assert.equal((await api.saveOwnerCirclePlan(owner, { id, revision: 0, status: 'active', plan })).circle.revision, 1, 'Create retry is idempotent');
 await denied(api.saveOwnerCirclePlan(owner, { id, revision: 0, status: 'active', plan: { ...plan, name: 'Stale' } }), 409);
 saved = await api.saveOwnerCirclePlan(owner, { id, revision: 1, status: 'active', plan: { ...plan, location: 'Teaching room' } });
 assert.equal(saved.circle.revision, 2);
 await denied(api.saveOwnerCirclePlan(owner, { id, revision: 1, status: 'active', plan: { ...plan, name: 'Collision' } }), 409);
 assert.equal((await api.saveOwnerCirclePlan(owner, { id, revision: 1, status: 'active', plan: saved.circle.plan })).circle.revision, 2);
 await denied(api.saveOwnerCirclePlan(owner, { id, revision: 2, status: 'deleted', plan }), 400);
 await denied(api.saveOwnerCirclePlan(owner, { id, revision: 2, status: 'active', plan: { ...plan, name: '' } }), 400);
 await denied(api.saveOwnerCirclePlan(owner, { id, revision: 2, status: 'active', plan, user_id: other }), 403);
 await denied(api.loadOwnerCircleDetail(owner, other), 404);
 const detail = await api.loadOwnerCircleDetail(owner, id);
 assert.deepEqual(detail.members, []); assert.deepEqual(detail.consents, []);
 assert.deepEqual(detail.callouts, { counts: [], submissions: [], own: [] });
 assert.equal(detail.lifecycle.canOperate, true); assert.equal(detail.ownerWorkspace, true);
 await op({ action: 'invite', name: 'One', email: 'one@example.invalid', idempotencyKey: 'invite-1' });
 await op({ action: 'invite', name: 'One', email: 'one@example.invalid', idempotencyKey: 'invite-1' });
 await denied(op({ action: 'invite', name: 'Other', email: 'other@example.invalid', idempotencyKey: 'invite-1' }), 409);
 let d = await api.loadOwnerCircleDetail(owner, id); assert.equal(d.members.length, 1); assert.equal(d.members[0].user_id, null); assert.equal(d.outbox[0].status, 'held');
 assert.equal(d.outbox[0].payload.redeemAvailable, false); assert(!/https?:|token/i.test(JSON.stringify(d.outbox)));
 const m = d.members[0].id;
 await denied(api.operateOwnerCircle(owner, { action: 'revoke_invite', circleId: other, membershipId: m }), 404);
 await denied(op({ action: 'set_role', membershipId: m, role: 'facilitator' }), 409);
 await denied(op({ action: 'transfer', membershipId: m }), 409);
 await denied(op({ action: 'accept_invite', token: 'fake' }), 409);
 await op({ action: 'revoke_invite', membershipId: m });
 d = await api.loadOwnerCircleDetail(owner, id); assert.equal(d.members[0].status, 'revoked'); assert.equal(d.outbox[0].status, 'revoked');
 const preview = await op({ action: 'preview_roster', csv: 'name,email\n"Two, teaching",two@example.invalid\nDuplicate,two@example.invalid' });
 assert.equal(preview.rows.length, 1); assert.equal(preview.duplicates.length, 1); assert.equal(preview.canInvite, true);
 const bad = await op({ action: 'preview_roster', csv: 'name,email\nBad,not-email' }); assert.equal(bad.canInvite, false);
 await denied(op({ action: 'invite_roster', previewId: bad.previewId }), 409);
 const invited = await op({ action: 'invite_roster', previewId: preview.previewId }); assert.equal(invited.invited, 1);
 await denied(op({ action: 'invite_roster', previewId: preview.previewId }), 409);
 await denied(op({ action: 'set_limits', userId: other, daily: 1, monthly: 1, burst: 1, inviteDaily: 1, inviteBurst: 1 }), 403);
 await denied(op({ action: 'set_report_limits', userId: other, reportDaily: 1, reportMonthly: 1, reportBurst: 1 }), 403);
 await op({ action: 'set_report_limits', userId: owner, reportDaily: 1, reportMonthly: 2, reportBurst: 1 });
 assert.equal((await api.loadOwnerCircleHome(owner)).limits.reportMonthly, 2);
 await api.reserveOwnerCircleReport(owner,id); await denied(api.reserveOwnerCircleReport(owner,id),429);
 await denied(api.reserveOwnerCircleReport(owner,'00000000-0000-4000-8000-000000000000'),404);
 await denied(op({ action: 'set_report_limits', userId: owner, reportDaily: 10000, reportMonthly: 2, reportBurst: 1 }), 400);
 await op({ action: 'consent', people: true, insights: false });
 await op({ action: 'callout', session: 'one', lesson: 'identity', prompt: 'Reflect', marked: true, shareText: false, audience: 'leader', text: 'Do not retain' });
 d = await api.loadOwnerCircleDetail(owner, id); assert.equal(d.consents[0].people, true); assert.equal(d.callouts.own[0].text, ''); assert.equal(d.callouts.counts[0].count,1); assert.equal(d.callouts.submissions.length,0);
 await op({ action: 'withdraw_callout', session: 'one', lesson: 'identity', prompt: 'Reflect' });
 assert.equal((await api.loadOwnerCircleDetail(owner, id)).callouts.own.length, 0);
 const archived=await api.saveOwnerCirclePlan(owner,{id,revision:2,status:'archived',plan:saved.circle.plan});
 assert.equal((await api.loadOwnerCircleDetail(owner,id)).lifecycle.phase,'read_only');
 await denied(op({action:'invite',name:'Archived',email:'archived@example.invalid'}),409);
 await api.saveOwnerCirclePlan(owner,{id,revision:archived.circle.revision,status:'active',plan:saved.circle.plan});
 // A Cohort approval is bound to one local Circle; no other Circle can consume it.
 const cohort = { ...plan, format: 'Cohort', expectedPeople: '50' };
 await api.saveOwnerCirclePlan(owner, { id: other, revision: 0, status: 'draft', plan: cohort });
 const request = await api.operateOwnerCircle(owner, { action: 'request_cohort', circleId: other, organization: 'Teaching', purpose: 'Practice', details: 'Owner isolated', enrollment: 50, launchDate: '2027-01-01' });
 await denied(op({ action: 'approve_cohort', requestId: request.request.id, seatCap: 50 }), 400);
 await denied(api.operateOwnerCircle(owner, { action: 'revoke_invite', circleId: other, membershipId: m }), 404);
 await denied(api.operateOwnerCircle(owner, { action: 'invite_roster', circleId: other, previewId: preview.previewId }), 409);
 await api.operateOwnerCircle(owner, { action: 'approve_cohort', circleId: other, requestId: request.request.id, seatCap: 50 });
 await api.operateOwnerCircle(owner,{action:'callout',circleId:other,session:'one',lesson:'identity',prompt:'Reflect',marked:true,shareText:true,audience:'leader',text:'Must never collect Cohort writing'});
 const cohortDetail=await api.loadOwnerCircleDetail(owner,other);assert.equal(cohortDetail.callouts.own[0].text,'');assert.equal(cohortDetail.callouts.submissions.length,0);
 await denied(op({ action: 'invite_roster', previewId: (await op({ action: 'preview_roster', rows: Array.from({ length: 6 }, (_, i) => ({ name: 'Seat ' + i, email: 'seat' + i + '@example.invalid' })) })).previewId }), 409);
 await op({ action: 'set_limits', userId: owner, daily: 2, monthly: 2, burst: 2, inviteDaily: 20, inviteBurst: 10 });
 await denied(api.saveOwnerCirclePlan(owner, { id: '10000000-0000-4000-8000-000000000003', revision: 0, status: 'draft', plan }), 409);
 files.set(lock, 'another-writer'); const before = files.get(path);
 await denied(op({ action: 'consent', people: false, insights: false }), 409);
 assert.equal(files.get(path), before); assert.equal(files.get(lock), 'another-writer'); files.delete(lock);
 failSave = true; await denied(op({ action: 'consent', people: false, insights: false }), 503); failSave = false;
 assert(!files.has(lock), 'Lease removed on failed persistence'); assert.equal(files.get(path), before);
 assert(downloads.every(d => d.path === path && d.options.cacheNonce && d.fetchOptions.cache === 'no-store'));
 assert.equal(new Set(downloads.map(d => d.options.cacheNonce)).size, downloads.length);
 assert(writes.filter(w => w.path === lock).every(w => w.options.upsert === false));
 assert(buckets.every(b => b === 'assessment-report-pdfs'));
 assert.deepEqual(calls, { db: 0, rpc: 0, mail: 0 });
 assert([...files.keys()].every(p => p.startsWith(`sandbox2-circle-owner/${owner}/`)));
 console.log('PASS owner auth boundaries; isolated empty Storage; revision/idempotency; held/revoked/CSV invites; cross-Circle/foreign-account rejection; Cohort caps; consent/callout; lease concurrency/failure cleanup; no shared DB/RPC/mail');
})().catch(e => { console.error(e); process.exitCode = 1; });
