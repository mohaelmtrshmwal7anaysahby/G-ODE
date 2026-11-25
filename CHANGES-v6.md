# v6: the house around the drop

Same theme, same four photos, checkout and every button still work. Reduced motion turns all new animation off.

1. **Drop timeline.** Drop 01 lit with a live dot, Drop 02 and 03 dim as "Coming soon". Shown at the top of the footer on every page and on The Brand page. Edit: `timeline` in `content.js` (add `to:"/drop/<slug>"` to light a drop up).
2. **"Which university are you from?"** A small screen on the first visit to the home page only (about 3 seconds in, after the intro). Kasr Al Ainy goes straight to Drop 01. Any other university asks for a phone or email and saves it to the waitlist with the university (it shows in the waitlist CSV in /admin). It is shown once (remembered on the device), can be closed with ×, Esc, clicking outside or "Just browsing", and never appears on drop, product, bag or checkout pages. Edit: `picker` in `content.js`.
3. **The Brand page (/brand).** A manifesto: four full-screen photos, one line each, no products, ending with the timeline and "Enter Drop 01". Edit: `manifesto`.
4. **"Class of 2026" seal.** On every product card (slowly turning) and next to the product name. The text comes from the drop's `badge` (`top`, `year`, `place`), so the next batch or university gets its own seal by changing one line.
5. **Lookbook (/lookbook).** The pieces told as four chapters with big photos and a quiet "Worn here" link to each piece. Edit: `lookbook`.
6. **Style tabs.** Above the Drop 01 pieces: Graduation (live) and Sportswear / Everyday / Events marked "Soon". Tapping a soon tab shows a short note with a waitlist link; the products never disappear. Edit: `styleTabs`.

Navigation: Drop 01 · Lookbook · The Brand (desktop bar, phone menu and footer). The home page stays the same.
