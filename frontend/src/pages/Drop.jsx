import {useEffect,useRef,useState} from "react";import {Link,Navigate,useLocation,useNavigate,useParams,useSearchParams} from "react-router-dom";
import {Idx} from "../components/House";import {Plate} from "../components/Lux";
import {useStore} from "../store";import {IMG,src,SIZES} from "../data";import {SITE} from "../content";import Card from "../components/Card";
export const dropOf=slug=>SITE.drops.find(d=>d.slug===slug);
export default function Drop(){
  const D=SITE.drops[0],slug=D.slug,[qs]=useSearchParams(),{pathname,hash}=useLocation(),nav=useNavigate(),{products:all,ready}=useStore(),P=all.filter(p=>(p.drop||SITE.drops[0].slug)===slug),[sort,setSort]=useState("featured"),[sz,setSz]=useState(null),wr=useRef(),[edge,setEdge]=useState({s:true,e:false});
  const f=D?.filters.includes(qs.get("f"))?qs.get("f"):"All",list=P.filter(p=>f==="All"||p.tag===f).filter(p=>!sz||(p.sizes?.[sz]||0)>0).sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:0),cls=["","t2","t3"],F=P.slice(0,3);
  useEffect(()=>{ // reveal panels as they enter
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.35});
    document.querySelectorAll(".panel").forEach(p=>io.observe(p));return()=>io.disconnect();
  },[P]);
  useEffect(()=>{ // anchor scrolling: #collection / #story, or a filter link, scroll to their section
    const t=hash?hash.slice(1):qs.get("f")?"collection":null;
    requestAnimationFrame(()=>t?document.getElementById(t)?.scrollIntoView({behavior:"smooth"}):scrollTo(0,0));
  },[pathname,hash,qs.get("f")]);
  useEffect(()=>{ // products arrive after the first paint and move the sections: land on the target again once they are in
    const t=hash?hash.slice(1):qs.get("f")?"collection":null;
    if(ready&&t)setTimeout(()=>document.getElementById(t)?.scrollIntoView({behavior:"auto"}),60);
  },[ready]);
  useEffect(()=>{if(D)document.title=`The collection — ${SITE.brand}`;return()=>{document.title=SITE.title}},[D]);
  useEffect(()=>{ // stacked-panel depth effect (desktop)
    if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const on=()=>{if(innerWidth<=900)return;const ps=[...document.querySelectorAll(".hero,.panel")],c=v=>Math.min(1,Math.max(0,v));
      ps.forEach((p,i)=>{p.style.setProperty("--e",(1-c(p.getBoundingClientRect().top/innerHeight)).toFixed(3));
        const n=ps[i+1];p.style.setProperty("--t",(n?c(1-n.getBoundingClientRect().top/innerHeight):0).toFixed(3))})};
    on();addEventListener("scroll",on,{passive:true});addEventListener("resize",on);
    return()=>{removeEventListener("scroll",on);removeEventListener("resize",on)};
  },[P]);
  // scroll story: the hero stays pinned while chapters change with scroll progress through .story
  // v13: the story plays in full on the first visit; returning visitors start with just the hero (one screen above the pieces), with a link to replay it
  const [short,setShort]=useState(()=>{try{return !!localStorage.seenStory}catch{return false}});
  useEffect(()=>{try{localStorage.seenStory=1}catch{}},[]);
  const story=useRef(),[k,setK]=useState(0),N=D?1+(short?0:(D.story||[]).length):1,calm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  useEffect(()=>{if(calm||N<2)return;const on=()=>{const r=story.current?.getBoundingClientRect();if(!r)return;const p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-innerHeight)));setK(Math.min(N-1,Math.floor(p*N)))};
    on();addEventListener("scroll",on,{passive:true});addEventListener("resize",on);return()=>{removeEventListener("scroll",on);removeEventListener("resize",on)}},[N,slug,short]);
  if(!D)return <Navigate to="/" replace/>;
  const CH=[{img:D.image,eyebrow:D.hero.eyebrow,title:D.hero.title,text:D.hero.text},...(calm||short?[]:D.story||[])];
  const base="/collection";
  return <>
    {/* v15.1: the photo story is gone from the top (the home page already tells it); the page opens on the pieces */}
    <section className="sec" id="collection" style={{background:"var(--bone)",position:"relative"}}>
      <div className="sec-head"><div><Idx n={1}>The pieces</Idx><h1 className="sec-h1">{D.collectionTitle}</h1></div>
        <nav className="filters caps">
          <Link to={base+"?f=All"} className={f==="All"?"on":""}>All</Link>
          {D.filters.map(x=><Link key={x} to={`${base}?f=${encodeURIComponent(x)}`} className={f===x?"on":""}>{x}</Link>)}</nav></div>
      <div className="tools">
        <div className="chips" role="group" aria-label="Filter by size"><span className="caps">Size</span>{SIZES.map(s=><button type="button" key={s} aria-pressed={sz===s} onClick={()=>setSz(sz===s?null:s)}>{s}</button>)}</div>
        <div className="chips" role="group" aria-label="Sort products"><span className="caps">Sort</span>{[["featured","Featured"],["low","Low to high"],["high","High to low"]].map(([k,t])=><button type="button" key={k} aria-pressed={sort===k} onClick={()=>setSort(k)}>{t}</button>)}</div></div>
      <div className="rcount" aria-live="polite">{ready?`${list.length} ${list.length===1?"product":"products"}`:""}</div>
      {!ready?<div className="grid">{[0,1,2].map(i=><div key={i} className="skc"><div className="sk" style={{aspectRatio:"4/5"}}/><div className="sk" style={{height:14,width:"60%",marginTop:14}}/><div className="sk" style={{height:12,width:"30%",marginTop:8}}/></div>)}</div>
      :list.length?<div className="grid">{list.map(p=><Card key={p.id} p={p}/>)}</div>
      :<div className="empty"><p>No products match these filters.</p><button type="button" className="btn ghost auto caps" onClick={()=>{setSz(null);setSort("featured")}}>Clear filters</button></div>}
    </section>
    {/* v15.1 (Mohamed): the collection is only "The pieces" + "Drawn by us"; showcase panels, order facts strip and "Worn on campus" removed */}
    {/* v13: who made this (content.js → makers) */}
    <section className="about makers" id="story" style={{position:"relative"}}>
      {SITE.plates?.class&&<Plate src={SITE.plates.class.src} no="III" caption={SITE.plates.class.caption} className="mk-plate"/>}
      <div className="eyebrow caps">{SITE.makers?.eyebrow||D.about.eyebrow}</div>
      <h2>{SITE.makers?.title||D.about.title}</h2>
      <p>{SITE.makers?.text||D.about.text}</p>
    </section>
  </>;
}
