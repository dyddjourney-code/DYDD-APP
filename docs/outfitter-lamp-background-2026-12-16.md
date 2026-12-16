# Outfitter full lamp-backdrop correction

Sandbox2 only, following 2a513627. The previous chimney-only correction left a loose original-lamp mask retaining old satchel/rope pixels and a clipped replacement journal top. Re-traced the actual original glass silhouette and reconstructed the complete occluded journal (top edge and strap), pencil and shelf backing using intact neighboring source artwork. No generated image or UI replacement.

The wide room changes only image-space x308–412/y348–470. Close inspection remains an exact resampling of the same room camera `(65,0,1153,612)`. Portrait arrival, original sources, existing shelf navigation and every component remain byte unchanged. Reproduction: `python3 scripts/compose-outfitter-continuity.py`.

Evidence: `outputs/outfitter-lamp-background-20261216/HANDOFF.md` and `art-proof.json`.
