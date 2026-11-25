// LOCAL TESTS ONLY: a small stand-in for the Supabase services the shop uses, on top of a plain Postgres
// that has tests/local/supabase-stubs.sql + supabase/schema.sql loaded.
//   /rest/v1/rpc/<fn>      like PostgREST: role from the key, JWT claims + request headers set per call, PTnnn errors -> HTTP nnn
//   /auth/v1/token         password login for users in auth.users (test passwords stored in plain text)
//   /storage/v1/...        upload / delete / sign / public read; rows go into storage.objects AS the caller, so the real RLS policies apply
//   /functions/v1/shop/*   the real Edge Function file (supabase/functions/shop/index.ts)
// Keys: anon = "anon-key", service = "service-key", a logged-in user = "user:<uuid>".
import http from "node:http";import fs from "node:fs";import path from "node:path";import crypto from "node:crypto";import pg from "pg";
import {fileURLToPath,pathToFileURL} from "node:url";
const HERE=path.dirname(fileURLToPath(import.meta.url));

export async function startEmulator({port=54321,db=process.env.PGDATABASE||"shop",pool=+process.env.POOL||15,files=path.join(HERE,".storage-"+port),latencyMs=0}={}){
  const P=new pg.Pool({host:"localhost",port:54322,user:"postgres",database:db,max:pool});
  fs.mkdirSync(files,{recursive:true});
  const fnArgs=new Map();
  async function args(fn){if(fnArgs.has(fn))return fnArgs.get(fn);
    const r=await P.query("select proargnames from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and proname=$1",[fn]);
    const a=r.rows[0]?.proargnames||(r.rows[0]?[]:null);fnArgs.set(fn,a);return a}
  const ANON="anon-key",SERVICE="service-key";
  function who(h){const key=h["apikey"]||"",b=(h["authorization"]||"").replace(/^Bearer /,"");
    if(b.startsWith("user:"))return{role:"authenticated",claims:{role:"authenticated",sub:b.slice(5)}};
    if(key===SERVICE)return{role:"service_role",claims:{role:"service_role"}};
    if(key===ANON)return{role:"anon",claims:{role:"anon"}};return null}
  async function asRole(w,headers,fn){const c=await P.connect();
    try{await c.query("begin");await c.query(`set local role ${w.role}`);
      await c.query("select set_config('request.jwt.claims',$1,true),set_config('request.headers',$2,true)",[JSON.stringify(w.claims),JSON.stringify(headers)]);
      const r=await fn(c);await c.query("commit");return r}
    catch(e){await c.query("rollback").catch(()=>{});throw e}finally{c.release()}}
  const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,POST,DELETE,OPTIONS"};
  const send=(res,st,body,type="application/json")=>{res.writeHead(st,{...CORS,"Content-Type":type});res.end(type==="application/json"?JSON.stringify(body):body)};
  const read=req=>new Promise((ok,no)=>{const ch=[];let n=0;req.on("data",d=>{n+=d.length;if(n>20e6){no(Object.assign(Error("too big"),{st:413}));req.destroy()}else ch.push(d)});req.on("end",()=>ok(Buffer.concat(ch)));req.on("error",no)});
  const pgErr=(res,e)=>{const m=/^PT(\d{3})$/.exec(e.code||"");const st=m?+m[1]:e.code==="42501"?401:e.code==="P0001"?400:e.code==="40P01"?409:e.code?.startsWith("23")?409:500;
    if(st===500)console.error("emulator:",e.code,e.message);send(res,st,{code:e.code,message:e.message})};
  const shopMod=await import(pathToFileURL(path.resolve(HERE,"../../supabase/functions/shop/index.ts")).href);
  const shop=shopMod.makeShop(k=>({SUPABASE_URL:`http://127.0.0.1:${port}`,SUPABASE_SERVICE_ROLE_KEY:SERVICE})[k]);
  const lag=()=>latencyMs?new Promise(r=>setTimeout(r,latencyMs)):null;

  const srv=http.createServer(async(req,res)=>{try{
    if(req.method==="OPTIONS")return send(res,204,"","text/plain");
    const u=new URL(req.url,"http://x"),h=req.headers,w=who(h);await lag();
    let m;
    if((m=/^\/rest\/v1\/rpc\/([a-z_]+)$/.exec(u.pathname))&&req.method==="POST"){
      if(!w)return send(res,401,{message:"No API key found in request"});
      const a=await args(m[1]);if(!a)return send(res,404,{code:"PGRST202",message:"Could not find the function"});
      const body=JSON.parse((await read(req)).toString()||"{}"),names=Object.keys(body).filter(k=>a.includes(k));
      const sql=`select public.${m[1]}(${names.map((k,i)=>`${k} => $${i+1}`).join(",")}) as r`;
      const vals=names.map(k=>body[k]!==null&&typeof body[k]==="object"?JSON.stringify(body[k]):body[k]);
      const fwd={"x-forwarded-for":h["x-forwarded-for"]||req.socket.remoteAddress};
      try{const r=await asRole(w,fwd,c=>c.query(sql,vals));const v=r.rows[0].r;return send(res,200,v===undefined?null:v)}catch(e){return pgErr(res,e)}}
    if(u.pathname==="/auth/v1/token"&&req.method==="POST"){
      const b=JSON.parse((await read(req)).toString()||"{}");const r=await P.query("select id from auth.users where email=$1 and pw=$2",[String(b.email||"").toLowerCase(),String(b.password||"")]);
      if(!r.rows[0])return send(res,400,{error:"invalid_grant",error_description:"Invalid login credentials"});
      return send(res,200,{access_token:"user:"+r.rows[0].id,token_type:"bearer",expires_in:3600,refresh_token:"r:"+r.rows[0].id,user:{id:r.rows[0].id,email:b.email}})}
    if(u.pathname==="/auth/v1/token"&&u.searchParams.get("grant_type")==="refresh_token")return send(res,400,{error:"no"});
    // storage
    if((m=/^\/storage\/v1\/object\/sign\/([a-z]+)\/(.+)$/.exec(u.pathname))&&req.method==="POST"){
      if(!w)return send(res,401,{message:"no key"});
      const ok=await asRole(w,{},c=>c.query("select 1 from storage.objects where bucket_id=$1 and name=$2",[m[1],m[2]])).then(r=>r.rowCount===1).catch(()=>false);
      if(!ok)return send(res,400,{statusCode:"404",error:"not_found",message:"Object not found"});
      const t=crypto.createHmac("sha256","x").update(m[1]+"/"+m[2]).digest("hex");return send(res,200,{signedURL:`/object/sign/${m[1]}/${m[2]}?token=${t}`})}
    if((m=/^\/storage\/v1\/object\/sign\/([a-z]+)\/(.+)$/.exec(u.pathname))&&req.method==="GET"){
      if(u.searchParams.get("token")!==crypto.createHmac("sha256","x").update(m[1]+"/"+m[2]).digest("hex"))return send(res,400,{message:"bad token"});
      const f=path.join(files,m[1],path.basename(m[2]));if(!fs.existsSync(f))return send(res,404,{message:"nf"});
      const t=(await P.query("select metadata->>'mimetype' t from storage.objects where bucket_id=$1 and name=$2",[m[1],m[2]])).rows[0]?.t||"application/octet-stream";
      return send(res,200,fs.readFileSync(f),t)}
    if((m=/^\/storage\/v1\/object\/public\/([a-z]+)\/(.+)$/.exec(u.pathname))&&req.method==="GET"){
      const b=(await P.query("select public from storage.buckets where id=$1",[m[1]])).rows[0];if(!b?.public)return send(res,400,{message:"Bucket not found"});
      const f=path.join(files,m[1],path.basename(m[2]));if(!fs.existsSync(f))return send(res,404,{message:"nf"});
      const t=(await P.query("select metadata->>'mimetype' t from storage.objects where bucket_id=$1 and name=$2",[m[1],m[2]])).rows[0]?.t;
      return send(res,200,fs.readFileSync(f),t||"image/jpeg")}
    if((m=/^\/storage\/v1\/object\/([a-z]+)\/(.+)$/.exec(u.pathname))&&req.method==="POST"){
      if(!w)return send(res,401,{message:"no key"});
      const body=await read(req),type=(h["content-type"]||"").split(";")[0];
      const b=(await P.query("select * from storage.buckets where id=$1",[m[1]])).rows[0];if(!b)return send(res,400,{message:"Bucket not found"});
      if(b.file_size_limit&&body.length>b.file_size_limit)return send(res,413,{statusCode:"413",error:"Payload too large",message:"The object exceeded the maximum allowed size"});
      if(b.allowed_mime_types&&!b.allowed_mime_types.includes(type))return send(res,415,{statusCode:"415",error:"invalid_mime_type",message:"mime type not supported"});
      try{await asRole(w,{},c=>c.query("insert into storage.objects(bucket_id,name,metadata,owner) values($1,$2,$3,$4)",[m[1],m[2],JSON.stringify({size:body.length,mimetype:type}),w.claims.sub||null]))}
      catch(e){return send(res,e.code==="23505"?409:403,{statusCode:e.code==="23505"?"409":"403",error:e.code==="23505"?"Duplicate":"Unauthorized",message:e.message})}
      fs.mkdirSync(path.join(files,m[1]),{recursive:true});fs.writeFileSync(path.join(files,m[1],path.basename(m[2])),body);
      return send(res,200,{Key:`${m[1]}/${m[2]}`})}
    if((m=/^\/storage\/v1\/object\/([a-z]+)$/.exec(u.pathname))&&req.method==="DELETE"){
      if(w?.role!=="service_role")return send(res,403,{message:"only service in tests"});
      const {prefixes=[]}=JSON.parse((await read(req)).toString()||"{}");
      for(const n of prefixes){await P.query("delete from storage.objects where bucket_id=$1 and name=$2",[m[1],n]);fs.rmSync(path.join(files,m[1],path.basename(n)),{force:true})}
      return send(res,200,prefixes.map(n=>({name:n})))}
    if(u.pathname.startsWith("/functions/v1/shop")){
      const body=req.method==="POST"?await read(req):undefined;
      const hdr=new Headers();for(const [k,v] of Object.entries(h))if(typeof v==="string")hdr.set(k,v);if(!hdr.get("x-forwarded-for"))hdr.set("x-forwarded-for",req.socket.remoteAddress);
      const r=await shop(new Request("http://127.0.0.1"+req.url,{method:req.method,headers:hdr,body}));
      const out=Buffer.from(await r.arrayBuffer());res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(out)}
    send(res,404,{message:"not found"})}
  catch(e){if(!res.headersSent)send(res,e.st||500,{message:String(e.message||e)})}});
  srv.keepAliveTimeout=65e3;srv.maxConnections=100000;
  await new Promise(r=>srv.listen(port,"127.0.0.1",r));
  return{url:`http://127.0.0.1:${port}`,pool:P,files,close:async()=>{srv.closeAllConnections?.();await new Promise(r=>srv.close(r));await P.end()}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const e=await startEmulator({port:+process.env.PORT||54321});console.log("emulator on",e.url)}
