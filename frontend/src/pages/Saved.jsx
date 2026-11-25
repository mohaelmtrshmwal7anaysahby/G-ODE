import {useEffect} from "react";import {Link} from "react-router-dom";
import {useStore} from "../store";import {SITE} from "../content";import Card from "../components/Card";
export default function Saved(){
  const {products:P,favs,ready}=useStore(),list=P.filter(p=>favs.includes(p.id));
  useEffect(()=>{document.title=`Saved — ${SITE.brand}`;scrollTo(0,0);return()=>{document.title=SITE.title}},[]);
  return <section className="sec" style={{background:"var(--bone)"}}>
    <div className="sec-head"><h2>Saved</h2></div>
    {ready&&!list.length?<div className="empty"><p>Nothing saved yet. Tap the heart on any product to keep it here.</p><Link className="btn auto caps" to="/collection">Browse the collection</Link></div>
    :<div className="grid">{list.map(p=><Card key={p.id} p={p}/>)}</div>}
  </section>;
}
