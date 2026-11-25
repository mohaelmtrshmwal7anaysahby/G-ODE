// v15 behaviour tests: the real schema.sql + the real Edge Function, through the local Supabase stand-in.
import {test,before,after} from "node:test";import assert from "node:assert/strict";
import {setup,client,good,phone,JPG,PNG,dataUrl} from "../local/helpers.mjs";
let S,C,owner,stranger;
before(async()=>{S=await setup("shop_t_main");C=client(S.url);owner=await C.login("owner@test","pw1");stranger=await C.login("stranger@test","pw2")});
after(()=>S.close());
const one=async(q,v)=>(await S.q(q,v)).rows[0];
const qty=async(id,size)=>(await one("select qty from stock where product_id=$1 and size=$2",[id,size])).qty;
const files=async()=>+(await one("select count(*) n from storage.objects where bucket_id='receipts'")).n;
const orders=async()=>+(await one("select count(*) n from orders")).n;

test("products: public list has the v14 shape (sizes, stock, sold, edition, details)",async()=>{
  const r=await C.rpc("products");assert.equal(r.status,200);assert.equal(r.body.length,3);
  const p=r.body[0];for(const k of["id","name","tag","desc","price","image","drop","details","fit","sizes","stock","sold","edition"])assert.ok(k in p,k);
  assert.deepEqual(p.sizes,{S:20,M:20,L:20,XL:20});assert.equal(p.stock,80);assert.equal(p.edition,80);
  assert.deepEqual((await C.rpc("shop_config")).body,{demo:false,drops:["kasr-al-ainy"]});
});

test("the website key cannot read or write tables, nor call order/admin functions directly",async()=>{
  for(const [fn,a] of [["place_order",{p:{},ip:""}],["set_receipt",{ref:"#1001",phone:"0",file:"x",pay_ref:"",ip:""}],["admin_orders",{}],["admin_set_status",{ref:"#1001",status:"new"}],["admin_save_products",{list:[]}]]){const r=await C.rpc(fn,a);assert.ok([401,403,404].includes(r.status),fn+" "+r.status)}
  const c=await S.emu.pool.connect();try{await c.query("begin; set local role anon");await assert.rejects(c.query("select * from orders"),/permission denied/)}finally{await c.query("rollback");c.release()}
});

test("order with receipt: #1001, edition numbers, stock taken, receipt stored privately, Telegram queued",async()=>{
  const o=good({items:[{id:1,size:"M"},{id:1,size:"L"}],payRef:"TX123",print:"Mona",note:"hi",roll:true});
  const r=await C.order(o);assert.equal(r.status,200,JSON.stringify(r.body));
  assert.equal(r.body.ref,"#1001");assert.equal(r.body.payStatus,"review");assert.equal(r.body.total,2000);
  assert.deepEqual(r.body.pieces.map(p=>[p.size,p.no,p.of]),[["M",1,80],["L",2,80]]);
  assert.equal(await qty(1,"M"),19);assert.equal(await files(),1);
  const row=await one("select * from orders where id=1");assert.equal(row.note,"Name print: Mona · hi");assert.equal(row.pay_ref,"TX123");assert.equal(row.roll_name,"Mona");
  const tg=await one("select text from private.tg_outbox order by id desc limit 1");assert.match(tg.text,/New order #1001[\s\S]*Total: EGP 2000[\s\S]*ref TX123/);
  const t=await C.rpc("track",{ref:"#1001",phone:o.phone});assert.equal(t.body.status,"new");assert.equal(t.body.items.length,2);
});

test("no receipt = no order (missing, fake image, PNG ok)",async()=>{
  const n=await orders(),f=await files(),m=await qty(2,"S");
  let r=await C.order(good({receipt:undefined,items:[{id:2,size:"S"}]}));assert.equal(r.status,400);assert.match(r.body.error,/receipt/);
  r=await C.order(good({receipt:"data:image/jpeg;base64,"+Buffer.from("<script>alert(1)</script> not an image").toString("base64"),items:[{id:2,size:"S"}]}));assert.equal(r.status,400);
  r=await C.order(good({receipt:"%%%",items:[{id:2,size:"S"}]}));assert.equal(r.status,400);
  assert.equal(await orders(),n);assert.equal(await files(),f);assert.equal(await qty(2,"S"),m);
  r=await C.order(good({receipt:"data:image/png;base64,"+PNG().toString("base64"),items:[{id:2,size:"S"}]}));assert.equal(r.status,200);
});

test("the database also refuses an order whose receipt file is not really stored",async()=>{
  const c=await S.emu.pool.connect();
  try{await c.query("begin; set local role service_role");
    await assert.rejects(c.query("select public.place_order($1::jsonb,'')",[JSON.stringify({...good(),receipt:"0123456789abcdef.jpg"})]),/receipt/)}
  finally{await c.query("rollback");c.release()}
});

test("same checks and messages as v14",async()=>{
  const cases=[[{name:"A"},/full name/],[{phone:"12345"},/Egyptian mobile/],[{year:"Alumni"},/choose an option/],[{w:"bot"},/refresh the page/],[{t:100},/review your details/],
    [{items:[]},/bag is empty/],[{items:[{id:1,size:"XXL"}]},/check your details/],[{print:"Mona123"},/letters only/],[{items:[{id:99,size:"M"}]},/not available/]];
  const n=await orders();
  for(const [o,re] of cases){const r=await C.order(good(o));assert.equal(r.status,400,JSON.stringify(o));assert.match(r.body.error,re)}
  assert.equal(await orders(),n);
  const ar=await C.order(good({phone:"٠١٠٢٣٤٥٦٧٨٩",print:"منى",items:[{id:3,size:"S"}]}));assert.equal(ar.status,200,JSON.stringify(ar.body));
  const t=await C.rpc("track",{ref:ar.body.ref.replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]),phone:"+20 102 345 6789"});assert.equal(t.body.ref,ar.body.ref);
  assert.match((await C.rpc("track",{ref:ar.body.ref,phone:"01099999999"})).body.error,/couldn't find/);
});

