import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createSupabaseBrowserClient() {
  const { anonKey, url } = getSupabaseConfig();

  return createBrowserClient(url, anonKey, {global: {headers: {"x-dydd-app":"sandbox2"}}});
}
