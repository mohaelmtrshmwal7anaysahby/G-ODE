// v15.4 tests: the four bugs found in the v15.2 review, each reproduced first and now refused,
// plus the receipt checks and the admin "cancel selected" action. Same stand-in as shop.test.mjs (real schema.sql + real Edge Function).
import {test,before,after} from "node:test";import assert from "node:assert/strict";
import {setup,client,good,phone,JPG,PNG,WEBP,SAME_JPG,dataUrl} from "../local/helpers.mjs";
let S,C,owner;
before(async()=>{S=await setup("shop_t_v154",{stock:5});C=client(S.url);owner=await C.login("owner@test","pw1")});
after(()=>S.close());
const one=async(q,v)=>(await S.q(q,v)).rows[0];
const qty=async(id,size)=>(await one("select qty from stock where product_id=$1 and size=$2",[id,size])).qty;
const files=async()=>+(await one("select count(*) n from storage.objects where bucket_id='receipts'")).n;
const live=async(id,size)=>+(await one("select count(*) n from order_items i join orders o on o.id=i.order_id where o.status<>'cancelled' and i.product_id=$1 and i.size=$2",[id,size])).n;
const key=()=>Array.from({length:32},()=>"0123456789abcdef"[Math.random()*16|0]).join("");

// ---- bug 1: fake receipts
test("receipts must be real screenshots: a 12-byte 'JPEG', a tiny image or a too-small picture is refused before anything is stored",async()=>{
  const f=await files();
  const fake=Buffer.alloc(20000,7);fake[0]=0xff;fake[1]=0xd8;fake[2]=0xff;fake[3]=0xe0;                 // looks like a JPEG, isn't one
  for(const b of [Buffer.from([0xff,0xd8,0xff,0xe0,0,0,0,0,0,0,0,0]),fake,JPG().subarray(0,3000)]){
    const r=await C.order(good({receipt:dataUrl(b)}));assert.equal(r.status,400,JSON.stringify(r.body));assert.match(r.body.error,/receipt/i);
  }
  assert.equal(await files(),f,"nothing stored for refused receipts");
  // real JPG, PNG and WebP screenshots are fine
  for(const [b,t] of [[JPG(),"jpeg"],[PNG(),"png"],[WEBP(),"webp"]]){
    const r=await C.order(good({receipt:`data:image/${t};base64,`+b.toString("base64"),items:[{id:3,size:"S"}]}));assert.equal(r.status,200,t+" "+JSON.stringify(r.body));
  }
});

test("one receipt image, one live order: the same screenshot can't hold a second order (until the first is cancelled)",async()=>{
  const a=await C.order(good({receipt:dataUrl(SAME_JPG),items:[{id:2,size:"M"}]}));assert.equal(a.status,200,JSON.stringify(a.body));
  const s=await qty(2,"M"),f=await files();
  const b=await C.order(good({receipt:dataUrl(SAME_JPG),items:[{id:2,size:"M"}]}));               // other phone, same picture
  assert.equal(b.status,409);assert.match(b.body.error,/already used/);
  assert.equal(await qty(2,"M"),s,"no stock taken");assert.equal(await files(),f,"second copy removed");
  // the tracking page refuses it too
  const o=good({items:[{id:2,size:"L"}]}),c=await C.order(o);await owner.rpc("admin_set_pay",{ref:c.body.ref,pay_status:"rejected"});
  assert.equal((await C.receipt(c.body.ref,o.phone,SAME_JPG)).status,409);
  // once the first order is cancelled, the picture is free again
  await owner.rpc("admin_set_status",{ref:a.body.ref,status:"cancelled"});
  assert.equal((await C.order(good({receipt:dataUrl(SAME_JPG),items:[{id:2,size:"M"}]}))).status,200);
});

test("the browser can't pass its own receipt fingerprint (it always comes from the order function)",async()=>{
  const r=await C.order(good({receiptHash:"0".repeat(64),items:[{id:3,size:"M"}]}));assert.equal(r.status,200);
  const h=(await one("select receipt_hash h from orders where id=$1",[+r.body.ref.slice(1)-1000])).h;
  assert.match(h,/^[a-f0-9]{64}$/);assert.notEqual(h,"0".repeat(64));
});

test("orders per internet address: default is now 60 per 10 min (was 300)",async()=>{
  assert.equal((await one("select private.cfg('order_rate') v")).v,"60");
});

test("admin can cancel many orders at once (fake burst): pieces back on sale, payment rejected; only admins",async()=>{
  await S.q("update stock set qty=3 where product_id=1 and size='XL'");
  const refs=[];for(let i=0;i<3;i++){const r=await C.order(good({items:[{id:1,size:"XL"}]}));assert.equal(r.status,200);refs.push(r.body.ref)}
  assert.equal(await qty(1,"XL"),0);
  const stranger=await C.login("stranger@test","pw2");assert.equal((await stranger.rpc("admin_cancel_many",{refs})).status,401);
  const r=await owner.rpc("admin_cancel_many",{refs:[...refs,refs[0]]});assert.equal(r.status,200);assert.equal(r.body.cancelled,3);
  assert.equal(await qty(1,"XL"),3);
  const L=(await S.q("select status,pay_status from orders where id = any($1::bigint[])",[`{${refs.map(x=>+x.slice(1)-1000)}}`])).rows;
  assert.ok(L.every(o=>o.status==="cancelled"&&o.pay_status==="rejected"));
  assert.equal((await owner.rpc("admin_cancel_many",{refs})).body.cancelled,0,"already cancelled: nothing to do");
});

