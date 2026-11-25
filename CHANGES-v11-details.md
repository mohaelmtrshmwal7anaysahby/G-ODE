# v11: "In detail" callouts on the product page

v11 is v9 plus one feature. The homepage, the product grid and checkout are unchanged.

## What customers see (a step-by-step presentation)
- Under the product info there is a new section, **"In detail / Made to be looked at closely."** It stays pinned on screen while you scroll, and tells the piece one detail at a time, like slides:
  1. A gold thread runs from the last detail to the next one (the hand-off), with a small light travelling along it.
  2. The new point lights up and pulses, and a soft spotlight moves onto it on the photo.
  3. A thin line draws out from the point to its note, and the note writes in.
  4. The earlier notes dim a little. A counter (02 — 05) and a gold progress line show where you are.
  5. At the end the spotlight lifts and every detail shows together.
- Next to the price there is a small link, "5 details, up close", that scrolls to this section.
- **Phones:** the same steps, but light. The thread and numbered points stay on the photo, and one note card under the photo changes with each step. There are no side lines.
- **Reduced motion:** nothing is pinned or animated. The photo shows with all the lines and notes at once.
- Screen readers get the details as a plain numbered list.

## How to set it for a real product (in /admin)
1. Upload the product's photo in the **Image** column, as before.
2. In the new **Details** column, press **Edit**.
3. Press **Add detail**, then click the photo exactly where the detail is (the print, the cuffs, the stitching, the embroidery...).
4. Write a short title (40 letters at most) and one line of text (160 at most).
5. Add up to 6 details. Then press **Done**, then **Save products**.

Points are saved as positions on the photo, so they stay in the right place on any screen.

A product with no details simply doesn't show the section. The 3 demo products use demo points from `frontend/src/data.js` (`dt`).

## Files changed
- `backend/src/db.js`: new `details` column (an automatic migration, so existing data is kept).
- `backend/src/server.js`: details are checked and cleaned on save, and returned with each product.
- `backend/src/admin.html`: the Details editor.
- `frontend/src/components/Anatomy.jsx`: new component.
- `frontend/src/pages/Product.jsx`: the new section and the link next to the price.
- `frontend/src/data.js`: demo points.
- `frontend/src/styles.css`: the v11 block at the end.

Tests: 47/47 pass.
