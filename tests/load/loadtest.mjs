// v15 launch-day load test, redone for Supabase. Runs against the local Supabase stand-in (same schema.sql, same Edge Function code)
// with the database connection pool capped like Supabase's free plan. Never touches a real project.
//   node load/loadtest.mjs                      all scenarios
//   node load/loadtest.mjs flashSale,visitors   some
// Every request comes from its own made-up address (like real phones on mobile data), unless the scenario says otherwise.
import {setup,good,phone} from "../local/helpers.mjs";
const ONLY=(process.argv[2]||"").split(",").filter(Boolean),POOL=+process.env.POOL||15;
const results=[];let failed=0;
const check=(c,m)=>{results.push((c?"✓ ":"✗ ")+m);console.log((c?"  ✓ ":"  ✗ ")+m);if(!c)failed++};
const pct=(a,p)=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return Math.round(s[Math.min(s.length-1,Math.floor(s.length*p))])};
let ipn=1;const ip=()=>`10.${(ipn>>16)&255}.${(ipn>>8)&255}.${(ipn++)&255}`;
async function timed(fn){const t=performance.now();try{const r=await fn();return{...r,ms:performance.now()-t}}catch(e){return{status:0,error:String(e),ms:performance.now()-t}}}
const j=async r=>({status:r.status,body:await r.json().catch(()=>null)});
function api(url){const H={"Content-Type":"application/json",apikey:"anon-key"};
  return{rpc:(fn,a={},from=ip())=>fetch(`${url}/rest/v1/rpc/${fn}`,{method:"POST",headers:{...H,"x-forwarded-for":from},body:JSON.stringify(a)}).then(j),
    order:(o,from=ip())=>fetch(`${url}/functions/v1/shop/order`,{method:"POST",headers:{...H,"x-forwarded-for":from},body:JSON.stringify(o)}).then(j)}}
// run `n` jobs, at most `c` at a time
async function pool(n,c,job){const out=new Array(n);let i=0;await Promise.all(Array.from({length:Math.min(c,n)},async()=>{while(i<n){const k=i++;out[k]=await job(k)}}));return out}
const one=async(S,q)=>(await S.q(q)).rows[0];

