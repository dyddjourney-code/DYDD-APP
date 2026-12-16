import { isolateSandbox2Email } from "./email-namespace";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const { anonKey, url } = getSupabaseConfig();

  return isolateSandbox2Email(createServerClient(url, anonKey, {
    global: { headers: { "x-dydd-app": "sandbox2" } },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, options, value }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server components cannot always write cookies. Middleware refreshes
          // sessions for normal navigations.
        }
      },
    },
  }));
}
