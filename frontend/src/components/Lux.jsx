// v14: one material language for the whole site.
//   GÉODE  opens the site (IntroMark: the brand name)
//   196    closes the order (Seal)
//   Ink    draws the story chapters (Plate)
//   Light  reveals each piece once, on the product page (see Product.jsx / .lit)
//   Glass  holds the choice: the buy panel on the photo and the bag drawer (frosted, as in the concept clip)
//   Thread sews the checkout steps (Thread) and closes into the Seal
// Everything is CSS + SVG, plays once, and is skipped for reduced motion.
import {useEffect,useRef,useState} from "react";import {createPortal} from "react-dom";import {SITE} from "../content";
const calm=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches}catch{return true}};
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,b)=>C((t-a)/(b-a)),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ei=x=>x*x*x,eo=x=>1-Math.pow(1-x,3);

// ---- The opening: the brand name (SITE.brand, e.g. GÉODE) is drawn in a thin gold line, the film's first frame fills the letters,
// then we pass through the thickest part of a letter into the film.
// Plays only when the old loader would have played (first visit to the home page in 12 hours), never with reduced motion.
// The word is sized to every screen: up to 84% of the width and half the height (phones, tablets, landscape, big screens).
export function IntroMark({poster,posterPhone,word=SITE.brand}){
  const [on,setOn]=useState(()=>typeof document!=="undefined"&&document.documentElement.classList.contains("intro")&&!calm());
  const svg=useRef(),raf=useRef();
  useEffect(()=>{if(!on)return;
    const s=svg.current,root=s.parentElement,gs=[...s.querySelectorAll(".i-g")],ol=s.querySelector(".i-ol"),im=s.querySelector("image");
    let t0=null,done=false,started=false;
    const end=()=>{if(done)return;done=true;cancelAnimationFrame(raf.current);root.classList.add("out");setTimeout(()=>{setOn(false);document.documentElement.classList.remove("intro")},650)};
    const start=()=>{if(started||done)return;started=true;
      const W=innerWidth,H=innerHeight,FONT=f=>`500 ${f}px "Cormorant Garamond", Georgia, serif`;
      // size: measure the word once, then fit it to the screen
      const c=document.createElement("canvas"),x=c.getContext("2d");x.font=FONT(100);const m=x.measureText(word);
      const w100=m.width||300,asc100=m.actualBoundingBoxAscent||72,des100=m.actualBoundingBoxDescent||2;
      const fs=Math.max(28,Math.min(W*.84/(w100/100),H*.5/((asc100+des100)/100))),base=H/2+(asc100-des100)/100*fs/2;
      [...s.querySelectorAll("text")].forEach(t=>{t.setAttribute("font-size",fs);t.setAttribute("x",W/2);t.setAttribute("y",base)});
      // where to fly in: the point deepest inside the letters (furthest from any edge, left/right/up/down), on a half-size copy
      let O=[W/2,H/2],R=fs*.04;
      try{const k=.5,w=Math.ceil(W*k),h=Math.ceil(H*k);c.width=w;c.height=h;x.setTransform(k,0,0,k,0,0);x.font=FONT(fs);x.textAlign="center";x.fillText(word,W/2,base);
        const d=x.getImageData(0,0,w,h).data,n=w*h,A=new Uint16Array(n),B=new Uint16Array(n),ink=i=>d[i*4+3]>160;
        for(let y=0;y<h;y++){let r=0;for(let X=0;X<w;X++){const i=y*w+X;r=ink(i)?r+1:0;A[i]=r}r=0;for(let X=w-1;X>=0;X--){const i=y*w+X;r=ink(i)?r+1:0;A[i]=Math.min(A[i],r)}}
        for(let X=0;X<w;X++){let r=0;for(let y=0;y<h;y++){const i=y*w+X;r=ink(i)?r+1:0;B[i]=r}r=0;for(let y=h-1;y>=0;y--){const i=y*w+X;r=ink(i)?r+1:0;B[i]=Math.min(B[i],r)}}
        let best=0,bi=-1;for(let i=0;i<n;i++){const v=Math.min(A[i],B[i]);if(v>best){best=v;bi=i}}
        if(bi>=0){O=[(bi%w+.5)/k,(Math.floor(bi/w)+.5)/k];R=best/k}}catch{}
      // how far to zoom so that letter covers the whole screen from that point
      const far=Math.max(Math.hypot(O[0],O[1]),Math.hypot(W-O[0],O[1]),Math.hypot(O[0],H-O[1]),Math.hypot(W-O[0],H-O[1]));
      const Z=Math.min(900,Math.max(40,far/Math.max(1,R)*1.8)),len=Math.round(fs*6);ol.style.strokeDasharray=len;
      const f=now=>{t0??=now;const t=(now-t0)/1000;
        ol.style.strokeDashoffset=len*(1-eio(P(t,0,1.2)));im.style.opacity=eo(P(t,.6,1.5));
        const sc=Math.pow(Z,ei(P(t,1.9,3.2)));gs.forEach(g=>g.setAttribute("transform",`translate(${O[0]} ${O[1]}) scale(${sc}) translate(${-O[0]} ${-O[1]})`));ol.style.opacity=1-P(t,1.9,2.3);
        if(t>=3.1)return end();raf.current=requestAnimationFrame(f)};
      root.classList.add("go");raf.current=requestAnimationFrame(f)};
    // wait for the brand font (max 1.5 s, then the fallback serif is used)
    Promise.race([document.fonts?.load(`500 100px "Cormorant Garamond"`,word)||Promise.resolve(),new Promise(r=>setTimeout(r,1500))]).then(start,start);
    const skip=()=>end();addEventListener("keydown",skip);addEventListener("wheel",skip,{passive:true});addEventListener("touchstart",skip,{passive:true});
    return()=>{cancelAnimationFrame(raf.current);removeEventListener("keydown",skip);removeEventListener("wheel",skip);removeEventListener("touchstart",skip)};
  },[on]);
  if(!on)return null;
  const img=(typeof innerWidth!=="undefined"&&innerWidth<=900&&posterPhone)||poster;
  return createPortal(<div className="intro196" role="img" aria-label={word} onClick={e=>e.currentTarget.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true}))}>
    <svg ref={svg} width="100%" height="100%" aria-hidden="true">
      <defs><mask id="imark" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#000"/><g className="i-g"><text textAnchor="middle" fill="#fff">{word}</text></g></mask></defs>
      <g mask="url(#imark)"><image href={img} y="-45%" width="100%" height="160%" preserveAspectRatio="xMidYMid slice" style={{opacity:0}}/></g>
      <g className="i-g"><text className="i-ol" textAnchor="middle" fill="none">{word}</text></g>
    </svg></div>,document.body);
}
export const Intro196=IntroMark; // old name, kept so nothing else breaks

