import i1 from "./assets/img1.jpg";
import i2 from "./assets/img2.jpg";
import i3 from "./assets/img3.jpg";
import i4 from "./assets/img4.jpg";
export const IMG={1:i1,2:i2,3:i3,4:i4};
// presentation data per product id (image + crops; lp = where the v14 light lands first on the main photo [x, y]; np = name-print spot [x, y, font size] as fractions of the photo, where a name print sits); text/price/stock come from the API
// dt = detail callouts for the demo photos (x, y as fractions of the whole photo). Real products set theirs in /admin → Details.
export const VIS={
  1:{img:4,pos:"50% 72%",np:[.667,.607,.024],c:[["69% 78%",2.6],["44% 30%",2.2]],dt:[
    {x:.5,y:.45,t:"Ribbed cuffs",d:"Close at the wrist and keep their shape, wash after wash."},
    {x:.42,y:.55,t:"Oversized fit",d:"Dropped shoulder, relaxed through the body."},
    {x:.69,y:.69,t:"The clock tower",d:"Drawn on campus, printed across the back."},
    {x:.47,y:.68,t:"400 gsm fleece",d:"Brushed inside. Heavy enough to hold its shape for years."},
    {x:.62,y:.85,t:"The lettering",d:"Arabic script in ink and brick red, under the tower."}]},
  2:{img:1,pos:"50% 60%",np:[.265,.547,.026],c:[["70% 78%",2.3],["47% 27%",2.5]],dt:[
    {x:.27,y:.3,t:"The hood",d:"Deep enough to wear up, sits clean when it is down."},
    {x:.49,y:.52,t:"Dropped shoulder",d:"A relaxed line that falls straight from the shoulder."},
    {x:.08,y:.56,t:"400 gsm fleece",d:"Brushed inside. Heavy, soft and warm."},
    {x:.24,y:.7,t:"The clock tower",d:"Drawn on campus, printed across the back."},
    {x:.33,y:.86,t:"The lettering",d:"Arabic script in ink and brick red."}]},
  3:{img:2,pos:"50% 55%",np:[.585,.49,.018],c:[["57% 44%",3.4],["55% 66%",2]],dt:[
    {x:.73,y:.43,t:"Ribbed cuffs",d:"Close at the wrist and keep their shape."},
    {x:.53,y:.455,t:"The crest",d:"The tower, small, over the heart."},
    {x:.62,y:.52,t:"400 gsm fleece",d:"Brushed inside. Heavy enough to hold its shape for years."},
    {x:.52,y:.575,t:"Kangaroo pocket",d:"Cut wide, with clean stitched edges."}]}
};
export const DEF={pos:"50% 50%",np:[.5,.45,.03],c:[["50% 30%",2],["50% 70%",2]]}; // crops for products added from /admin
export const src=p=>p.image||IMG[p.img];
export const SIZES=["S","M","L","XL"];
export const money=n=>n>0?"EGP "+n.toLocaleString("en-US"):"EGP 000";
// rough size suggestion for the relaxed fit (height cm, weight kg)
export function recommendSize(h,w){h=+h;w=+w;if(!(h>100&&w>30))return null;let i=w<62?0:w<75?1:w<88?2:3;if(h>185)i++;if(h<165)i--;return SIZES[Math.min(3,Math.max(0,i))]}
