# v15: moved to Cloudflare Pages + Supabase (design unchanged)

The site looks and behaves exactly like v14. What changed is where it runs.

- **Removed:** the Node/Express server, SQLite disk, Dockerfile and render.yaml (Render is no longer needed).
- **New `supabase/schema.sql`:** all tables and the server logic as database functions (orders, stock, tracking, admin, stats, Telegram outbox, 24 h release, before-launch reset).
- **New `supabase/functions/shop/index.ts`:** order + receipt (and the re-upload from the tracking page).
- **`frontend/src/api.js`:** talks to Supabase. `Layout.jsx` reads the demo flag from Supabase. `index.html`: `%VITE_SITE_URL%`.
- **`frontend/admin.html`:** the same admin page, now built with the site and served at `/admin`, with an email + password login (only accounts listed as admins). CSV exports are made in the browser. "View receipt" opens a private 10-minute link.
- **`frontend/public/_headers`, `robots.txt`:** security headers and caching for Cloudflare Pages.
- **`backups/`:** GitHub Actions: encrypted backup every day, every hour while orders come in; one-click restore.
- **`tests/`:** local Supabase stand-in, 18 behaviour tests, 23-check load test, browser end-to-end test.

Not carried over (no longer needed): DATA_KEY field encryption (Supabase encrypts the whole disk; backups are encrypted with your backup password), the waitlist endpoint (removed from the site in v12), sitemap.xml.