test("sold out: 409, nothing taken, receipt file removed again; multi-item orders are all-or-nothing",async()=>{
  await S.q("update stock set qty=0 where product_id=2 and size='M'");await S.q("update stock set qty=5 where product_id=1 and size='S'");
  const f=await files(),n=await orders();
  const r=await C.order(good({items:[{id:1,size:"S"},{id:2,size:"M"}]}));
  assert.equal(r.status,409);assert.match(r.body.error,/\(M\) is sold out\. Your order was not placed/);
  assert.equal(await qty(1,"S"),5);assert.equal(await files(),f);assert.equal(await orders(),n);
});

test("3 orders per phone per day",async()=>{
  const p=phone();for(let i=0;i<3;i++)assert.equal((await C.order(good({phone:p,items:[{id:3,size:"L"}]}))).status,200);
  const r=await C.order(good({phone:p,items:[{id:3,size:"L"}]}));assert.equal(r.status,429);assert.match(r.body.error,/order limit/);
});

test("300 buyers at the same second for 40 pieces: exactly 40 orders, never below zero, unique edition numbers, no stray receipts",async()=>{
  await S.q("update stock set qty=40 where product_id=3 and size='XL'");
  const before=+(await one("select sold from products where id=3")).sold,f=await files();
  const rs=await Promise.all(Array.from({length:300},()=>C.order(good({items:[{id:3,size:"XL"}]}))));
  const ok=rs.filter(r=>r.status===200),so=rs.filter(r=>r.status===409);
  assert.equal(ok.length,40);assert.equal(so.length,260,JSON.stringify(rs.find(r=>r.status!==200&&r.status!==409)?.body));
  assert.equal(await qty(3,"XL"),0);assert.equal(await files(),f+40);
  const nos=ok.map(r=>r.body.pieces[0].no).sort((a,b)=>a-b);assert.equal(new Set(nos).size,40);assert.equal(nos[0],before+1);assert.equal(nos[39],before+40);
});

test("admin: only listed admins; orders, payment, status (stock back and forth), roll",async()=>{
  assert.equal((await stranger.rpc("admin_orders")).status,401);
  const L=(await owner.rpc("admin_orders")).body;assert.ok(L.length>40);assert.equal(L[0].ref,"#1001");assert.equal(L[0].items.length,2);assert.equal(L[0].receipt,true);
  const m=await qty(1,"M");
  assert.equal((await owner.rpc("admin_set_status",{ref:"#1001",status:"cancelled"})).status,200);assert.equal(await qty(1,"M"),m+1);
  assert.equal((await owner.rpc("admin_set_status",{ref:"#1001",status:"cancelled"})).status,200);assert.equal(await qty(1,"M"),m+1);
  assert.equal((await owner.rpc("admin_set_status",{ref:"#1001",status:"confirmed"})).status,200);assert.equal(await qty(1,"M"),m);
  assert.equal((await owner.rpc("admin_set_status",{ref:"#1001",status:"bogus"})).status,400);
  assert.deepEqual((await C.rpc("roll")).body,[]);
  assert.equal((await owner.rpc("admin_set_pay",{ref:"#1001",pay_status:"verified"})).status,200);
  assert.deepEqual((await C.rpc("roll")).body,["Mona"]);
  assert.equal((await stranger.rpc("admin_set_pay",{ref:"#1001",pay_status:"rejected"})).status,401);
});

