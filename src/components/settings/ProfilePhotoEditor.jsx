import { useEffect, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { useAuth } from '../../app/useAuth.js';
import { apiRequest, uploadProfilePhoto } from '../../features/api/client.js';
import UserAvatar from '../ui/UserAvatar.jsx';
import { Panel } from '../ui/ScreenPrimitives.jsx';

const types = new Set(['image/jpeg', 'image/png', 'image/webp']);
export default function ProfilePhotoEditor() {
  const { user, token, updateProfile } = useAuth();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  const choose = (event) => {
    const selected = event.target.files?.[0];
    event.target.value = '';
    setError(''); setNotice('');
    if (!selected) return;
    if (!types.has(selected.type)) return setError('Choose a JPG, PNG, or WebP image.');
    if (!selected.size) return setError('Choose a nonempty image.');
    if (selected.size > 5 * 1024 * 1024) return setError('Profile photos must be 5 MB or smaller.');
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };
  const upload = async () => {
    if (!file || busy) return;
    setBusy(true); setError(''); setNotice(''); setProgress(0);
    try {
      const result = await uploadProfilePhoto(file, token, setProgress);
      updateProfile(result.profile);
      setFile(null); setPreviewUrl(''); setProgress(null);
      setNotice('Profile photo saved to your account.');
    } catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    if (!user?.photoUrl || busy || !window.confirm('Remove your profile photo? Your initials will appear instead.')) return;
    setBusy(true); setError(''); setNotice('');
    try { const result = await apiRequest('/profile/photo', { token, method: 'DELETE' }); updateProfile(result.profile); setFile(null); setPreviewUrl(''); setNotice('Profile photo removed.'); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  };
  return <Panel title="Profile photo" subtitle="Shown in your workspace header and account settings" className="profile-photo-panel"><div className="profile-photo-content"><span className="profile-photo-preview">{previewUrl ? <img src={previewUrl} alt="Selected profile photo preview" /> : <UserAvatar user={user} />}</span><div className="profile-photo-copy"><strong>{file ? 'Preview your selected photo' : user?.name || user?.email}</strong><p>JPG, PNG, or WebP · up to 5 MB. Your current photo is replaced only after upload succeeds.</p><div className="profile-photo-actions"><label className="button button-secondary button-small"><Camera size={15} /> Choose photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={busy} /></label>{file && <><button className="button button-primary button-small" type="button" disabled={busy} onClick={upload}>{busy ? `Uploading${progress === null ? '…' : ` ${progress}%`}` : 'Save photo'}</button><button className="button button-secondary button-small" type="button" disabled={busy} onClick={() => { setFile(null); setPreviewUrl(''); }}>Cancel</button></>}{user?.photoUrl && !file && <button className="button button-secondary button-small" type="button" disabled={busy} onClick={remove}><Trash2 size={14} /> Remove photo</button>}</div>{busy && progress !== null && <progress className="profile-upload-progress" value={progress} max="100" aria-label="Profile photo upload progress" />}{error && <p role="alert" className="profile-photo-error">{error}</p>}{notice && <p role="status" className="profile-photo-success">{notice}</p>}</div></div></Panel>;
}
