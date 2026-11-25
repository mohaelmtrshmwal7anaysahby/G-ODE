import {useEffect} from "react";
import {SITE} from "../content";
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;

// Fade/rise elements with class "rv" into view (used by The Brand and Lookbook pages).
export function useReveal(dep){
  useEffect(()=>{
    const els=[...document.querySelectorAll(".rv:not(.in)")];
    if(calm()||!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("in"));return}
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.25});
    els.forEach(e=>io.observe(e));return()=>io.disconnect();
  },[dep]);
}

// "Class 196" seal: the text comes from `badge` in content.js.
export function Badge({drop=SITE.drops[0],size="s"}){
  const b=drop?.badge;if(!b)return null;
  return <span className={"seal "+size} role="img" aria-label={`${b.top} ${b.year}, ${b.place}`}>
    <svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id={"sp"+size} d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0"/></defs>
      <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth=".8"/><circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" strokeWidth=".6"/>
      <text><textPath href={"#sp"+size} startOffset="0" textLength="226">{`${b.top.toUpperCase()} ${b.year} · ${b.place.toUpperCase()} · ${(b.city||"Cairo").toUpperCase()} · `}</textPath></text></svg>
    <b>{b.year}</b></span>;
}

// Slow band of words between sections (pauses on hover, still for reduced motion).
export function Marquee({items=SITE.marquee}){
  if(!items?.length)return null;const row=<span className="mq-row">{items.map((t,n)=><span key={n}><em className="serif">{t}</em><i aria-hidden="true">✦</i></span>)}</span>;
  return <div className="mq" aria-label={items.join(", ")} role="note"><div className="mq-track" aria-hidden="true">{row}{row}</div></div>;
}
// Editorial section label: "(02) The current drop"
export const Idx=({n,children})=><span className="idx caps"><b>({String(n).padStart(2,"0")})</b>{children}</span>;
