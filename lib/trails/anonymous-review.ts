import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { isAnonymousCourseReviewHost } from './anonymous-review-host';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/** Content-only anonymous review. Never an identity, entitlement or write grant.
 * Both deployment identity and exact request host must match Sandbox2.
 * Existing authenticated learners keep their ordinary behavior.
 */
export const anonymousCourseReview = cache(async () => {
  if (!isAnonymousCourseReviewHost((await headers()).get('host') ?? '')) return false;
  const db = await createSupabaseServerClient();
  const { data: { user }, error } = await db.auth.getUser();
  // A missing session is normal. Other authentication failures fail closed.
  return !user && (!error || error.name === 'AuthSessionMissingError');
});
