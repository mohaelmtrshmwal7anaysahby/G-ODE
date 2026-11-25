import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {src} from "../data";
// "In detail": the product photo told like a short presentation. As you scroll, the details appear one at a time:
// a gold thread runs from the last detail to the next one (the hand-off), its point lights up, a line draws out to the note,
// then the note writes in. At the end every detail stays on screen together.
// Points come from /admin → Details (p.details) or, for the demo photos, from data.js (dt). x/y are fractions of the whole photo.
// Phones: same steps, but only the thread on the photo and one note card under it (no side lines), so it stays light.
// Reduced motion: no pinning, no animation, everything shown at once.
const wide=()=>matchMedia("(min-width:901px)").matches,calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(f,a,b)=>cl((f-a)/(b-a));
// side: split around the middle of the points (not of the photo), so the notes stay balanced left and right
export const points=p=>{const L=(p?.details?.length?p.details:p?.dt||[]).slice().sort((a,b)=>a.y-b.y);if(!L.length)return L;
  const xs=L.map(d=>d.x),mid=(Math.min(...xs)+Math.max(...xs))/2;return L.map(d=>({...d,l:L.length>1&&d.x<mid}))};
// variant="frame": the home page version, a framed still photo whose lines draw in once when it comes into view (no pinning).
export default function Anatomy({p,variant,eyebrow="In detail",children}){
  const frame=variant==="frame";
  const pts=points(p),n=pts.length,sec=useRef(),box=useRef(),img=useRef(),tip=useRef(),bar=useRef(),
    notes=useRef([]),lead=useRef([]),pass=useRef([]),pins=useRef([]),cards=useRef([]),
    [lay,setLay]=useState(null),[act,setAct]=useState(0),[still,setStill]=useState(false),[inv,setInv]=useState(false),[mob,setMob]=useState(false);
  // geometry: notes level with their points (pushed apart when close), lead lines pin → note, and hand-off threads pin → next pin
  const place=()=>{
    const b=box.current,im=img.current;if(!b||!im||!im.complete||!im.naturalWidth){setLay(null);return}
    const W=wide();setMob(!W);const B=b.getBoundingClientRect(),I=im.getBoundingClientRect(),ix=I.left-B.left,iy=I.top-B.top,gap=16,out={};
    pts.forEach((d,i)=>out[i]={px:ix+d.x*I.width,py:iy+d.y*I.height});
    if(W)for(const left of[true,false]){let last=-1e9;const mine=[];
      pts.forEach((d,i)=>{if(d.l!==left)return;const el=notes.current[i];if(!el)return;const h=el.offsetHeight,o=out[i];
        o.top=Math.max(o.py-14,last+gap);o.h=h;last=o.top+h;mine.push(i)});
      let floor=B.height;for(const i of mine.reverse()){const o=out[i];o.top=Math.max(0,Math.min(o.top,floor-o.h));floor=o.top-gap}}
    pts.forEach((d,i)=>{const o=out[i];
      if(W){const el=notes.current[i],R=el.getBoundingClientRect(),ex=d.l?R.right-B.left+16:R.left-B.left-16,ey=o.top+14;o.lead=`M${o.px},${o.py} L${d.l?ex+34:ex-34},${ey} L${ex},${ey}`}
      if(i>0){const a=out[i-1],mx=(a.px+o.px)/2,my=(a.py+o.py)/2,dx=o.px-a.px,dy=o.py-a.py,L=Math.hypot(dx,dy)||1,bend=Math.min(60,L*.28)*(i%2?1:-1);
        o.pass=`M${a.px},${a.py} Q${mx-dy/L*bend},${my+dx/L*bend} ${o.px},${o.py}`}});
    setLay({w:B.width,h:B.height,o:out,iw:I.width,ih:I.height});
  };
  useLayoutEffect(()=>{setStill(frame||calm());place()},[p?.id,n]);
  useEffect(()=>{if(!frame||!sec.current)return;const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setInv(true);io.disconnect()}},{threshold:.35});io.observe(sec.current);return()=>io.disconnect()},[frame]);
  useEffect(()=>{const b=box.current;if(!b)return;const ro=new ResizeObserver(()=>place());ro.observe(b);const im=img.current;im?.addEventListener("load",place);
    return()=>{ro.disconnect();im?.removeEventListener("load",place)}},[p?.id,n]);
  // the presentation: scroll position → which detail is showing and how far each line has drawn (no re-render per frame)
  useEffect(()=>{if(!lay||still)return;let raf=0,live=false,last=-1;
    const set=(el,f)=>{if(el)el.style.strokeDashoffset=String(1-f)};
    const tick=()=>{raf=live?requestAnimationFrame(tick):0;const s=sec.current;if(!s)return;
      const r=s.getBoundingClientRect(),run=s.offsetHeight-innerHeight,t=cl(-r.top/Math.max(1,run))*(n+.7);
      if(t===last)return;last=t;let head=null,cur=-1,curTxt=0;
      for(let i=0;i<n;i++){const f=cl(t-i),hand=i?seg(f,0,.3):1,ln=seg(f,i?.3:.05,i?.62:.45),txt=mob?seg(f,i?.3:.05,i?.55:.35):seg(f,i?.58:.4,i?.85:.75),past=t>i+1&&t<n;
        set(pass.current[i],hand);set(lead.current[i],ln);
        const pin=pins.current[i];if(pin){pin.classList.toggle("lit",f>(i?.3:.02));pin.classList.toggle("past",past)}
        const nt=notes.current[i];if(nt){nt.style.opacity=String(txt*(past?.42:1));nt.style.transform=`translateY(${(1-txt)*12}px)`}
        if(txt>0)cur=i,curTxt=txt;
        if(i&&hand>0&&hand<1)head=[pass.current[i],hand];else if(ln>0&&ln<1&&lead.current[i])head=[lead.current[i],ln]}
      // phones: one note card at a time, the newest one that has started to appear
      cards.current.forEach((cd,i)=>{if(!cd)return;const on=i===cur;cd.style.opacity=on?String(curTxt):"0";cd.style.transform=`translateY(${on?(1-curTxt)*12:0}px)`;cd.style.visibility=on?"visible":"hidden"});
      const k=Math.min(n-1,Math.floor(t));setAct(a=>a===k?a:k);
      if(bar.current)bar.current.style.transform=`scaleX(${cl(t/(n+.2))})`;
      const tp=tip.current;if(tp){if(head&&head[0]){const P=head[0],q=P.getPointAtLength(P.getTotalLength()*head[1]);tp.setAttribute("cx",q.x);tp.setAttribute("cy",q.y);tp.style.opacity=1}else tp.style.opacity=0}
      s.classList.toggle("done",t>=n);
    };
    const io=new IntersectionObserver(([e])=>{live=e.isIntersecting;if(live&&!raf)raf=requestAnimationFrame(tick)});io.observe(sec.current);tick();
    return()=>{io.disconnect();cancelAnimationFrame(raf);live=false}},[lay,still,n,mob]);
  if(!n)return null;
  const o=lay?.o||{},A=pts[act]||pts[0],nn=i=>String(i+1).padStart(2,"0");
  const note=(d,i)=><div key={i} ref={e=>notes.current[i]=e} className="an-n" style={o[i]?.top!=null?{top:o[i].top}:undefined}>
    <span className="an-no">{nn(i)}</span><b className="serif">{d.t}</b>{d.d&&<span className="an-t">{d.d}</span>}</div>;
  // the plain list: read by screen readers, and shown on phones when still (in the frame version it sits above the caption)
  const list=<ol className="an-list">{pts.map((d,i)=><li key={i}><span className="an-no">{nn(i)}</span><div><b className="serif">{d.t}</b>{d.d&&<span className="an-t">{d.d}</span>}</div></li>)}</ol>;
  return <section id={frame?"in-detail":"details"} ref={sec} className={"anat"+(still?" still":" pres")+(frame?" frame":"")+(inv?" in":"")+(lay?" placed":"")} style={still?undefined:{"--steps":n}} aria-labelledby="an-h">
    <div className="an-sticky">
      <div className="an-head"><span className="caps">{eyebrow}</span><h2 id="an-h" className="serif">Made to be looked at <em>closely.</em></h2>
        {!still&&<div className="an-count caps" aria-hidden="true"><b>{nn(act)}</b><i/><span>{nn(n-1)}</span></div>}</div>
      <div className="an-stage" ref={box}>
        <div className="an-col l" aria-hidden={!still}>{pts.map((d,i)=>d.l&&note(d,i))}</div>
        <figure className="an-fig" style={{"--sx":A.x*100+"%","--sy":A.y*100+"%"}}>
          <img ref={img} src={src(p)} alt={p.name+", details"} decoding="async"/>{!still&&<span className="an-spot" aria-hidden="true"/>}
          {pts.map((d,i)=><span key={i} ref={e=>pins.current[i]=e} className={"an-pin"+(i===act&&!still?" cur":"")} style={{left:d.x*100+"%",top:d.y*100+"%"}} aria-hidden="true"><span>{i+1}</span></span>)}</figure>
        <div className="an-col r" aria-hidden={!still}>{pts.map((d,i)=>!d.l&&note(d,i))}</div>
        {lay&&<svg className="an-svg" width={lay.w} height={lay.h} aria-hidden="true">
          {pts.map((d,i)=>o[i]?.pass&&<path key={"p"+i} ref={e=>pass.current[i]=e} d={o[i].pass} pathLength="1" className="pass"/>)}
          {!mob&&pts.map((d,i)=>o[i]?.lead&&<path key={"l"+i} ref={e=>lead.current[i]=e} d={o[i].lead} pathLength="1" className="lead"/>)}
          {!still&&<circle ref={tip} r="3.2" className="tip"/>}</svg>}
        {/* v13: a round close-up of the detail being shown: its own close-up photo from /admin when there is one, otherwise the product photo magnified */}
        {!still&&lay&&o[act]&&(()=>{const L=mob?96:150,z=3,P=o[act],d=pts[act],below=P.py<L+30;
          const st={width:L,height:L,left:Math.max(0,Math.min(lay.w-L,P.px-L/2)),top:below?P.py+24:P.py-L-24,backgroundImage:`url(${d.img||src(p)})`,
            ...(d.img?{backgroundSize:"cover",backgroundPosition:"center"}:{backgroundSize:`${lay.iw*z}px ${lay.ih*z}px`,backgroundPosition:`${L/2-d.x*lay.iw*z}px ${L/2-d.y*lay.ih*z}px`})};
          return <span key={act} className="an-loupe" style={st} aria-hidden="true"/>})()}
      </div>
      <div className="an-cards" aria-hidden="true">{pts.map((d,i)=><div key={i} ref={e=>cards.current[i]=e} className="an-card"><span className="an-no">{nn(i)} / {nn(n-1)}</span><b className="serif">{d.t}</b>{d.d&&<span className="an-t">{d.d}</span>}</div>)}</div>
      {!still&&<div className="an-bar" aria-hidden="true"><i ref={bar}/></div>}
      {frame&&list}{children}
    </div>
    {!frame&&list}
  </section>;
}
