# v12: one shop again (Kasr Al Ainy, Class 196) + a new opening film

Same theme, same photos, same homepage blend, same "In detail" presentation, same checkout. Only what talked about other universities, faculties, lines or future drops is gone.

## Removed
- "Which university are you from?" first-visit picker.
- The waitlist ("Your campus is next") on the home page. The admin no longer shows the waitlist link (old entries stay in the database, untouched).
- "The lines" (Sportswear / Everyday / Events, coming soon) on the home page, and the style tabs above the pieces.
- The drop timeline (Drop 01 / 02 / 03) in the footer.
- The Brand manifesto page (/brand now opens the home page).
- "Drop 01" wording everywhere (nav, buttons, seal on the cards, product crumb, order confirmation, lookbook).
- The Drop column in /admin products (every product is in the one collection).

## Now
- The shop page lives at **/collection** (old links /drop/kasr-al-ainy, /seniors, /semi still work and redirect).
- Nav: Collection · Seniors · Semi-seniors · Lookbook. Footer the same.
- Home: film → the collection statement → Now showing (Kasr Al Ainy, Class 196) → In detail → quote → "Welcome to Class 196." with Shop the collection → end credits.
- The seal on the cards reads "CLASS 196 · KASR AL AINY · CAIRO".
- Texts: `content.js` → `statement`, `closing`, `cinema`, `credits`.

## Opening film
- No text over the film any more (the big "CLASS 196" title and "Drop 01" line are gone; the page title is kept for screen readers and Google only). The small "— Four years. One tower." line stays at the bottom (`cinema.sub`, empty = none).
- Re-made from your 4 photos, brighter and warmer (shadows lifted, no dark wash), and the page no longer darkens it.
- Proper sizes: computers get a 16:9 film (1600×900, 2.4 MB) in a 16:9 frame, so nothing is cut off any more (the old frame was 2.39:1 and cropped the tower and heads). Phones now get their own upright film (576×1024, 0.9 MB, `opening-phone.mp4`), framed for the phone screen. It only starts after the page has loaded, and never on data saver, slow connections or reduced motion (they keep the photos).
- To swap: replace `frontend/public/opening.mp4` / `opening-phone.mp4` (and posters), or empty `opening.video` / `opening.videoPhone` in content.js.
- The loading screen before the film no longer writes "196" inside the gold seal (`loaderMark` in content.js, empty = nothing written).
