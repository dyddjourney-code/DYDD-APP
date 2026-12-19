import { isolateSandbox2Email } from "./email-namespace";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY.");
  }

  const { url } = getSupabaseConfig();
  // The sandbox ref is shared. Only the actual Sandbox2 project may dispatch
  // database commercial checks to the private S2 ledger/free-grant namespace.
  const sandbox2BillingProject=process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT==='sandbox' &&
    process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF==='atemrshtshxoqnuevvqu' &&
    url==='https://atemrshtshxoqnuevvqu.supabase.co' &&
    (process.env.VERCEL_PROJECT_ID ? process.env.VERCEL_PROJECT_ID==='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH' : process.env.VERCEL_PROJECT_PRODUCTION_URL==='dydd-online-school-sandbox-2.vercel.app');

  return isolateSandbox2Email(createClient(url, serviceRoleKey, {
    global: { headers: { "x-dydd-app": "sandbox2",...(sandbox2BillingProject?{"x-dydd-billing-project":"prj_OIFpZrQcv3uqs14PEiBD1lVngXrH"}:{}) } },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }));
}
