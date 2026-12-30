import { useState } from 'react';
import { ArrowUpRight, CircleHelp, ShieldOff } from 'lucide-react';
import { DemoNotice, PageIntro, Panel } from '../components/ui/ScreenPrimitives.jsx';
import { platforms } from '../data/demoData.js';
import PlatformIcon from '../components/ui/PlatformIcon.jsx';

const descriptions = {
  instagram: 'Share visual stories, reels, and updates.',
  facebook: 'Keep your community in the loop.',
  x: 'Join conversations and share short updates.',
  youtube: 'Plan video releases and channel updates.',
  whatsapp: 'Prepare business messaging for later.',
};

export default function AccountsPage() {
  const [notice, setNotice] = useState('');
  return (
    <div className="screen-page">
      <PageIntro eyebrow="WORKSPACE · CHANNELS" title="Accounts" description="See where a real connection would be managed. No social accounts are connected in this prototype." />
      <DemoNotice message={notice} onDismiss={() => setNotice('')} />
      <Panel className="connection-notice"><div className="connection-notice-icon"><ShieldOff size={18} /></div><div><strong>Connections are not configured</strong><p>These cards are interface previews. A platform will only show as connected after an official API connection is verified.</p></div><span className="status-badge status-notConnected">5 not connected</span></Panel>
      <div className="account-grid">{platforms.map((platform) => <Panel className="account-card" key={platform.id}>
        <div className="account-card-top"><span className="platform-logo" style={{ '--platform-color': platform.color, '--platform-tint': platform.tint }}><PlatformIcon id={platform.id} size={22} /></span><span className="status-badge status-notConnected">Not connected</span></div>
        <div className="account-card-title"><h3>{platform.name}</h3><p>{descriptions[platform.id]}</p></div>
        <div className="account-card-bottom"><span><CircleHelp size={14} /> API access required</span><button className="button button-secondary button-small" type="button" onClick={() => setNotice(`${platform.name} connection is unavailable in this demo.`)}>Connect <ArrowUpRight size={14} /></button></div>
      </Panel>)}</div>
      <Panel className="account-help"><div className="help-icon"><CircleHelp size={17} /></div><div><strong>What does “not connected” mean?</strong><p>RovaSocial has no access to these platforms yet. Connecting and verifying an official provider is outside this UI demo phase.</p></div></Panel>
    </div>
  );
}
