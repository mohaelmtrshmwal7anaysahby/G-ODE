import {Link} from "react-router-dom";import {SITE} from "../content";import {useTheme} from "../theme";
export default function Footer(){
  const [theme,toggle]=useTheme(),c=SITE.contact,ext={target:"_blank",rel:"noreferrer"};
  return <footer className="foot"><div className="cols"><div className="big">{SITE.brand}</div>
    <div className="caps">Shop<Link to="/collection">The collection</Link><Link to="/collection?f=Seniors">Seniors</Link><Link to="/collection?f=Semi-seniors">Semi-seniors</Link><Link to="/lookbook">Lookbook</Link><Link to="/track">Track order</Link></div>
    <div className="caps">Contact
      {c.email&&<a href={`mailto:${c.email}`}>{c.email}</a>}
      {c.instagram&&<a href={`https://instagram.com/${c.instagram}`} {...ext}>Instagram</a>}
      {c.whatsapp&&<a href={`https://wa.me/${c.whatsapp}`} {...ext}>WhatsApp</a>}
      <button type="button" className="tgl" onClick={toggle}>{theme==="dark"?"Light mode":"Dark mode"}</button></div></div>
    <div className="bt caps"><span>© {new Date().getFullYear()} {SITE.brand}</span><Link to="/policies">Policies &amp; privacy</Link></div></footer>;
}
