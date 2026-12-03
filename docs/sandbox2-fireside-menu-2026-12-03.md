# Sandbox2 Fireside and menu restoration

User-authorized Sandbox2 only. Header menu is now Profile, Ranger Station, Fireside; permanent left Base Camp link remains. Both phone dropdown and desktop right navigation render the same list.

Fireside menu now opens `/base-camp?scene=fireside`, using the existing presentation-only Sandbox2 scene review boundary. The prior `/fireside` route is learner-protected, so anonymous clicks went through middleware back to Base Camp. That middleware, the authenticated Fireside services, and every data/auth gate remain unchanged. This restoration does not unlock Live, Waypoints or community data.

Reuses exact original `public/brand/environments/fireside.webp` from commit `7ea2f30` (November24), a photoreal-looking illustrated lakeside clearing with fire, seats, lantern and mountains. No generated replacement or asset edits. Desktop preserves the entire source; phones use the existing native horizontal scene exploration pattern, initially centered on the fire/lake. Scene state uses the existing URL/history mechanism, including direct entry, reload, Back/Forward and Ranger Station/Base Camp returns.

All books, maps, customer content, auth/data logic and other projects untouched. Authentic book spine is pending John tomorrow; do not fabricate one or revise the books before receiving it.

Evidence: workspace `outputs/dydd-fireside-menu-2026-12-03/`. Guarded deployment only through `scripts/deploy-sandbox2.mjs`.
