# v15.1: visual pass (from the visual benchmark)

Theme unchanged: same colours, same fonts, same dark site. Only layout, sizes and the film transitions changed.

1. Home, second screen ("Now showing"): the big campus photo and the outlined 196 are gone. The three pieces lead the screen at full width (phones: a sideways swipe row). The tower stays in the opening film and the ink chapter.
2. Product page: back to the v15 stage (glass panel over the photo, as Mohamed prefers; the details are shown further down anyway).
   Fix: the buy line said "Pay by InstaPay after ordering"; it now says "Pay by InstaPay at checkout" (payment comes before the order).
3. Type: six sizes only (11 / 13 / 15 / 24 / ~64 / ~124 px), capitals tracked at 0.12em (was ~0.18em). Cinzel kept only in the seal; the credits now use Instrument Sans. Tokens: --t-xs, --t-s, --t-b, --t-m, --t-l, --t-xl in styles.css (end of file).
4. Opening film (computer + phone): the cross-dissolves (two scenes on top of each other) are replaced by a short dip to the site black between scenes.
5. Collection grid: unchanged (it already uses one 4:5 card size). A back view on hover needs a second photo per piece; add it after the photo shoot.
6. Collection page: the photo story at the top (4 full-screen chapters) is removed; the page opens on "The pieces" (title is now the page h1). Everything below the grid is unchanged.
   Fix: the facts strip said "InstaPay only, after you order"; it now says "InstaPay at checkout. Your order is placed with the receipt."
7. Collection page (Mohamed): only "The pieces" and "Drawn by us" remain. Removed: the showcase panels (big photos with "View product"), the order facts strip, and "Worn on campus".