const SCEN={
  // 1,000 people press "place order" in the same second for 100 pieces
  async flashSale(){const S=await setup("load_flash",{pool:POOL,stock:25}),A=api(S.url);
    try{const t=performance.now();
      const rs=await Promise.all(Array.from({length:1000},(_,k)=>timed(()=>A.order(good({items:[{id:1,size:["S","M","L","XL"][k%4]}]})))));
      const ok=rs.filter(r=>r.status===200),so=rs.filter(r=>r.status===409),other=rs.filter(r=>r.status!==200&&r.status!==409);
      console.log(`    1,000 buyers at once: ${ok.length} placed, ${so.length} told sold out, ${other.length} other · ${Math.round(performance.now()-t)} ms total · p95 ${pct(rs.map(r=>r.ms),.95)} ms`);
      check(ok.length===100,"exactly 100 orders for 100 pieces (no overselling)");
      check(other.length===0,"every other buyer gets a clear sold-out answer (no errors)"+(other[0]?" "+JSON.stringify(other[0].body||other[0].error):""));
      const st=await one(S,"select sum(qty)::int q, min(qty)::int m from stock where product_id=1");check(st.q===0&&st.m===0,"stock ends at exactly 0, never below");
      const db=await one(S,"select count(*)::int n,(select count(*)::int from storage.objects where bucket_id='receipts') f,(select sold from products where id=1) s from orders");
      check(db.n===100&&db.f===100&&db.s===100,"100 orders = 100 stored receipts = 100 sold (no stray files, no lost orders)");
      const nos=ok.map(r=>r.body.pieces[0].no);check(new Set(nos).size===100&&Math.max(...nos)===100,"edition numbers 1–100, each used once");
    }finally{await S.close()}},
  // a whole launch day: 5,000 orders, 60 at a time
  async day5000(){const S=await setup("load_day",{pool:POOL,stock:2000}),A=api(S.url);
    try{const t=performance.now(),refs=[];
      const rs=await pool(5000,60,async k=>{const o=good({items:[{id:1+k%3,size:["S","M","L","XL"][k%4]}]});const r=await timed(()=>A.order(o));if(r.status===200)refs.push([r.body.ref,o.phone]);return r});
      const s=(performance.now()-t)/1000,ok=rs.filter(r=>r.status===200).length;
      console.log(`    5,000 orders in ${s.toFixed(1)} s (${Math.round(5000/s)} orders/s) · p50 ${pct(rs.map(r=>r.ms),.5)} ms · p95 ${pct(rs.map(r=>r.ms),.95)} ms`);
      check(ok===5000,`all 5,000 orders placed (${ok})`+(ok<5000?" "+JSON.stringify(rs.find(r=>r.status!==200).body):""));
      const db=await one(S,"select count(*)::int n,(select count(*)::int from order_items) i,(select count(*)::int from storage.objects where bucket_id='receipts') f from orders");
      check(db.n===5000&&db.i===5000&&db.f===5000,"database holds 5,000 orders, 5,000 lines, 5,000 receipts (none lost)");
      const st=await one(S,"select sum(qty)::int q from stock");check(st.q===24000-5000,"stock went down by exactly 5,000");
      const sample=refs.filter((_,k)=>k%50===0),tr=await pool(sample.length,20,k=>A.rpc("track",{ref:sample[k][0],phone:sample[k][1]}));
      check(tr.every(r=>r.status===200&&r.body.ref===sample[tr.indexOf(r)][0]),`every sampled order can be tracked (${sample.length} checked)`);
      const t2=performance.now();await S.q("set role authenticated; select set_config('request.jwt.claims','{\"sub\":\"11111111-1111-1111-1111-111111111111\"}',false); select public.admin_orders(); reset role");
      const am=Math.round(performance.now()-t2);console.log(`    admin order list with 5,000 orders: ${am} ms`);check(am<3000,"admin page still loads fast with 5,000 orders");
      const tg=await one(S,"select count(*)::int n from private.tg_outbox where not done");check(tg.n===5000,"5,000 Telegram alerts queued, none dropped");
    }finally{await S.close()}},
  // 10,000 visitors in one minute (each: product list + 2 page counters), orders and tracking going on at the same time
  async visitors(){const S=await setup("load_visit",{pool:POOL,stock:500}),A=api(S.url);
    try{const lat=[],errs=[];let orders=0,orderErr=0;const t=performance.now();
      const visit=async()=>{const r=await timed(()=>A.rpc("products"));lat.push(r.ms);if(r.status!==200||!Array.isArray(r.body))errs.push(r.status+" "+(r.error||""));
        const e1=await timed(()=>A.rpc("ev",{e:"home"}));const e2=await timed(()=>A.rpc("ev",{e:"product"}));lat.push(e1.ms,e2.ms);if(e1.status!==200||e2.status!==200)errs.push("ev "+e1.status+"/"+e2.status)};
      const arrivals=[];for(let k=0;k<10000;k++){const at=k*6;arrivals.push(new Promise(res=>setTimeout(()=>visit().then(res),at)))}   // one new visitor every 6 ms = 10,000 in 60 s
      const buying=pool(300,20,async k=>{const r=await A.order(good({items:[{id:1+k%3,size:"M"}]}));r.status===200?orders++:orderErr++});
      await Promise.all([...arrivals,buying]);const s=(performance.now()-t)/1000;
      console.log(`    10,000 visitors + 300 orders in ${s.toFixed(1)} s · ${lat.length} requests · p50 ${pct(lat,.5)} ms · p95 ${pct(lat,.95)} ms · p99 ${pct(lat,.99)} ms`);
      check(errs.length===0,`no failed page requests (${errs.length})`+(errs[0]?" e.g. "+errs[0]:""));
      check(pct(lat,.95)<1000,"95% of requests answered in under 1 s");
      check(orders===300&&orderErr===0,`orders during the rush all placed (${orders}/300)`);
      const ev=await one(S,"select coalesce(sum(n),0)::int n from events");check(ev.n===20000,`all 20,000 page counters stored (${ev.n})`);
    }finally{await S.close()}},
  // 2,000 visitors opening the site in the very same instant (a link shared in the class group)
  async spike(){const S=await setup("load_spike",{pool:POOL}),A=api(S.url);
    try{const t=performance.now(),rs=await Promise.all(Array.from({length:2000},()=>timed(()=>A.rpc("products"))));
      const bad=rs.filter(r=>r.status!==200);console.log(`    2,000 at the same instant: ${Math.round(performance.now()-t)} ms total · p95 ${pct(rs.map(r=>r.ms),.95)} ms`);
      check(bad.length===0,`all 2,000 got the product list (${bad.length} failed)`);
    }finally{await S.close()}},
  // everyone on the same campus Wi-Fi (one address): limits are per phone, the shared address still gets 300 orders per 10 min
  async campusWifi(){const S=await setup("load_wifi",{pool:POOL,stock:400}),A=api(S.url);
    try{const R=+(await S.q("select private.cfg('order_rate') v")).rows[0].v;   // v15.4: 60 by default (was 300); follows the setting
      const rs=await pool(R+20,20,()=>A.order(good({items:[{id:2,size:"L"}]}),"41.33.0.1"));
      const ok=rs.filter(r=>r.status===200).length,lim=rs.filter(r=>r.status===429).length;
      check(ok===R&&lim===20,`one shared address: ${R} orders go through, then "try again in a few minutes" (${ok} ok, ${lim} limited)`);
      await S.q("select private.set('order_rate','300')");                     // launch day on campus Wi-Fi: the owner raises it
      const more=await pool(40,20,()=>A.order(good({items:[{id:2,size:"L"}]}),"41.33.0.1"));
      check(more.every(r=>r.status===200),`after raising the limit to 300, the same address can order again (${more.filter(r=>r.status===200).length}/40)`);
      const p=phone();const r=[];for(let k=0;k<4;k++)r.push((await A.order(good({phone:p,items:[{id:3,size:"S"}]}))).status);
      check(r.join()==="200,200,200,429","the same phone: 3 orders a day, the 4th is refused");
      const q=phone(),sim=await Promise.all(Array.from({length:10},()=>A.order(good({phone:q,items:[{id:3,size:"M"}]}))));
      check(sim.filter(r=>r.status===200).length===3,"10 orders from one phone at the same instant: still exactly 3 accepted");
    }finally{await S.close()}},
  // bots and broken requests never create orders, never touch stock, never leave files
  async abuse(){const S=await setup("load_abuse",{pool:POOL,stock:5}),A=api(S.url);
    try{const bad=[{receipt:undefined},{receipt:"data:image/jpeg;base64,"+Buffer.from("GIF89a not jpeg at all, just text").toString("base64")},{w:"i am a bot"},{t:50},{items:[{id:1,size:"M"}],name:"x"},
        {items:"lots"},{items:[{id:"1; drop table orders",size:"M"}]},{phone:"' or 1=1 --"},{items:Array(30).fill({id:1,size:"M"})},{name:"<img src=x onerror=alert(1)>",print:"<b>"}];
      const rs=await pool(bad.length*20,40,k=>A.order(good(bad[k%bad.length])));
      check(rs.every(r=>r.status===400||r.status===429),"all hostile/broken orders refused with a clear message ("+rs.length+")");
      const raw=await Promise.all([fetch(`${S.url}/functions/v1/shop/order`,{method:"POST",headers:{apikey:"anon-key","Content-Type":"application/json"},body:"{not json"}).then(r=>r.status),
        fetch(`${S.url}/functions/v1/shop/order`,{method:"POST",headers:{apikey:"anon-key","Content-Type":"application/json"},body:"[]"}).then(r=>r.status)]);
      check(raw.every(s=>s===400),"garbage bodies refused (400)");
      const db=await one(S,"select count(*)::int n,(select count(*)::int from storage.objects) f,(select sum(qty)::int from stock) q from orders");
      check(db.n===0&&db.f===0&&db.q===60,"no orders, no files left behind, stock untouched");
      let blocked=0;for(let k=0;k<110;k++){const r=await A.rpc("track",{ref:"#"+(2000+k),phone:"01000000001"},"6.6.6.6");if(/Too many/.test(r.body?.error||""))blocked++}
      check(blocked>=9,"order-number guessing from one address is stopped after 100 tries");
    }finally{await S.close()}},
};
const names=Object.keys(SCEN).filter(n=>!ONLY.length||ONLY.includes(n));
console.log(`Load test · database pool ${POOL} connections (like Supabase free) · ${names.join(", ")}`);
for(const n of names){console.log("\n"+n);const t=performance.now();try{await SCEN[n]()}catch(e){check(false,n+" crashed: "+(e.stack||e))}console.log(`    (${((performance.now()-t)/1000).toFixed(1)} s)`)}
console.log(`\n${results.length-failed} of ${results.length} checks passed`);process.exit(failed?1:0);
