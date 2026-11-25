import {useEffect,useState} from "react";
import {money} from "../data";import {SITE} from "../content";import {uploadReceipt,ev} from "../api";
const when=iso=>iso?new Date(iso).toLocaleString([],{weekday:"short",hour:"2-digit",minute:"2-digit"}):"";
// phone screenshots are big: shrink to max 1600px JPEG before sending (the server accepts up to 8 MB)
export async function shrink(f){if(f.size<=1e6)return f;
  try{const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);
    const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.85));return b&&b.size<f.size?b:f}catch{return f}}
export function Copy({text,label}){const [ok,setOk]=useState(false);
  return <button type="button" className="link" aria-label={"Copy "+label} onClick={()=>{navigator.clipboard?.writeText(text).then(()=>{setOk(true);setTimeout(()=>setOk(false),2000)}).catch(()=>{})}}>{ok?"Copied":"Copy"}</button>}
// InstaPay payment block: used on the order confirmation and on the tracking page
export default function PayPanel({orderRef,total,phone,status,holdUntil,onStatus}){
  const IP=SITE.instapay||{},[st,setSt]=useState(status),[file,setFile]=useState(null),[pref,setPref]=useState(""),[err,setErr]=useState(""),[busy,setBusy]=useState(false),[again,setAgain]=useState(false);
  useEffect(()=>setSt(status),[status]);
  async function send(e){
    e.preventDefault();if(!file){setErr("Choose the screenshot of your receipt.");return}
    setBusy(true);setErr("");
    try{const f=await shrink(file);if(f.size>8e6)throw new Error("That image is too large (max 8 MB).");
      await uploadReceipt({ref:orderRef,phone,file:f,payRef:pref});ev("receipt");setSt("review");setAgain(false);setFile(null);setPref("");onStatus&&onStatus("review")}
    catch(x){setErr(x.message==="Failed to fetch"?"Could not reach the store. Please try again.":x.message)}
    finally{setBusy(false)}
  }
  if(st==="verified")return <div className="ipay"><div className="caps ipay-h"><span>InstaPay</span><span>Paid</span></div><p className="serif ipay-big">Payment confirmed.</p><p className="ipay-m">Thank you — your transfer was received.</p></div>;
  if(st==="review"&&!again)return <div className="ipay"><div className="caps ipay-h"><span>InstaPay</span><span>Under review</span></div>
    <p className="serif ipay-big">Receipt received.</p><p className="ipay-m">We are checking your transfer. We confirm by message, and this page updates by itself.</p>
    <button type="button" className="link" onClick={()=>setAgain(true)}>Upload a different receipt</button></div>;
  // v13: one column in the order a buyer needs it: amount + how long it is held, where to send it, the reason, (QR), upload, ONE main button
  return <div className="ipay">
    <div className="caps ipay-h"><span>InstaPay</span><span>{st==="rejected"?"Please upload again":"Awaiting transfer"}</span></div>
    {st==="rejected"&&<p className="ferr" role="alert">We could not match that receipt to your transfer. Please check it and upload it again, or contact us.</p>}
    <div className="ipay-amt"><span className="caps">Amount to send</span><span className="serif">{money(total)}</span></div>
    {holdUntil&&<p className="paynote hold">Reserved for you until <b>{when(holdUntil)}</b>. Unpaid orders are released after that.</p>}
    <dl className="ipay-rows">
      <div><dt className="caps">1 · Send to this InstaPay address</dt><dd><span className="ipay-v">{IP.address}</span><Copy text={IP.address} label="address"/></dd>{IP.name&&<dd className="ipay-sub">Account name: {IP.name}</dd>}</div>
      <div><dt className="caps">2 · Reason for the transfer: your phone number</dt><dd><span className="ipay-v">{phone||orderRef}</span><Copy text={phone||orderRef} label="reason"/></dd></div>
    </dl>
    {IP.qr&&<img className="ipay-qr" src={IP.qr} alt="InstaPay QR code" width="168" height="168"/>}
    {IP.link&&<a className="link caps ipay-open" href={IP.link} target="_blank" rel="noreferrer">Open InstaPay ↗</a>}
    <form className="ipay-f" onSubmit={send}>
      <div className="caps ipay-step">3 · Upload the receipt</div>
      <label className="ipay-drop"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{setFile(e.target.files[0]||null);setErr("")}}/><span>{file?file.name:"Choose receipt screenshot"}</span></label>
      <label className="fl">Transfer reference (optional)<input className="fi" value={pref} maxLength={60} onChange={e=>setPref(e.target.value)} autoComplete="off"/></label>
      <div role="alert" className="ferr">{err}</div>
      <button className="btn caps main" type="submit" disabled={busy}>{busy?"Sending…":"Send receipt"}</button>
      {again&&<button type="button" className="link" onClick={()=>{setAgain(false);setErr("")}}>Cancel</button>}
    </form>
  </div>;
}
