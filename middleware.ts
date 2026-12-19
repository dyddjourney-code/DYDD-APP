import { appearanceAppliesToPath } from "./lib/profile/appearance";
import { isAnonymousCourseReviewHost, isAnonymousCourseReviewPath } from "./lib/trails/anonymous-review-host";
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { isSandbox2SceneHost } from "./lib/basecamp/scene-host";
import { getSupabaseConfig } from "./lib/supabase/config";

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-dydd-appearance-scope", appearanceAppliesToPath(request.nextUrl.pathname) ? "reader" : "original");
  let response = NextResponse.next({ request: { headers: requestHeaders } });
  const { anonKey, url } = getSupabaseConfig();
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        requestHeaders.set("cookie", request.headers.get("cookie") || "");
        response = NextResponse.next({ request: { headers: requestHeaders } });
        cookiesToSet.forEach(({ name, options, value }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path=request.nextUrl.pathname;
  const pageRequest=request.method==="GET"&&!path.startsWith("/api/")&&!path.startsWith("/auth/")&&!path.startsWith("/_next/")&&!/\.[a-z0-9]+$/i.test(path);
  // Sandbox2 now tests ordinary customer arrival. A review key/cookie is never
  // a learner session, including direct scene, classroom and legacy HQ links.
  const learnerPage=/^\/(?:hq|profile|first-launch|designpd|journey|trailheads|ranger-station|field-kit|gear|fireside|waypoints|live|camp-circle|command-center|courses|learn)(?:\/|$)/.test(path);
  function forward(destination:URL){
    const redirected=NextResponse.redirect(destination);
    for(const cookie of response.cookies.getAll())redirected.cookies.set(cookie);
    redirected.headers.set("Cache-Control","private, no-store");
    redirected.headers.set("Referrer-Policy","no-referrer");
    return redirected;
  }
  // The Sandbox2 clearing is public artwork review, just like its Fireside
  // and Waypoints scenes at Base Camp. This never authorizes APIs or accounts.
  const publicLiveClearing=(path==="/live"||path==="/camp-circle")&&isSandbox2SceneHost(request.nextUrl.host);
  const publicCourseReview=isAnonymousCourseReviewHost(request.nextUrl.host) && isAnonymousCourseReviewPath(path);
  if(pageRequest&&learnerPage&&!user&&!publicLiveClearing&&!publicCourseReview){
    const intended=request.nextUrl.clone();intended.searchParams.delete("review");
    if(intended.searchParams.get("key")===process.env.DYDD_REVIEW_TOKEN)intended.searchParams.delete("key");
    // Protected account destinations must open their actual sign-in flow, not
    // the public art review (which intentionally permits anonymous exploration).
    const sandbox2Course = isSandbox2SceneHost(request.nextUrl.host) && /^\/(?:courses|learn)(?:\/|$)/.test(path);
    const checkpoint=new URL(path==="/profile"||path==="/field-kit"||sandbox2Course?"/login":"/base-camp",request.url);
    checkpoint.searchParams.set("next",intended.pathname+intended.search);
    return forward(checkpoint);
  }
  if(pageRequest&&(request.nextUrl.searchParams.has("review")||(Boolean(process.env.DYDD_REVIEW_TOKEN)&&request.nextUrl.searchParams.get("key")===process.env.DYDD_REVIEW_TOKEN))){
    const destination=request.nextUrl.clone();destination.searchParams.delete("review");destination.searchParams.delete("key");
    return forward(destination);
  }
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
