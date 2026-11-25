// v15: the shop talks to Supabase directly (no server of our own).
//   reads (products, tracking, roll, counters) -> database functions over Supabase's REST API with the public key
//   order + receipt -> the "shop" Edge Function (checks the receipt, stores it privately, then places the order in one step)
// The two values come from the build settings on Cloudflare Pages (VITE_SUPABASE_URL, VITE_SUPABASE_KEY); see GUIDE.
const BASE=(import.meta.env.VITE_SUPABASE_URL||"").replace(/\/$/,""),KEY=import.meta.env.VITE_SUPABASE_KEY||"";
const H={apikey:KEY,...(KEY.startsWith("eyJ")?{Authorization:"Bearer "+KEY}:{})};
const OFFLINE="We couldn't reach the shop. Check your connection and try again.";
async function call(url,opt){let r;try{r=await fetch(url,opt)}catch{throw new Error(OFFLINE)}
  const d=await r.json().catch(()=>({}));if(!r.ok||(d&&d.error))throw new Error((d&&(d.error||(/^PT\d{3}$/.test(d.code||"")&&d.message)))||"Something went wrong");return d}
const rpc=(fn,args={},extra={})=>call(`${BASE}/rest/v1/rpc/${fn}`,{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify(args),...extra});
export const trackOrder=(ref,phone)=>rpc("track",{ref:String(ref??""),phone:String(phone??"")});
export const getProducts=()=>rpc("products");
export const getConfig=()=>rpc("shop_config").catch(()=>({}));
// the receipt travels with the order: no order exists without it
export const placeOrder=body=>call(`${BASE}/functions/v1/shop/order`,{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify(body)});
// InstaPay receipt for an existing order (tracking page): raw image body, order number + phone (+ optional transfer reference) in headers
export const uploadReceipt=({ref,phone,file,payRef})=>call(`${BASE}/functions/v1/shop/receipt`,{method:"POST",headers:{...H,"Content-Type":file.type,"X-Order-Ref":encodeURIComponent(ref),"X-Phone":encodeURIComponent(phone),"X-Pay-Ref":encodeURIComponent(payRef||"")},body:file});
// v13: anonymous funnel counters (no cookies, nothing personal). Never blocks or breaks the page.
export function ev(e){try{fetch(`${BASE}/rest/v1/rpc/ev`,{method:"POST",keepalive:true,headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({e})}).catch(()=>{})}catch{}}
export const getRoll=()=>rpc("roll").then(r=>Array.isArray(r)?r:[]).catch(()=>[]);
