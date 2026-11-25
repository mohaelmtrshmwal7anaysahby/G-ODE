import {useEffect,useRef,useState} from "react";
// Small presentation helpers: magnifier lens, pinch-zoom box, illustrated size guide, custom cursor, image shimmer.
const fine=()=>matchMedia("(hover:hover) and (pointer:fine)").matches,calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;

// Desktop: a round lens follows the pointer over a photo and shows the fabric and stitching at 2.6x.
export function Lens({src,pos="50% 50%",children,z=2.6,size=200}){
  const box=useRef(),[l,setL]=useState(null),nat=useRef(null);
  useEffect(()=>{const i=new Image();i.onload=()=>nat.current=[i.naturalWidth,i.naturalHeight];i.src=src},[src]);
  const move=e=>{if(!fine()||!nat.current)return;const r=box.current.getBoundingClientRect(),[iw,ih]=nat.current,s=Math.max(r.width/iw,r.height/ih),rw=iw*s,rh=ih*s;
    const [px,py]=pos.split(" ").map(v=>parseFloat(v)/100),ox=(r.width-rw)*px,oy=(r.height-rh)*py,mx=e.clientX-r.left,my=e.clientY-r.top;
    setL({x:mx,y:my,bs:`${rw*z}px ${rh*z}px`,bp:`${-((mx-ox)*z-size/2)}px ${-((my-oy)*z-size/2)}px`})};
  return <div ref={box} className="lensbox" onMouseMove={move} onMouseLeave={()=>setL(null)}>{children}
    {l&&<div className="lens" aria-hidden="true" style={{width:size,height:size,left:l.x-size/2,top:l.y-size/2,backgroundImage:`url(${src})`,backgroundSize:l.bs,backgroundPosition:l.bp}}/>}</div>;
}

// Mobile: two-finger pinch (and drag) to zoom inside the full-screen photo viewer. Double-tap resets.
export function Pinch({children,onZoom}){
  const el=useRef(),st=useRef({p:new Map(),s:1,x:0,y:0,d0:0,s0:1,m0:null,x0:0,y0:0,last:0}),[t,setT]=useState({s:1,x:0,y:0});
  const apply=()=>{const S=st.current;setT({s:S.s,x:S.x,y:S.y});onZoom&&onZoom(S.s>1.02)};
  const down=e=>{const S=st.current;if(e.pointerType==="mouse")return;el.current.setPointerCapture(e.pointerId);S.p.set(e.pointerId,[e.clientX,e.clientY]);
    if(S.p.size===2){const [a,b]=[...S.p.values()];S.d0=Math.hypot(a[0]-b[0],a[1]-b[1]);S.s0=S.s;S.m0=[(a[0]+b[0])/2,(a[1]+b[1])/2];S.x0=S.x;S.y0=S.y}
    else if(S.p.size===1){S.m0=[e.clientX,e.clientY];S.x0=S.x;S.y0=S.y;const now=Date.now();if(now-S.last<300){S.s=1;S.x=0;S.y=0;apply()}S.last=now}};
  const move=e=>{const S=st.current;if(!S.p.has(e.pointerId))return;S.p.set(e.pointerId,[e.clientX,e.clientY]);
    if(S.p.size===2){const [a,b]=[...S.p.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];S.s=Math.min(4,Math.max(1,S.s0*d/S.d0));S.x=S.x0+m[0]-S.m0[0];S.y=S.y0+m[1]-S.m0[1];apply()}
    else if(S.p.size===1&&S.s>1){S.x=S.x0+e.clientX-S.m0[0];S.y=S.y0+e.clientY-S.m0[1];apply()}};
  const up=e=>{const S=st.current;S.p.delete(e.pointerId);if(S.s<=1.02){S.s=1;S.x=0;S.y=0;apply()}if(S.p.size===1){const [a]=[...S.p.values()];S.m0=a;S.x0=S.x;S.y0=S.y}};
  return <div ref={el} className="pinch" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <div className="pinch-in" style={{transform:`translate(${t.x}px,${t.y}px) scale(${t.s})`}}>{children}</div></div>;
}

