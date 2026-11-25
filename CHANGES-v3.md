# v3 polish (theme unchanged)

Colors, fonts, layout and dark/light behaviour are exactly as before. Only motion, spacing and finish were added.

- Home hero: opens like a film (letterbox bars part), the photo fades in and slowly pushes in, the eyebrow, title, line, text and button arrive one after another, plus a "Scroll" cue.
- New editable lines in `frontend/src/content.js`: `hero.eyebrow` and `about.eyebrow`.
- Showcase panels: large chapter numbers (01 / 03) and a soft vignette on the photos.
- Collection cards: slower zoom and a thin line that draws under the name on hover.
- Buttons: a soft light sweep on hover (same colors).
- About section: ruled eyebrow and more space.
- First-visit intro: the brand name settles into place and a line draws under it.
- Subtle film grain over the site; frosted compact bar, sticky bar and dialog backdrops.
- Product page: "Next product" slides on hover; "You may also like" hides when there is only one product.
- Everything respects "reduce motion" on the visitor's device.
- All the new styles sit at the end of `frontend/src/styles.css` under "v3 polish", so they can be removed in one piece.
