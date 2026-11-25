# v5: the ten details

Same theme (colors, fonts, layout, light/dark), same four photos. Checkout still works end to end; backend tests 47/47.

1. **Scroll storytelling (Drop 01 page).** The hero pins while you scroll through 4 short chapters (the drop, the tower, the fit, pickup), with a chapter counter on the right. Text lives in `frontend/src/content.js` → `drops[0].story`.
2. **Fabric zoom.** Desktop: a round magnifier follows the mouse over the main product photo. Phone: in the full-screen viewer, pinch to zoom and drag; double-tap resets.
3. **Page transitions.** Pages fade/rise in softly instead of snapping.
4. **Cursor ring (desktop only).** Your normal mouse pointer is always shown, on every page, in light and dark mode, in the bag and in pop-ups. A soft ring follows it and grows to "View" over photos and cards. The ring hides in pop-ups, text fields and the magnifier (which shows a crosshair). It is never drawn instead of the pointer, so the mouse can never disappear.
5. **Edition numbers.** Product page shows "Your piece No. 005 / 018"; the confirmation shows the real number each piece got. These are real: No. = order position for that product, / = pieces sold + stock left.
6. **Shimmer placeholders.** Photos show a soft shimmer until they load (with a failsafe so nothing stays blank).
7. **Bag drawer.** Cleaner lines, the name shown per piece, and "Complete your look" (up to 2 other in-stock pieces from the same drop).
8. **Name preview.** Type a name and it appears printed on the hoodie in the photo, positioned in photo coordinates so it stays on the fabric on any screen. Spot per product: `np: [x, y, size]` in `frontend/src/data.js`. The name is sent with the order and saved as "Name print: X" in the order note (visible in /admin).
   **Confirm with your print shop that they can personalise.** If not, set `personalise.on:false` in `content.js` and it disappears everywhere.
9. **Size guide.** An illustrated hoodie with chest / length / sleeve lines that update as you tap sizes; table rows are tappable too. Opens on the size you picked.
10. **Cinematic confirmation.** After ordering: full-screen photo, "Welcome to the class of 2026.", then each piece with its edition number, the order number and the InstaPay steps.

Reduced motion (device setting) turns off the pinned story, transitions, cursor, shimmer and the welcome animation.

## Fixes after review
- **Mouse pointer always visible.** See item 4.
- **"Shop the drop" button now works.** It changed the address but did not move the page, because the page-transition layer was holding the old address. Hash and filter links now update right away and scroll to the collection, including when you press the button again or open a link like /seniors directly. Checked on desktop and phone.
