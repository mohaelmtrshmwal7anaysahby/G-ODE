import {useEffect,useRef,useState} from "react";import {useSearchParams} from "react-router-dom";
import PayPanel from "../components/PayPanel";import {trackOrder} from "../api";import {money} from "../data";import {SITE} from "../content";
const STEPS=[["new","Received","We have your order."],["confirmed","Confirmed","Your order is confirmed and in production."],["ready","Ready for pickup","Come and collect it — we will message you the details."],["delivered","Collected","Enjoy it."]];
export default function Track(){
  const [q]=useSearchParams(),last=(()=>{try{return JSON.parse(localStorage.lastOrder||"null")}catch{return null}})(),ref0=q.get("ref")||last?.ref||"",ph0=last&&(!q.get("ref")||q.get("ref")===last.ref)?last.p:"",[o,setO]=useState(null),[err,setErr]=useState(""),[busy,setBusy]=useState(false),[upd,setUpd]=useState(null),who=useRef(null);
  useEffect(()=>{document.title=`Track your order — ${SITE.brand}`;scrollTo(0,0);return()=>{document.title=SITE.title}},[]);
  async function load(silent){
    if(!who.current)return;
    try{setO(await trackOrder(who.current.r,who.current.p));setUpd(new Date());setErr("")}
    catch(x){if(!silent)throw x}
  }
  async function go(e){
    e.preventDefault();const f=e.target;who.current={r:f.r.value,p:f.p.value};setBusy(true);setErr("");setO(null);
    try{await load(false)}
    catch(x){setErr(x.message==="Failed to fetch"?"Could not reach the store. Please try again.":x.message)}
    finally{setBusy(false)}
  }
  useEffect(()=>{if(ref0&&ph0){who.current={r:ref0,p:ph0};setBusy(true);load(false).catch(x=>setErr(x.message==="Failed to fetch"?"Could not reach the store. Please try again.":x.message)).finally(()=>setBusy(false))}},[]);
  // keep the status live: every 15s while the tab is visible, and whenever the tab is focused again
  useEffect(()=>{
    if(!o)return;
    const tick=()=>{if(!document.hidden)load(true)},t=setInterval(tick,15000);
    document.addEventListener("visibilitychange",tick);
    return()=>{clearInterval(t);document.removeEventListener("visibilitychange",tick)};
  },[!!o]);
  const at=o?STEPS.findIndex(s=>s[0]===o.status):-1;
  return <section className="track">
    <h1 className="serif" style={{fontWeight:300,fontSize:"clamp(36px,6vw,64px)",margin:0}}>Track your order</h1>
    <form onSubmit={go}>
      <label>Order number<input name="r" required defaultValue={ref0} placeholder="#1001" autoComplete="off"/></label>
      <label>Phone number used for the order<input name="p" type="tel" inputMode="tel" required autoComplete="tel" defaultValue={ph0}/></label>
      <div role="alert" style={{color:"#a33",fontSize:13}}>{err}</div>
      <button className="btn caps" type="submit" disabled={busy}>{busy?"Checking…":"Track order"}</button>
    </form>
    {o&&<div className="res" aria-live="polite">
      <div className="row caps" style={{display:"flex",justifyContent:"space-between"}}><span>{o.ref}</span><span>{money(o.total)}</span></div>
      <p style={{color:"var(--mute)",margin:"8px 0 20px"}}>{o.items.map(i=>`${i.name} (${i.size})`).join(" · ")}</p>
      {o.status!=="cancelled"&&<div className="serif" style={{fontSize:30,fontWeight:300,margin:"0 0 18px"}}>{STEPS[at]?.[1]}</div>}
      {o.status==="cancelled"?<p className="serif" style={{fontSize:26,fontWeight:300,margin:0}}>This order was cancelled.</p>
      :<ol className="steps">{STEPS.map(([k,t,d],i)=><li key={k} className={i<at?"done":i===at?"now":""}><i/><div><div className="caps">{t}</div>{i===at&&<p>{d}</p>}</div></li>)}</ol>}
      {o.pay==="instapay"&&o.status!=="cancelled"&&<div className="trackpay"><PayPanel orderRef={o.ref} total={o.total} phone={who.current?.p||""} status={o.payStatus} holdUntil={o.holdUntil} onStatus={()=>load(true)}/></div>}
      <div className="caps" style={{display:"flex",justifyContent:"space-between",marginTop:8,fontSize:11,color:"var(--mute)"}}>
        <span>Updated {upd&&upd.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span>
        <button type="button" onClick={()=>load(true)} style={{background:"none",border:0,padding:0,font:"inherit",letterSpacing:"inherit",textTransform:"inherit",color:"var(--ink)",textDecoration:"underline",cursor:"pointer"}}>Refresh</button></div>
    </div>}
  </section>;
}
