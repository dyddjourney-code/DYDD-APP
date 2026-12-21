import 'server-only';
import { cache } from 'react';
import { createClient } from '@supabase/supabase-js';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { betaRuntime } from '@/lib/beta/access';

/** Only an admitted, confirmed exact recipient may read their historical source.
 * Never accept caller email, editable metadata, aliases, or client credentials.
 * Failures preserve existing local reports and are retried on a later request.
 */
export const importVerifiedHistory = cache(async (userId: string) => {
  if (!betaRuntime() || !process.env.DYDD_HISTORY_SOURCE_SERVICE_ROLE_KEY) return;
  const target = createSupabaseAdminClient();
  const identity = await target.auth.admin.getUserById(userId);
  const user = identity.data?.user;
  if (identity.error || !user?.email_confirmed_at || user.is_anonymous || !user.email) return;
  const email = user.email.trim().toLowerCase();
  const grant = await target.from('dydd_s2_beta_invitations').select('id')
    .eq('environment', 'sandbox2').eq('recipient_email', email).eq('redeemed_by', userId)
    .is('revoked_at', null).maybeSingle();
  if (grant.error || !grant.data) return;
  const source = createClient('https://laojrzlqbkmirzcbcnyw.supabase.co', process.env.DYDD_HISTORY_SOURCE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(10000) }) } });
  const participant = await source.from('assessment_participants').select('*').eq('normalized_email', email).maybeSingle();
  if (participant.error) throw Error('Historical participant lookup unavailable.');
  if (!participant.data) return;
  const ownerId = participant.data.user_id;
  if (ownerId) {
    const owner = await source.auth.admin.getUserById(ownerId);
    if (owner.error || !owner.data.user?.email_confirmed_at || owner.data.user.is_anonymous ||
        owner.data.user.email?.trim().toLowerCase() !== email) return;
  }
  // Pagination prevents silently truncating a long report history.
  const reports: Record<string, unknown>[] = [];
  for (let offset = 0; ; offset += 500) {
    const query = source.from('assessment_snapshots').select('*');
    const page = await (ownerId
      ? query.or(`participant_id.eq.${participant.data.id},and(user_id.eq.${ownerId},participant_id.is.null)`)
      : query.eq('participant_id', participant.data.id)).order('id').range(offset, offset + 499);
    if (page.error) throw Error('Historical reports unavailable.');
    if (page.data.some(row => row.user_id && row.user_id !== ownerId)) throw Error('Historical ownership conflict.');
    reports.push(...page.data);
    if (page.data.length < 500) break;
  }
  if (!reports.length) return;
  const imported = await target.rpc('dydd_s2_import_verified_history', {
    target_user: userId, verified_email: email, source_participant: participant.data, source_reports: reports,
  });
  if (imported.error) throw Error('Historical report import unavailable.');
});
