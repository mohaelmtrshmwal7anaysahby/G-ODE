// Class 196 shop · Edge Function "shop" (v15.4). Replaces the order + receipt part of the old Node server.
// Supabase → Edge Functions → Deploy a new function → Via Editor → name it exactly: shop → paste this file → Deploy.
// Then open the function → Details → turn OFF "Enforce JWT verification" (the shop calls it without a login).
//
//   POST /functions/v1/shop/order     the order, with the InstaPay receipt inside (no receipt = no order)
//   POST /functions/v1/shop/receipt   a new receipt for an existing order (after a rejected one), from the tracking page
//
// The receipt is checked (real JPG/PNG/WebP by its first bytes, max 8 MB), stored in the private "receipts" bucket,
// and only then is the order written by the database function place_order() in one all-or-nothing step.
// If the order fails (sold out, limits, bad details) the stored receipt is deleted again, so nothing is left behind.
// Plain JavaScript on purpose (no imports): the same file runs in the tests on Node.

const MAX = 8e6;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info, x-order-ref, x-phone, x-pay-ref",
  "Access-Control-Max-Age": "86400",
};
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });

// first bytes decide the type, never the file name or what the browser claims
function ext(b) {
  if (!b || b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
  return null;
}
const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
// v15.4: a receipt must be a real picture, not just the first bytes of one: at least 10 KB and 200 px on its short side
// (an InstaPay screenshot is far bigger). Reads the size from the image header; null = not a readable image.
const MIN_BYTES = 10_000, MIN_SIDE = 200;
function dims(b, x) {
  try {
    if (x === "png") { if (String.fromCharCode(b[12], b[13], b[14], b[15]) !== "IHDR") return null;
      return [((b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19]) >>> 0, ((b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23]) >>> 0]; }
    if (x === "webp") { const c = String.fromCharCode(b[12], b[13], b[14], b[15]);
      if (c === "VP8 ") return [(b[26] | (b[27] << 8)) & 0x3fff, (b[28] | (b[29] << 8)) & 0x3fff];
      if (c === "VP8L") return [1 + (((b[22] & 0x3f) << 8) | b[21]), 1 + (((b[24] & 0x0f) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6))];
      if (c === "VP8X") return [1 + (b[24] | (b[25] << 8) | (b[26] << 16)), 1 + (b[27] | (b[28] << 8) | (b[29] << 16))];
      return null; }
    let i = 2;                                       // JPEG: walk the segments to the frame header
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1];
      if (m === 0xff) { i++; continue; }
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      if ((m >= 0xc0 && m <= 0xcf) && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [(b[i + 7] << 8) | b[i + 8], (b[i + 5] << 8) | b[i + 6]];
      if (m === 0xd9 || m === 0xda) return null;
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
  } catch { /* not readable */ }
  return null;
}
const realImage = (b, x) => { if (!x || b.length < MIN_BYTES) return false; const d = dims(b, x); return !!d && Math.min(d[0], d[1]) >= MIN_SIDE && Math.max(d[0], d[1]) <= 20000; };
const NOT_RECEIPT = "That doesn't look like a receipt screenshot. Upload the full screenshot of your InstaPay transfer.";
// fingerprint of the file: the database refuses the same image on two live orders
const sha256 = async (b) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", b)), (x) => x.toString(16).padStart(2, "0")).join("");
// cheap checks BEFORE the receipt is stored (the database checks everything again)
const AR = "٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";
const egp = (p) => /^(\+?20|0)?1[0125][0-9]{8}$/.test(String(p || "").replace(/[٠-٩۰-۹]/g, (d) => String(AR.indexOf(d) % 10)).replace(/[^0-9+]/g, ""));
function precheck(b) {
  const name = String(b.name || "").trim();
  if (name.length < 2 || name.length > 80) return "Please enter your full name.";
  if (!egp(b.phone)) return "Please enter a valid Egyptian mobile number.";
  if (!Array.isArray(b.items) || b.items.length === 0) return "Your bag is empty.";
  if (b.items.length > 20) return "Please check your details.";
  return null;
}
function fromBase64(s) {
  s = String(s || "").replace(/^data:image\/[a-z]+;base64,/, "").replace(/\s/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s) || s.length > MAX * 1.4) return null;
  try { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; } catch { return null; }
}
const hex16 = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, "0")).join("");
const dh = (h) => { try { return decodeURIComponent(String(h || "")); } catch { return ""; } };
const clientIp = (req) => (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0] || "").trim().slice(0, 64);

