import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ArrivalStatus } from "@/components/base-camp-arrival";

/** Read-only identity projection: never infer authentication from a review name. */
export async function getArrivalStatus(): Promise<ArrivalStatus> {
  const client = await createSupabaseServerClient();
  const { data: { user }, error } = await client.auth.getUser();
  // An absent session is a guest; service/network failures must not claim a status.
  if (error && error.name !== "AuthSessionMissingError") throw error;
  if (user) return user.email_confirmed_at ? "verified" : "unverified";
  const cookieStore = await cookies();
  const review = process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT === "sandbox" &&
    Boolean(process.env.DYDD_REVIEW_TOKEN) &&
    cookieStore.get("dydd_sandbox_review")?.value === process.env.DYDD_REVIEW_TOKEN;
  return review ? "review" : "guest";
}
