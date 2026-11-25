// LOCAL TESTS ONLY: serves frontend/dist the way Cloudflare Pages does (pretty URLs: /admin -> admin.html,
// SPA fallback to index.html, headers from dist/_headers incl. the Content-Security-Policy).
import http from "node:http";import fs from "node:fs";import path from "node:path";import {fileURLToPath,pathToFileURL} from "node:url";
const HERE=path.dirname(fileURLToPath(import.meta.url));
const T={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".jpg":"image/jpeg",".png":"image/png",".mp4":"video/mp4",".webmanifest":"application/manifest+json",".txt":"text/plain",".woff2":"font/woff2",".woff":"font/woff",".svg":"image/svg+xml"};
// extra: the local Supabase stand-in address, added next to https://*.supabase.co in the CSP (the live site only talks to *.supabase.co)
export function startPages({port=8788,dist=path.resolve(HERE,"../../frontend/dist"),extra="http://127.0.0.1:54321"}={}){
  const rules=[];let cur=null;
  for(const l of fs.readFileSync(path.join(dist,"_headers"),"utf8").split("\n")){if(!l.trim()||l.startsWith("#"))continue;
    if(!/^\s/.test(l)){cur={pat:new RegExp("^"+l.trim().replace(/\*/g,".*")+"$"),h:{}};rules.push(cur)}else{const i=l.indexOf(":");cur.h[l.slice(0,i).trim()]=l.slice(i+1).trim().replaceAll("https://*.supabase.co","https://*.supabase.co "+extra)}}
  const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,"http://x").pathname);
    let f=path.join(dist,u);if(!f.startsWith(dist))return r.writeHead(400).end();
    if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
    if(!fs.existsSync(f)&&fs.existsSync(f+".html"))f=f+".html";
    if(!fs.existsSync(f))f=path.join(dist,"index.html");
    const h={"Content-Type":T[path.extname(f)]||"application/octet-stream"};for(const x of rules)if(x.pat.test(u))Object.assign(h,x.h);
    r.writeHead(200,h);fs.createReadStream(f).pipe(r)});
  return new Promise(ok=>srv.listen(port,"127.0.0.1",()=>ok({url:`http://127.0.0.1:${port}`,close:()=>new Promise(c=>srv.close(c))})));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const p=await startPages({port:+process.env.PORT||8788});console.log("pages on",p.url)}