// ---- Ink: an engraved plate that inks in once when it comes into view
export function Plate({src,no,caption,className=""}){
  const r=useRef();
  useEffect(()=>{const el=r.current;if(!el)return;if(calm()){el.classList.add("in");return}
    const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){el.classList.add("in");io.disconnect()}},{threshold:.35});io.observe(el);return()=>io.disconnect()},[]);
  return <figure ref={r} className={"plate "+className}>
    <div className="pl-art"><img src={src} alt={caption} loading="lazy" decoding="async"/></div>
    <figcaption><span className="caps">Plate {no}</span><em className="serif">{caption}</em><span className="caps">196</span></figcaption>
  </figure>;
}

// ---- Thread: the checkout steps, sewn one stitch line at a time (Bag · Details · Payment · Done)
const STEPS=["Bag","Details","Payment","Done"];
export function Thread({n}){
  return <div className="thread" style={{"--k":(n-1)/(STEPS.length-1)}} role="list" aria-label={`Step ${n} of ${STEPS.length}: ${STEPS[n-1]}`}>
    <i className="th-line" aria-hidden="true"><i/></i>
    {STEPS.map((t,i)=><span role="listitem" key={t} className={i+1<n?"was":i+1===n?"on":""} aria-current={i+1===n?"step":undefined}><b aria-hidden="true"/>{t}</span>)}
  </div>;
}

// ---- Seal: the thread runs in from the right, closes into a circle and 196 is embroidered, with the order number around it
export function Seal({orderRef}){
  const t=`ORDER ${orderRef} · RECEIVED · CLASS 196 · KASR AL AINY · `,d1="M 1400 10 H 150 a 140 140 0 1 0 0.01 0";
  return <div className="oseal" aria-hidden="true">
    <svg viewBox="0 0 300 300">
      <defs><path id="sealring" d="M 22 150 a 128 128 0 1 1 256 0 a 128 128 0 1 1 -256 0"/>
        <mask id="sealsew" maskUnits="userSpaceOnUse" x="-40" y="-40" width="1500" height="380"><path className="m1" d={d1} pathLength="1"/><circle className="m2" cx="150" cy="150" r="116" pathLength="1" transform="rotate(-90 150 150)"/></mask></defs>
      <g mask="url(#sealsew)"><path className="s1" d={d1}/><circle className="s2" cx="150" cy="150" r="116"/></g>
      <text className="sr"><textPath href="#sealring" textLength="800" lengthAdjust="spacing">{t+t}</textPath></text>
    </svg>
    <span className="o-sat">196</span>
  </div>;
}

