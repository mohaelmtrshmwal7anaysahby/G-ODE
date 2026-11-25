import {Link} from "react-router-dom";import {src,money} from "../data";import {useStore} from "../store";import {SITE} from "../content";import {Badge} from "./House";
export const Crop=({p,i,cls})=><img className={cls} src={src(p)} alt="" loading="lazy" decoding="async" style={{transformOrigin:p.c[i][0],transform:`scale(${p.c[i][1]})`}}/>;
export const Heart=({id})=>{
  const {favs,toggleFav}=useStore(),on=favs.includes(id);
  return <button type="button" className={"heart"+(on?" on":"")} aria-pressed={on} aria-label={on?"Remove from saved":"Save for later"} onClick={e=>{e.preventDefault();e.stopPropagation();toggleFav(id)}}>
    <svg viewBox="0 0 24 24" width="18" height="18" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth="1.5"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.4 4.5 6.8 4.5c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.4 0 5.4 3.4 4.1 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg></button>;
};
export default function Card({p}){
  return <div className="cardw"><Link className="card" to={`/p/${p.id}`} aria-label={p.name}>
    <div className="ph"><img src={src(p)} alt={p.name} loading="lazy" decoding="async" style={{objectPosition:p.pos}}/><Crop p={p} i={0} cls="b"/><Badge drop={SITE.drops.find(d=>d.slug===(p.drop||SITE.drops[0].slug))}/></div>
    <div className="meta"><div><div className="name">{p.name}</div><div className="tag">{p.tag}</div></div><div>{p.stock<=0?"Sold out":money(p.price)}</div></div>
  </Link><Heart id={p.id}/></div>;
}
