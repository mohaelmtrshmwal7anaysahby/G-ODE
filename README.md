# Class 196 shop (v15.4 · Cloudflare Pages + Supabase)

No server of our own any more. Cost: **$0** + a domain (~$10/year).

| Part | Where | Free plan |
|---|---|---|
| The website (`frontend/`, React + Vite) and `/admin` | **Cloudflare Pages** | unlimited visitors and bandwidth |
| Products, stock, orders, admin logic (`supabase/schema.sql`) | **Supabase** Postgres + database functions | 500 MB database |
| Order + receipt check (`supabase/functions/shop/index.ts`) | **Supabase** Edge Function | 500,000 calls/month |
| Receipts (private) and product photos (public) | **Supabase** Storage | 1 GB |
| Telegram alerts, release of rejected receipts after 24 h | inside the database (pg_net + pg_cron) | — |
| Encrypted backups (`backups/`) | **GitHub** Actions, separate private repository | free |

Step-by-step setup (in Egyptian Arabic): see the guide linked in the project thread.

## Rules kept from v14
- No order without a receipt: the Edge Function checks the image by its first bytes (JPG/PNG/WebP, max 8 MB), stores it privately, and only then the database places the order; the database itself also refuses an order whose receipt file is not stored.
- No overselling: stock can't go below zero (database check), one order is all-or-nothing, buyers of the same product are served one at a time.
- 3 orders per phone per day, 60 orders per internet address per 10 min (raise it on launch day if campus Wi-Fi is busy, see below), tracking needs order number + phone, 100 wrong tries per address per 10 min.
- Same `/admin` page (now with a login), same `/track`, same Telegram alerts (batched every 5 s, retried until Telegram confirms), same 30-day stats, CSV exports.

## Everyday
- Settings (in Supabase → SQL Editor): `select private.set('telegram_token','…');` · `select private.set('demo','1');` · `hold_hours`, `order_rate`, `track_fails`.
- Before launch only: `select private.clear_orders('DELETE ALL ORDERS');` then Storage → receipts → Empty bucket.
- Launch day on campus Wi-Fi: everyone on the faculty network shares one internet address, and the default allows 60 orders from one address per 10 min. If buyers on campus see "Too many attempts", run `select private.set('order_rate','300');` and set it back to `60` afterwards.
- Fake orders (v15.4): in `/admin`, tick the box in the Orders header to select every order whose receipt is still to check (or tick orders one by one), then **Cancel selected**. Their pieces go back on sale straight away.
- Once, in the Supabase dashboard: Authentication → Sign In / Providers → turn off **Allow new users to sign up** (admins are added by you; nobody else needs an account).
- Once, after the first real order: Edge Functions → shop → Logs, and check that the request shows the buyer's address (`cf-connecting-ip` or `x-forwarded-for`). If it is empty, the per-address limits are not working; send me the log line.
- Texts and design: `frontend/src/content.js` etc., exactly as before. Push to GitHub and Cloudflare rebuilds the site by itself.

## Tests (local, nothing touches the real project)
Needs Node 22 + a local PostgreSQL 16+ on port 54322 (user postgres, no password).
```
cd tests && npm install
npm test                 # 29 behaviour tests (schema.sql + Edge Function through a local Supabase stand-in)
npm run loadtest         # 24 load checks (1,000 buyers at once, 5,000 orders, 10,000 visitors in a minute, abuse)
node e2e/e2e.mjs         # real browser: buy with receipt, track, admin login/receipt/photo (build the frontend first, .env.local → 127.0.0.1:54321 / anon-key)
```
