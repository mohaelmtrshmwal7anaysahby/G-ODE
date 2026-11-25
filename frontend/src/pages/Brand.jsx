import {useEffect,useRef,useState} from "react";import {Link,useLocation} from "react-router-dom";
import {useStore} from "../store";import {IMG,money,src} from "../data";import {getRoll} from "../api";import {SITE} from "../content";import {Idx} from "../components/House";import Anatomy,{points} from "../components/Anatomy";import {IntroMark,Plate} from "../components/Lux";
// The home page, told like a film: 1) the opening film (v14: first opened through a gold 196), 2) now showing: the collection,
// 3) a framed piece in detail, 4) the ink chapter (the tower plate + the quote), 5) closing + end credits.
const O=SITE.opening,D=SITE.drops[0],C=SITE.cinema||{};
// which film to play: computers get the 16:9 film, phones the upright one (after the page has loaded, never on data saver / slow connections)
const pickFilm=()=>{try{const c=navigator.connection,slow=c&&(c.saveData||/2g|3g/.test(c.effectiveType||""));if(matchMedia("(prefers-reduced-motion:reduce)").matches||slow)return null;
  if(matchMedia("(min-width:901px)").matches)return O.video?{src:O.video,poster:O.poster}:null;return O.videoPhone?{src:O.videoPhone,poster:O.posterPhone,late:true}:null}catch{return null}};
