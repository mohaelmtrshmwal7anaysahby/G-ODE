# v14: one connected experience (196 · ink · light · glass · thread)

Built on v13. Same theme (colours, fonts, look), same product listing, same "In detail" callouts, same receipt-first checkout.
The idea: one gold thread runs from the opening film to the order in your hands. Each material lives in one place only,
one thing moves at a time, each motion plays once and then rests. CSS and SVG only: no new videos, no new libraries.
Visitors who ask for reduced motion get the still version of everything.

| Where | What | Material |
|---|---|---|
| Home, opening | The first frame of the film plays inside a large gold-edged 196, then we pass through the numerals into the film. It replaces the old loader, so it plays only when the loader used to (first visit to the home page in 12 hours). Tap, scroll or any key skips it. | 196 |
| Home | **The slide after the film that explained the project is removed.** The film now leads straight into "Now showing". | |
| Home, near the end | The quote now sits beside Plate I, the clock tower engraved in ink; the ink lays itself down once when it comes into view. | Ink |
| Lookbook | Plate II (the faculty, from the courtyard) under the title. | Ink |
| Collection, "Made by Class 196" | Plate III (Class 196, wearing it) replaces the photo. Send the team photo and I engrave it the same way. | Ink |
| Product page | The first photo opens dim and a soft light finds the print for about 2 seconds, then the photo is fully lit. Once per piece per visitor; afterwards it opens lit straight away. Only the first photo, only the product page. | Light |
| Product page | Size, Add to bag and the payment line sit in a frosted glass box tinted by the product photo. On phones the bottom bar is the same glass. | Glass |
| Checkout | Bag · Details · Payment · Done is a gold running stitch that sews one step forward each time you continue. | Thread |
| Order placed | The thread reaches Done and closes into a circle; the 196 is embroidered in the middle with the order number stitched around it. "Your receipt is with us." The rest of the confirmation is unchanged. | Thread + 196 |

## Files
- `frontend/src/components/Lux.jsx` (new): Intro196, Plate, Thread, Seal.
- `frontend/public/plates/` (new): tower.jpg, campus.jpg, class.jpg (engraved from your photos).
- `frontend/src/content.js`: `plates` (image + caption per plate).
- `frontend/src/data.js`: `lp` = where the light lands first on each product's main photo (optional; defaults to the print spot).
- `Brand.jsx`, `Drop.jsx`, `Lookbook.jsx`, `Product.jsx`, `Bag.jsx`, `index.html`, `styles.css` (v14 block at the end).
- Backend unchanged.

## Checks
- Accessibility scan (axe-core, WCAG A/AA), 14 page/device pairs: 0 issues. No console errors, no sideways scroll.
- Backend unchanged since v13 (48 of 48 tests passed there).

## Still waiting for you (unchanged from v13)
Brand name, contact, InstaPay details, pickup date/place and deadline, model height/size, team names + photo (now also becomes Plate III), photo shoot.

## v14.1: matched to the approved concept walkthrough

The first v14 kept the old layouts and added small effects. v14.1 rebuilds each stop to look like the concept video:

| Stop | v14 (before) | v14.1 (now, as in the concept) |
|---|---|---|
| Home | Letterboxed film, no title | Full-bleed film with the big "Four years, one tower." title after the 196 opening |
| Story | Ink plate beside the old quote | Plate I inks in beside "The years under one clock." with line-by-line reveal and "Shop the pieces" |
| Product | 2 s light inside the small gallery photo | Full-width stage: photo starts dark, a soft light visits the print and two details (names shown beside it) for about 6 s, then the photo is fully lit |
| Buy | Tinted box in the right column | Frosted-glass panel sitting on the photo (sizes, name, Add to bag) |
| Checkout | Solid drawer, small thread | Glass drawer over the dimmed page, gold stitch Bag/Details/Payment/Done, big amount, numbered InstaPay steps |
| Done | Small seal above the old content | Fabric background, "Your receipt is with us." and the 3 steps on the left, large embroidered 196 seal on the right; the thread runs in from the right edge and closes the circle |

Still different from the concept (on purpose or until real assets arrive):
- The light plays by itself; it does not follow the cursor (kept calm, and works the same on phones).
- On phones the glass panel sits under the photo, not on it (the photo is too narrow to hold it).
- "Brand Name", contact and InstaPay text are still placeholders.
- The step captions in the concept video were only for the video.

Checked: no console errors, axe 0 issues on 14 pages, no sideways scroll.

## v14.3: the glass, as in the concept video

(v14.2 briefly removed the glass after a misunderstanding; v14.3 brings it back and matches the concept clip.)
- Buy panel: the concept's exact recipe: tint rgba(20,18,15,.4), blur 24px + saturate 1.3, 1px hairline edge, top highlight, soft deep shadow, fine grain. Same content order as the concept: eyebrow, serif title with italic last word, price, outlined sizes (chosen size = gold edge + gold tint), "x left in M" in gold, cream Add to bag that slides to "In your bag · M", the InstaPay line. Size guide and "+ Add a name" are small links under it.
- Motion as in the concept: once the light finishes, the photo opens to full width, the panel rises 24px while its blur grows from 0 to 24px (1.3 s); it steps back (fades and lifts) when you scroll on, and returns when you scroll back.
- Bag/checkout drawer: rgba(18,16,13,.55), blur 26px + saturate 1.2, hairline left edge, grain; the page stays visible behind it. "Complete your look" and the fields sit on the glass with no solid boxes.
- Phone: the same glass as a bottom sheet on the photo; the sticky bar uses the same glass.
- Still different: the concept used the tower photo with open sky behind the glass; the site uses the real product photo, so what shows through the glass is the hoodie.
Comparison: compare/glass-desktop.jpg, compare/glass-phone.jpg.
