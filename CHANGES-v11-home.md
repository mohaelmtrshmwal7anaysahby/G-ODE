# v11: the new homepage (Cinema + Gallery blend)

The home page (/) is rebuilt from the approved blend mockup. The product listing, the product page, the "In detail" presentation and checkout are unchanged.

Sections, top to bottom:
1. **Opening film**: letterbox (2.39:1) frame. Slides crossfade with a slow Ken Burns move; on desktop the opening video plays instead (same rules as v9: not on phones, not with reduced motion or data saver). Credits: "<brand> presents / Class 196 / Drop 01 · Kasr Al Ainy", subtitle "Four years. One tower.", Pause film and Shop the drop.
2. **The house**: the one-paragraph statement.
3. **Now showing**: Drop 01 still, the title "Kasr Al Ainy, Class 196.", facts (pieces, 400 gsm, one batch, price from) and Shop the drop.
4. **In detail**: the first product with detail points, as a framed photo whose lines draw in once. Edit the points in /admin → Details. Phones show numbered pins and the list under the photo.
5. **The lines**: Graduation (now showing) first, then Sportswear, Everyday, Events (coming soon).
6. **Quote** over a full photo.
7. **Waitlist + end credits**.

Text to edit lives in `frontend/src/content.js`:
- `cinema` (tag, film label, `pre` line, subtitle)
- `credits` (end credits list)
- `quote` (text and which photo)

Weight: phones load about 1.1 MB on first view, with no video.
