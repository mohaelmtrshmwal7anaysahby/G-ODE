import {useEffect,useRef,useState} from "react";import {Link} from "react-router-dom";
import PayPanel,{Copy,shrink} from "./PayPanel";import {useStore} from "../store";import {src,money,IMG} from "../data";import {placeOrder,ev} from "../api";import {SITE} from "../content";import {Thread,Seal} from "./Lux";
// v15.4: one code per checkout attempt, sent with the order: if the connection drops and the buyer presses again, the shop returns the same order
const newKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
const EGP=/^(\+?20|0)?1[0125]\d{8}$/,norm=v=>v.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s-]/g,"");
// v14: the steps are sewn by a gold thread (components/Lux.jsx)
const Prog=Thread;
// v13: one timeline for what happens next (replaces the two numbered lists), with the pickup date when it is set
export function Steps(){const N=SITE.next||[],pk=SITE.pickup||{},last=`${N[2]||"Pickup on campus"}: ${pk.date?pk.date+(pk.place?", "+pk.place:""):"date announced by message"}`;
  const L=[N[0],N[1],last].filter(Boolean);
  return <div className="steps"><div className="caps steps-h">What happens next</div><ol>{L.map((t,i)=><li key={i}><span className="n serif">{i+1}</span><div>{t}</div></li>)}</ol></div>}