// ---- Light + glass: the product page opens as a stage. The main photo sits in near darkness, a soft light visits the print
// and the details (their names appear beside it), then the photo is fully lit and the frosted-glass buy panel settles on it.
// Once per piece per visitor; afterwards (and with reduced motion) the stage opens lit, with the panel in place.
export function Stage({img,pos,spots,reveal,left,panel,onOpen}){
  const box=useRef(),[done,setDone]=useState(!reveal),[note,setNote]=useState(null),[away,setAway]=useState(false);
  // the glass steps back as the visitor scrolls on, and returns when they come back up
  useEffect(()=>{const el=box.current;if(!el)return;const io=new IntersectionObserver(([e])=>setAway(e.intersectionRatio<.62&&e.boundingClientRect.top<0),{threshold:[0,.2,.4,.62,.8,1]});io.observe(el);return()=>io.disconnect()},[]);
  useEffect(()=>{setDone(!reveal);setNote(null);if(!reveal)return;
    const el=box.current,ph=el.querySelector(".stg-ph"),base=el.querySelector(".stg-base"),lit=el.querySelector(".stg-lit");let raf,t0=null,stop=false;
    const map=()=>{const W=ph.clientWidth,H=ph.clientHeight,iw=base.naturalWidth||3,ih=base.naturalHeight||4,s=Math.max(W/iw,H/ih),rw=iw*s,rh=ih*s,[px,py]=(pos||"50% 50%").split(" ").map(v=>parseFloat(v)/100);
      return q=>[(W-rw)*px+q.x*rw,(H-rh)*py+q.y*rh]};
    const go=()=>{const m=map(),S=spots.map(q=>({...m(q),0:m(q)[0],1:m(q)[1],t:q.t})),k=ph.clientHeight/900,R=r=>r*Math.max(.6,k);
      const a=S[0],b=S[1]||a,c=S[2]||a,diag=Math.hypot(ph.clientWidth,ph.clientHeight);
      const K=[[0,a,0],[.6,a,R(150)],[1.9,a,R(210),null],[3.0,b,R(210),1],[4.1,c,R(190),2],[5.2,a,R(230)],[6.2,a,diag]];
      const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,C=(x)=>Math.min(1,Math.max(0,x));
      const f=now=>{if(stop)return;t0??=now;const t=(now-t0)/1000;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const A=K[i],B=K[i+1],p=eio(C((t-A[0])/(B[0]-A[0])));
        const x=A[1][0]+(B[1][0]-A[1][0])*p,y=A[1][1]+(B[1][1]-A[1][1])*p,r=Math.max(1,A[2]+(B[2]-A[2])*p);
        const mk=`radial-gradient(circle ${r}px at ${x}px ${y}px,#000 0%,rgba(0,0,0,.85) 35%,rgba(0,0,0,.35) 65%,transparent 100%)`;lit.style.webkitMaskImage=lit.style.maskImage=mk;
        const z=1.14-.14*eio(C((t-5.4)/1.6));ph.style.setProperty("--z",z.toFixed(4));
        const n=t>2.3&&t<3.5?S[1]:t>3.6&&t<4.7?S[2]:null;setNote(n&&n!==a&&n.t?{x:n[0],y:n[1],t:n.t}:null);
        if(t>=6.4){lit.style.webkitMaskImage=lit.style.maskImage="none";setDone(true);return}raf=requestAnimationFrame(f)};
      raf=requestAnimationFrame(f)};
    if(base.complete&&base.naturalWidth)go();else base.addEventListener("load",go,{once:true});
    const skip=()=>{stop=true;cancelAnimationFrame(raf);lit.style.webkitMaskImage=lit.style.maskImage="none";ph.style.setProperty("--z",1);setNote(null);setDone(true)};
    el.addEventListener("pointerdown",skip,{once:true});addEventListener("wheel",skip,{once:true,passive:true});addEventListener("keydown",skip,{once:true});
    return()=>{stop=true;cancelAnimationFrame(raf);el.removeEventListener("pointerdown",skip);removeEventListener("wheel",skip);removeEventListener("keydown",skip)};
  },[img,reveal]);
  return <section ref={box} className={"stage"+(done?" is-lit":" is-dark")+(away?" away":"")}>
    <div className="stg-ph" style={{"--z":reveal?1.14:1,"--o":pos}} onClick={done?onOpen:undefined}>
      <img className="stg-base" src={img} alt="" style={{objectPosition:pos}} fetchpriority="high"/>
      <img className="stg-lit" src={img} alt="" aria-hidden="true" style={{objectPosition:pos}}/>
      {note&&<span className="stg-note caps" style={{left:note.x,top:note.y}} aria-hidden="true"><span>{note.t}</span><b/></span>}
    </div>
    <div className="stg-copy">{left}</div>
    <div className="stg-panel">{panel}</div>
  </section>;
}
