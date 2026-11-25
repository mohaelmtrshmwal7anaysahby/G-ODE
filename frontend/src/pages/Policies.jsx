import {useEffect} from "react";import {SITE} from "../content";
export default function Policies(){
  useEffect(()=>{document.title=`Policies — ${SITE.brand}`;scrollTo(0,0);return()=>{document.title=SITE.title}},[]);
  return <section style={{maxWidth:760,margin:"0 auto",padding:"clamp(32px,6vw,80px) 24px"}}>
    <h1 className="serif" style={{fontWeight:300,fontSize:"clamp(36px,6vw,64px)",margin:0}}>Policies</h1>
    {SITE.policies.map(s=><div key={s.title} style={{marginTop:36}}><h2 className="caps" style={{fontSize:13}}>{s.title}</h2>
      {s.body.map((t,i)=><p key={i} style={{color:"var(--mute)",lineHeight:1.7}}>{t}</p>)}</div>)}
  </section>;
}
