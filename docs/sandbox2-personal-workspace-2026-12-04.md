# Private personal workspace — Sandbox2

Authorized scope: John's personal walkthrough and Sandbox2 release; course refinement remains deferred. Public scene art stays anonymous; personal records require an ordinary Supabase account session. No owner-preview URL is converted to account authority, and no hardcoded owner/admin permission was introduced.

## Identity and data provenance

The requested email was an existing legacy participant, **not** an Auth account in either database. Created its ordinary confirmed identity only in the sandbox database. Imported the two exact/delivery-equivalent dotted Gmail participant records and 174 existing assessment history records (DesignID, DesignPD, Spiritual Gifts, Fruit 360). Source IDs, response IDs, scores, timestamps, report references and historical duplicates are retained, not regenerated. The exact participant is linked to the new sandbox identity; reports are explicitly owned by that identity. Another John's login, staff/family groups and other participants are not merged or granted. Group membership does not establish ownership or authorize staff import.

Production was read-only. Source report-set SHA256 `da14cc1cd6a5141a1f4264f06423801378091fc21cabf71f22e563be672e4607` matched before/after. Destination payload/source-response parity verified for all174. The existing sandbox and Sandbox2 share a database; records are private normal-account records there, not public fixtures or bundled data. No production key added to app/runtime, no project environment modified. The import script defaults to read-only and preserves destination work on reruns.

No subscriptions, assessment submissions, report regeneration or delivery occurred. The confirmed-account trigger generated one `account_verified` event, consumed specifically for this bootstrap before processing so welcome mail is not scheduled. No participant Fruit360 sessions/invites copied, avoiding active-worker side effects; saved report snapshots/history remain available.

## Entry and continuity

Use a privately delivered one-time `/auth/confirm` link. GET renders a confirmation form and never consumes it; POST exchanges provider token for normal persistent cookies. Middleware refreshes the ordinary session during navigation. No privileged owner role is granted. Existing login/logout/recovery remain supported.

Fixed POST exchange success/failure redirects to **303**, preventing re-POST into destinations. Same-origin destination validation rejects external/protocol-relative/backslash/control-character and auth-loop paths. Cross-site POST denied. No-store/no-referrer/CSP preserved. Workspace destinations have clear workspace entry text. Tokens never go into files, docs, memory or fixtures.

## Limits

This is an authenticated personal workspace, not author-preview course-unlock. Existing assessment history includes owner test records/aliases retained exactly; no new scores are invented. Staff belonging to another login is intentionally not merged. Email subscriptions are not enrolled by viewing Waypoints. Physical-device continuity is not claimed; browser-hosted QA receipts describe tested flows.

## Established owner workspace continuity

Repository provenance `docs/sandbox-john-universal-access-2026-10-22.md` already identifies John's authentic approved DesignID report despite its historical entered alias. Reused that existing private report projection (one additional saved snapshot,175total); normal personal reader now selects **Architect / Shepherd** by its authentic later source timestamp. No entire other Auth account or its staff groups was adopted. Also retained existing private owner profile/photo/bio/facts, one Journey workbook round/four saved answer revisions,16saved lesson checklist completions and2existingawards. The four original private objects and copied photo bytes were SHA256-parity checked; stable workbook/entry IDs/question keys/revisions retained. No new completion or award evidence invented. Existing archived original DesignID PDF remains in private sandbox storage and is reused.

Lifecycle containment: importing the approved app-source DesignID and16savedcompletions activated existing database capture triggers. The worker queued4unsent jobs; all4were explicitly cancelled (provider IDs null), not deleted. Operator attachment now imports trigger-producing rows and consumes their events in one database transaction to prevent scheduling on rerun. No account-wide/global scheduling settings changed.

Existing unrelated Waypoints content fixture fails on historical FruitLife360 → Fruitful Life 360 terminology change (unchanged source); private-session and account-boundary suites pass.

Hosted form QA caught Chromium's legitimate `Origin:null` when no-referrer is active. Confirmation GET now sets a10minute HttpOnly/SameSiteStrict, same-browser nonce and includes it in the form. Opaque-origin POST must match both; cross-site POST remains denied. No-referrer protection remains intact.
