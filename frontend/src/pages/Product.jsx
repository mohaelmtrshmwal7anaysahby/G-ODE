import {useEffect,useRef,useState} from "react";import {Link,Navigate,useParams} from "react-router-dom";
import {useStore} from "../store";import {src,SIZES,money,recommendSize} from "../data";import {SITE} from "../content";import Card,{Crop} from "../components/Card";import {Lens,Pinch,SizeArt} from "../components/Extras";import {Badge} from "../components/House";import Anatomy,{points} from "../components/Anatomy";import {Stage} from "../components/Lux";
const pad=n=>String(n).padStart(3,"0");
// the typed name, laid over the photo as a preview (position per product in data.js -> name)
// Name preview: placed in photo coordinates, so it stays on the hoodie however the photo is cropped.
function NameOn({p,text}){
  const r=useRef(),[st,setSt]=useState(null),[x,y,f]=p.np||[.5,.45,.03];
  useEffect(()=>{const el=r.current?.parentElement,img=el?.querySelector("img");if(!el||!img)return;
    const fit=()=>{const iw=img.naturalWidth,ih=img.naturalHeight;if(!iw)return;const W=el.clientWidth,H=el.clientHeight,s=Math.max(W/iw,H/ih),rw=iw*s,rh=ih*s,
      [px,py]=(p.pos||"50% 50%").split(" ").map(v=>parseFloat(v)/100);setSt({left:(W-rw)*px+x*rw,top:(H-rh)*py+y*rh,fontSize:Math.max(11,f*rw)})};
    fit();img.addEventListener("load",fit);const ro=new ResizeObserver(fit);ro.observe(el);return()=>{img.removeEventListener("load",fit);ro.disconnect()};
  },[p.pos,x,y,f,!!text]);
  return text?<span ref={r} className="nameon" aria-hidden="true" style={st||{opacity:0}}>{text}</span>:null;
}
const GalImg=({p,i})=>i===0?<img src={src(p)} alt={p.name} style={{objectPosition:p.pos}}/>:<Crop p={p} i={i-1}/>;
export default function Product(){
  const id=+useParams().id,{products:P,ready,add,favs,toggleFav,recent,view,print,setPrint}=useStore(),p=P.find(x=>x.id===id);
  const [size,setSize]=useState(null),[note,setNote]=useState(""),[lb,setLb]=useState(null),[zm,setZm]=useState(null),[gi,setGi]=useState(0),[barOn,setBarOn]=useState(false),[fh,setFh]=useState(""),[fw,setFw]=useState(""),[sgs,setSgs]=useState("M"),[zoomed,setZoomed]=useState(false),[inBag,setInBag]=useState(null),[nameOpen,setNameOpen]=useState(false);
  const dlg=useRef(),sg=useRef(),main=useRef();
  // v14 light: the first photo opens dim and a soft light finds the print, once per piece (then always fully lit)
  const [lit,setLit]=useState(()=>{try{return !matchMedia("(prefers-reduced-motion:reduce)").matches&&!JSON.parse(localStorage.lit||"[]").includes(id)}catch{return false}});
  useEffect(()=>{let seen=[];try{seen=JSON.parse(localStorage.lit||"[]")}catch{}const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
    if(!calm&&!seen.includes(id)){setLit(true);try{localStorage.lit=JSON.stringify([...seen,id].slice(-30))}catch{}}else setLit(false)},[id]);
  useEffect(()=>{setSize(null);setNote("");setGi(0);scrollTo(0,0)},[id]);
  useEffect(()=>{
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});
    document.querySelectorAll(".gal .g").forEach(g=>io.observe(g));return()=>io.disconnect();
  },[id,P]);
  useEffect(()=>{const e=dlg.current;if(!e)return;if(lb!==null&&!e.open){setZm(null);e.showModal()}if(lb===null&&e.open)e.close()},[lb]);
  useEffect(()=>{ // mobile sticky "add to bag" bar once the main button scrolls out of view
    const b=main.current;if(!b)return;const io=new IntersectionObserver(([e])=>setBarOn(!e.isIntersecting&&e.boundingClientRect.top<0));io.observe(b);return()=>io.disconnect();
  },[p?.id]);
  useEffect(()=>{if(p)view(p.id)},[p?.id]);
  useEffect(()=>{document.body.classList.toggle("hasbar",barOn);return()=>document.body.classList.remove("hasbar")},[barOn]);
  useEffect(()=>{if(p)document.title=`${p.name} — ${SITE.brand}`;return()=>{document.title=SITE.title}},[p]);
  if(!p)return ready?<Navigate to="/" replace/>:<div className="pdp" aria-busy="true"><div className="sk" style={{aspectRatio:"4/5"}}/><div className="info"><div className="sk" style={{height:44,width:"70%"}}/><div className="sk" style={{height:22,width:"30%"}}/><div className="sk" style={{height:80}}/><div className="sk" style={{height:54}}/></div></div>;
  const sz=p.sizes||{},out=p.stock<=0,nx=P[(P.indexOf(p)+1)%P.length],others=P.filter(x=>x.id!==id),rec=recommendSize(fh,fw),rv=recent.filter(x=>x!==id).map(x=>P.find(q=>q.id===x)).filter(Boolean).slice(0,3);
  const P0=points(p),key=P0.find(d=>/tower|print/i.test(d.t))||{x:(p.lp||p.np||[.5,.62])[0],y:(p.lp||p.np||[.5,.62])[1]},oth=P0.filter(d=>d!==key).sort((x,y)=>y.y-x.y),spots=[key,oth[0],oth[oth.length-1]].filter(Boolean);
  const msg=out?"Sold out":size&&sz[size]<=3?`Only ${sz[size]} left in ${size}`:!size&&p.stock<=5?`Only ${p.stock} left`:null;
  const doAdd=()=>{
    if(!size){setNote("Choose a size to continue.");document.querySelector(".sizes")?.scrollIntoView({behavior:"smooth",block:"center"});return}
    if(add(p.id,size)==="max")setNote(`You already have all ${sz[size]} available in your bag.`);else{setInBag(size);setTimeout(()=>setInBag(null),2600)}
  };
  const share=async()=>{
    const url=location.href,text=`${p.name} — ${SITE.brand}`;
    if(navigator.share){try{await navigator.share({title:text,url})}catch{}return}
    window.open(`https://wa.me/?text=${encodeURIComponent(text+" "+url)}`,"_blank","noopener");
  };
  return <>
    <div className="crumb caps"><Link to="/collection">Collection</Link> &nbsp;/&nbsp; <span>{p.name}</span></div>
    {/* v14: the stage. Light finds the print and the details (once per piece), then the buy panel settles on the photo */}
    <Stage img={src(p)} pos={p.pos} spots={spots} reveal={lit} onOpen={()=>setLb(0)}
      left={<>
        <div className="caps stg-tag">{p.tag} · Ref. {String(p.id).padStart(4,"0")}</div>
        <div className="ptitle"><h1>{p.name}</h1><Badge drop={SITE.drops.find(d=>d.slug===(p.drop||SITE.drops[0].slug))} size="m"/></div>
        <p className="stg-desc">{p.desc}</p>
        {(p.fit||SITE.fitDefault)&&<p className="fitline"><span className="caps">Fit</span>{p.fit||SITE.fitDefault}</p>}
        {points(p).length>0&&<a className="an-jump caps" href="#details" onClick={e=>{e.preventDefault();document.getElementById("details")?.scrollIntoView({behavior:"smooth"})}}><i aria-hidden="true"/>{points(p).length} details, up close</a>}
      </>}
      panel={<div className="buybox glass">
        <div className="caps gl-eye">{p.tag} · {SITE.colorName||"Oat"} fleece</div>
        <div className="gl-title serif" aria-hidden="true">{(()=>{const w=p.name.split(" ");return w.length>1?<>{w.slice(0,-1).join(" ")} <em>{w[w.length-1]}</em></>:p.name})()}</div>
        <div className="gl-price"><span className="serif">{money(p.price)}</span>{p.edition>0&&!out&&<span className="edtag caps">No. {pad(Math.min(p.sold+1,p.edition))}<i> / {pad(p.edition)}</i></span>}</div>
        <div className="sizes" role="group" aria-label="Size">{SIZES.map(s=><button type="button" key={s} disabled={(sz[s]||0)<=0} aria-pressed={size===s} onClick={()=>{setSize(s);setNote("")}}>{s}</button>)}</div>
        <div className="gl-left caps" role="status">{msg||""}</div>
        <p className="note" role="status">{note}</p>
        {SITE.personalise?.on&&(nameOpen||print)&&<label className="pname"><span className="caps">{SITE.personalise.label}</span><input value={print} maxLength={14} onChange={e=>setPrint(e.target.value.replace(/[^\p{L}\p{M} .'-]/gu,""))} placeholder="Type a name to preview it" autoComplete="off"/><span className="hint">{SITE.personalise.hint}</span></label>}
        <button type="button" ref={main} className="btn caps gl-add" disabled={out} onClick={doAdd} aria-label={out?"Sold out":"Add to bag"}><span className={inBag?"up":""}>{out?"Sold out":"Add to bag"}</span><span className={inBag?"up":""} aria-hidden="true">In your bag · {inBag||size}</span></button>
        <p className="buyline">Pay by InstaPay at checkout · Collect on campus{SITE.pickup?.date?`, ${SITE.pickup.date}`:""}{SITE.deadline?` · Orders close ${SITE.deadline}`:""}</p>
        <div className="gl-links caps"><button type="button" onClick={()=>{if(size)setSgs(size);sg.current.showModal()}}>Size guide</button>{SITE.personalise?.on&&!nameOpen&&!print&&<button type="button" onClick={()=>setNameOpen(true)}>+ Add a name</button>}</div>
      </div>}/>
    <section className="pdp pdp2">
      <div className="galwrap">
        <div className="gal" tabIndex={0} role="region" aria-label="Product photos (scroll sideways)" onScroll={e=>{const g=e.currentTarget;setGi(Math.round(g.scrollLeft/g.clientWidth))}}>{[0,1,2].map(i=><div className="g" key={i} onClick={()=>setLb(i)}>{i===0?<Lens src={src(p)} pos={p.pos}><GalImg p={p} i={0}/><NameOn p={p} text={SITE.personalise?.on&&print}/></Lens>:<GalImg p={p} i={i}/>}</div>)}</div>
        <div className="dots" aria-hidden="true">{[0,1,2].map(i=><i key={i} className={i===gi?"on":""}/>)}</div>
      </div>
      <div className="info">
        <div className="acts"><button type="button" className="savebtn caps" aria-pressed={favs.includes(p.id)} onClick={()=>toggleFav(p.id)}>{favs.includes(p.id)?"♥ Saved":"♡ Save for later"}</button><button type="button" className="savebtn caps" onClick={share}>↗ Share</button></div>
        <ul className="perks">{SITE.perks.map(t=><li key={t}>{t}</li>)}</ul>
        <div style={{marginTop:8}}>
          {SITE.tabs.filter((_,i)=>i>0||!p.desc).map(([t,d],i)=><details key={t} open={i===0}><summary className="caps">{t}</summary><p>{d}</p></details>)}
          {SITE.faq?.length>0&&<details><summary className="caps">Questions</summary><dl className="faq">{SITE.faq.map(([q,a])=><div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl></details>}
        </div>
      </div>
    </section>
    <Anatomy p={p}/>
    <Link className="nextp" to={`/p/${nx.id}`}><span className="caps">Next product</span><span className="serif">{nx.name}</span></Link>
    {others.length>0&&<section className="more"><h2>You may also like</h2><div className="grid">{others.map(o=><Card key={o.id} p={o}/>)}</div></section>}
    {rv.length>0&&<section className="more"><h2>Recently viewed</h2><div className="grid">{rv.map(o=><Card key={o.id} p={o}/>)}</div></section>}
    <div className={"stickybar"+(barOn?" on":"")} aria-hidden={!barOn}>
      <div><div className="serif" style={{fontSize:17}}>{p.name}</div><div style={{color:"var(--mute)",fontSize:13}}>{money(p.price)}{size?` · ${size}`:""}</div></div>
      <button type="button" className="btn caps" tabIndex={barOn?0:-1} disabled={out} onClick={doAdd}>{out?"Sold out":size?"Add to bag":"Select size"}</button>
    </div>
    <dialog ref={dlg} className="lb" aria-label="Zoom" onClose={()=>setLb(null)}>
      <button type="button" className="lx" aria-label="Close" onClick={()=>setLb(null)}>×</button>
      <div className="z" onClick={e=>e.target===e.currentTarget&&setLb(null)}>
        <div className={"box"+(zoomed?" pz":"")} onClick={e=>{if(zoomed)return;const r=e.currentTarget.getBoundingClientRect();setZm(zm?null:{x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100})}}>
          <div className="zin" style={zm?{transformOrigin:`${zm.x}% ${zm.y}%`,transform:"scale(2.2)"}:undefined}>{lb!==null&&<Pinch key={lb} onZoom={setZoomed}><GalImg p={p} i={lb}/></Pinch>}</div>
        </div></div>
    </dialog>
    <dialog ref={sg} className="sg" aria-label="Size guide" onClick={e=>e.target===e.currentTarget&&sg.current.close()}><div className="in">
      <div className="hd"><span className="caps">Size guide</span><button type="button" className="xx" aria-label="Close" onClick={()=>sg.current.close()}>×</button></div>
      <p style={{margin:0,color:"var(--mute)"}}>{SITE.sizeGuide.note}</p>
      <SizeArt guide={SITE.sizeGuide} size={sgs} onSize={setSgs}/>
      <table><thead><tr>{SITE.sizeGuide.cols.map(c=><th key={c} className="caps">{c}</th>)}</tr></thead>
        <tbody>{SITE.sizeGuide.rows.map(r=><tr key={r[0]} className={r[0]===sgs?"on":""} onClick={()=>setSgs(r[0])}>{r.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table>
      <div className="finder"><div className="caps" style={{fontSize:12}}>Find my size</div>
        <div className="fr"><input inputMode="numeric" placeholder="Height (cm)" value={fh} onChange={e=>setFh(e.target.value)}/><input inputMode="numeric" placeholder="Weight (kg)" value={fw} onChange={e=>setFw(e.target.value)}/></div>
        {rec&&<div className="rec"><span>We suggest <b>{rec}</b></span>{(sz[rec]||0)>0?<button type="button" className="link" style={{background:"none",border:0,cursor:"pointer",color:"inherit",font:"inherit"}} onClick={()=>{setSize(rec);setNote("");sg.current.close()}}>Select {rec}</button>:<span style={{color:"var(--mute)"}}>currently sold out</span>}</div>}
      </div>
    </div></dialog>
  </>;
}
