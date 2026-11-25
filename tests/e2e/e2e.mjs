// End-to-end in a real browser: the built site (served like Cloudflare Pages, with its CSP) + the local Supabase stand-in.
// Buys a hoodie with a receipt, tracks it, then the owner logs into /admin, sees it, opens the receipt, marks it paid,
// uploads a product photo and saves. Screenshots go to tests/e2e/shots/.
import {createRequire} from "node:module";const {chromium,devices}=createRequire(import.meta.url)("playwright");import fs from "node:fs";import path from "node:path";import {fileURLToPath} from "node:url";
import {freshDb} from "../local/helpers.mjs";import {startEmulator} from "../local/emulator.mjs";import {startPages} from "../local/pages.mjs";
const HERE=path.dirname(fileURLToPath(import.meta.url)),SHOTS=path.join(HERE,"shots");fs.mkdirSync(SHOTS,{recursive:true});
const db=freshDb("shop_e2e"),emu=await startEmulator({port:54321,db}),site=await startPages({port:8788});
await emu.pool.query("update products set price=1150");await emu.pool.query("update stock set qty=6");
await emu.pool.query("insert into auth.users(id,email,pw) values('11111111-1111-1111-1111-111111111111','owner@test','pw1')");
await emu.pool.query("insert into private.admins values('11111111-1111-1111-1111-111111111111')");
const rcpt=path.join(SHOTS,"..","receipt.jpg");
const b=await chromium.launch(),errs=[];let ok=true;const check=(c,m)=>{console.log((c?"✓ ":"✗ ")+m);if(!c)ok=false};
try{
  const ctx=await b.newContext({viewport:{width:1440,height:900}}),pg=await ctx.newPage();
  pg.on("console",m=>{if(m.type()==="error")errs.push(m.text())});pg.on("pageerror",e=>errs.push(String(e)));
  // a real JPEG for the receipt: screenshot of a page
  await pg.setContent("<body style='font:40px sans-serif;padding:40px'>InstaPay ✓ EGP 1,150</body>");await pg.screenshot({path:rcpt,type:"jpeg"});
  await pg.addInitScript(()=>{try{localStorage.seenAt=Date.now()}catch{}});
  await pg.goto(site.url+"/p/1",{waitUntil:"networkidle"});await pg.waitForTimeout(7000);
  check(await pg.locator("h1").first().textContent().then(t=>/Product Name One/.test(t)),"product page shows the product from Supabase");
  await pg.screenshot({path:path.join(SHOTS,"01-product.jpg"),quality:80,type:"jpeg"});
  await pg.locator(".sizes button",{hasText:/^M$/}).click();await pg.locator("button.gl-add").click();
  await pg.getByRole("button",{name:"Continue to details"}).click();
  await pg.fill("input[name=n]","Mona Ahmed");await pg.fill("input[name=p]","01012345678");
  await pg.getByRole("button",{name:"Continue to payment"}).click();
  await pg.setInputFiles(".paystep input[type=file]",rcpt);await pg.waitForTimeout(1200);
  await pg.screenshot({path:path.join(SHOTS,"02-payment.jpg"),quality:80,type:"jpeg"});
  await pg.getByRole("button",{name:/Send receipt & place order/}).click();
  await pg.waitForSelector("text=is with us.",{timeout:15000});await pg.waitForTimeout(2500);
  await pg.screenshot({path:path.join(SHOTS,"03-done.jpg"),quality:80,type:"jpeg"});
  const o=(await emu.pool.query("select * from orders")).rows;check(o.length===1&&o[0].receipt&&o[0].pay_status==="review","order #1001 saved in the database with its receipt");
  check((await emu.pool.query("select qty from stock where product_id=1 and size='M'")).rows[0].qty===5,"stock 6 → 5");
  // tracking
  await pg.goto(site.url+"/track",{waitUntil:"networkidle"});await pg.fill("input[name=r]","#1001");await pg.fill("input[type=tel], input[name=p]","+20 101 234 5678");
  await pg.getByRole("button",{name:"Track order"}).click();await pg.waitForTimeout(1500);
  check(/Receipt|review|check/i.test(await pg.locator("body").innerText()),"tracking finds the order with the phone typed differently");
  await pg.screenshot({path:path.join(SHOTS,"04-track.jpg"),quality:80,type:"jpeg"});
  // admin
  const ad=await ctx.newPage();ad.on("pageerror",e=>errs.push(String(e)));ad.on("console",m=>{if(m.type()==="error")errs.push("admin: "+m.text())});
  await ad.goto(site.url+"/admin");await ad.fill("#em","owner@test");await ad.fill("#pw","wrong");var wrongTried=true;await ad.click("#lb");await ad.waitForTimeout(600);
  check(/Wrong email or password/.test(await ad.textContent("#le")),"wrong password refused");
  await ad.fill("#pw","pw1");await ad.click("#lb");await ad.waitForSelector("#o tr");
  check((await ad.textContent("#oc"))==="1","admin sees 1 order");
  const [rp]=await Promise.all([ctx.waitForEvent("page"),ad.click("text=View receipt")]);await rp.waitForURL(/\/sign\//,{timeout:10000}).catch(()=>{});await rp.waitForLoadState();
  check(/\/object\/sign\/receipts\//.test(rp.url())&&(await rp.evaluate(()=>document.images.length))===1,"View receipt opens the private receipt image");await rp.close();
  await ad.selectOption("#o tr select >> nth=0","verified");await ad.waitForTimeout(800);
  check((await emu.pool.query("select pay_status from orders")).rows[0].pay_status==="verified","Paid ✓ saved");
  await ad.setInputFiles("#p tr:first-child input[type=file]",rcpt);await ad.waitForTimeout(1500);
  await ad.fill("#p tr:first-child [data-k=name]","Clock Tower Hoodie");await ad.click("#save");await ad.waitForTimeout(1200);
  const pr=(await emu.pool.query("select name,image from products where id=1")).rows[0];
  check(pr.name==="Clock Tower Hoodie"&&/\/storage\/v1\/object\/public\/media\/[a-f0-9]{16}\.jpg$/.test(pr.image),"product photo uploaded + product saved");
  check((await (await fetch(pr.image)).status)===200,"uploaded photo is publicly reachable");
  await ad.screenshot({path:path.join(SHOTS,"05-admin.jpg"),quality:80,type:"jpeg",fullPage:false});
  // v15.4: a burst of fake orders is cleared with "Cancel selected": select all receipts to check, confirm, pieces back on sale
  const fake=fs.readFileSync(rcpt);
  for(const n of [1,2]){const tail=Buffer.from([n,n,n]);const r=await fetch(emu.url+"/functions/v1/shop/order",{method:"POST",headers:{"Content-Type":"application/json",apikey:"anon-key"},
    body:JSON.stringify({name:"Fake Buyer",phone:"0101111111"+n,year:"Senior",items:[{id:1,size:"M"}],receipt:"data:image/jpeg;base64,"+Buffer.concat([fake,tail]).toString("base64"),t:5000})});
    check(r.status===200,"fake order "+n+" placed through the order function ("+r.status+")")}
  check((await emu.pool.query("select qty from stock where product_id=1 and size='M'")).rows[0].qty===3,"stock 5 → 3 after two fake orders");
  await ad.click("#rf");await ad.waitForTimeout(800);await ad.check("#ba");
  check((await ad.textContent("#bn"))==="2","header box selects the 2 orders whose receipt is still to check (not the paid one)");
  ad.once("dialog",d=>d.accept());await ad.click("#bc");await ad.waitForTimeout(1200);
  check((await emu.pool.query("select count(*)::int n from orders where status='cancelled' and pay_status='rejected'")).rows[0].n===2,"Cancel selected: both cancelled, payment rejected");
  check((await emu.pool.query("select qty from stock where product_id=1 and size='M'")).rows[0].qty===5,"pieces back on sale (stock 3 → 5)");
  check((await emu.pool.query("select status from orders where id=1")).rows[0].status!=="cancelled","the real, paid order untouched");
  await ad.screenshot({path:path.join(SHOTS,"05b-admin-cancelled.jpg"),quality:80,type:"jpeg",fullPage:false});
  // the shop shows the new photo
  await pg.goto(site.url+"/p/1",{waitUntil:"networkidle"});await pg.waitForTimeout(4000);
  check(await pg.evaluate(()=>[...document.images].some(i=>i.src.includes("/storage/v1/object/public/media/")&&i.naturalWidth>0)),"shop shows the uploaded photo (allowed by the CSP)");
  // v15.4: a size that sells out while the buyer types their details: back to the bag, never to the payment step
  await emu.pool.query("update stock set qty=1 where product_id=2 and size='L'");
  const p2=await ctx.newPage();p2.on("pageerror",e=>errs.push(String(e)));await p2.goto(site.url+"/p/2",{waitUntil:"networkidle"});await p2.waitForTimeout(7000);
  await p2.locator(".sizes button",{hasText:/^L$/}).click();await p2.locator("button.gl-add").click();
  await p2.getByRole("button",{name:"Continue to details"}).click();await p2.fill("input[name=n]","Late Buyer");await p2.fill("input[name=p]","01099999999");
  await emu.pool.query("update stock set qty=0 where product_id=2 and size='L'");
  await p2.getByRole("button",{name:"Continue to payment"}).click();await p2.waitForTimeout(1500);
  check(await p2.locator(".paystep").count()===0&&/No longer available/.test(await p2.locator("dialog.bagd").innerText()),"sold out while typing details: back to the bag with 'No longer available', no payment step");
  await p2.screenshot({path:path.join(SHOTS,"05c-soldout-recheck.jpg"),quality:80,type:"jpeg"});await p2.close();
  // phone
  const ph=await b.newContext({...devices["iPhone 13"]}),pp=await ph.newPage();pp.on("pageerror",e=>errs.push(String(e)));
  await pp.addInitScript(()=>{try{localStorage.seenAt=Date.now()}catch{}});await pp.goto(site.url+"/collection",{waitUntil:"networkidle"});await pp.waitForTimeout(2500);
  await pp.screenshot({path:path.join(SHOTS,"06-phone-collection.jpg"),quality:80,type:"jpeg"});
  errs.splice(0,errs.length,...errs.filter(e=>!/admin: Failed to load resource.*400/.test(e)||!wrongTried));const csp=errs.filter(e=>/Content Security Policy|Refused/.test(e));check(csp.length===0,"no CSP blocks");
  check(errs.length===0,"no console errors"+(errs.length?": "+errs.slice(0,4).join(" | "):""));
}catch(e){console.error(e);ok=false}
await b.close();await site.close();await emu.close();
console.log(ok?"E2E PASSED":"E2E FAILED");process.exit(ok?0:1);
