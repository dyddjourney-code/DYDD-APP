import { headers } from "next/headers";

/** Public artwork review only. Never use this to authorize data or writes. */
export function isSandbox2SceneHost(host: string, env = process.env) {
  if (env.NEXT_PUBLIC_DYDD_ENVIRONMENT !== "sandbox") return false;
  if (env.VERCEL_PROJECT_ID && env.VERCEL_PROJECT_ID !== "prj_OIFpZrQcv3uqs14PEiBD1lVngXrH") return false;
  return host === "dydd-online-school-sandbox-2.vercel.app" ||
    (!env.VERCEL && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host));
}
export async function sandbox2SceneReviewEnabled() {
  return isSandbox2SceneHost((await headers()).get("host") ?? "");
}