// the closing block (one shop: no waitlist)
function Closing(){
  const W=SITE.closing||{};
  return <div className="wait close-out" id="closing">
    <div className="wait-copy"><h3 className="serif">{W.title}</h3><p>{W.text}</p></div>
    <div className="close-cta"><Link className="btn auto caps" to="/collection">Shop the collection</Link></div>
  </div>;
}
export default function Brand(){
  const [afterIntro]=useState(()=>typeof document!=="undefined"&&document.documentElement.classList.contains("intro")),{products:P}=useStore(),[roll,setRoll]=useState([]),{hash}=useLocation(),[i,setI]=useState(0),[paused,setPaused]=useState(false),vid=useRef();
  const [film,setFilm]=useState(()=>{const f=pickFilm();return f&&!(f.late&&document.readyState!=="complete")?f:null});
  useEffect(()=>{if(film)return;const f=pickFilm();if(!f?.late)return;const go=()=>setTimeout(()=>setFilm(f),400);if(document.readyState==="complete")go();else addEventListener("load",go,{once:true});return()=>removeEventListener("load",go)},[]);
  const live=P.filter(p=>(p.drop||D.slug)===D.slug&&p.price>0),from=live.length?Math.min(...live.map(p=>p.price)):0,star=live.find(p=>points(p).length)||P.find(p=>points(p).length);
  const b=D.badge||{},title=b.top?`${b.top} ${b.year}`:D.campus;
  useEffect(()=>{if(film)return;const t=setInterval(()=>setI(x=>x+1),5200);return()=>clearInterval(t)},[film]);
  useEffect(()=>{document.title=SITE.title;requestAnimationFrame(()=>hash?document.getElementById(hash.slice(1))?.scrollIntoView({behavior:"smooth"}):scrollTo(0,0))},[hash]);
  useEffect(()=>{ // gentle reveals
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.25});
    document.querySelectorAll(".reveal").forEach(p=>io.observe(p));return()=>io.disconnect();
  },[P.length]);
  useEffect(()=>{getRoll().then(v=>Array.isArray(v)&&setRoll(v))},[]);
  const toggle=()=>{const v=vid.current;if(!v)return;if(v.paused){v.play().catch(()=>{});setPaused(false)}else{v.pause();setPaused(true)}};
  const s=i%O.slides.length;
  return <>
    <IntroMark poster={O.poster} posterPhone={O.posterPhone}/>
    {/* 1. the title card, letterboxed over the opening film (phones: the photos, slowly moving) */}
    <section className="cine" aria-label={title}>
      <div className="cine-screen">
        <div className="cine-img">{O.slides.map(([k,pos],n)=><img key={n} src={IMG[k]} alt="" className={n===s?"on":""} style={{objectPosition:pos}} decoding="async" fetchpriority={n?"low":"high"}/>)}
          {film&&<video ref={vid} className="film" src={film.src} poster={film.poster||IMG[O.slides[0][0]]} muted autoPlay loop playsInline preload="metadata" aria-hidden="true" onError={()=>setFilm(null)}/>}</div>
        <i className="cine-shade" aria-hidden="true"/>
        <div className="cine-tc caps" aria-hidden="true"><span><b/>{C.tag||D.campus}</span>{film&&<span>{C.film}</span>}</div>
        <h1 className="sr-only">{SITE.brand}: {D.campus}, {title}</h1>
        {C.title?<h2 className={"cine-title serif"+(afterIntro?" late":"")} aria-hidden="true">{C.title.map((l,n)=><span className="ln" key={n}><span style={{animationDelay:`${(afterIntro?3.6:.9)+n*.18}s`}}>{n?<em>{l}</em>:l}</span></span>)}</h2>
          :C.sub&&<p className="cine-sub serif">— {C.sub}</p>}
      </div>
      <div className="cine-bar caps">
        <span className="cine-eb">{O.eyebrow}</span>
        {film&&<button type="button" className="cine-play" onClick={toggle} aria-label={paused?"Play the film":"Pause the film"}><span aria-hidden="true">{paused?"▶":"❚❚"}</span>{paused?"Play the film":"Pause the film"}</button>}
        <span className="cine-doors"><Link className="cine-look" to="/lookbook">The lookbook</Link><Link className="cine-shop solid" to="/collection#collection">Shop the pieces <span aria-hidden="true">→</span></Link></span>
      </div>
    </section>
    {/* 3. now showing: the collection */}
    {/* 2. now showing: the pieces themselves lead this screen (v15.1: the campus photo moved out, Mohamed) */}
    <section className="nowsh" id="drop">
      <div className="nw-head reveal">
        <Idx n={1}>Now showing</Idx>
        <h2 className="serif">{D.campus}, <em>{title}.</em></h2>
        <p>{D.teaser}</p>
      </div>
      {live.length>0&&<ul className="nw-pieces">{live.slice(0,3).map(p=><li key={p.id}><Link to={`/p/${p.id}`}><span className="nw-ph"><img src={src(p)} alt="" loading="lazy" decoding="async" style={{objectPosition:p.pos}}/></span><span className="nw-meta"><span className="serif nw-n">{p.name}</span><span className="caps nw-p">{p.tag} · {money(p.price)}</span></span></Link></li>)}</ul>}
      <div className="nw-cta"><Link className="btn auto caps" to="/collection#collection">Shop the pieces</Link></div>
    </section>
    {/* 4. one piece, framed, in detail (points come from /admin → Details) */}
    {star&&<Anatomy p={star} variant="frame" eyebrow="(02) In detail">
      <div className="fr-cap"><Link to={`/p/${star.id}`}><em className="serif">{star.name}</em><span className="caps">{SITE.colorName||"Oat"} · {star.tag} · {money(star.price)}</span></Link></div>
      <div className="fr-more"><Link className="btn ghost auto caps" to="/collection">See every piece</Link></div>
    </Anatomy>}
    {/* 4. ink: the tower, engraved, with the quote (content.js → plates.tower, quote) */}
    {SITE.chapter&&<section className="inkch" aria-label={SITE.chapter.eyebrow}>
      <Plate src={SITE.plates?.tower?.src} no="I" caption={SITE.plates?.tower?.caption}/>
      <div className="inkch-copy reveal"><div className="caps inkch-eb">{SITE.chapter.eyebrow}</div>
        <h2 className="serif">{SITE.chapter.title.map((l,n)=><span className="ln" key={n}><span style={{transitionDelay:`${.9+n*.16}s`}}>{l.split(/\*(.+?)\*/).map((x,k)=>k%2?<em key={k}>{x}</em>:x)}</span></span>)}</h2>
        <p>{SITE.chapter.text}</p>
        <Link className="link caps" to="/collection#collection">Shop the pieces</Link></div></section>}
    {/* 6. closing + end credits */}
    <section className="ends" aria-label="Class 196"><Closing/>
      {SITE.credits?.length>0&&<dl className="credits caps reveal">{SITE.credits.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      {roll.length>0&&<div className="roll reveal"><div className="caps">{SITE.roll?.label||"Starring"}</div><p className="serif">{roll.join(" · ")}</p></div>}</section>
  </>;
}
