import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Moon, Sun, UserRound, Building2, MonitorCog } from 'lucide-react';
import { PageIntro, Panel } from '../components/ui/ScreenPrimitives.jsx';
import { useTheme } from '../app/useTheme.js';
import { useAuth } from '../app/useAuth.js';
import { apiRequest } from '../features/api/client.js';
import { getDrafts } from '../features/drafts/draftStore.js';
import { listLocalMedia } from '../features/media/localMediaStore.js';
import ProfilePhotoEditor from '../components/settings/ProfilePhotoEditor.jsx';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, token, signOut } = useAuth();
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState('');
  const [failures, setFailures] = useState([]);
  const [localCount, setLocalCount] = useState(() => getDrafts().length);
  const importLocal = async () => {
    if (!user || importing) return;
    setImporting(true); setFailures([]);
    const errors = [];
    const mediaMap = new Map();
    try {
      const localMedia = await listLocalMedia();
      const localDrafts = getDrafts();
      let done = 0;
      const total = localMedia.length + localDrafts.length;
      for (const asset of localMedia) {
        setProgress(`Importing media ${++done} of ${total}…`);
        try {
          const file = new File([asset.blob], asset.name, { type: asset.type });
          const result = await apiRequest('/media', { token, method: 'POST', file, importId: asset.id });
          mediaMap.set(asset.id, result.media.id);
        } catch (error) { errors.push(`${asset.name}: ${error.message}`); }
      }
      for (const draft of localDrafts) {
        setProgress(`Importing post ${++done} of ${total}…`);
        try {
          const mediaIds = draft.mediaIds.map((id) => /^m[1-6]$/.test(id) ? id : mediaMap.get(id));
          if (mediaIds.some((id) => !id)) throw new Error('An attached local file could not be imported.');
          await apiRequest('/import/posts', { token, method: 'POST', body: { importSourceId: draft.id, text: draft.text, platformIds: draft.platformIds, mediaIds, status: draft.status, scheduledAtUtc: draft.scheduledAtUtc, scheduledTimezone: draft.scheduledTimezone } });
        } catch (error) { errors.push(`${draft.text.slice(0, 40) || draft.id}: ${error.message}`); }
      }
      setProgress(`Import finished: ${total - errors.length} of ${total} items confirmed by the server. Local copies were kept.`);
      setFailures(errors);
      setLocalCount(localDrafts.length);
    } catch (error) { setProgress('Import could not begin. Local copies were kept.'); setFailures([error.message]); }
    finally { setImporting(false); }
  };
  return (
    <div className="screen-page">
      <PageIntro eyebrow="WORKSPACE PREFERENCES" title="Settings" description="A lightweight profile and workspace overview for the prototype." />
      <div className="settings-grid">
        <div className="settings-main-column">
          <ProfilePhotoEditor />
          <Panel title="Account and saved data" subtitle={user ? `Signed in as ${user.email}` : 'Sign in for private saved posts and media'}><div className="account-actions">{user ? <button className="button button-secondary" type="button" onClick={signOut}>Sign out</button> : <Link className="button button-primary" to="/auth">Sign in or create account</Link>}</div></Panel>
          <Panel title="Import local data" subtitle="Move older browser drafts, schedules, and media into your account"><p>{localCount} older browser draft{localCount === 1 ? '' : 's'} found. Existing browser copies remain until each item is confirmed by the server, and are kept after import for safety.</p><button className="button button-secondary" type="button" disabled={!user || importing} onClick={importLocal}>{importing ? 'Importing…' : 'Import local data'}</button>{!user && <p>Sign in to import.</p>}{progress && <p role="status">{progress}</p>}{failures.length > 0 && <ul className="import-errors">{failures.map((failure, index) => <li key={index}>{failure}</li>)}</ul>}</Panel>
          <Panel title="Workspace profile" subtitle="Basic display details for this local demo" className="settings-profile-panel"><div className="settings-profile"><div className="settings-avatar">RW</div><div><strong>RovaWare social team</strong><span>Workspace profile · demo</span></div><span className="settings-readonly">Read only</span></div><div className="settings-fields"><div><span>Workspace name</span><strong>RovaWare Technologies</strong></div><div><span>Profile label</span><strong>Social team workspace</strong></div><div><span>Timezone</span><strong>Asia/Kolkata · preview</strong></div></div></Panel>
          <Panel title="Theme preference" subtitle="Your choice is saved in this browser" className="theme-panel"><div className="theme-options">{[{ id: 'dark', label: 'Dark', description: 'Charcoal surfaces and warm accents', Icon: Moon }, { id: 'light', label: 'Light', description: 'Bright, clear workspace surfaces', Icon: Sun }].map(({ id, label, description, Icon }) => <button key={id} type="button" className={`theme-option${theme === id ? ' theme-option-active' : ''}`} onClick={() => setTheme(id)} aria-pressed={theme === id}><span className={`theme-preview theme-preview-${id}`}><i /><i /><i /></span><span className="theme-option-copy"><strong><Icon size={15} /> {label}</strong><small>{description}</small></span><span className="theme-choice-check">{theme === id && <Check size={14} />}</span></button>)}</div></Panel>
        </div>
        <aside className="settings-aside"><Panel title="About this workspace" subtitle="Private workspace and demo screens"><div className="about-rows"><div><Building2 size={16} /><span><strong>Organization</strong><small>RovaWare Technologies</small></span></div><div><UserRound size={16} /><span><strong>Profile</strong><small>{user ? user.email : 'Signed out'}</small></span></div><div><MonitorCog size={16} /><span><strong>Theme</strong><small>{theme === 'dark' ? 'Dark mode' : 'Light mode'} · saved locally</small></span></div></div></Panel><div className="settings-note"><span>i</span><p>Posts and uploads require sign-in. No social accounts are connected, and scheduled posts are not published.</p></div></aside>
      </div>
    </div>
  );
}
