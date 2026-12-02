import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const client = await createSupabaseServerClient();
  const { data: { user } } = await client.auth.getUser();
  return NextResponse.redirect(new URL(user ? "/hq?lane=fruitlife" : `/login?next=${encodeURIComponent("/hq?lane=fruitlife")}`,url));
}
