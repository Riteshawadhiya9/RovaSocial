import { SiFacebook, SiInstagram, SiWhatsapp, SiX, SiYoutube } from 'react-icons/si';

const icons = { instagram: SiInstagram, facebook: SiFacebook, x: SiX, youtube: SiYoutube, whatsapp: SiWhatsapp };
export default function PlatformIcon({ id, size = 16 }) {
  const Icon = icons[id];
  return Icon ? <Icon size={size} aria-hidden="true" focusable="false" /> : null;
}
