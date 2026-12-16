"use server";

import { isJourneyOrigin, journeyCourseStart } from "@/lib/journey/course-return";
import {
  archiveReportPdf,
  type StoredReport,
} from "@/lib/assessments/report-storage";
import crypto from "node:crypto";
import { isSandbox } from "@/lib/environment";
import { isDyddAdminEmail } from "@/lib/admin-access";
import { getAssessmentEligibility } from "@/lib/assessment-timing/policy";
import { claimTimingParticipant } from "@/lib/assessment-timing/participant";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  buildSpiritualGiftScores,
  spiritualGiftQuestionBank,
  spiritualGiftRatingField,
} from "@/lib/spiritual-gifts/intake";
import { sendApplicationEmail as sendResendEmail } from "@/lib/lifecycle/application-mail";
import { normalizeEmail } from "@/lib/identity/email";
import {
  createPdfMonkeyDocument,
  getPdfMonkeyDocument,
  type PdfMonkeyDocument,
} from "@/lib/pdfmonkey/client";
import {
  heatherReviewEmail,
  heatherReviewName,
  isHeatherReviewRequest,
  isNewReviewRequest,
  jordanReviewEmail,
  jordanReviewName,
} from "@/lib/review/heather";
import { verifySpiritualGiftsAppIdentity } from "@/lib/spiritual-gifts/app-identity";
import { buildSpiritualGiftsPdfMonkeyPayload } from "@/lib/spiritual-gifts/pdfmonkey-payload";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
const productionAppUrl = "https://dydd-online-school.vercel.app";
const spiritualGiftsTemplateId =
  process.env.SPIRITUAL_GIFTS_PDFMONKEY_TEMPLATE_ID ??
  "1c56c723-1210-4690-968f-a1aa5e5faeb5";
