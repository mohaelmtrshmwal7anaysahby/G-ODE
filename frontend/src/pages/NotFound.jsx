import {useEffect} from "react";import {Link} from "react-router-dom";import {SITE} from "../content";
export default function NotFound(){
  useEffect(()=>{document.title=`Page not found — ${SITE.brand}`;return()=>{document.title=SITE.title}},[]);
  return <section style={{minHeight:"60svh",display:"grid",placeContent:"center",gap:20,textAlign:"center",padding:24}}>
    <h1 className="serif" style={{fontWeight:300,fontSize:"clamp(40px,7vw,88px)",margin:0}}>Page not found</h1>
    <Link className="btn auto caps" to="/">Back to the store</Link></section>;
}