test("admin: receipts open only for admins (signed link); product photos upload only for admins",async()=>{
  const name=(await owner.rpc("admin_receipt",{ref:"#1002"})).body;assert.match(name,/^[a-f0-9]{16}\.(jpg|png)$/);
  const s=await owner.sign(name);assert.equal(s.status,200);const img=await fetch(S.url+"/storage/v1"+s.body.signedURL);assert.equal(img.status,200);
  assert.notEqual((await stranger.sign(name)).status,200);
  assert.notEqual((await fetch(`${S.url}/storage/v1/object/public/receipts/${name}`)).status,200);
  assert.equal((await owner.upload("0123456789abcdef.jpg",JPG())).status,200);
  assert.notEqual((await stranger.upload("1123456789abcdef.jpg",JPG())).status,200);
  assert.notEqual((await fetch(`${S.url}/storage/v1/object/media/2123456789abcdef.jpg`,{method:"POST",headers:{apikey:"anon-key","Content-Type":"image/jpeg"},body:JPG()})).status,200);
});

test("admin: save products (stock as a change, photo + details checked), add product, stats",async()=>{
  const img=`${S.url}/storage/v1/object/public/media/0123456789abcdef.jpg`;
  const p=(await owner.rpc("admin_products")).body.find(x=>x.id===2);
  await S.q("update stock set qty=qty-2 where product_id=2 and size='L'");   // 2 orders arrive while the admin page is open
  const r=await owner.rpc("admin_save_products",{list:[{id:2,name:" Crest Hoodie ",tag:"semi seniors",desc:"x",price:"1050",image:img,fit:"Model 180 cm",
    details:JSON.stringify([{x:2,y:.5,t:"400 gsm",d:"Brushed",img},{x:.1,y:.1,t:""},{t:"bad img",img:"https://evil/x.jpg"}]),
    sizes:{S:p.sizes.S,M:p.sizes.M,L:p.sizes.L+10,XL:"0"},base:{S:p.sizes.S,M:p.sizes.M,L:p.sizes.L,XL:p.sizes.XL}}]});
  assert.equal(r.status,200,JSON.stringify(r.body));
  const q=(await C.rpc("products")).body.find(x=>x.id===2);
  assert.equal(q.name,"Crest Hoodie");assert.equal(q.tag,"Semi-seniors");assert.equal(q.price,1050);assert.equal(q.image,img);assert.equal(q.fit,"Model 180 cm");
  assert.equal(q.sizes.L,p.sizes.L+10-2);assert.equal(q.sizes.XL,0);
  assert.deepEqual(q.details,[{x:1,y:.5,t:"400 gsm",d:"Brushed",img},{x:0,y:0,t:"bad img",d:""}]);
  await owner.rpc("admin_save_products",{list:[{id:2,name:"Crest Hoodie",tag:"Seniors",desc:"x",price:1050,image:"https://evil.example/x.jpg",sizes:{S:1,M:1,L:1,XL:1}}]});
  assert.equal((await C.rpc("products")).body.find(x=>x.id===2).image,"");
  const a=await owner.rpc("admin_add_product");assert.equal(a.status,200);assert.equal((await C.rpc("products")).body.length,4);
  await C.rpc("ev",{e:"home"});await C.rpc("ev",{e:"home"});await C.rpc("ev",{e:"evil"});
  const st=(await owner.rpc("admin_stats")).body;assert.equal(st.events.home,2);assert.ok(!("evil" in st.events));assert.ok(st.orders.n>40);
});

test("tracking page receipt: rejected -> new receipt replaces the old one; confirmed/cancelled refused; wrong phone refused",async()=>{
  const o=good({items:[{id:1,size:"XL"}]}),r=await C.order(o),ref=r.body.ref;
  const old=(await owner.rpc("admin_receipt",{ref})).body;
  await owner.rpc("admin_set_pay",{ref,pay_status:"rejected"});
  assert.ok((await C.rpc("track",{ref,phone:o.phone})).body.holdUntil);
  assert.equal((await C.receipt(ref,"01111111111",JPG())).status,404);
  assert.equal((await C.receipt(ref,o.phone,Buffer.from("not an image at all"),"image/jpeg")).status,400);
  const u=await C.receipt(ref,o.phone,PNG(),"image/png","REF9");assert.equal(u.status,200,JSON.stringify(u.body));
  const now=(await owner.rpc("admin_receipt",{ref})).body;assert.notEqual(now,old);
  assert.equal(+(await one("select count(*) n from storage.objects where name=$1",[old])).n,0);
  assert.equal((await C.rpc("track",{ref,phone:o.phone})).body.payStatus,"review");
  await owner.rpc("admin_set_pay",{ref,pay_status:"verified"});assert.equal((await C.receipt(ref,o.phone,JPG())).status,409);
});

