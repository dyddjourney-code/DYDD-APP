# Pathfinder API contract

Authenticated cookies, private/no-store. No preview or admin impersonation bypass.

- `GET /api/pathfinder` → `{userId,declarations}` (including archived rows).
- `GET /api/pathfinder?id=UUID` → `{userId,declarations,versions}`; versions newest first for that owned declaration.
- `POST /api/pathfinder` body `{action:'save',id,expectedRevision,mutationId,document,archived?:boolean}`. New client UUID: expectedRevision 0. Response `{declaration}`.
- Document: `{title:string,sections:[{id:string,blocks:[{id:string,text:string,source?:{questionId:string,revision:number,roundId:string,capturedAt:string,text:string}}]}]}`. Extra fields rejected. Max 256KB request, title 200, 50 sections, 200 blocks/section, 2000 total blocks, text 20000 chars. IDs max 200 chars. Source is a captured copy, never dereferenced or written back to reflections.
- Row: `{id,document,revision,archived_at,updated_at}`. Version additionally has `mutation_id`, `created_at` (and archived_at).
- Restore: save historical document with current expectedRevision and fresh mutationId; creates a new version. Archive/unarchive: save current document and `archived:true/false` (omitting archived preserves current state). Also accepts `action:'archive'` with document and archived default true.
- 409 `{error,declaration:latest|null}` on revision conflict. Reload/reconcile; never silently overwrite. Cross-owner IDs return conflict with null, never another user's document.
- Exact mutation retries return the original saved snapshot even after newer saves. Reusing mutationId with different contents/revision/archive intent returns 409.
- 400 validation, 401 sign-in required, 403 cross-site, 503 persistence unavailable. No learner progress/reflection writes.

List and history reads fetch explicit 500-row pages to avoid implicit Data API truncation. The v1 picker loads the owned collection; search/virtualization is not yet added. Declarations are archived indefinitely until a separate retention policy is authorized.
