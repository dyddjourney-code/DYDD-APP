import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isDyddAdminEmail } from "@/lib/admin-access";
import { isSandbox } from "@/lib/environment";
export const dynamic = "force-dynamic";
/** Reopen existing owner review; never reassign its records to a learner. */
export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
  if (!isSandbox()) return new NextResponse("Not found", { status: 404, headers });
  const client = await createSupabaseServerClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login?mode=signin&next=%2Fcamp-circle%2Fsaved", request.url), { headers });
  if (!user.email_confirmed_at || !isDyddAdminEmail(user.email)) return new NextResponse("Only the verified sandbox owner can open saved owner-review Circles.", { status: 403, headers });
  const key = process.env.DYDD_REVIEW_TOKEN;
  if (!key) return new NextResponse("Saved sandbox review is not configured. Your Circles are unchanged.", { status: 503, headers });
  return NextResponse.redirect(new URL("/camp-circle/my-circles?" + new URLSearchParams({ review: "new", key }), request.url), { headers });
}
