export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  // This checkout is exclusively Sandbox2. A missing/wrong environment flag
  // must not turn the service-role client into a production database client.
  if (process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT !== "sandbox" ||
      process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF !== "atemrshtshxoqnuevvqu" ||
      new URL(url).hostname !== "atemrshtshxoqnuevvqu.supabase.co") {
    throw new Error("Sandbox2 database isolation is not configured.");
  }

  return { anonKey, url };
}
