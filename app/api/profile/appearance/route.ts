import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { appearanceKey, resolveAppearance, validAppearance } from '@/lib/profile/appearance';
export const dynamic = 'force-dynamic';
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
export async function GET() {
  try {
    const db = await createSupabaseServerClient();
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user) return reply({ error: 'Sign in to save your appearance.' }, 401);
    return reply({ appearance: resolveAppearance(user.user_metadata?.[appearanceKey]) });
  } catch { return reply({ error: 'Your appearance could not be loaded. Please try again.' }, 503); }
}
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get('sec-fetch-site') === 'cross-site') return reply({ error: 'Open Profile to save your appearance.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'Choose one of the four appearances.' }, 415);
  if (Number(request.headers.get('content-length')) > 1024) return reply({ error: 'Choose one of the four appearances.' }, 413);
  let body;
  try { body = await request.json(); } catch { return reply({ error: 'Choose one of the four appearances.' }, 400); }
  if (!validAppearance(body?.appearance)) return reply({ error: 'Choose one of the four appearances.' }, 400);
  try {
    const db = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user) return reply({ error: 'Sign in to save your appearance.' }, 401);
    // updateUser merges just this cosmetic key; never send email/password/roles.
    const { data, error } = await db.auth.updateUser({ data: { [appearanceKey]: body.appearance } });
    if (error || !data.user || data.user.user_metadata?.[appearanceKey] !== body.appearance) return reply({ error: 'Your appearance was not saved. Please try again.' }, 503);
    return reply({ appearance: body.appearance });
  } catch { return reply({ error: 'Your appearance was not saved. Please try again.' }, 503); }
}
