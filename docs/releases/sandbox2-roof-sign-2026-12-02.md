# Sandbox2 upper-crossbeam sign correction

Scope: Sandbox2 branch/project only. Later books/interiors remain paused.

The existing transparent timber sign is registered to the forward upper gable
crossbeam, not the lower recessed porch beam. Its two mounting points align
with the rising front-beam plane near source coordinates (1160,241) and
(1296,217), on the unchanged 1672×941 approved scene. The board, grain/type,
chains and fixing plates transform together. A short soft cast shadow now
falls on the recessed shutters. Lower lamp spill is reduced; the forward
board renders after rear shutter lighting, naturally occluding it without
modifying any lamp animation or lighting asset. The transparent canvas grows
to 370×300 at (1040,190) to avoid clipping the higher chains.

Reproduce from the pre-correction transparent asset:

```sh
git show f4795e6:public/brand/environments/ranger-hanging-sign.webp > /tmp/approved-sign.webp
python3 scripts/sandbox2-roof-sign.py /tmp/approved-sign.webp public/brand/environments/ranger-hanging-sign.webp
```

All other approved brand assets are byte-identical. No authentication,
provider configuration, account, form, course, assessment, business data or
navigation functionality changed in this correction.

Account investigation: original Sandbox and Sandbox2 use the same Supabase
Auth realm. Existing original-Sandbox email/password credentials should work
unchanged; cookies are host-specific, so sign in on Sandbox2 separately.
`/login?arrival=base-camp&mode=signin&next=%2Fbase-camp` is the direct route;
`mode=signup` and `mode=recovery` select existing registration/recovery UIs.
Hosted sandbox auth-email and email flags are currently false, so recovery
submission is restricted and must not be presented as an operational reset.
Signup requires email confirmation; delivery was not tested or promised.
No account creation, password reset, email send or auth configuration change
was performed. Read-only provider/environment evidence and complete QA/release
receipts are in workspace outputs/dydd-sandbox2-2026-12-02/sign-angle-access/.
