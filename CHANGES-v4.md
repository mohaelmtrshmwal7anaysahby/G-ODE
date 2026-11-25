# v4: from one drop to a university apparel brand

Same theme (colors, fonts, look). Same photos (only the 4 in `frontend/src/assets`). Checkout unchanged.

## New structure
- `/` **The Brand** (home): 1) opening "Made for every campus in Egypt." with the 4 photos crossfading and the lines cycling (Sportswear · Everyday · Graduation · Events), one button "Shop Drop 01"; 2) **Drop 01 · Kasr Al Ainy** panel with "Shop the drop"; 3) **One house, every line** (4 lines, Graduation shows "Now live", the others "Coming soon") + **waitlist** (phone or email, university, line); 4) **The craft**.
- `/drop/kasr-al-ainy`: the previous shop page (hero, pieces, filters Seniors / Semi-seniors, worn on campus, story).
- Old links still work: `/collection`, `/seniors`, `/semi` go to the drop page, `/about` goes to the craft section.
- Nav: Drop 01, The Brand, Lines. Footer and mobile menu updated the same way.

## Drops are data
- Every product now belongs to a drop (`drop_id`, existing products are put in `kasr-al-ainy` automatically). Pick it per product in `/admin` (new "Drop" column).
- To add a drop: one entry in `frontend/src/content.js` → `drops` (texts, photo, filters, checkout question) and its slug + allowed answers in `backend/src/drops.js`. Then assign products to it in `/admin`. The page `/drop/<slug>` appears by itself and is added to the sitemap.
- The checkout question ("Year: Senior / Semi-senior") now comes from the drop, so another campus can ask something else.

## Waitlist
- `POST /api/waitlist`: Egyptian mobile or email, stored encrypted with `DATA_KEY`, one entry per contact (re-joining updates it), rate-limited, bot field.
- `/admin` shows the count and a **Waitlist (CSV)** export.

## Edit the words
All new texts are in `frontend/src/content.js`: `opening`, `lines`, `waitlist`, `craft`, `drops`.
