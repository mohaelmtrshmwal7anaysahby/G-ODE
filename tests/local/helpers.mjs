// Test helpers: a fresh database per test file (copied from a template that has the stubs + the REAL schema.sql),
// the emulator in front of it, and small clients that talk to it exactly like the website and the admin page do.
import {execFileSync} from "node:child_process";import fs from "node:fs";import path from "node:path";import {fileURLToPath} from "node:url";import pg from "pg";
import {startEmulator} from "./emulator.mjs";
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,"../..");
const psql=(db,args)=>execFileSync("psql",["-h","localhost","-p","54322","-U","postgres","-v","ON_ERROR_STOP=1","-q","-d",db,...args],{stdio:["ignore","pipe","pipe"]}).toString();
export function schemaLocal(){const f=path.join(HERE,".schema-local.sql");fs.writeFileSync(f,fs.readFileSync(path.join(ROOT,"supabase/schema.sql"),"utf8").split("\n").filter(l=>!l.includes("@supabase-only")).join("\n"));return f}
export function freshDb(name){
  psql("postgres",["-c",`drop database if exists ${name} with (force)`,"-c",`create database ${name}`]);
  psql(name,["-f",path.join(HERE,"supabase-stubs.sql")]);psql(name,["-f",schemaLocal()]);return name}
export const sql=(db,q)=>psql(db,["-tAc",q]).trim();
let port=55000+Math.floor(Math.random()*4000);
export async function setup(name,{pool,price=1000,stock=20,latencyMs}={}){
  const db=freshDb(name),emu=await startEmulator({port:port++,db,pool,latencyMs});
  const q=(s,v)=>emu.pool.query(s,v);
  await q("update products set price=$1",[price]);await q("update stock set qty=$1",[stock]);
  await q("insert into auth.users(id,email,pw) values('11111111-1111-1111-1111-111111111111','owner@test','pw1'),('22222222-2222-2222-2222-222222222222','stranger@test','pw2')");
  await q("insert into private.admins(user_id) values('11111111-1111-1111-1111-111111111111')");
  return{db,emu,q,url:emu.url,close:()=>emu.close()};
}
// v15.4: receipts must be real screenshots (≥10 KB, ≥200 px) and the same image can't hold two live orders,
// so every call returns a real picture with a few random bytes after its end (a different file, the same picture)
const FX=n=>fs.readFileSync(path.join(HERE,"fixtures",n)),tail=()=>Buffer.from(Array.from({length:16},()=>Math.random()*256|0));
export const JPG=()=>Buffer.concat([FX("receipt.jpg"),tail()]);
export const PNG=()=>Buffer.concat([FX("receipt.png"),tail()]);
export const WEBP=()=>FX("receipt.webp");
export const SAME_JPG=FX("receipt.jpg");
export const dataUrl=b=>"data:image/jpeg;base64,"+b.toString("base64");
let ph=0;export const phone=()=>"010"+String(10000000+(ph++*7919)%89999999).padStart(8,"0");
export function client(url){
  const H={"Content-Type":"application/json",apikey:"anon-key"};
  const j=async r=>({status:r.status,body:await r.json().catch(()=>null)});
  return{
    rpc:(fn,args={})=>fetch(`${url}/rest/v1/rpc/${fn}`,{method:"POST",headers:H,body:JSON.stringify(args)}).then(j),
    order:(o)=>fetch(`${url}/functions/v1/shop/order`,{method:"POST",headers:H,body:JSON.stringify(o)}).then(j),
    receipt:(ref,phone,buf,type="image/jpeg",payRef="")=>fetch(`${url}/functions/v1/shop/receipt`,{method:"POST",headers:{apikey:"anon-key","Content-Type":type,"X-Order-Ref":encodeURIComponent(ref),"X-Phone":encodeURIComponent(phone),"X-Pay-Ref":encodeURIComponent(payRef)},body:buf}).then(j),
    login:async(email,password)=>{const r=await fetch(`${url}/auth/v1/token?grant_type=password`,{method:"POST",headers:H,body:JSON.stringify({email,password})});const d=await r.json();
      const A={...H,Authorization:"Bearer "+d.access_token};
      return{ok:r.ok,rpc:(fn,args={})=>fetch(`${url}/rest/v1/rpc/${fn}`,{method:"POST",headers:A,body:JSON.stringify(args)}).then(j),
        upload:(name,buf,type="image/jpeg")=>fetch(`${url}/storage/v1/object/media/${name}`,{method:"POST",headers:{apikey:"anon-key",Authorization:A.Authorization,"Content-Type":type},body:buf}).then(j),
        sign:(name)=>fetch(`${url}/storage/v1/object/sign/receipts/${name}`,{method:"POST",headers:A,body:JSON.stringify({expiresIn:600})}).then(j)}}
  }}
export const good=(o={})=>({name:"Mona Ahmed",phone:phone(),year:"Senior",note:"",print:"",pay:"instapay",roll:false,receipt:dataUrl(JPG()),payRef:"",items:[{id:1,size:"M"}],w:"",t:5000,...o});