// ---- bug 2: reopening a cancelled order
test("reopening a cancelled order is refused when its size sold out meanwhile (never two orders for one piece)",async()=>{
  await S.q("update stock set qty=1 where product_id=3 and size='XL'");
  const a=await C.order(good({items:[{id:3,size:"XL"}]}));assert.equal(a.status,200);
  await owner.rpc("admin_set_status",{ref:a.body.ref,status:"cancelled"});assert.equal(await qty(3,"XL"),1);
  const b=await C.order(good({items:[{id:3,size:"XL"}]}));assert.equal(b.status,200,"someone else buys the freed piece");
  const r=await owner.rpc("admin_set_status",{ref:a.body.ref,status:"new"});
  assert.equal(r.status,409);assert.match(r.body.message,/sold out since it was cancelled/);
  assert.equal(await live(3,"XL"),1);assert.equal(await qty(3,"XL"),0);
  assert.equal((await one("select status from orders where id=$1",[+a.body.ref.slice(1)-1000])).status,"cancelled");
  // with stock added back, reopening works and takes the piece
  await S.q("update stock set qty=1 where product_id=3 and size='XL'");
  assert.equal((await owner.rpc("admin_set_status",{ref:a.body.ref,status:"confirmed"})).status,200);assert.equal(await qty(3,"XL"),0);
});

test("a multi-piece order is reopened all-or-nothing",async()=>{
  await S.q("update stock set qty=1 where product_id in (1,2) and size='S'");
  const a=await C.order(good({items:[{id:1,size:"S"},{id:2,size:"S"}]}));assert.equal(a.status,200);
  await owner.rpc("admin_set_status",{ref:a.body.ref,status:"cancelled"});
  assert.equal((await C.order(good({items:[{id:2,size:"S"}]}))).status,200);              // only the second piece is gone
  assert.equal((await owner.rpc("admin_set_status",{ref:a.body.ref,status:"new"})).status,409);
  assert.equal(await qty(1,"S"),1,"first piece not taken either");
});

// ---- bug 3: a retried checkout
test("the same checkout sent twice (dropped connection) gives back the same order: one order, one piece, one receipt",async()=>{
  await S.q("update stock set qty=2 where product_id=2 and size='XL'");
  const o=good({key:key(),items:[{id:2,size:"XL"}]}),f=await files();
  const a=await C.order(o),b=await C.order({...o,receipt:dataUrl(JPG())});                 // the retry re-reads the file: different bytes are fine
  assert.equal(a.status,200);assert.equal(b.status,200,JSON.stringify(b.body));
  assert.equal(b.body.ref,a.body.ref);assert.equal(b.body.again,true);assert.equal(b.body.pieces.length,1);
  assert.equal(await qty(2,"XL"),1);assert.equal(await files(),f+1,"the retry's copy of the receipt is removed");
  // both at the same moment
  const o2=good({key:key(),items:[{id:2,size:"XL"}]});await S.q("update stock set qty=5 where product_id=2 and size='XL'");
  const [x,y]=await Promise.all([C.order(o2),C.order(o2)]);assert.equal(x.body.ref,y.body.ref);assert.equal(await qty(2,"XL"),4);
  // a new attempt (new code) is a new order; a code from another phone is ignored
  assert.notEqual((await C.order(good({key:key(),items:[{id:2,size:"XL"}]}))).body.ref,a.body.ref);
  assert.notEqual((await C.order(good({key:o.key,items:[{id:2,size:"XL"}]}))).body.ref,a.body.ref);
  // a malformed code is ignored (order still placed normally)
  assert.equal((await C.order(good({key:"<script>",items:[{id:2,size:"XL"}]}))).status,200);
});

test("a refused attempt can be sent again with the same code once fixed (no order was made the first time)",async()=>{
  await S.q("update stock set qty=1 where product_id=1 and size='L'");
  const o=good({key:key(),items:[{id:1,size:"L"}]});
  assert.equal((await C.order({...o,name:"x"})).status,400);
  const r=await C.order(o);assert.equal(r.status,200);assert.equal(r.body.again,undefined);
});

// ---- bug 4: paid on a cancelled order
test("a cancelled order can't be marked Paid (its pieces went back on sale); other payment states still change",async()=>{
  const a=await C.order(good({items:[{id:1,size:"M"}]}));await owner.rpc("admin_set_status",{ref:a.body.ref,status:"cancelled"});
  const r=await owner.rpc("admin_set_pay",{ref:a.body.ref,pay_status:"verified"});
  assert.equal(r.status,409);assert.match(r.body.message,/Reopen it first/);
  assert.equal((await one("select pay_status from orders where id=$1",[+a.body.ref.slice(1)-1000])).pay_status,"review");
  assert.equal((await owner.rpc("admin_set_pay",{ref:a.body.ref,pay_status:"rejected"})).status,200);
  assert.equal((await owner.rpc("admin_set_pay",{ref:"#9999",pay_status:"verified"})).status,404);
});

// ---- smaller: checks before upload
test("bad details are refused before the receipt is uploaded (nothing stored)",async()=>{
  const f=await files();
  for(const bad of [{name:"x"},{phone:"123"},{items:[]},{items:Array(21).fill({id:1,size:"M"})}])assert.equal((await C.order(good(bad))).status,400);
  assert.equal(await files(),f);
});
