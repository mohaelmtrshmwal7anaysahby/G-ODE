import {useEffect,useRef,useState} from "react";import {Link} from "react-router-dom";
import {useStore} from "../store";import {src,money} from "../data";
export default function Search({open,onClose}){
  const {products:P}=useStore(),d=useRef(),i=useRef(),[q,setQ]=useState("");
  useEffect(()=>{const e=d.current;if(open&&!e.open){setQ("");e.showModal();setTimeout(()=>i.current?.focus(),50)}if(!open&&e.open)e.close()},[open]);
  const t=q.trim().toLowerCase(),R=t?P.filter(p=>[p.name,p.tag,p.desc].join(" ").toLowerCase().includes(t)):[];
  return <dialog ref={d} className="srch" aria-label="Search" onClose={onClose} onClick={e=>e.target===e.currentTarget&&onClose()}><div className="in">
    <div className="hd"><input ref={i} value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products" aria-label="Search products"/><button type="button" className="xx" aria-label="Close search" onClick={onClose}>×</button></div>
    {t?(R.length?<ul>{R.map(p=><li key={p.id}><Link to={`/p/${p.id}`} onClick={onClose}><img src={src(p)} alt="" loading="lazy" style={{objectPosition:p.pos}}/>
      <div><div className="serif">{p.name}</div><div className="caps">{p.tag}</div></div><span>{p.stock<=0?"Sold out":money(p.price)}</span></Link></li>)}</ul>
      :<p className="none">No results for “{q.trim()}”.</p>):<p className="hint caps">Search by product name or collection</p>}
  </div></dialog>;
}
