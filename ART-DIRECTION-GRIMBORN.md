# GRIMBORN visual acceptance standard

Owner's direction, 31 December 2026: “Всегда сверяй прежде чем то такое вносить, 1-2 карта основа как все должно быть.”

The actual original Forest and Cave (maps 1–2) are the reference, not a generic dark-fantasy prompt and not GRIMVEIL or GRIMHOLLOW. Use their existing in-game silhouettes, materials, ground, architecture, color/contrast and world scale as the sole standard. Keep original approved models and scenery unchanged unless explicitly requested.

- For characters, prefer the existing Huntress's detailed, stylized volume and opaque readable material; different heights, widths, mass and silhouettes remain meaningful.
- For bosses and regular mobs, compare real Forest Marshal/Martyr and Cave Troll/Slime in the same logical display size. A larger source raster must not make a new creature look like a different game. No photorealism, ghosted bodies, photographic noise or flat icon-like models. Distinct actions and readable effects are required.
- For scenery, compare actual map-1/2 engine frames under the same zoom, viewport and lighting. Late environments may have different identity and materials without switching rendering language. A new texture must fit the original stylized terrain rather than mask it.
- Do the side-by-side comparison BEFORE integrating/publishing each new set. Check the real renderer, not merely an isolated attractive concept. If inconsistent, correct or reject it; do not publish on the strength of a code test alone.
- Verify native source opacity, legitimate authored resolution, animation anchors and actual display size. Preserve collision, warnings and fair damage. tests/style-first-map-world.cjs uses exact first-two-map pixels and world state for the TEST.99 correction; run separately with QA_WIDTH=390 and QA_WIDTH=844. tests/style-anchor-contact-sheet.cjs produces the native style comparison. Extend the acceptance tests when adding more art.
- Show substantive before/after changes to the owner in chat with honest labels (concept/source/test/live). Do not claim real iPhone validation from desktop or native test renderers.
