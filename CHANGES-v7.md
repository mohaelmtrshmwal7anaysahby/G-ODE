# v7: luxe finish

Same theme (colors, fonts, light/dark), same four photos. Checkout tested end to end, backend tests 47/47, every "Shop the drop" button re-checked. Reduced motion (device setting) turns all of this off.

## Transitions
- **Curtain between every page** (not only product pages): a dark curtain rises, the wordmark settles in with a thin line drawing under it, then it lifts away to reveal the new page. In-page links (like Shop the drop → pieces) and old redirect links skip it.
- **New pages rise in** softly after the curtain.

## Animation
- **Masked reveals:** section headings, labels, the strip, the timeline and the big footer wordmark rise out of a mask as you reach them.
- **Photo unveil:** product photos, the craft photo and the "Worn on campus" photos open from top to bottom while the photo settles from a slight zoom, staggered across the grid.
- **Buttons:** a slow green fill rises from below on hover (replaces the shine). Text links: the underline draws away and back.
- **Cards:** slower, calmer zoom on hover and the product name underlines itself.
- **Header:** steps aside while you scroll down, comes back as soon as you scroll up, with a hairline reading-progress line.

## Page structure (home)
1. Opening (unchanged)
2. **New: the statement** — one large line about the house on a quiet bone page: "A university apparel house. Released in drops, one campus at a time…" (edit `statement` in content.js)
3. The current drop
4. **New: slow band of words** (Drop 01 · Kasr Al Ainy · Class of 2026 · Made to order …), pauses on hover (edit `marquee`)
5. (02) The lines
6. (03) The craft
7. **(04) Your campus** — the waitlist now has its own section instead of hiding under the lines
8. Footer with the drop timeline

Every section has an editorial label like "(02) The lines". The drop page gets the same band before the pieces and labels "(01) The pieces", "(02) On campus".
