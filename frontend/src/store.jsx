import {createContext,useContext,useEffect,useMemo,useState} from "react";
import {getProducts,ev} from "./api";import {VIS,DEF} from "./data";
const Ctx=createContext();export const useStore=()=>useContext(Ctx);
const CAP=5; // max pieces of one product+size per order
export function StoreProvider({children}){
  const [products,setProducts]=useState([]),[ready,setReady]=useState(false);
  const [lines,setLines]=useState(()=>{try{return JSON.parse(localStorage.bag||"[]").map(l=>({id:l.id,size:l.size,qty:l.qty||1}))}catch{return[]}});
  const [bagOpen,setBagOpen]=useState(false),[step,setStep]=useState("bag"),[flash,setFlash]=useState(null);
  const [favs,setFavs]=useState(()=>{try{return JSON.parse(localStorage.fav||"[]")}catch{return[]}});
  useEffect(()=>{try{localStorage.fav=JSON.stringify(favs)}catch{}},[favs]);
  const [print,setPrint]=useState(()=>{try{return localStorage.print||""}catch{return""}}); // optional name to print, shared by product page and checkout
  useEffect(()=>{try{localStorage.print=print}catch{}},[print]);
  const [recent,setRecent]=useState(()=>{try{return JSON.parse(localStorage.rv||"[]")}catch{return[]}});
  useEffect(()=>{try{localStorage.rv=JSON.stringify(recent)}catch{}},[recent]);
  const view=id=>setRecent(R=>R[0]===id?R:[id,...R.filter(x=>x!==id)].slice(0,8));
  const toggleFav=id=>setFavs(F=>F.includes(id)?F.filter(x=>x!==id):[...F,id]);
  // stock is reloaded after every order attempt and when the tab comes back to the front, so nobody keeps buying a sold-out size
  // returns the fresh list (or null when the shop can't be reached), so checkout can re-check stock before payment
  const load=()=>getProducts().then(L=>{if(!Array.isArray(L))return null;const M=L.filter(p=>p.image||VIS[p.id]).map(p=>({...DEF,...(p.image?{}:VIS[p.id]),...p}));setProducts(M);return M}).catch(()=>null).finally(()=>setReady(true));
  useEffect(()=>{load();let t=Date.now();const f=()=>{if(!document.hidden&&Date.now()-t>30000){t=Date.now();load()}};document.addEventListener("visibilitychange",f);return()=>document.removeEventListener("visibilitychange",f)},[]);
  useEffect(()=>{try{localStorage.bag=JSON.stringify(lines)}catch{}},[lines]);
  const max=(id,size)=>Math.min(CAP,products.find(p=>p.id===id)?.sizes?.[size]??0);
  // once stock is known, never keep more in the bag than is available
  useEffect(()=>{if(ready)setLines(L=>L.map(l=>{const m=max(l.id,l.size);return m>0&&l.qty>m?{...l,qty:m}:l}))},[ready,products]);
  const items=useMemo(()=>lines.map(l=>{const p=products.find(x=>x.id===l.id);return p&&{...p,key:`${l.id}-${l.size}`,size:l.size,qty:l.qty,max:Math.min(CAP,p.sizes?.[l.size]??0)}}).filter(Boolean),[lines,products]);
  const add=(id,size)=>{
    const have=lines.find(l=>l.id===id&&l.size===size)?.qty||0;if(have>=max(id,size))return"max";
    setLines(L=>L.some(l=>l.id===id&&l.size===size)?L.map(l=>l.id===id&&l.size===size?{...l,qty:l.qty+1}:l):[...L,{id,size,qty:1}]);
    setFlash({id,size});setStep("bag");setBagOpen(true);ev("add");return"ok";
  };
  const k=key=>l=>`${l.id}-${l.size}`===key;
  const v={print,setPrint,products,ready,reload:load,items,flash,bagOpen,step,setStep,add,favs,toggleFav,recent,view,
    count:items.reduce((a,i)=>a+i.qty,0),total:items.reduce((a,i)=>a+i.price*i.qty,0),blocked:items.some(i=>i.max<1),
    setQty:(key,q)=>setLines(L=>L.map(l=>k(key)(l)?{...l,qty:Math.max(1,Math.min(q,CAP))}:l)),
    remove:key=>setLines(L=>L.filter(l=>!k(key)(l))),clear:()=>setLines([]),
    openBag:()=>{setFlash(null);setStep("bag");setBagOpen(true)},closeBag:()=>setBagOpen(false)};
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
