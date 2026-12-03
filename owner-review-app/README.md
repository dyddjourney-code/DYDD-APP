# Sandbox2 protected owner review

Separate read-only application root; **not** a route or authentication change in the public school.

Stable URL: https://dydd-sandbox2-owner-review.vercel.app/owner-review

Vercel project `prj_ZVb3BPRQlNRP1jvzSCHOCOnBvfzV` must retain Vercel Authentication `ssoProtection.deploymentType=all`, no protection bypasses/share links, and only the existing owner team membership. Protection must be read back before every deployment or alias change. Never add a public custom domain, bypass token, unauthenticated alias, user-controlled storage path or public persona query. No console or learner-session exchange exists or is needed: Vercel authenticates entry at the platform boundary.

Runtime pins exact production project, stable hostname and isolated `atemrshtshxoqnuevvqu` Storage realm. Immutable and preview URLs intentionally fail the application boundary even after platform sign-in. Only `GET /` and `GET /owner-review` are implemented; all mutation methods and unrelated app routes are absent. The app has no learner auth, account creation, email, database mutations, save controls, new assessments or award issuance.

Environment (production only): `DYDD_OWNER_REVIEW_ENABLED=true`, `DYDD_OWNER_REVIEW_PROJECT_ID` exact project above, `OWNER_REVIEW_STORAGE_URL` exact sandbox origin, `OWNER_REVIEW_STORAGE_KEY` server-only stored credential. Vercel supplies `VERCEL_PROJECT_ID` and `VERCEL_ENV`. Do not export or copy secrets into source, logs or client bundles. No Vercel API token is stored in this app.

Exactly three existing private Storage objects are downloaded with no-store GETs: `sandbox-profiles/jordan.json`, `preview-passport/new/checklist.json`, `sandbox-owner/john-assessment-report.json`. Missing records fail closed (503); no fallback persona or new object is created. Existing review labels are not relabeled as genuine learner records. Only result projections are displayed; operational provider/report-access metadata is excluded. Responses use private/no-store, CSP, no-referrer and noindex headers. Profile text and result JSON are escaped; saved image data is constrained to approved MIME types and base64.

For release, deploy this root only to its exact dedicated project via Vercel API with a pushed Sandbox2 branch SHA, verify READY and stable alias/project/SHA, read back ALL protection/no bypasses/team membership, and anonymously probe stable and immutable hosts. Do not deploy the public scene project or original projects merely to release this app. Compare original project/alias/environment baselines. Personal SSO must be reported separately from local authenticated-equivalent application tests; an anonymous SSO redirect is not an authenticated walkthrough.
