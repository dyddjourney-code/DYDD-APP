import { verifyEmailWebhook } from '@/lib/email/webhook-signature';
import { handleSandboxAuthEmail } from '@/lib/email/sandbox-auth';

const original = 'https://dydd-online-school-sandbox.vercel.app/api/sandbox/auth-email';
const sandbox2 = 'https://dydd-online-school-sandbox-2.vercel.app';

/** Shared Auth has one hook. Preserve original signed S1 requests byte-for-byte. */
export async function routeSandboxAuthEmail(request: Request) {
  if (process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT !== 'sandbox' ||
      process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://atemrshtshxoqnuevvqu.supabase.co' ||
      process.env.DYDD_SANDBOX_AUTH_EMAIL_ENABLED !== 'true') return new Response(null, {status:503});
  const raw = await request.text();
  if (raw.length > 24000) return new Response(null, {status:413});
  const signed = new Headers();
  for (const name of ['id', 'timestamp', 'signature']) signed.set('svix-' + name, request.headers.get('webhook-' + name) || '');
  if (!verifyEmailWebhook(raw, signed, process.env.DYDD_SANDBOX_AUTH_HOOK_SECRET || '')) return new Response(null, {status:401});
  let payload;
  try { payload = JSON.parse(raw); } catch { return new Response(null, {status:400}); }
  // No metadata, email/domain matching, Referer or user-supplied routing header.
  // Only GoTrue's signed, exact redirect origin selects the isolated app lane.
  let isSandbox2 = false;
  try { isSandbox2 = new URL(payload?.email_data?.redirect_to).origin === sandbox2; } catch { /* Original handler retains its original validation. */ }
  const headers = new Headers({'Content-Type':'application/json'});
  for (const name of ['webhook-id', 'webhook-timestamp', 'webhook-signature']) headers.set(name, request.headers.get(name) || '');
  if (isSandbox2) return handleSandboxAuthEmail(new Request(sandbox2 + '/api/sandbox/auth-email', {method:'POST',headers,body:raw}));
  try {
    const result = await fetch(original, {method:'POST', headers, body:raw, redirect:'error', signal:AbortSignal.timeout(3500)});
    const responseHeaders = new Headers({'Content-Type':'application/json'});
    const retryAfter = result.headers.get('retry-after');
    if (retryAfter || [429,503].includes(result.status)) responseHeaders.set('Retry-After', retryAfter || '1');
    return new Response(await result.text(), {status:result.status,headers:responseHeaders});
  } catch {
    // No fallback send: ambiguity must retain original provider idempotency on retry.
    return Response.json({error:{http_code:503,message:'Sandbox authentication mail temporarily unavailable.'}}, {status:503,headers:{'Retry-After':'1'}});
  }
}
