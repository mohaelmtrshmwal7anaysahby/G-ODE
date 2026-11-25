# v9 CINEMA (built on v8 noir; v7 and v8 zips stay as they were)

Checkout tested end to end (order → certificate), all "Shop the drop" buttons re-checked on desktop and phone, backend tests 47/47.

1. **One film look for every photo.** All your photos get the same grade: warm highlights, a touch of green in the shadows (cheap CSS filter; a soft green/gold layer on the big photos).
2. **Slow camera (Ken Burns).** The opening photos drift and zoom very slowly. On desktop also The Brand, lookbook and drop panels; on desktop the opening photo zooms gently as you scroll.
3. **Opening film slot.** Put a short silent clip (5–12 s, under ~3 MB, .mp4) in `frontend/public` and write its path in `content.js` → `opening.video` (e.g. "/opening.mp4"). Until then the photos play as the slow camera move. The film is skipped on data saver / slow connections and for reduced motion. Tested with a sample clip, then removed.
4. **Seal loader.** On the first visit a gold seal draws itself with "196" (the class number, `loaderMark` in content.js) inside, then the wordmark; gone after about 2.5 s.
5. ~~Catalog product page~~: removed at Mohamed's request; the product page is back to the v8 layout (big main photo + two detail photos, details beside them).
6. **Gold shimmer** passes over section numbers, panel numbers, the timeline and the seal when the mouse goes over them; edition numbers glow softly.
7. **Smooth scroll + parallax (desktop only).** Inertial wheel scrolling (Lenis) and text that moves slightly slower than the photos. Pop-ups, the bag, the menu and side-scrolling rows keep normal scrolling.
9. ~~Certificate confirmation~~: removed at Mohamed's request; the normal "Welcome to the class of 2026" confirmation is back.

## Kept light on phones
Phones, touch screens and small windows get native scrolling, no parallax, no smooth-scroll script running, no scroll zoom, no camera drift except the opening, and the grain stops animating. Reduced motion turns all motion off. Newsreader fonts were removed (no longer used). Total script: about 83 KB gzipped.

## Class 196 (2026-11-19)
Everything that said "Class of 2026" now says **Class 196**: the seal on every piece and next to the product name (`badge` in content.js), the loader seal (`loaderMark`), the order confirmation ("Welcome to Class 196."), the drop hero ("Worn by Class 196"), the statement line, the moving band, the timeline, the lookbook and the photo captions. Only the footer copyright year (© 2026) is a date and stays.

## Opening film (2026-11-19)
`frontend/public/opening.mp4` (14.6 s, 1600×900, 2 MB, silent, loops) made only from your 4 photos: slow camera moves, soft cross-fades, the same warm/green grade, fade in and out. Order: back view with the tower → front view → the back print up close → hood up facing the faculty. Plays on computers only, starts from a poster image (`opening-poster.jpg`) and fades in. Phones, data saver, slow connections and reduced motion never download it and keep the photo slideshow. To swap it, replace the file or change `opening.video` in content.js; empty = photos only.
