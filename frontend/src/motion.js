// Desktop-only motion: smooth (inertial) wheel scrolling, gentle parallax and a slow zoom on big photos.
// Phones, touch screens, small windows and reduced motion get the native scroll and none of this, so they stay light.
import Lenis from "lenis";
const PX=[[".bhero .hero-copy",-.18],[".mcopy",-.1],[".ltx",.07],[".craft-copy",.06],[".stmt p",-.05],[".look-h h1",-.12]];
const ZOOM=[".bhero .hero-img",".mimg"];
export function startMotion(){
  const ok=matchMedia("(hover:hover) and (pointer:fine) and (min-width:901px)").matches&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
  if(!ok)return;
  document.documentElement.classList.add("lux");
  const lenis=new Lenis({lerp:.085,wheelMultiplier:.95,smoothWheel:true,
    prevent:n=>!!n.closest?.("dialog,.bagd,.picker,.pk,.menud,.wrow,.gal,.pk-l,[data-lenis-prevent]")});
  window.__lenis=lenis;
  // freeze the page while a modal dialog or the picker is open
  const mo=new MutationObserver(()=>{const busy=!!document.querySelector("dialog[open],.picker");busy?lenis.stop():lenis.start()});
  mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["open"]});
  let vh=innerHeight;addEventListener("resize",()=>{vh=innerHeight});
  const frame=()=>{
    for(const [sel,k] of PX)for(const el of document.querySelectorAll(sel)){const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)continue;
      el.style.translate=`0 ${((r.top+r.height/2-vh/2)*k).toFixed(1)}px`;
      if(sel===".bhero .hero-copy")el.style.opacity=Math.max(0,1-Math.max(0,-r.top+80)/(vh*.55)).toFixed(3)}
    for(const sel of ZOOM)for(const el of document.querySelectorAll(sel)){const box=el.parentElement.getBoundingClientRect();if(box.bottom<0||box.top>vh)continue;
      const p=Math.min(1,Math.max(0,(vh-box.top)/(vh+box.height)));el.style.scale=(1+p*.09).toFixed(4)}
  };
  lenis.on("scroll",frame);
  const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);frame();
}
