import {useEffect,useState} from "react";
const cur=()=>document.documentElement.dataset.theme||"light";
export function applyTheme(t){
  document.documentElement.dataset.theme=t;
  document.querySelector("meta[name=theme-color]")?.setAttribute("content",t==="dark"?"#0c0a08":"#f2ede2");
}
// follows the device setting until the visitor picks one; the pick is remembered
export function useTheme(){
  const [t,setT]=useState(cur);
  useEffect(()=>{
    const mq=matchMedia("(prefers-color-scheme:dark)"),f=e=>{};
    mq.addEventListener("change",f);
    const o=new MutationObserver(()=>setT(cur()));o.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    return()=>{mq.removeEventListener("change",f);o.disconnect()};
  },[]);
  const toggle=()=>{
    const n=cur()==="dark"?"light":"dark",h=document.documentElement;
    try{localStorage.theme=n}catch{}
    h.classList.add("theming");applyTheme(n);setTimeout(()=>h.classList.remove("theming"),450);
  };
  return [t,toggle];
}
