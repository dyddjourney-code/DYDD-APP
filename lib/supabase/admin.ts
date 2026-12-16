import { isolateSandbox2Email } from "./email-namespace";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY.");
  }

  const { url } = getSupabaseConfig();

  return isolateSandbox2Email(createClient(url, serviceRoleKey, {
    global: { headers: { "x-dydd-app": "sandbox2" } },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }));
}