type SpiritualGiftsSessionLookup = {
  created_by_user_id: string | null;
  id: string;
  intake_token_hash: string | null;
  metadata?: Record<string, unknown> | null;
  participant_email: string | null;
  participant_id: string;
  participant_name: string | null;
  report_status: string;
  result_snapshot_id: string | null;
  session_status: string;
  submitted_at: string | null;
};
function makeToken() {
  return crypto.randomBytes(24).toString("base64url");
}
function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function getString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
function cleanFilename(value: string) {
  return value
    .replace(/[^\w .'-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function pdfReportFilename(participantName: string, sessionId: string) {
  const participant = cleanFilename(
    participantName || "Spiritual Gifts Participant",
  );
  return `Spiritual Gifts Report - ${participant} - ${sessionId.slice(0, 8)}.pdf`;
}
function pdfReportLink(document: PdfMonkeyDocument) {
  return (
    document.public_share_link ??
    document.download_url ??
    document.preview_url ??
    ""
  );
}
async function waitForPdfMonkeyDocument(documentId: string) {
  let document = await getPdfMonkeyDocument(documentId);
  for (
    let attempt = 0;
    attempt < 12 && ["pending", "generating"].includes(String(document.status));
    attempt += 1
  ) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    document = await getPdfMonkeyDocument(documentId);
  }
  return document;
}
async function pdfAttachmentFromUrl(reportUrl: string, filename: string) {
  if (!reportUrl) {
    return null;
  }
  const response = await fetch(reportUrl);
  if (!response.ok) {
    return null;
  }
  const arrayBuffer = await response.arrayBuffer();
  return {
    content: Buffer.from(arrayBuffer).toString("base64"),
    filename,
  };
}
function fail(path: string, message: string): never {
  redirect(`${path}?message=${encodeURIComponent(message)}`);
}
function assertEmail(email: string, path: string) {
  if (!email || !email.includes("@")) {
    fail(path, "Enter a valid email address.");
  }
}
function assertCompleteGiftRatings(formData: FormData) {
  const missingQuestion = spiritualGiftQuestionBank.find((question) => {
    const value = String(
      formData.get(spiritualGiftRatingField(question.code)) ?? "",
    );
    return !["1", "2", "3", "4", "5"].includes(value);
  });
  if (missingQuestion) {
    throw new Error(
      "Please answer every Spiritual Gifts statement before submitting.",
    );
  }
}
function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}
async function getAppBaseUrl() {
  const requestHeaders = await headers();
  const configuredUrl =
    process.env.DYDD_APP_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL;
  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }
  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  }
  const origin = requestHeaders.get("origin");
  if (origin) {
    return origin.replace(/\/$/, "");
  }
  return process.env.NODE_ENV === "production"
    ? productionAppUrl
    : "http://localhost:3000";
}
async function getSessionForToken(
  sessionId: string,
  token: string,
  path: string,
) {
  if (!sessionId || !token) {
    fail(path, "This Spiritual Gifts link is missing its session token.");
  }
  const supabase = createSupabaseAdminClient();
  const { data: session, error } = await supabase
    .from("spiritual_gifts_sessions")
    .select(
      "created_by_user_id,id,intake_token_hash,metadata,participant_email,participant_id,participant_name,report_status,result_snapshot_id,session_status,submitted_at",
    )
    .eq("id", sessionId)
    .single();
  if (error || !session) {
    fail(path, "This Spiritual Gifts session was not found.");
  }
  const typedSession = session as SpiritualGiftsSessionLookup;
  if (typedSession.intake_token_hash !== hashToken(token)) {
    fail(path, "This Spiritual Gifts link is not valid.");
  }
  return { session: typedSession, supabase };
}
function spiritualGiftsResultEmail({
  participantName,
  reportUrl,
}: {
  participantName: string;
  reportUrl?: string;
}) {
  const safeParticipantName = escapeHtml(participantName);
  const safeReportUrl = escapeHtml(reportUrl ?? "");
  const pdfLine = reportUrl
    ? `Open your PDF report here:\n${reportUrl}\n\n`
    : "Your PDF report is attached to this email.\n\n";
  const htmlPdfLine = reportUrl
    ? `<p><a href="${safeReportUrl}">Open your Spiritual Gifts PDF report</a></p>`
    : "<p>Your PDF report is attached to this email.</p>";
  const text = `Hi ${participantName},\n\nYour Spiritual Gifts Assessment report is ready.\n\n${pdfLine}Use this report prayerfully as a confirmation tool. Spiritual gifts are best clarified through Scripture, prayer, faithful service, and trusted people who have seen your life in motion.\n\nSincerely,\nDiscover Your Divine Design Team`;
  const fallbackVerifiedSender = process.env.FRUITLIFE_EMAIL_FROM;
  const spiritualGiftsSender = fallbackVerifiedSender
    ? fallbackVerifiedSender.includes("<")
      ? fallbackVerifiedSender.replace(
          /^.*<([^>]+)>.*$/,
          "Discover Your Divine Design <$1>",
        )
      : `Discover Your Divine Design <${fallbackVerifiedSender}>`
    : "Discover Your Divine Design <support@discoverdivine.design>";
  return {
    from:
      process.env.SPIRITUAL_GIFTS_EMAIL_FROM ??
      process.env.DYDD_EMAIL_FROM ??
      spiritualGiftsSender,
    html: `
      <p>Hi ${safeParticipantName},</p>
      <p>Your Spiritual Gifts Assessment report is ready.</p>
      ${htmlPdfLine}
      <p>Use this report prayerfully as a confirmation tool. Spiritual gifts are best clarified through Scripture, prayer, faithful service, and trusted people who have seen your life in motion.</p>
      <p>Sincerely,<br>Discover Your Divine Design Team</p>
    `,
    subject: "Your Spiritual Gifts Assessment report is ready",
    text,
  };
}
async function sendSpiritualGiftsResultEmail({
  attachment,
  participantEmail,
  participantName,
  reportUrl,
  snapshotId,
  sessionId,
  userId,
}: {
  attachment?: {
    content: string;
    filename: string;
  } | null;
  participantEmail: string;
  participantName: string;
  reportUrl?: string;
  snapshotId: string;
  sessionId: string;
  userId?: string | null;
}) {
  if(!attachment&&!reportUrl)return {sent:false,skipped:true,message:"The report is not ready; no report-ready email was sent."};
  try {
    return await sendResendEmail({
    templateId:"B01-spiritual-gifts",
    idempotencyKey:"spiritual-report-"+crypto.createHash("sha256").update(participantEmail.toLowerCase()+"|"+(reportUrl||attachment?.filename||"")+"|"+(attachment?"attachment":"link")).digest("hex"),
    deliveryContext:{type:"spiritual_report",reportUrl,snapshotId,sessionId,userId,assessmentType:"spiritual_gifts"},
    ...spiritualGiftsResultEmail({ participantName, reportUrl }),
    ...(attachment ? { attachments: [attachment] } : {}),
    to: participantEmail,
    });
  } catch {
    return {sent:false,skipped:false,message:"Report email delivery needs retry; the saved report remains available."};
  }
}
async function saveCompletedSpiritualGiftsResponse({
  participantId,
  participantName,
  participantEmail,
  sessionId,
  token,
  userId,
  supabase,
  formData,
  path,
  sessionMetadata,
}: {
  participantId: string;
  participantName: string;
  participantEmail: string;
  sessionId: string;
  token: string;
  userId?: string | null;
  supabase: ReturnType<typeof createSupabaseAdminClient>;
  formData: FormData;
  path: string;
  sessionMetadata?: Record<string, unknown> | null;
}) {
  assertCompleteGiftRatings(formData);
  const nextStep = getString(formData, "next_step");
  const submittedAt = new Date().toISOString();
  const scores = buildSpiritualGiftScores(formData);
  const sourceResponseId = isSandbox() ? `vercel:spiritual_gifts:self:${sessionId}` : `vercel:spiritual_gifts:self:${sessionId}:${crypto.randomUUID()}`;
  const statusHref = `/spiritual-gifts/status?session=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;
  const resultUrl = `${await getAppBaseUrl()}${statusHref}`;
  const reportHref = `/spiritual-gifts/report?session=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;
  const reportAccessUrl = `${await getAppBaseUrl()}${reportHref}`;
  const topGiftPayload = scores.topGifts.map((gift, index) => ({
    definition: gift.definition,
    key: gift.key,
    label: gift.label,
    rank: index + 1,
    reportBlurb: gift.reportBlurb,
    reflections: gift.reflections,
    score: gift.score,
    percent: gift.percent,
    scriptures: gift.scriptures,
    sourceId: gift.sourceId,
    tier: gift.tier,
    tiedAtScore: gift.tiedAtScore,
  }));
  const rankedGiftPayload = scores.rankedGifts.map((gift) => ({
    alwaysCount: gift.alwaysCount,
    consistencyFloor: gift.consistencyFloor,
    definition: gift.definition,
    key: gift.key,
    label: gift.label,
    percent: gift.percent,
    rank: gift.rank,
    reportBlurb: gift.reportBlurb,
    score: gift.score,
    scriptures: gift.scriptures,
    sourceId: gift.sourceId,
    tier: gift.tier,
    tiedAtScore: gift.tiedAtScore,
  }));
  const deepDivePayload = scores.deepDiveGifts.map((gift) => ({
    definition: gift.definition,
    key: gift.key,
    label: gift.label,
    maturity: gift.maturity,
    percent: gift.percent,
    rank: gift.rank,
    reportBlurb: gift.reportBlurb,
    score: gift.score,
    scriptures: gift.scriptures,
    sourceId: gift.sourceId,
    tier: gift.tier,
    tiedAtScore: gift.tiedAtScore,
  }));
  const tierPayload = scores.tiers.map((tier) => ({
    tier: tier.tier,
    gifts: tier.gifts.map((gift) => ({
      key: gift.key,
      label: gift.label,
      percent: gift.percent,
      rank: gift.rank,
      score: gift.score,
      sourceId: gift.sourceId,
      tiedAtScore: gift.tiedAtScore,
    })),
  }));
  const reportPayload = buildSpiritualGiftsPdfMonkeyPayload({
    deepDiveGifts: scores.deepDiveGifts,
    participantEmail,
    participantName,
    nextStepReflection: nextStep,
    tieSummary: scores.tieSummary,
    topGifts: scores.topGifts,
  });
  const snapshotScorePayload = {
    reportPayload,
    reportPayloadFormat: "template-v1",
    channel: "native_app",
    deepDiveGifts: deepDivePayload,
    rankedGifts: rankedGiftPayload,
    statusHref,
    sourceResponseId,
    tieSummary: scores.tieSummary,
    tiers: tierPayload,
    topGifts: topGiftPayload,
    totals: scores.giftScores,
  };
  let snapshot: { id: string } | null = null;
  if (isSandbox()) {
    if (!userId) throw Error("Sign in before completing this assessment.");
    const identity = await supabase.auth.admin.getUserById(userId);
    if (identity.error || !identity.data.user?.email_confirmed_at) throw Error("A verified assessment account is required.");
    const saved = await supabase.rpc("save_spiritual_gifts_attempt", {
      p_user_id: userId, p_participant_id: participantId, p_session_id: sessionId,
      p_owner_exemption: isDyddAdminEmail(identity.data.user.email),
      p_response: {
        answers: { giftRatings: scores.answers, reflections: { nextStep } },
        derived_scores: { deepDiveGifts: deepDivePayload, giftPercents: scores.giftPercents,
          giftScores: scores.giftScores, questionScores: scores.questionScores, rankedGifts: rankedGiftPayload,
          tieSummary: scores.tieSummary, tiers: tierPayload, topGifts: topGiftPayload },
        gift_rank: scores.rankedGiftKeys,
      },
      p_scores: snapshotScorePayload,
    });
    if (saved.error || !saved.data?.id) throw Error(saved.error?.message ?? "Your assessment could not be saved. Please retry.");
    snapshot = { id: String(saved.data.id) };
    // Successful retry is the same saved attempt, never another PDF/email generation.
    if (saved.data.replayed) return { sessionId, statusHref, submittedAt, token,
      resultEmail: { sent: false, skipped: true, message: "This assessment is already saved. Open its existing result." } };
  } else {
  const { data: response, error: responseError } = await supabase
    .from("spiritual_gifts_responses")
    .insert({
      answers: {
        giftRatings: scores.answers,
        reflections: {
          nextStep,
        },
      },
      derived_scores: {
        deepDiveGifts: deepDivePayload,
        giftPercents: scores.giftPercents,
        giftScores: scores.giftScores,
        questionScores: scores.questionScores,
        rankedGifts: rankedGiftPayload,
        tieSummary: scores.tieSummary,
        tiers: tierPayload,
        topGifts: topGiftPayload,
      },
      gift_rank: scores.rankedGiftKeys,
      participant_email: participantEmail,
      participant_name: participantName,
      response_type: "self",
      session_id: sessionId,
      source_response_id: sourceResponseId,
      submitted_at: submittedAt,
    })
    .select("id")
    .single();
  if (responseError || !response?.id) {
    throw new Error(
      responseError?.message ?? "Unable to save Spiritual Gifts response.",
    );
  }
  const { data: legacySnapshot, error: snapshotError } = await supabase
    .from("assessment_snapshots")
    .insert({
      assessment_type: "spiritual_gifts",
      participant_id: participantId,
      scores: snapshotScorePayload,
      source: "spiritual_gifts_app",
      source_response_id: sourceResponseId,
      source_submitted_at: submittedAt,
      user_id: userId ?? null,
    })
    .select("id")
    .maybeSingle();
  if (snapshotError || !legacySnapshot?.id) {
    throw new Error("Your response was saved, but the report record could not be saved. No report email was sent.");
  }
    snapshot = legacySnapshot;
  }
  if (!snapshot) throw Error("Your assessment could not be saved.");
  const pdfFilename = pdfReportFilename(participantName, sessionId);
  let pdfMetadata: {
    storage?: StoredReport;
    archiveError?: string;
    documentId: string;
    error?: string | null;
    filename: string;
    providerUrl?: string;
    reportAccessUrl?: string;
    status?: string | null;
  } | null = null;
  let pdfAttachment: {
    content: string;
    filename: string;
  } | null = null;
  try {
    const createdDocument = await createPdfMonkeyDocument({
      filename: pdfFilename,
      payload: reportPayload,
      templateId: spiritualGiftsTemplateId,
    });
    const readyDocument = await waitForPdfMonkeyDocument(createdDocument.id);
    const providerUrl = pdfReportLink(readyDocument);
    pdfMetadata = {
      documentId: readyDocument.id,
      error: readyDocument.failure_cause ?? null,
      filename: pdfFilename,
      providerUrl: providerUrl || undefined,
      reportAccessUrl,
      status: readyDocument.status ?? null,
    };
    if (
      providerUrl &&
      ["ready", "success"].includes(String(readyDocument.status))
    ) {
      try {
        pdfMetadata.storage = await archiveReportPdf(
          readyDocument.download_url ?? providerUrl,
          `spiritual_gifts/${snapshot?.id ?? sessionId}`,
          pdfFilename,
        );
      } catch (error) {
        pdfMetadata.archiveError =
          error instanceof Error ? error.message : "PDF archive failed";
      }
      // Attachment transport is optional; it must not invalidate a ready PDF.
      try {
        pdfAttachment = await pdfAttachmentFromUrl(readyDocument.download_url ?? providerUrl, pdfFilename);
      } catch {
        pdfAttachment = null;
      }
    }
  } catch (error) {
    pdfMetadata = {
      documentId: "",
      error:
        error instanceof Error
          ? error.message
          : "Unable to generate Spiritual Gifts PDF.",
      filename: pdfFilename,
      reportAccessUrl,
      status: "error",
    };
  }
  // The email locator resolves through session.metadata.pdfMonkey. Save both
  // artifact records before exposing that locator to an email recipient.
  const storedPolicy = isSandbox() ? await supabase.from("assessment_snapshots").select("scores").eq("id", snapshot.id).single() : null;
  if (storedPolicy?.error) throw Error("Your result is saved; report metadata needs retry in Field Kit.");
  const snapshotSaved = await supabase.from("assessment_snapshots").update({
    scores: {...(storedPolicy?.data?.scores ?? {}), ...snapshotScorePayload, pdfMonkey: pdfMetadata, reportAccessUrl},
  }).eq("id", snapshot.id).select("id").single();
  if (snapshotSaved.error || !snapshotSaved.data) {
    throw new Error("Your response was saved, but report metadata could not be saved. No report email was sent.");
  }
  const sessionSaved = await supabase.from("spiritual_gifts_sessions").update({
    metadata: {...(sessionMetadata ?? {}), pdfMonkey: pdfMetadata, reportAccessUrl, resultUrl},
    report_status: ["ready", "success"].includes(String(pdfMetadata?.status)) ? "ready" : "error",
    result_snapshot_id: snapshot.id,
    session_status: "completed",
    submitted_at: submittedAt,
  }).eq("id", sessionId).select("id").single();
  if (sessionSaved.error || !sessionSaved.data) {
    throw new Error("Your response and PDF were saved, but the report link could not be saved. No report email was sent.");
  }
  let emailResult = participantEmail
    ? await sendSpiritualGiftsResultEmail({
        snapshotId: snapshot.id, sessionId, userId,
        attachment: pdfAttachment,
        participantEmail,
        participantName,
        reportUrl:
          ["ready","success"].includes(String(pdfMetadata?.status))
            ? reportAccessUrl
            : undefined,
      })
    : { message: "Participant email is missing.", sent: false, skipped: true };
  let emailRetryResult: Awaited<
    ReturnType<typeof sendSpiritualGiftsResultEmail>
  > | null = null;
  if (participantEmail && !emailResult.sent && pdfAttachment && /Provider HTTP (413|422)\b/.test(emailResult.message ?? "")) {
    emailRetryResult = await sendSpiritualGiftsResultEmail({
        snapshotId: snapshot.id, sessionId, userId,
      participantEmail,
      participantName,
      reportUrl:
        pdfMetadata?.providerUrl || pdfMetadata?.documentId
          ? reportAccessUrl
          : undefined,
    });
    if (emailRetryResult.sent) {
      emailResult = emailRetryResult;
    }
  }
  // Re-read only the two just-created records. A concurrent report download can
  // archive/recover a PDF while delivery is pending; never replace that metadata.
  const latestSnapshot = await supabase.from("assessment_snapshots").select("scores").eq("id", snapshot.id).single();
  if (!latestSnapshot.error && latestSnapshot.data) {
    await supabase.from("assessment_snapshots").update({scores: {
      ...latestSnapshot.data.scores,
      resultEmail: {attachmentIncluded: Boolean(pdfAttachment), resendSent: emailResult.sent},
    }}).eq("id", snapshot.id);
  }
  const latestSession = await supabase.from("spiritual_gifts_sessions").select("metadata").eq("id", sessionId).single();
  if (!latestSession.error && latestSession.data) {
    await supabase.from("spiritual_gifts_sessions").update({
      metadata: {
        ...latestSession.data.metadata,
        resultEmail: {
          attachmentIncluded: Boolean(pdfAttachment),
          error: emailResult.message ?? null,
          purpose: "spiritual_gifts_result_email",
          resendId: emailResult.id ?? null,
          retryWithoutAttachment: emailRetryResult ? {
            error: emailRetryResult.message ?? null,
            resendId: emailRetryResult.id ?? null,
            resendSkipped: emailRetryResult.skipped,
            resendSent: emailRetryResult.sent,
          } : null,
          resendSkipped: emailResult.skipped,
          resendSent: emailResult.sent,
          sentAt: emailResult.sent ? new Date().toISOString() : null,
        },
      },
      report_status: emailResult.sent ? "sent" :
        (["ready", "success"].includes(String(pdfMetadata?.status)) ? "ready" : "error"),
    }).eq("id", sessionId);
  }
  return {
    sessionId,
    statusHref,
    submittedAt,
    token,
    resultEmail: emailResult,
  };
}
export async function createSpiritualGiftsSession(formData: FormData) {
  let participantName = getString(formData, "participant_name");
  let participantEmail = normalizeEmail(
    getString(formData, "participant_email"),
  );
  const signupSource =
    getString(formData, "signup_source") || "vercel-spiritual-gifts-intake";
  if (!participantName) {
    fail("/spiritual-gifts", "Enter the participant name.");
  }
  assertEmail(participantEmail, "/spiritual-gifts");
  const supabase = createSupabaseAdminClient();
  const serverSupabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await serverSupabase.auth.getUser();
  const token = makeToken();
  const baseUrl = await getAppBaseUrl();
  let participant: { id: string } | null = null;
  if (isSandbox()) {
    if (!user?.email_confirmed_at || !user.email) fail("/spiritual-gifts", "Sign in with a verified email before starting this assessment.");
    participantEmail = normalizeEmail(user.email);
    participantName = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email.split("@")[0]).trim();
    const eligibility = await getAssessmentEligibility(user.id, participantEmail, "spiritual_gifts", isDyddAdminEmail(user.email));
    if (!eligibility.allowed) fail("/spiritual-gifts", `Available again on ${eligibility.nextEligibleLabel}. Your saved results remain in Field Kit.`);
    const recent = await supabase.from("spiritual_gifts_sessions").select("id", {count:"exact",head:true}).eq("created_by_user_id",user.id).gte("created_at",new Date(Date.now()-86400000).toISOString());
    if (recent.error || (recent.count ?? 0) >= 8) fail("/spiritual-gifts", "Please resume your existing assessment, or try again tomorrow.");
    try { participant = await claimTimingParticipant(user.id, participantEmail, participantName); }
    catch (error) { fail("/spiritual-gifts", error instanceof Error ? error.message : "Unable to connect your assessment record."); }
  } else {
  const { data: legacyParticipant, error: participantError } = await supabase
    .from("assessment_participants")
    .upsert(
      {
        display_name: participantName,
        normalized_email: participantEmail,
        user_id: user?.id ?? null,
      },
      { onConflict: "normalized_email" },
    )
    .select("id")
    .single();
  if (participantError || !legacyParticipant?.id) {
    fail(
      "/spiritual-gifts",
      participantError?.message ?? "Unable to create participant.",
    );
  }
    participant = legacyParticipant;
  }
  if (!participant) fail("/spiritual-gifts", "Unable to connect your assessment record.");
  const sessionMetadata = {
    channel: "native_app",
    liveProcessTouched: false,
    source: signupSource,
  };
  const { data: session, error: sessionError } = await supabase
    .from("spiritual_gifts_sessions")
    .insert({
      created_by_user_id: user?.id ?? null,
      intake_token_hash: hashToken(token),
      participant_email: participantEmail,
      participant_id: participant.id,
      participant_name: participantName,
      signup_source: signupSource,
      source_system: "spiritual_gifts_app",
      metadata: sessionMetadata,
    })
    .select("id")
    .single();
  if (sessionError || !session?.id) {
    fail(
      "/spiritual-gifts",
      sessionError?.message ?? "Unable to create Spiritual Gifts session.",
    );
  }
  const selfLink = `${baseUrl}/spiritual-gifts/self?session=${session.id}&token=${token}`;
  await supabase
    .from("spiritual_gifts_sessions")
    .update({
      metadata: {
        ...sessionMetadata,
        selfLink,
      },
      session_status: "waiting_for_self",
    })
    .eq("id", session.id);
  redirect(
    `/spiritual-gifts/status?session=${encodeURIComponent(session.id)}&token=${encodeURIComponent(token)}&message=${encodeURIComponent("Spiritual Gifts app session created.")}`,
  );
}
export async function saveSpiritualGiftsPublicResponse(formData: FormData) {
  const fromJourney = isJourneyOrigin(formData.get("from"));
  const fail: (path: string, message: string) => never = (path, message) => {
    const params = new URLSearchParams({ message });
    if (fromJourney) {
      params.set("from", "journey");
      params.set("channel", "app");
      params.set("lane", "fruitlife");
    }
    redirect(`${path}?${params}`);
  };
  const signupSource =
    getString(formData, "signup_source") || "public-spiritual-gifts-assessment";
  const isAppChannel = signupSource === "app-spiritual-gifts-assessment";
  const reviewParams = {
    key: getString(formData, "key"),
    review: getString(formData, "review"),
  };
  const reviewIdentity = isHeatherReviewRequest(reviewParams)
    ? { email: heatherReviewEmail, name: heatherReviewName }
    : isNewReviewRequest(reviewParams)
      ? { email: jordanReviewEmail, name: jordanReviewName }
      : null;
  const signedAppIdentity = isAppChannel
    ? verifySpiritualGiftsAppIdentity({
        email: getString(formData, "reviewer_email"),
        name: getString(formData, "reviewer_name"),
        signature: getString(formData, "app_identity_signature"),
      })
    : null;
  const token = makeToken();
  const supabase = createSupabaseAdminClient();
  const serverSupabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await serverSupabase.auth.getUser();
  const { data: profile } = user
    ? await supabase
        .from("school_profiles")
        .select("full_name,email")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };
  if (isAppChannel && !user && !reviewIdentity && !signedAppIdentity) {
    fail(
      "/spiritual-gifts",
      "Sign in before starting your app-linked Spiritual Gifts assessment.",
    );
  }
  if (isSandbox() && (!user || !user.email_confirmed_at)) fail("/spiritual-gifts", "Sign in with a verified email before completing this assessment.");
  const participantEmail = normalizeEmail(
    user
      ? (isSandbox() ? user.email : (profile?.email ?? user.email))
      : (reviewIdentity?.email ??
          signedAppIdentity?.email ??
          getString(formData, "reviewer_email")),
  );
  const userMetadataName = String(
    user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? "",
  ).trim();
  const participantName = user
    ? profile?.full_name?.trim() ||
      userMetadataName ||
      user.email?.split("@")[0] ||
      ""
    : (reviewIdentity?.name ??
      signedAppIdentity?.name ??
      getString(formData, "reviewer_name"));
  if (!participantName) {
    fail("/spiritual-gifts", "Enter your name.");
  }
  if (!participantEmail || !participantEmail.includes("@")) fail("/spiritual-gifts", "Enter a valid email address.");
  const linkedUserId = isSandbox() ? user!.id :
    user?.id ?? (await supabase.from("school_profiles").select("id").ilike("email", participantEmail).maybeSingle()).data?.id ?? null;
  let participant: { id: string } | null = null;
  if (isSandbox()) {
    const eligibility = await getAssessmentEligibility(user!.id, participantEmail, "spiritual_gifts", isDyddAdminEmail(user!.email));
    if (!eligibility.allowed) fail("/spiritual-gifts", `Available again on ${eligibility.nextEligibleLabel}. Your saved results remain in Field Kit.`);
    try { participant = await claimTimingParticipant(user!.id, participantEmail, participantName); }
    catch (error) { fail("/spiritual-gifts", error instanceof Error ? error.message : "Unable to connect your assessment record."); }
  } else {
  const { data: legacyParticipant, error: participantError } = await supabase
    .from("assessment_participants")
    .upsert(
      {
        display_name: participantName,
        normalized_email: participantEmail,
        user_id: linkedUserId,
      },
      { onConflict: "normalized_email" },
    )
    .select("id")
    .single();
  if (participantError || !legacyParticipant?.id) {
    fail(
      "/spiritual-gifts",
      participantError?.message ?? "Unable to create participant.",
    );
  }
    participant = legacyParticipant;
  }
  if (!participant) fail("/spiritual-gifts", "Unable to connect your assessment record.");
  const sessionMetadata = {
    channel: isAppChannel ? "native_app" : "public_assessment",
    liveProcessTouched: false,
    source: signupSource,
  };
  const { data: session, error: sessionError } = await supabase
    .from("spiritual_gifts_sessions")
    .insert({
      created_by_user_id: linkedUserId,
      intake_token_hash: hashToken(token),
      participant_email: participantEmail,
      participant_id: participant.id,
      participant_name: participantName,
      report_status: "not_started",
      session_status: "active",
      signup_source: signupSource,
      source_system: "spiritual_gifts_app",
      metadata: sessionMetadata,
    })
    .select("id")
    .single();
  if (sessionError || !session?.id) {
    fail(
      "/spiritual-gifts",
      sessionError?.message ?? "Unable to create Spiritual Gifts record.",
    );
  }
  try {
    await saveCompletedSpiritualGiftsResponse({
      participantEmail,
      participantId: participant.id,
      participantName,
      sessionId: session.id,
      token,
      userId: linkedUserId,
      supabase,
      formData,
      path: "/spiritual-gifts",
      sessionMetadata,
    });
  } catch (error) {
    fail(
      "/spiritual-gifts",
      error instanceof Error
        ? error.message
        : "Unable to save Spiritual Gifts response.",
    );
  }
  if (isJourneyOrigin(formData.get("from"))) redirect(journeyCourseStart("gifts"));
  if (isAppChannel) redirect("/field-kit#collection-spiritual-gifts");
  const resultParams = new URLSearchParams({
    channel: "public",
    message: "Your Spiritual Gifts assessment has been submitted. Your PDF report is being delivered to your email.",
  });
  redirect(`/spiritual-gifts/thanks?${resultParams.toString()}`);
}
export async function saveSpiritualGiftsSelfResponse(formData: FormData) {
  const sessionId = getString(formData, "session_id");
  const token = getString(formData, "token");
  const reviewerName = getString(formData, "reviewer_name");
  const reviewerEmail = normalizeEmail(getString(formData, "reviewer_email"));
  const path = "/spiritual-gifts/self";
  if (!reviewerName) {
    fail(path, "Enter your name.");
  }
  assertEmail(reviewerEmail, path);
  const { session, supabase } = await getSessionForToken(
    sessionId,
    token,
    path,
  );
  if (isSandbox()) {
    const caller = await createSupabaseServerClient();
    const { data: { user } } = await caller.auth.getUser();
    if (!user?.email_confirmed_at || session.created_by_user_id !== user.id)
      fail(path, "Sign in to the verified account that started this assessment before submitting.");
  }
  try {
    await saveCompletedSpiritualGiftsResponse({
      participantEmail: isSandbox() ? (session.participant_email ?? "") : reviewerEmail,
      participantId: session.participant_id,
      participantName: isSandbox() ? (session.participant_name ?? "Participant") : reviewerName,
      sessionId: session.id,
      token,
      userId: session.created_by_user_id,
      supabase,
      formData,
      path,
      sessionMetadata: session.metadata,
    });
  } catch (error) {
    fail(
      path,
      error instanceof Error
        ? error.message
        : "Unable to save Spiritual Gifts response.",
    );
  }
  redirect("/field-kit#collection-spiritual-gifts");
}
export async function getSpiritualGiftsSessionStatus(
  sessionId: string,
  token: string,
) {
  if (!sessionId || !token || !isUuid(sessionId)) {
    return null;
  }
  const supabase = createSupabaseAdminClient();
  const { data: session } = await supabase
    .from("spiritual_gifts_sessions")
    .select(
      "id,intake_token_hash,metadata,participant_email,participant_name,report_status,result_snapshot_id,session_status,submitted_at,created_at,updated_at",
    )
    .eq("id", sessionId)
    .maybeSingle();
  if (!session || session.intake_token_hash !== hashToken(token)) {
    return null;
  }
  const { data: responses } = await supabase
    .from("spiritual_gifts_responses")
    .select(
      "id,derived_scores,gift_rank,participant_email,participant_name,submitted_at",
    )
    .eq("session_id", sessionId)
    .order("submitted_at", { ascending: false });
  return {
    responses: responses ?? [],
    session,
    token,
  };
}
