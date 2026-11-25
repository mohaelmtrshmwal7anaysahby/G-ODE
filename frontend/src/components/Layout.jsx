import {useEffect,useRef,useState} from "react";import {Link,Navigate,Route,Routes,useLocation} from "react-router-dom";
import {useStore} from "../store";import {useTheme} from "../theme";import Brand from "../pages/Brand";import Drop from "../pages/Drop";import Product from "../pages/Product";
import Policies from "../pages/Policies";import Track from "../pages/Track";import NotFound from "../pages/NotFound";import {SITE} from "../content";
import Saved from "../pages/Saved";import Lookbook from "../pages/Lookbook";import Search from "./Search";
import Footer from "./Footer";import {ev,getConfig} from "../api";import {Cursor} from "./Extras";import Bag from "./Bag";
const SearchIc=()=><svg className="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>;
const HeartIc=({on})=><svg className="ic" viewBox="0 0 24 24" width="20" height="20" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth="1.5"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.4 4.5 6.8 4.5c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.4 0 5.4 3.4 4.1 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>;
const ThemeIc=({dark})=><svg className="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5">{dark?<><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></>:<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>}</svg>;
const MenuIc=()=><svg className="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h18M3 12h18M3 17h18"/></svg>;
const REDIRECTS=["/drop/kasr-al-ainy","/brand","/seniors","/semi","/about"],AR=".sec-head h2,.craft-copy h2,.about h2,.about p,.look-end h2,.foot .big,.wait-copy h3,.idx,.mtime h2,.ptitle h1,.tline,.strip>div",AI=".card .ph,.craft-img,.wrow figure",isProd=l=>l.pathname.startsWith("/p/"),D0=SITE.drops[0],SHOP="/collection",isOver=p=>p==="/"||p===SHOP;
// main navigation: the one shop
const NAV=[[SHOP,"Collection"],[SHOP+"?f=Seniors","Seniors"],[SHOP+"?f=Semi-seniors","Semi-seniors"],["/lookbook","Lookbook"]];
function Menu({open,onClose,dark,toggleTheme,saved}){
  const d=useRef(),{pathname}=useLocation(),c=SITE.contact,ext={target:"_blank",rel:"noreferrer"};
  useEffect(()=>{const e=d.current;if(open&&!e.open)e.showModal();if(!open&&e.open)e.close()},[open]);
  useEffect(()=>{onClose()},[pathname]);
  return <dialog ref={d} className="menud" aria-label="Menu" onClose={onClose} onClick={e=>e.target===e.currentTarget&&onClose()}><div className="in">
    <div className="head"><span className="caps">Menu</span><button type="button" className="x" aria-label="Close menu" onClick={onClose}>×</button></div>
    <nav aria-label="Main">{[[SHOP,"The collection"],[SHOP+"?f=Seniors","Seniors"],[SHOP+"?f=Semi-seniors","Semi-seniors"],["/lookbook","Lookbook"],["/saved",`Saved (${saved})`],["/track","Track your order"]].map(([to,t])=><Link key={to} to={to} className="serif" onClick={onClose}>{t}</Link>)}</nav>
    <div className="mfoot caps">
      {c.whatsapp&&<a href={`https://wa.me/${c.whatsapp}`} {...ext}>WhatsApp</a>}{c.instagram&&<a href={`https://instagram.com/${c.instagram}`} {...ext}>Instagram</a>}{c.email&&<a href={`mailto:${c.email}`}>{c.email}</a>}
      <Link to="/policies">Policies &amp; privacy</Link>
      <button type="button" onClick={toggleTheme}>{dark?"Light mode":"Dark mode"}</button></div>
  </div></dialog>;
}
export default function Layout(){
  const loc=useLocation(),[shown,setShown]=useState(loc),w=useRef(),[mini,setMini]=useState(false),{openBag,count,favs}=useStore(),[srch,setSrch]=useState(false),[menu,setMenu]=useState(false),[theme,toggleTheme]=useTheme(),dark=theme==="dark";
  // page transition: a slow ink curtain with the wordmark between every page (not for in-page anchors or redirects)
  useEffect(()=>{
    if(loc.pathname===shown.pathname){if(loc!==shown)setShown(loc);return}
    const el=w.current,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
    if(calm||!el.animate||REDIRECTS.includes(shown.pathname)||REDIRECTS.includes(loc.pathname)){setShown(loc);return}
    let dead=false;el.getAnimations({subtree:true}).forEach(a=>a.cancel());
    const ez="cubic-bezier(.76,0,.24,1)",word=el.querySelector("span"),rule=el.querySelector("i");
    el.animate([{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0 0 0 0)"}],{duration:620,easing:ez,fill:"forwards"});
    word.animate([{opacity:0,transform:"translateY(40%)",letterSpacing:".12em"},{opacity:1,transform:"none",letterSpacing:"-.02em"}],{duration:760,delay:160,easing:"cubic-bezier(.22,.7,.2,1)",fill:"forwards"});
    rule.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:700,delay:260,easing:ez,fill:"forwards"}).onfinish=()=>{
      if(dead)return;window.__lenis?.scrollTo(0,{immediate:true,force:true});scrollTo({top:0,behavior:"instant"});setShown(loc);
      el.animate([{clipPath:"inset(0 0 0 0)"},{clipPath:"inset(0 0 100% 0)"}],{duration:760,delay:120,easing:ez,fill:"forwards"}).onfinish=()=>el.getAnimations({subtree:true}).forEach(a=>a.cancel());
      word.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-30%)"}],{duration:500,delay:60,easing:ez,fill:"forwards"});
    };
    return()=>{dead=true};
  },[loc]);
  // reveal: headings rise out of a mask, photos unveil, as they scroll into view (re-scanned while the page fills in).
  // The parent is observed, because a fully masked element does not count as visible.
  useEffect(()=>{
    const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,kids=new Map(),show=e=>{e.dataset[e.hasAttribute("data-ai")?"ai":"ar"]="in"};
    const io=!calm&&"IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){(kids.get(x.target)||[]).forEach(show);kids.delete(x.target);io.unobserve(x.target)}}),{threshold:0,rootMargin:"0px 0px -12% 0px"}):null;
    const scan=()=>{document.querySelectorAll(AR).forEach(e=>{if(e.closest(".hero,.bagd,.pk,.menud,.mline"))return;if(!e.hasAttribute("data-ar"))e.setAttribute("data-ar","")});
      document.querySelectorAll(AI).forEach(e=>{if(!e.hasAttribute("data-ai"))e.setAttribute("data-ai","")});
      document.querySelectorAll('[data-ar]:not([data-ar="in"]),[data-ai]:not([data-ai="in"])').forEach(e=>{if(!io){show(e);return}const p=e.parentElement||e,k=kids.get(p);if(k){k.add(e);return}kids.set(p,new Set([e]));io.observe(p)})};
    scan();const t=[150,500,1000,1800,3000].map(d=>setTimeout(scan,d));
    return()=>{t.forEach(clearTimeout);io?.disconnect()};
  },[shown]);
  useEffect(()=>{document.body.classList.toggle("ov",isOver(shown.pathname))},[shown]);
  useEffect(()=>{ // v13: anonymous counters: which page, and (once per visit) where the visit started
    const p=shown.pathname,k=p==="/"?"home":p===SHOP?"collection":p.startsWith("/p/")?"product":p==="/lookbook"?"lookbook":p==="/track"?"track":null;if(k)ev(k);
    try{if(!sessionStorage.landed){sessionStorage.landed=1;ev("land_"+(k==="home"||k==="collection"||k==="product"?k:"other"))}}catch{}
  },[shown.pathname]);
  const prog=useRef(),[hide,setHide]=useState(false);
  useEffect(()=>{let last=scrollY,raf=0;const f=()=>{setMini(scrollY>240);const d=scrollY-last;if(Math.abs(d)>6){setHide(d>0&&scrollY>520);last=scrollY}
    cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const h=document.documentElement.scrollHeight-innerHeight;if(prog.current)prog.current.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`})};
    f();addEventListener("scroll",f,{passive:true});return()=>{removeEventListener("scroll",f);cancelAnimationFrame(raf)}},[]);
  const [demo,setDemo]=useState(false);
  useEffect(()=>{getConfig().then(c=>setDemo(!!c.demo))},[]);
  const bagBtn=id=><button type="button" id={id} className="caps" onClick={openBag}>Bag (<span className="cnt">{count}</span>)</button>;
  return <>
    <header>
      <div className="top caps">
        <nav className="nl" aria-label="Main">
          <button type="button" className="hb m-only" aria-label="Open menu" onClick={()=>setMenu(true)}><MenuIc/></button>
          {NAV.map(([to,t])=><Link key={t} className="d-only" to={to}>{t}</Link>)}
        </nav>
        <Link className="logo" to="/">{SITE.brand}</Link>
        <div className="r">
          <button type="button" className="caps hb" aria-label="Search" onClick={()=>setSrch(true)}><span className="lbl">Search</span><SearchIc/></button>
          <Link className="caps hb d-only" to="/saved" aria-label={`Saved items (${favs.length})`}><span className="lbl">Saved ({favs.length})</span><HeartIc on={favs.length>0}/></Link>
          <button type="button" className="caps hb d-only" aria-label={dark?"Switch to light mode":"Switch to dark mode"} onClick={toggleTheme}><span className="lbl">{dark?"Light":"Dark"}</span><ThemeIc dark={dark}/></button>
          {bagBtn("bagBtn")}</div>
      </div>
    </header>
    <div id="loader" aria-hidden="true"><svg className="lseal" viewBox="0 0 120 120"><circle className="c1" cx="60" cy="60" r="57"/><circle className="c2" cx="60" cy="60" r="43"/><text x="60" y="67" textAnchor="middle">{SITE.loaderMark}</text></svg><span>{SITE.brand}</span><i/></div>
    <div className="grain" aria-hidden="true"/>
    <div id="wipe" ref={w} aria-hidden="true"><span>{SITE.brand}</span><i/></div>
    <div id="mini" className={"caps"+(mini?" show":"")+(hide&&!menu&&!srch?" hide":"")}><i className="prog" ref={prog} aria-hidden="true"/><div className="ml"><Link className="d-only" to={SHOP}>Shop</Link><button type="button" className="hb mi m-only" aria-label="Open menu" onClick={()=>setMenu(true)}><MenuIc/></button></div><Link className="mlogo" to="/">{SITE.brand}</Link>
      <div className="mr"><button type="button" className="hb mi" aria-label="Search" onClick={()=>setSrch(true)}><SearchIc/></button>
        <Link className="hb mi d-only" to="/saved" aria-label={`Saved items (${favs.length})`}><HeartIc on={favs.length>0}/>{favs.length>0&&<span className="mn">{favs.length}</span>}</Link>
        <button type="button" className="hb mi theme d-only" aria-label={dark?"Switch to light mode":"Switch to dark mode"} onClick={toggleTheme}><ThemeIc dark={dark}/></button>
        {bagBtn("bagBtn2")}</div></div>
    <div id="app">
      <div className="page" key={shown.pathname}><Routes location={shown}><Route path="/p/:id" element={<Product/>}/><Route path="/" element={<Brand/>}/><Route path="/brand" element={<Navigate to="/" replace/>}/><Route path="/lookbook" element={<Lookbook/>}/><Route path="/collection" element={<Drop/>}/><Route path="/drop/*" element={<Navigate to={SHOP} replace/>}/><Route path="/seniors" element={<Navigate to={SHOP+"?f=Seniors"} replace/>}/><Route path="/semi" element={<Navigate to={SHOP+"?f=Semi-seniors"} replace/>}/><Route path="/about" element={<Navigate to="/#in-detail" replace/>}/><Route path="/policies" element={<Policies/>}/><Route path="/track" element={<Track/>}/><Route path="/saved" element={<Saved/>}/><Route path="*" element={<NotFound/>}/></Routes></div>
      <Footer/>
    </div>
    {demo&&<div role="note" className="demo" style={{position:"fixed",left:"50%",transform:"translateX(-50%)",zIndex:60,background:"#1c1b18",color:"#f2ede2",padding:"8px 16px",fontSize:12,letterSpacing:".08em",textTransform:"uppercase",borderRadius:999,pointerEvents:"none",whiteSpace:"nowrap"}}>Demo store · orders are not real</div>}
    <Menu open={menu} onClose={()=>setMenu(false)} dark={dark} toggleTheme={toggleTheme} saved={favs.length}/>
    <Search open={srch} onClose={()=>setSrch(false)}/>
    <Bag/>
    <Cursor/>
  </>;
}
