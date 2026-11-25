# v13: every change from the UI/UX audit

Same theme (colours, fonts, look), same photos, same film, same product listing, same "In detail" presentation. Built on v12.
The audit is in `/mnt/project-files/shop-audit/class-196-shop-ux-audit.pdf`.

## The only things left (waiting for you)
The site is finished except these 7. Each has a marked spot in `frontend/src/content.js` (search for `⚠ SEND ME`) or in `/admin`.

1. **Brand name** → `brand` (also `title`, `frontend/index.html`, `manifest.webmanifest`).
2. **Contact**: email, Instagram handle, WhatsApp number → `contact`. The WhatsApp button after checkout appears by itself once the number is set.
3. **InstaPay**: address, account name, QR image, payment link → `instapay`.
4. **Pickup date and place, and the order deadline** → `pickup`, `deadline`. Until then the site says "date announced by message" and hides the deadline.
5. **Model height and the size he wears** → `/admin` → *Fit line* per product (until then every product shows `fitDefault`).
6. **Team names and one photo** → `makers`.
7. **Photo shoot** (shot list in the audit, section 07) → product photos in `/admin`, close-up photo per detail in `/admin` → *Details*.

Everything else is final: the site is **English only**; the home-screen icons and the favicon are a gold "196" seal (they no longer depend on the brand name); the share image is your clock-tower photo.

## Home
- Film: two doors under it: **Shop the pieces** (filled, goes straight to the grid) and **The lookbook** (text link, computers only).
- Now showing: the three pieces with name, tag and price, one tap each (replaces the 3 / 400 gsm / 1 batch / price row). First product link: 2.8 screens on computers (was 4.3), 3.2 on phones (was 5.5).
- Quote: darker band behind the text on phones so it stays readable.
- Credits: the **class roll**: first names of buyers who ticked the box at checkout appear under the credits ("With: Salma · Omar · …"), only after you mark their payment *Paid*.
- The unused marquee words were removed (they repeated the credits).

## Collection (/collection)
- The product listing itself is unchanged.
- The three full-screen product panels now come **after** the grid. The grid starts at 3.7 screens on the first visit (was 7.0).
- **Returning visitors** start with just the hero, one screen above the grid, with a **Watch the story again** link. The first visit still plays the full story.
- Hero button: **Shop the pieces (3) ↓**, goes straight to the grid.
- New facts row after the panels: *Order by [deadline] · Pickup [date, place] · Payment: InstaPay only, after you order*.
- "Our story" is now **Made by Class 196** (`makers`), with a photo.
- "Worn on campus" strip can be scrolled with the keyboard.

## Product page
- **Fit** line under the description (per product from `/admin`, or `fitDefault`).
- Under a size with 1 or 2 left: "1 left".
- "Your piece No. 002 / 018" is now **Next number**, because the number can change before ordering.
- Under *Add to bag*: "Pay by InstaPay after ordering · Collect on campus[, date] [· Orders close …]".
- New **Questions** accordion (`faq` in content.js): payment, exchanges, missed pickup, a friend collecting.
- **In detail**: a round gold-ringed close-up follows the detail being shown (the photo magnified 3×, or the detail's own close-up photo when you upload one in `/admin`). Phones get a smaller one. Off for reduced motion.
- Breadcrumb link readable (underlined, full contrast). Photo gallery scrollable by keyboard.

## Checkout and payment
- **No order without a receipt.** Bag → Details → **Payment** → Done. The order is created only when the receipt is uploaded, in the same step (the server refuses any order without a real JPG/PNG/WebP receipt, and takes no stock for it).
- Payment step in buying order: amount → **1** InstaPay address (+ account name) → **2** reason for the transfer: the buyer's phone number (the order number does not exist yet) → QR / Open InstaPay → **3** upload → **Send receipt & place order**, the only filled button.
- If a size sells out while someone is paying, no order is placed and they are told to message you for a full refund.
- New orders arrive in /admin already as *Receipt to check*. The 24 h hold now only applies to receipts you reject and that are not replaced.
- Optional checkbox on the details step: *Add my first name to the Class 196 credits*.
- One **What happens next** timeline after the order, with the pickup date when set.
- Track your order and Continue shopping are quiet text links.

## You (owner)
- **/admin → Last 30 days**: anonymous counts (no cookies, no IP, nothing personal): home / collection / product views, visits that started on a product page, added to bag, opened details, reached payment, orders placed, rejected receipts released.
- **/admin → Products → Fit line** column, and **Close-up photo** per detail.

## Accessibility and finish
- No text smaller than 11 px (24 small labels raised). The only exceptions are decorative: the seal ring and the numbers inside the detail pins.
- 44 px tap areas on header icons, nav, filters, size and sort chips, breadcrumb, footer links, bag links (drawn size unchanged).
- Every button has an explicit type.
- Film label contrast raised.
- Accessibility scan (axe-core, WCAG A/AA) on 14 page/device pairs: **0 issues** (v12: 6 serious). No console errors, no sideways scroll.
- 404 page title, page `<title>` and description now say Class 196 · Kasr Al Ainy.
- README: the site opens in dark for new visitors (it did before too; the README said otherwise).

## Database (added by itself on start, nothing to do)
`products.fit`, `orders.roll`, `orders.roll_name` (encrypted), table `events` (day, name, count).

## Tests
48 of 48 backend tests pass (the InstaPay tests now check that an order without a receipt is refused) (`node --test --test-concurrency=1`). `npm test` now runs them one file at a time, because in parallel the recovery tests can collide with each other (v12 showed the same thing).
