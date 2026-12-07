import 'server-only';
import { isSandbox } from '@/lib/environment';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

/** Sandbox2-only teaching/tool grant; not an admin role, purchase, or saved result.
 * The shared sandbox database must not carry this project-specific grant.
 */
export function sandbox2OwnerRuntime() {
  return isSandbox() &&
    process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF === 'atemrshtshxoqnuevvqu' &&
    (process.env.VERCEL_PROJECT_ID
      ? process.env.VERCEL_PROJECT_ID === 'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH'
      : process.env.VERCEL_PROJECT_PRODUCTION_URL === 'dydd-online-school-sandbox-2.vercel.app');
}
export async function hasSandbox2OwnerAccess(userId: string) {
  if (!sandbox2OwnerRuntime() || userId !== 'bf8d59a6-69f6-4b30-82ad-fa722c3879a4') return false;
  const { data, error } = await createSupabaseAdminClient().auth.admin.getUserById(userId);
  if (error) throw Error('Your sandbox access could not be verified. Please retry.');
  return data.user?.id === userId && data.user.email === 'willoughby.john@gmail.com' &&
    Boolean(data.user.email_confirmed_at);
}