// Flat drawing of the hoodie with the three measurements; the numbers follow the size picked in the table.
export function SizeArt({guide,size,onSize}){
  const cols=guide.cols,row=guide.rows.find(r=>r[0]===size)||guide.rows[1]||guide.rows[0],[hi,setHi]=useState(null),val=k=>row[cols.indexOf(k)];
  const M=({k,children})=><g className={"m"+(hi===k?" on":"")} onMouseEnter={()=>setHi(k)} onMouseLeave={()=>setHi(null)}>{children}</g>;
  return <div className="sgart">
    <svg viewBox="0 0 320 300" role="img" aria-label={`Hoodie measurements for size ${row[0]}: chest ${val("Chest")} cm, length ${val("Length")} cm, sleeve ${val("Sleeve")} cm`}>
      <path className="hd" d="M120 40 C125 18 195 18 200 40 L232 52 L292 170 L262 184 L222 108 L222 270 L98 270 L98 108 L58 184 L28 170 L88 52 Z"/>
      <path className="hd thin" d="M120 40 C130 70 190 70 200 40 M138 70 L138 100 M182 70 L182 100 M128 200 L192 200 L198 236 L122 236 Z M98 258 L222 258"/>
      <M k="Chest"><line x1="98" y1="122" x2="222" y2="122"/><path d="M98 116 v12 M222 116 v12"/><text x="160" y="114">{val("Chest")} cm</text></M>
      <M k="Length"><line x1="246" y1="52" x2="246" y2="270" transform="translate(0 0)"/><path d="M240 52 h12 M240 270 h12"/><text x="252" y="230" className="l">{val("Length")}</text></M>
      <M k="Sleeve"><line x1="200" y1="40" x2="277" y2="177"/><text x="262" y="120" className="l">{val("Sleeve")}</text></M>
    </svg>
    <div className="sgsizes" role="group" aria-label="Show measurements for size">{guide.rows.map(r=><button key={r[0]} type="button" aria-pressed={r[0]===row[0]} onClick={()=>onSize(r[0])}>{r[0]}</button>)}</div>
    <ul className="sgkey">{["Chest","Length","Sleeve"].map(k=><li key={k} className={hi===k?"on":""} onMouseEnter={()=>setHi(k)} onMouseLeave={()=>setHi(null)}><span className="caps">{k}</span><b className="serif">{val(k)} cm</b></li>)}</ul>
  </div>;
}

// Desktop cursor: a dot and a ring that grows over photos, links and buttons ("View" over product photos).
export function Cursor(){
  const ring=useRef(),[on,setOn]=useState(false);
  useEffect(()=>{
    if(!fine()||calm())return;setOn(true);
    let x=-100,y=-100,rx=-100,ry=-100,raf;
    const mv=e=>{x=e.clientX;y=e.clientY;const t=e.target.closest?.("a,button,summary,label,[role=button],.g,.panel,.card,.lensbox,select,input,textarea");
      const r=ring.current;if(!r)return;r.dataset.k=e.target.closest?.("dialog,.bagd,[role=dialog]")?"off":!t?"":t.matches(".lensbox")?"lens":t.matches("input,textarea,select")?"text":t.closest(".card .ph,.panel,.g")?"view":"link";if(rx<-50){rx=x;ry=y}r.style.opacity=""};
    const tick=()=>{rx+=(x-rx)*.18;ry+=(y-ry)*.18;if(ring.current)ring.current.style.transform=`translate(${rx}px,${ry}px)`;raf=requestAnimationFrame(tick)};
    const out=()=>{if(ring.current)ring.current.style.opacity=0};addEventListener("mousemove",mv,{passive:true});document.addEventListener("mouseleave",out);tick();
    return()=>{cancelAnimationFrame(raf);removeEventListener("mousemove",mv);document.removeEventListener("mouseleave",out)};
  },[]);
  return on?<><div ref={ring} className="cring" aria-hidden="true"><span>View</span></div></>:null;
}

// Photos fade in over a shimmer once loaded (a capture listener marks every <img> that finishes loading).
export function watchImages(){
  const mark=e=>{if(e.target?.tagName==="IMG")e.target.classList.add("ld")};
  document.addEventListener("load",mark,true);document.addEventListener("error",mark,true);
}