export default function Bag(){
  const s=useStore(),d=useRef(),t0=useRef(Date.now()),[ref,setRef]=useState(""),[copied,setCopied]=useState(false),[err,setErr]=useState(""),[perr,setPerr]=useState(""),[busy,setBusy]=useState(false),[info,setInfo]=useState(null),[conf,setConf]=useState(null),[det,setDet]=useState(null),[file,setFile]=useState(null),[pref,setPref]=useState("");
  const pad=n=>String(n).padStart(3,"0"),P=SITE.personalise?.on;
  const saved=useRef((()=>{try{return JSON.parse(localStorage.cust||"{}")}catch{return{}}})()),okey=useRef(""),[checking,setChecking]=useState(false);
  useEffect(()=>{const e=d.current;if(s.bagOpen&&!e.open)e.showModal();if(!s.bagOpen&&e.open)e.close()},[s.bagOpen]);
  useEffect(()=>{if(s.step==="form"){t0.current=Date.now();setErr("");setPerr("");ev("details")}},[s.step]);
  const drop=SITE.drops.find(d=>d.slug===s.items[0]?.drop)||SITE.drops[0],shopTo="/collection";
  // "Complete your look": other pieces of the same drop that are in stock and not in the bag yet
  const inBag=new Set(s.items.map(i=>i.id)),look=s.products.filter(p=>(p.drop||SITE.drops[0].slug)===drop.slug&&!inBag.has(p.id)&&p.stock>0&&p.price>0).slice(0,2);
  const head=t=><div className="head"><span className="caps">{t}</span><button type="button" className="x" aria-label="Close" onClick={s.closeBag}>×</button></div>;
  // step 2: the details are checked and kept; nothing is ordered yet.
  // v15.4: stock is checked again right before the payment step, so nobody sends a transfer for a size that has just sold out
  async function next(e){
    e.preventDefault();const f=e.target;
    if(!EGP.test(norm(f.p.value))){setPerr("Enter a valid Egyptian mobile number");return}
    const v={n:f.n.value,p:f.p.value,y:f.y.value,m:f.m.value,pr:P?(f.pr?.value||"").trim():"",roll:!!f.roll?.checked,w:f.w.value};
    saved.current={...saved.current,...v};setDet(v);setErr("");
    setChecking(true);const L=await s.reload();setChecking(false);
    const short=L&&s.items.find(i=>{const p=L.find(x=>x.id===i.id);return !p||(p.sizes?.[i.size]??0)<i.qty});
    if(short){s.setStep("bag");return}   // the bag shows what changed ("No longer available" / "Maximum available")
    okey.current=newKey();s.setStep("pay");ev("pay");
  }
  // step 3: the order is placed only together with the InstaPay receipt (no order exists without one)
  async function submit(e){
    e.preventDefault();if(!det){s.setStep("form");return}
    if(!file){setErr("Choose the screenshot of your InstaPay receipt.");return}
    setBusy(true);setErr("");
    try{const f=await shrink(file);if(f.size>8e6)throw new Error("That image is too large (max 8 MB).");
      const receipt=await new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok(rd.result);rd.onerror=()=>no(new Error("Could not read that image. Please choose it again."));rd.readAsDataURL(f)});
      if(!okey.current)okey.current=newKey();
      const r=await placeOrder({name:det.n,phone:det.p,year:det.y,note:det.m,print:det.pr,pay:"instapay",roll:det.roll,receipt,payRef:pref,w:det.w,t:Date.now()-t0.current,key:okey.current,
        items:s.items.flatMap(i=>Array.from({length:i.qty},()=>({id:i.id,size:i.size})))});
      try{localStorage.cust=JSON.stringify({n:det.n,p:det.p,y:det.y});localStorage.lastOrder=JSON.stringify({ref:r.ref,p:det.p})}catch{}
      ev("order");ev("receipt");setRef(r.ref);setConf({drop,pieces:r.pieces||[],print:det.pr});setInfo({total:r.total,pay:r.pay,phone:det.p});setFile(null);setPref("");okey.current="";s.clear();s.setStep("done");s.reload()}
    catch(x){setErr(x.message==="Failed to fetch"?"Could not reach the store. Please try again.":x.message);s.reload()}
    finally{setBusy(false)}
  }
  const IP=SITE.instapay||{};
  return <dialog ref={d} className={"bagd"+(s.step==="done"?" done":"")} aria-label="Bag" onClose={s.closeBag}><div className="in">
    {s.step==="done"?<>
      {/* v14: the thread closes into the embroidered 196 seal, with the order number around it */}
      <div className="welcome sealed">
        <button type="button" className="x" aria-label="Close" onClick={s.closeBag}>×</button>
        <div className="sl-copy"><div className="caps sl-eb">Done · Order {ref}</div>
          <h2 className="serif"><span className="ln"><span>Your receipt</span></span><span className="ln"><span><em>is with us.</em></span></span></h2>
          <Steps/>
          <Link className="link caps" to={`/track?ref=${encodeURIComponent(ref)}`} onClick={s.closeBag}>Track your order</Link></div>
        <Seal orderRef={ref}/>
      </div>
      <div className="wbody">
      {conf?.pieces.length>0&&<ul className="pieces">{conf.pieces.map((x,n)=><li key={n}><span><span className="serif">{x.name}</span><span className="caps">Size {x.size}{conf.print?` · ${conf.print}`:""}</span></span>{x.of>0&&<b className="serif">No. {pad(x.no)}<i> / {pad(x.of)}</i></b>}</li>)}</ul>}
      <div className="okref"><span className="serif">{ref}</span><button type="button" className="link" onClick={()=>{navigator.clipboard?.writeText(ref).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000)}).catch(()=>{})}}>{copied?"Copied":"Copy number"}</button></div>
      {info?<>
        <p style={{color:"var(--mute)",margin:0}}>Your order is placed and your receipt is with us. Keep this number: you can follow your order from the tracking page.</p>
        <PayPanel orderRef={ref} total={info.total} phone={info.phone} status="review"/></>:null}
      <div className="after">
        {SITE.contact.whatsapp&&<a className="btn ghost caps" target="_blank" rel="noreferrer" href={`https://wa.me/${SITE.contact.whatsapp}?text=${encodeURIComponent(`Hi! I just placed order ${ref} and I am paying by InstaPay.`)}`}>Chat with us on WhatsApp</a>}
        <div className="after-links"><Link className="link caps" to={`/track?ref=${encodeURIComponent(ref)}`} onClick={s.closeBag}>Track your order</Link>
        <Link className="link caps" to={shopTo} onClick={s.closeBag}>Continue shopping</Link></div></div></div></>
    :s.step==="form"?<>
      {head("Your details")}<Prog n={2}/>
      <div className="sub caps"><span>{s.count} {s.count===1?"item":"items"}</span><span>{money(s.total)}</span></div>
      <form id="of" onSubmit={next} style={{display:"flex",flexDirection:"column",gap:16}}>
        <label>Full name<input required minLength={2} name="n" autoComplete="name" defaultValue={det?.n??saved.current.n??""}/></label>
        <label>Phone / WhatsApp<input enterKeyHint="next" required type="tel" inputMode="tel" name="p" autoComplete="tel" defaultValue={det?.p??saved.current.p??""} onChange={()=>perr&&setPerr("")}
          onBlur={e=>setPerr(e.target.value&&!EGP.test(norm(e.target.value))?"Enter a valid Egyptian mobile number":"")}/>
          {perr?<span className="ferr">{perr}</span>:<span className="hint">We send the pickup details here.</span>}</label>
        <fieldset className="fs"><legend>{drop.question.label}</legend><div className="seg">{drop.question.options.map((v,n)=><label key={v}><input type="radio" name="y" value={v} defaultChecked={drop.question.options.includes(saved.current.y)?saved.current.y===v:n===0}/>{v}</label>)}</div></fieldset>
        {P&&<label>Name to print (optional)<input name="pr" maxLength={14} value={s.print} onChange={e=>s.setPrint(e.target.value.replace(/[^\p{L}\p{M} .'-]/gu,""))} autoComplete="off"/><span className="hint">{SITE.personalise.hint}</span></label>}
        <label>Note (optional)<input name="m" defaultValue={det?.m||""}/></label>
        {SITE.roll?.optin&&<label className="chk"><input type="checkbox" name="roll" defaultChecked={!!det?.roll}/><span>{SITE.roll.optin}</span></label>}
        <input name="w" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:"absolute",left:-9999,opacity:0,height:0}}/>
        <div role="alert" style={{color:"#a33",fontSize:13}}>{err}</div>
        <p className="paynote">{SITE.checkoutNote}</p>
        <button className="btn caps" type="submit" disabled={checking}>{checking?"Checking stock…":"Continue to payment"}</button>
        <button type="button" onClick={()=>s.setStep("bag")} style={{background:"none",border:0,color:"var(--mute)",textDecoration:"underline"}}>Back to bag</button>
      </form></>
    :s.step==="pay"&&det?<>
      {head("Payment")}<Prog n={3}/>
      <form className="ipay paystep" onSubmit={submit}>
        <div className="ipay-amt"><span className="caps">Amount to send</span><span className="serif">{money(s.total)}</span></div>
        <dl className="ipay-rows">
          <div><dt className="caps"><i className="ipn" aria-hidden="true">1</i>Send to this InstaPay address</dt><dd><span className="ipay-v">{IP.address}</span><Copy text={IP.address} label="address"/></dd>{IP.name&&<dd className="ipay-sub">Account name: {IP.name}</dd>}</div>
          <div><dt className="caps"><i className="ipn" aria-hidden="true">2</i>Write your phone number as the reason</dt><dd><span className="ipay-v">{det.p}</span><Copy text={det.p} label="phone number"/></dd></div>
        </dl>
        {IP.qr&&<img className="ipay-qr" src={IP.qr} alt="InstaPay QR code" width="168" height="168"/>}
        {IP.link&&<a className="link caps ipay-open" href={IP.link} target="_blank" rel="noreferrer">Open InstaPay ↗</a>}
        <div className="caps ipay-step"><i className="ipn" aria-hidden="true">3</i>Upload the receipt</div>
        <label className="ipay-drop"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{setFile(e.target.files[0]||null);setErr("")}}/><span>{file?file.name:"Choose receipt screenshot"}</span></label>
        <label className="fl">Transfer reference (optional)<input className="fi" value={pref} maxLength={60} onChange={e=>setPref(e.target.value)} autoComplete="off"/></label>
        <div role="alert" className="ferr">{err}</div>
        <p className="paynote hold">Your order is placed when you send the receipt. We check the transfer and confirm by message.</p>
        <button className="btn caps main" type="submit" disabled={busy}>{busy?"Placing your order…":"Send receipt & place order"}</button>
        <button type="button" onClick={()=>{setErr("");s.setStep("form")}} style={{background:"none",border:0,color:"var(--mute)",textDecoration:"underline"}}>Back to details</button>
      </form></>
    :<>
      {head(`Bag (${s.count})`)}
      {s.flash&&<div className="added caps">✓ Added to bag</div>}
      {s.count?<>
        <Prog n={1}/>
        {s.items.map(b=><div className={"li"+(s.flash&&s.flash.id===b.id&&s.flash.size===b.size?" flash":"")} key={b.key}>
          <div className="th"><img src={src(b)} alt="" style={{objectPosition:b.pos}}/></div>
          <div className="t"><div className="serif" style={{fontSize:19}}>{b.name}</div>
            <div style={{color:"var(--mute)",fontSize:13}}>{b.tag} · Size {b.size}{P&&s.print?` · Name: ${s.print}`:""}</div>
            {b.max<1?<div className="warn">No longer available — please remove</div>
            :<div className="qrow"><div className="qty">
              <button type="button" aria-label="Decrease quantity" disabled={b.qty<=1} onClick={()=>s.setQty(b.key,b.qty-1)}>−</button><span>{b.qty}</span>
              <button type="button" aria-label="Increase quantity" disabled={b.qty>=b.max} onClick={()=>s.setQty(b.key,b.qty+1)}>+</button></div><div>{money(b.price*b.qty)}</div></div>}
            {b.max>=1&&b.qty>=b.max&&<div className="warn">Maximum available for this size</div>}</div>
          <button type="button" className="rm" onClick={()=>s.remove(b.key)}>Remove</button></div>)}
        {look.length>0&&<div className="look"><div className="caps">Complete your look</div>
          {look.map(p=><Link key={p.id} to={`/p/${p.id}`} onClick={s.closeBag} className="lk"><span className="th"><img src={src(p)} alt="" style={{objectPosition:p.pos}}/></span>
            <span><span className="serif">{p.name}</span><span className="caps">{p.tag} · {money(p.price)}</span></span><span className="caps go">View</span></Link>)}</div>}
        <div className="sub caps" style={{marginTop:"auto"}}><span>Subtotal</span><span>{money(s.total)}</span></div>
        <button type="button" className="btn caps" disabled={s.blocked} onClick={()=>s.setStep("form")}>Continue to details</button></>
      :<><p style={{color:"var(--mute)"}}>Your bag is empty.</p><Link className="btn caps" to={shopTo} onClick={s.closeBag} style={{marginTop:"auto"}}>Shop the collection</Link></>}
    </>}
  </div></dialog>;
}
