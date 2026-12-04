import { randomBytes, timingSafeEqual } from "node:crypto";
import { safeAccountReturn, signedInAccountDestination } from "@/lib/commerce/account-access";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Exchange a one-time email token for an ordinary, cookie-backed account session.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const nonce = randomBytes(24).toString("hex");
  const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
  const tokenType = ['email', 'signup', 'recovery', 'invite'].includes(url.searchParams.get('token_type') || '') ? url.searchParams.get('token_type')! : 'email';
  const recovery = tokenType === 'recovery';
  const emailLab = url.searchParams.get('next')?.includes('/sandbox/email-lab') ?? false;
  const workspace = /^\/(?:base-camp|profile|hq|waypoints|field-kit)(?:[/?#]|$)/.test(safeAccountReturn(url.searchParams.get('next'), '/field-kit'));
  const heading = recovery ? 'Reset your sandbox password' : emailLab ? 'Your sandbox email walkthrough' : workspace ? 'Your private workspace' : 'Ready to explore your design?';
  const button = recovery ? 'Continue to reset password' : emailLab ? 'Open email walkthrough' : workspace ? 'Open your workspace' : 'Open assessment';
  // Link previews must never consume the one-time credential.
  const response = new NextResponse(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${recovery ? 'Reset password' : emailLab ? 'Sandbox email walkthrough' : 'Open DesignID'}</title><body style="font:20px system-ui;max-width:34rem;margin:12vh auto;padding:24px;background:#faf7ed;color:#243f27"><h1>${heading}</h1><p>Continue to sign in securely.</p><form method="post" action="/auth/confirm"><input type="hidden" name="confirmation_nonce" value="${nonce}"><input type="hidden" name="token_type" value="${escape(tokenType)}"><input type="hidden" name="token_hash" value="${escape(url.searchParams.get("token_hash") ?? "")}"><input type="hidden" name="next" value="${escape(url.searchParams.get("next") ?? "/field-kit")}"><button style="font:inherit;padding:16px 24px;border:0;border-radius:8px;background:#243f27;color:white">${button}</button></form></body></html>`, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" },
  });
  response.cookies.set("dydd-signin-confirm", nonce, { httpOnly: true, secure: url.protocol === "https:", sameSite: "strict", path: "/auth/confirm", maxAge: 600 });
  return response;
}

export async function POST(request: NextRequest) {
  const url = new URL(request.url);
  const form = await request.formData();
  const origin = request.headers.get("origin");
  // A no-referrer HTML form legitimately sends Origin:null in Chromium.
  // Require the same-browser double-submit nonce for that case, rather than
  // weakening the no-referrer policy or accepting arbitrary opaque origins.
  const submittedNonce = String(form.get("confirmation_nonce") ?? "");
  const cookieNonce = request.cookies.get("dydd-signin-confirm")?.value ?? "";
  const sameBrowser = /^[a-f0-9]{48}$/.test(submittedNonce) && /^[a-f0-9]{48}$/.test(cookieNonce) &&
    timingSafeEqual(Buffer.from(submittedNonce), Buffer.from(cookieNonce));
  if ((origin && origin !== url.origin && !(origin === "null" && sameBrowser)) || request.headers.get("sec-fetch-site") === "cross-site") {
    return new NextResponse("Open your sign-in link directly to continue.", { status: 403, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  }
  const tokenHash = String(form.get("token_hash") ?? "");
  const requestedNext = String(form.get("next") ?? "/field-kit");
  const next = safeAccountReturn(requestedNext, "/field-kit");

  const candidateType = String(form.get("token_type") ?? "email");
  const tokenType = candidateType === "signup" || candidateType === "recovery" || candidateType === "invite" ? candidateType : "email";
  if (tokenHash) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tokenType });
    if (!error) {
      const user = (await supabase.auth.getUser()).data.user;
      const response = NextResponse.redirect(new URL(await signedInAccountDestination(user, next), url.origin), 303);
      response.headers.set("Cache-Control", "no-store");
      response.headers.set("Referrer-Policy", "no-referrer");
      return response;
    }
  }

  const login = new URL("/login", url.origin);
  login.searchParams.set("next", next);
  login.searchParams.set("message", "That one-time sign-in link expired or was already used. Sign in to continue.");
  const response = NextResponse.redirect(login, 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
