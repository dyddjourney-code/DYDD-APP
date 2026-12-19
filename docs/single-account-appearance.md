# One account, one appearance

Profile → Appearance is the sole selector for all account surfaces: classes,
Passport, Circles, Scripture Memory, Gathering Guide and future account tools.
The preference is account-backed, not a browser/tool-level override. Field Notes
is the default. Forest night, Daylight and Campfire are the other approved looks.

## Implementation contract

- React surfaces read `useAppearance`; never create independent palette state,
  per-tool selectors, local-storage appearance preferences or invitation overrides.
- CSS inherits the canonical `--app-*` tokens. Do not duplicate color catalogs.
- Image exports read `appearancePalettes` in `lib/profile/appearance.ts`: card,
  card text and card-muted accents (not surface-specific accent ink on a
  contrasting card background).
- Old Scripture Memory v1 challenge links remain accepted with or without their
  former `palette` field. The parser strips that field and all unrelated data;
  newly generated links share only version, category and target.
- Legacy memory browser storage ignores/removes only the cosmetic palette field.
  Existing valid progress, challenges, custom cards, learned marks and reminders
  retain their original persistence and behavior. No data migration or table change.
- Preserve semantic assessment/reflection colors and original artwork/badges.
  They communicate meaning and are not cosmetic palettes.

## Verification

`node scripts/verify-single-account-palette.cjs` verifies the v1 compatibility and
nonoverride contract. `node scripts/verify-memory-scheduling.cjs` retains reminder
and calendar/DST coverage. `node scripts/verify-single-account-palette-hosted.mjs`
uses an isolated, email-confirmed Sandbox Auth fixture (no emails) to save all four
looks through the real Profile UI, verify Passport and memory inheritance,
exercise conflicting legacy storage and incoming links, preserve study data,
check SVG colors and responsive layouts, and inspect the actual class reader.
Only the synthetic account's appearance may be posted; other browser writes are
blocked. The fixture signs out and is deleted. No owner preference is changed.

Sandbox2 deployment must use `scripts/deploy-sandbox2.mjs`; its project, branch,
remote SHA, alias and three protected-target checks remain required.
