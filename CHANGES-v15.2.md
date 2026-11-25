# v15.2: phone polish

Theme unchanged: same colours, fonts and dark look. Only phone spacing, framing and tap areas (all in one block at the end of frontend/src/styles.css, "v15.2 phone polish", active up to 600px wide), plus one colour bug fix.

Checked every page and the full checkout at 375, 390 and 430 px wide in Chromium: no sideways scroll on any page, no console errors.

1. Fix (all screens): an old rule `.ln{color:grey}` from the removed "lines" list was greying the film title "Four years, one tower.", the ink chapter title and "Your receipt is with us." They now show in the cream and gold the theme already specifies. The rule is scoped to `.lgrid .ln`.
2. Film: the pause button is icon only on phones (the label wrapped onto two lines on small phones) and is a full 44px tap. A slightly deeper shade at the bottom of the film and a soft shadow keep the title readable over the photo.
3. Home: the empty black between sections was about 200px each; now one even rhythm of about 72px (Now showing, In detail, ink chapter, closing, credits). On stacked phones the ink chapter text follows the plate sooner (delays 1.8s/2.3s to 0.5s/0.8s, plate ink 3.2s to 2.2s).
4. Footer: two columns (Shop | Contact), smaller wordmark, the bottom rule now runs full width and the copyright and Policies line up. About 40% shorter.
5. Collection: Size and Sort each take one line (Sort slides sideways with a soft fade at the edge instead of wrapping), so the first piece starts higher. Grid unchanged.
6. Product page: the glass panel now ends inside the first screen on every phone (it was cut off at the bottom: "Size guide" was off screen). The breadcrumb is tighter and the name and price share one line in the panel. The panel stays on the photo.
7. Tap areas: Size guide, + Add a name, Copy, Copy number, Track your order, Back to bag/details, Refresh now have a finger-size (44px) tap area without moving anything.
8. Bag: the price no longer touches the quantity box.
