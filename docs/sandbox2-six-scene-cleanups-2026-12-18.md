# Six scene cleanups — Sandbox2 only

Target: maintained branch `sandbox2/immersive-forest-2026-11-24`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, canonical https://dydd-online-school-sandbox-2.vercel.app. Never promote this work to production or the original sandbox. Release via `node scripts/deploy-sandbox2.mjs` only.

- Ranger Station attempts its original welcome video on the first browser-local visit. The localStorage key `dydd:ranger-welcome:played:v1` is set only by the real media `playing` event, not opening or requesting playback. A denied autoplay offers a natural Play welcome interaction and native video controls. Closing an unheard welcome does not consume the first-play state. The original right plaque always replays. This is per browser/device, not a new account requirement. Storage-disabled browsers cannot retain the preference.
- Discovery Map retains all destination descriptions, imagery, authored trails, navigation controls, full-screen behavior and close controls. Destination dialogs have no outgoing links or destination actions. The legacy relief-map renderer also omits its destination CTA, so old embedded map surfaces cannot reintroduce retired navigation.
- Outfitter immediately presents the original FULL ROOM scene (desk and objects included), eight working plaques registered on its cubby rails, original destinations and preparation dialogs. No arrival/explore step, close cabinet scene or zoom workflow. Native horizontal/vertical panning remains for narrow screens.
- Ranger Desk retains the physical map but removes the redundant Unfold Discovery Map button. Its board is enlarged from the desktop edge and placed to the LEFT beside the visible ranger, without rear support legs; wide displays have two question columns. Answers are informational, without old yellow destination links.
- Shared green back arrows and enhanced chapel markers are limited to the approved scene surfaces. Discovery Center inner experiences and Waypoints navigation remain unchanged.

Verification: `npm run typecheck`, `npm run build -- --webpack`, existing environment/auth/Waypoints isolation checks, `node tests/sandbox2-six-cleanups.mjs`. Native Chromium mouse/touch at1440/390/320/844; welcome permitted/denied autoplay, true playback persistence, reload and plaque replay; all Discovery Map destinations informational; real Ranger Desk questions; immediately usable Outfitter plaques. All browser mutations blocked. Physical Safari/iOS not certified.

Evidence: `outputs/six-cleanups-20261218/`. Final deployment identity and hosted acceptance recorded after release.

## Parent destinations

The same 44px green arrow returns Desk/Discovery Map/Discovery Center/Outfitter to Ranger Station. Camp Circles and Live Fireside return to main Fireside. Base Camp, Ranger Station and main Fireside have no back arrow. Existing Field Kit → Discovery Center and Waypoints → Fireside are preserved; nested Outfitter tools retain their own returns. Shared Chapel entry markers remain on their original three source mounts (Station/Desk/Discovery Center), with subtle wood crosses (no wooden Chapel labels), faint green backing, 62px targets and readable14px text links. Station abuts the wall map; Desk is centered on its counter post just below the desktop lip. Welcome has a filled translucent green backing extending behind the entire original plaque.

Independent read-only native input review passed28checks at1440/390: all parent returns, all three Chapel entries and no-arrow surfaces. Source artwork, source curriculum, APIs, scoring, auth, customer state, integrations and credentials are unchanged.
