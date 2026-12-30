import { Link } from 'react-router-dom';

export default function PublicBrand({ light = false }) {
  return <Link to="/" className={`public-brand${light ? ' public-brand-light' : ''}`} aria-label="RovaSocial home"><span className="public-brand-mark">R</span><span><strong>RovaSocial</strong><small>by RovaWare Technologies</small></span></Link>;
}
