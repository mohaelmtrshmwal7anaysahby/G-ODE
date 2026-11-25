# v15.4: checkout and stock fixes (from the v15.2 review)

Four bugs, each reproduced on the real schema.sql first, now refused. Nothing changes for an honest buyer.

**To install:** paste the whole `supabase/schema.sql` into Supabase → SQL Editor → Run (safe on the live database: it keeps every order and adds what is new), redeploy the `shop` Edge Function with the new `supabase/functions/shop/index.ts`, and push the frontend.

## Fixed
1. **Fake receipts could hold all the stock.** Before, any file that only *started* like a JPEG was accepted, and those orders waited at "Receipt to check" forever.
   - A receipt must now be a real picture: at least 10 KB and 200 px on its short side. A phone screenshot of an InstaPay transfer is far above both.
   - The same image can't be used on two live orders. The order function takes a fingerprint of the file; the browser can't supply or fake it. Once an order is cancelled, its image is free again.
   - Orders per internet address: 60 per 10 min (was 300). On launch day, raise it if campus Wi-Fi gets busy (see README).
   - `/admin` → Orders: tick boxes plus **Cancel selected**. The box in the header selects every order whose receipt is still to check. Payment is marked rejected and the pieces go back on sale at once.
2. **Reopening a cancelled order could sell one piece twice.** It is now refused when a size has sold out since the cancel ("Can't reopen #1001: … has sold out since it was cancelled"). Multi-piece orders reopen all-or-nothing.
3. **A retry after a dropped connection made a second order.** Each checkout attempt now carries a one-time code. If the same attempt arrives again (dropped Wi-Fi, double send at the same instant), the buyer gets back the order that was already made: one order, one piece, one receipt.
4. **A cancelled order could be marked Paid.** Now refused ("Reopen it first"), because its pieces may already be someone else's.

## Also
- Name, phone and bag are checked before the receipt is uploaded, so bad requests don't upload anything.
- Stock is checked again when the buyer presses "Continue to payment" (the button shows "Checking stock…"). If a size sold out while they typed, they go back to the bag, which shows what changed, so nobody sends a transfer for a piece that is gone.
- README: launch-day notes (Wi-Fi limit, cancelling fakes, turning off sign-ups, checking the buyer's address in the logs).

## Tests
- `npm test`: 29 behaviour tests (18 kept + 11 new, one per fixed case). The 11 new tests fail on v15.2 (9 of them; the other 2 guard behaviour that was already right) and pass on v15.4.
- `npm run loadtest`: 24 of 24 load checks (the shared-address check now follows the `order_rate` setting).
- `node e2e/e2e.mjs`: real browser, now also cancelling two fake orders from `/admin` and the sold-out re-check before payment.
- Upgrade checked: a v15.2 database with orders, then schema.sql run twice: orders kept, new limit set, one version of each function.
- Test receipts are now real images (`tests/local/fixtures`), since stub files are refused.
