# Account-backed Scripture Memory frontend

Owned files: `components/shared-memory-workspace.tsx`, its CSS module, and `components/outfitter-scripture-memory.tsx`. The original 47-card NIV/starter JSON, four palette definitions and reminder algorithms are unchanged. No added dependencies.

- New custom cards are created/edited only inside user-named account topic sets, with required main topic, subtopic, text, reference and translation. Saved sets reopen/edit and populate custom practice.
- Existing browser cards/learned marks retain their original localStorage key. Explicit import copies them into a new user-named account set; it never removes/overwrites browser originals. Legacy cards are import-only until the user names an account set; there is no orphan-card practice option.
- Shared challenges select whole/partial named sets and individual/grouped canonical DESIGN verses, names/emails, dates and editable messages. `cardIds` is the explicit union of selected owned-set card IDs and canonical DESIGN IDs; DESIGN-only allows empty setIds.
- Browser date boundaries use the organizer device timezone and persist as shared exact instants. Existing precise timestamps are retained when editing only the name/messages. Dates are fixed after recorded practice.
- Real matching verified-email acceptance, owner removal/re-invitation, active roster count/historical removed rows, named source snapshots, unique group/person progress, ordered alignment recall and distinct participant peer grades use the real API.
- Refresh reloads shared account state without dropping the set editor. Sign-in/loading/error states do not fake cloud persistence.
- Existing sandbox transport policy controls explicit sends. Email delivery is disabled when no provider is configured. Editable personalized no-send previews and copyable canonical Sandbox2 links work independently of actual email delivery. Provider outcomes are shown as sent/skipped/not sent, never inferred from HTTP200.
- CSS follows existing four palette variables, including explicit h4/summary/legend contrast to override inherited forest ink. Native desktop/phone/full-palette verification is recorded under `outputs/memory-shared-20261215/`.

No actual email/notification QA sends. Parent owns exact-SHA Sandbox2 deployment and final source conversation delivery.
