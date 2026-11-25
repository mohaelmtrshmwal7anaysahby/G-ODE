# v8 NOIR: a comparison version (v7 stays untouched)

Same identity, same four photos, same pages. Checkout tested end to end (order + welcome screen), backend tests 47/47.

## What changes against v7
- **Night by default.** Warm near-black (#0c0a08) with slightly stronger film grain. The visitor can still switch to the light version with the sun/moon icon, and the choice is remembered. (v7 follows the phone's setting instead.)
- **Deeper emerald** (#14553f at night, #0f4634 in light) for button fills.
- **A thin gold accent (#c9a56a) only on small details:** section numbers, the timeline dot, the Class of 2026 seal, the curtain line, the reading-progress line, edition numbers, the hero button's hairline edge.
- **Headings in Cormorant Garamond** (a classic luxury serif), bigger, with straight (lining) numbers. Body text stays Instrument Sans.
- **More air:** about 50% more space around every section; bigger headlines.
- **Fewer elements:** header shows icons only (no "Lines", "Saved", "Dark" labels), no info strip and no word band on the drop page, no product tags or product count on cards, no "Soon" boxes on the style tabs.
- **Bigger photos:** pieces in 2 columns instead of 3 on desktop, a wider craft photo, wider lookbook photos.

All of it lives in one block at the end of `frontend/src/styles.css` ("v8 NOIR") plus the font import in `main.jsx` and the default theme in `index.html` / `theme.js`. To go back to v7, use the v7 zip.