export function makeShop(env) {
  const URL_ = String(env("SUPABASE_URL") || "").replace(/\/$/, "");
  const KEY = env("SHOP_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY") || "";
  const auth = (extra = {}) => ({ apikey: KEY, ...(KEY.startsWith("eyJ") ? { Authorization: "Bearer " + KEY } : {}), ...extra });

  async function rpc(fn, args) {
    const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: auth({ "Content-Type": "application/json" }), body: JSON.stringify(args) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      const st = /^PT(\d{3})$/.test(d.code || "") ? +d.code.slice(2) : 500;
      if (st === 500) console.error("rpc", fn, r.status, JSON.stringify(d));
      return { error: st === 500 ? "Something went wrong. Please try again." : d.message, status: st };
    }
    return { data: d };
  }
  async function store(bytes, x) {
    const name = hex16() + "." + x;
    for (let a = 0; a < 3; a++) {          // a short hiccup in storage should not cost a customer their order
      const r = await fetch(`${URL_}/storage/v1/object/receipts/${name}`, { method: "POST", headers: auth({ "Content-Type": TYPES[x], "x-upsert": "false", "Cache-Control": "no-store" }), body: bytes }).catch(() => null);
      if (r && r.ok) return name;
      if (r) console.error("storage upload", r.status, await r.text().catch(() => ""));
      await new Promise((ok) => setTimeout(ok, 300 * (a + 1)));
    }
    return null;
  }
  async function remove(name) {
    if (!/^[a-f0-9]{16}\.(jpg|png|webp)$/.test(name || "")) return;
    await fetch(`${URL_}/storage/v1/object/receipts`, { method: "DELETE", headers: auth({ "Content-Type": "application/json" }), body: JSON.stringify({ prefixes: [name] }) }).catch(() => {});
  }

  async function order(req) {
    const len = +(req.headers.get("content-length") || 0);
    if (len > 12e6) return json({ error: "File or request is too large." }, 413);
    let b; try { b = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
    if (!b || typeof b !== "object" || Array.isArray(b)) return json({ error: "Bad request" }, 400);
    const bad = precheck(b);
    if (bad) return json({ error: bad }, 400);
    if (typeof b.receipt !== "string" || !b.receipt) return json({ error: "Upload the screenshot of your InstaPay receipt." }, 400);
    const bytes = fromBase64(b.receipt), x = bytes && bytes.length <= MAX && ext(bytes);
    if (!x) return json({ error: "Upload a JPG, PNG or WebP screenshot of your InstaPay receipt (max 8 MB)." }, 400);
    if (!realImage(bytes, x)) return json({ error: NOT_RECEIPT }, 400);
    const name = await store(bytes, x);
    if (!name) return json({ error: "We couldn't save your receipt. Nothing was charged by us and no order was placed. Please try again." }, 503);
    const p = { ...b, receipt: name, receiptHash: await sha256(bytes) };   // the fingerprint always comes from here, never from the browser
    const r = await rpc("place_order", { p, ip: clientIp(req) });
    if (r.error) {
      await remove(name);
      const msg = r.status === 500 ? "Something went wrong and no order was placed. Please try again." : r.error;
      return json({ error: msg }, r.status);
    }
    if (r.data?.again) await remove(name);   // a retried checkout: the order (and its first receipt) already exist
    return json(r.data);
  }

  async function receipt(req) {
    const t = (req.headers.get("content-type") || "").split(";")[0].trim();
    if (!["image/jpeg", "image/png", "image/webp"].includes(t)) return json({ error: "Upload a JPG, PNG or WebP screenshot of the receipt (max 8 MB)." }, 400);
    if (+(req.headers.get("content-length") || 0) > MAX) return json({ error: "File or request is too large." }, 413);
    const bytes = new Uint8Array(await req.arrayBuffer()), x = bytes.length <= MAX && ext(bytes);
    if (!x) return json({ error: "Upload a JPG, PNG or WebP screenshot of the receipt (max 8 MB)." }, 400);
    if (!realImage(bytes, x)) return json({ error: NOT_RECEIPT }, 400);
    const name = await store(bytes, x);
    if (!name) return json({ error: "We couldn't save your receipt. Please try again." }, 503);
    const r = await rpc("set_receipt", { ref: dh(req.headers.get("x-order-ref")), phone: dh(req.headers.get("x-phone")), file: name, pay_ref: dh(req.headers.get("x-pay-ref")), ip: clientIp(req), receipt_hash: await sha256(bytes) });
    if (r.error || r.data?.error) { await remove(name); return json({ error: r.error || r.data.error }, r.status || r.data.code || 404); }
    await remove(r.data.old);   // a new upload replaces the old one
    return json({ ok: 1, payStatus: "review" });
  }

  return async function handle(req) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (req.method !== "POST") return json({ error: "Not found" }, 404);
    if (!URL_ || !KEY) return json({ error: "The shop is not set up yet (missing SUPABASE_URL or key)." }, 500);
    const path = new URL(req.url).pathname;
    try {
      if (path.endsWith("/order")) return await order(req);
      if (path.endsWith("/receipt")) return await receipt(req);
      return json({ error: "Not found" }, 404);
    } catch (e) { console.error(e); return json({ error: "Something went wrong. Please try again." }, 500); }
  };
}

// On Supabase (Deno). In the tests this file is imported by Node and makeShop() is used directly.
if (globalThis.Deno?.serve) { const D = globalThis.Deno; D.serve(makeShop((k) => D.env.get(k))); }
