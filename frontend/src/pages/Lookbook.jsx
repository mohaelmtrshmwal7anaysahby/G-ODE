import {useEffect} from "react";import {Link} from "react-router-dom";
import {useStore} from "../store";import {IMG,money} from "../data";import {SITE} from "../content";import {Badge,useReveal} from "../components/House";import {Plate} from "../components/Lux";
// Lookbook: the pieces told as a story, big photos, a quiet link to each piece.
export default function Lookbook(){
  const L=SITE.lookbook,D=SITE.drops[0],{products:P}=useStore();useReveal(P.length);
  useEffect(()=>{document.title=`Lookbook — ${SITE.brand}`;scrollTo(0,0);return()=>{document.title=SITE.title}},[]);
  return <div className="look">
    <header className="look-h"><div className="eyebrow caps">{L.eyebrow}</div><h1>{L.title}</h1><Badge drop={D} size="m"/></header>
    {SITE.plates?.campus&&<div className="look-plate"><Plate src={SITE.plates.campus.src} no="II" caption={SITE.plates.campus.caption}/></div>}
    {L.chapters.map((c,n)=>{const p=P.find(x=>x.id===c.product);return <section key={n} className={"lch"+(n%2?" flip":"")}>
      <figure className="lph rv"><img src={IMG[c.img[0]]} alt={c.title} style={{objectPosition:c.img[1]}} loading={n?"lazy":"eager"} decoding="async"/></figure>
      <div className="ltx">
        <span className="lno serif rv">{c.no}</span>
        <h2 className="rv">{c.title}</h2>
        <p className="rv">{c.text}</p>
        {p&&<Link className="lpiece rv" to={`/p/${p.id}`}><span className="caps">Worn here</span><span className="serif">{p.name}</span><span>{p.stock<=0?"Sold out":money(p.price)}</span></Link>}
      </div>
    </section>})}
    <section className="look-end"><h2 className="rv">{D.welcome}</h2><Link className="btn auto caps" to="/collection#collection">Shop the collection</Link></section>
  </div>;
}