test("rejected receipt + 24 h without a new one: order released, stock back on sale (receipts waiting for review untouched)",async()=>{
  await S.q("update stock set qty=5 where product_id=2 and size='S'");
  const a=await C.order(good({items:[{id:2,size:"S"}]})),b=await C.order(good({items:[{id:2,size:"S"}]}));
  await owner.rpc("admin_set_pay",{ref:a.body.ref,pay_status:"rejected"});
  await S.q("update orders set pay_at=now()-interval '25 hours', created=now()-interval '25 hours' where id in ($1,$2)",[+a.body.ref.slice(1)-1000,+b.body.ref.slice(1)-1000]);
  const s=await qty(2,"S");await S.q("select private.sweep()");
  assert.equal(await qty(2,"S"),s+1);
  assert.equal((await one("select status from orders where id=$1",[+a.body.ref.slice(1)-1000])).status,"cancelled");
  assert.equal((await one("select status from orders where id=$1",[+b.body.ref.slice(1)-1000])).status,"new");
});

test("Telegram: alerts are batched, one request in flight, retried until Telegram says OK",async()=>{
  await S.q("select private.sweep()");await S.q("update private.tg_outbox set done=true");
  for(let i=0;i<5;i++)await C.order(good({items:[{id:1,size:"S"}]}));
  await S.q("select private.tg_pump()");assert.equal(+(await one("select count(*) n from net.http_request_queue")).n,0,"no token = nothing sent");
  await S.q("select private.set('telegram_token','T0K'),private.set('telegram_chat','42')");
  await S.q("select private.tg_pump()");
  let req=await one("select * from net.http_request_queue order by id desc limit 1");
  assert.match(req.url,/bot T0K|botT0K\/sendMessage/);assert.equal(req.body.chat_id,"42");assert.equal((req.body.text.match(/New order/g)||[]).length,5);
  await S.q("select private.tg_pump()");assert.equal(+(await one("select count(*) n from net.http_request_queue")).n,1,"waits while one is in flight");
  await S.q("insert into net._http_response(id,status_code) values($1,429)",[req.id]);await S.q("select private.tg_pump()");
  const req2=await one("select * from net.http_request_queue order by id desc limit 1");assert.notEqual(req2.id,req.id);assert.equal((req2.body.text.match(/New order/g)||[]).length,5);
  await S.q("insert into net._http_response(id,status_code) values($1,200)",[req2.id]);await S.q("select private.tg_pump()");
  assert.equal(+(await one("select count(*) n from private.tg_outbox where not done")).n,0);
});

test("demo mode: banner flag, orders tagged, no alerts",async()=>{
  await S.q("select private.set('demo','1')");const n=+(await one("select count(*) n from private.tg_outbox")).n;
  assert.equal((await C.rpc("shop_config")).body.demo,true);
  const r=await C.order(good({items:[{id:3,size:"M"}]}));assert.equal(r.status,200);
  assert.match((await one("select note from orders where id=$1",[+r.body.ref.slice(1)-1000])).note,/^\[DEMO\]/);
  assert.equal(+(await one("select count(*) n from private.tg_outbox")).n,n);await S.q("select private.set('demo','0')");
});

test("tracking guesses from one address are stopped after 100 wrong tries",async()=>{
  let last;for(let i=0;i<101;i++)last=await C.rpc("track",{ref:"#"+(5000+i),phone:"01000000000"});
  assert.match(last.body.error,/Too many attempts/);
});

test("before launch: clear_orders needs the exact words, then wipes orders, restores stock, restarts at #1001",async()=>{
  assert.match((await one("select private.clear_orders('yes') r")).r,/Nothing deleted/);
  const before=(await C.rpc("products")).body.map(p=>p.stock+p.sold);
  assert.match((await one("select private.clear_orders('DELETE ALL ORDERS') r")).r,/orders deleted/);
  const after=(await C.rpc("products")).body;assert.deepEqual(after.map(p=>p.stock),before);assert.ok(after.every(p=>p.sold===0));
  assert.equal((await C.order(good({items:[{id:1,size:"S"}]}))).body.ref,"#1001");
  const c=await S.emu.pool.connect();try{await c.query("begin; set local role service_role");await assert.rejects(c.query("select private.clear_orders('DELETE ALL ORDERS')"),/permission denied/)}finally{await c.query("rollback");c.release()}
});
