import { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, Check, Image as ImageIcon, Link2, Plus, Send, Video, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { mediaItems, platforms } from '../data/demoData.js';
import { validateMediaFile, formatFileSize } from '../features/media/localMediaStore.js';
import { useAuth } from '../app/useAuth.js';
import { apiRequest } from '../features/api/client.js';
import { useServerData } from '../features/api/useServerData.js';
import { DemoBadge, PageIntro, PlatformBadge } from '../components/ui/ScreenPrimitives.jsx';
import { formatSchedule, parseKolkataSchedule, scheduleParts, SCHEDULE_TIMEZONE } from '../features/scheduling/scheduleTime.js';
import PlatformIcon from '../components/ui/PlatformIcon.jsx';

function formatUpdatedAt(value) {
  try {
    return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return 'Just now';
  }
}

function ComposerForm({ draftId, draft }) {
  const navigate = useNavigate();
  const { token } = useAuth();
  const { items: uploadedMedia, error: mediaLoadError, refresh: refreshMedia } = useServerData('media');
  const [text, setText] = useState(() => draft?.text ?? '');
  const [platformIds, setPlatformIds] = useState(() => draft?.platformIds ?? []);
  const [mediaIds, setMediaIds] = useState(() => draft?.mediaIds ?? []);
  const [scheduleDate, setScheduleDate] = useState(() => scheduleParts(draft?.scheduledAtUtc).date);
  const [scheduleTime, setScheduleTime] = useState(() => scheduleParts(draft?.scheduledAtUtc).time);
  const [validation, setValidation] = useState([]);
  const [mediaError, setMediaError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const availableMedia = useMemo(() => mediaItems.map((item) => ({ ...item, source: 'reference' })).concat(uploadedMedia.map((item) => ({ ...item, title: item.name, image: item.previewUrl, type: item.type.startsWith('video/') ? 'Video' : 'Image', source: 'cloud' }))), [uploadedMedia]);
  const selectedMedia = availableMedia.filter((asset) => mediaIds.includes(asset.id));
  const missingMediaIds = mediaIds.filter((id) => !availableMedia.some((asset) => asset.id === id));

  const togglePlatform = (id) => {
    setPlatformIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setValidation([]);
  };

  const toggleMedia = (id) => {
    setMediaIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setMediaError('');
  };

  const addFiles = async (event) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    setMediaError('');
    if (files.length === 0) return;
    const nextIds = [];
    const errors = [];
    for (const file of files) {
      const invalid = validateMediaFile(file);
      if (invalid) {
        errors.push(`${file.name || 'Selected file'}: ${invalid}`);
        continue;
      }
      try {
        const result = await apiRequest('/media', { token, method: 'POST', file });
        nextIds.push(result.media.id);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : 'The file could not be uploaded.');
      }
    }
    if (nextIds.length) setMediaIds((current) => [...new Set([...current, ...nextIds])]);
    if (nextIds.length) refreshMedia();
    if (errors.length) setMediaError(errors.join(' '));
  };

  const handleSave = async (scheduled = false) => {
    const errors = [];
    if (!text.trim()) errors.push('Add post text before saving this draft.');
    if (platformIds.length === 0) errors.push('Choose at least one target platform for this draft.');
    if (platformIds.some((id) => !platforms.some((platform) => platform.id === id))) errors.push('One selected destination is not supported. Remove it and choose a listed platform.');
    const scheduledAtUtc = scheduled ? parseKolkataSchedule(scheduleDate, scheduleTime) : null;
    if (scheduled && !scheduledAtUtc) errors.push('Choose a valid date and time in Asia/Kolkata.');
    if (scheduledAtUtc && Date.parse(scheduledAtUtc) <= Date.now()) errors.push('Choose a future date and time in Asia/Kolkata.');
    if (errors.length) {
      setValidation(errors);
      return;
    }
    setIsSaving(true);
    try {
      await apiRequest(draftId ? `/posts/${draftId}` : '/posts', { token, method: draftId ? 'PUT' : 'POST', body: { text: text.trim(), platformIds, mediaIds, status: scheduled ? 'scheduled' : 'draft', scheduledAtUtc, scheduledTimezone: scheduled ? SCHEDULE_TIMEZONE : null } });
      navigate(`/content?filter=${scheduled ? 'Scheduled' : 'Drafts'}`, { state: { notice: scheduled ? 'Post scheduled in your workspace. Nothing will publish to a social platform.' : 'Draft saved to your workspace.' } });
    } catch (error) {
      setValidation([error instanceof Error ? error.message : 'The post could not be saved to your account.']);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="screen-page composer-page">
      <PageIntro eyebrow="POST WORKSPACE" title={draftId ? 'Edit post' : 'Create post'} description="Prepare a post in your workspace. Selected platforms are destinations only; none are connected." action={<span className="local-storage-tag">Private workspace</span>} />
      <div className="composer-context"><span><Link2 size={14} /> Saved to your account</span>{draft && <span>Last saved {formatUpdatedAt(draft.updatedAt)}</span>}</div>
      <div className="composer-layout">
        <div className="composer-main-column">
          <section className="panel composer-panel"><header className="composer-panel-header"><div><span className="screen-eyebrow">POST CONTENT</span><h3>What would you like to share?</h3></div><span className="character-count">{text.length} characters</span></header><label className="composer-text-label" htmlFor="post-copy">Post text</label><textarea id="post-copy" className="composer-textarea" value={text} onChange={(event) => { setText(event.target.value); setValidation([]); }} placeholder="Write a thoughtful update for your community…" maxLength={2200} /><div className="composer-text-foot"><span>Drafts are saved to your account and can be edited later.</span><span>{text.length} / 2,200</span></div>
            <div className="composer-section-heading"><div><h3>Choose target platforms</h3><p>These are not connected accounts. Choosing a destination does not publish anything.</p></div><span className="selected-count">{platformIds.length} selected</span></div>
            <div className="target-platform-grid">{platforms.map((platform) => { const selected = platformIds.includes(platform.id); return <button type="button" key={platform.id} className={`target-platform${selected ? ' target-platform-selected' : ''}`} aria-pressed={selected} onClick={() => togglePlatform(platform.id)}><span className="platform-logo" style={{ '--platform-color': platform.color, '--platform-tint': platform.tint }}><PlatformIcon id={platform.id} size={20} /></span><span className="target-platform-copy"><strong>{platform.name}</strong><small>Not connected</small></span><span className="target-platform-check">{selected && <Check size={13} />}</span></button>; })}</div>
            {platformIds.length > 0 && <div className="composer-warning"><AlertCircle size={15} /><span>None of these destinations has a connected account. The draft can still be saved here; publishing is unavailable.</span></div>}
            {platformIds.includes('youtube') && !selectedMedia.some((asset) => asset.type === 'Video') && <div className="composer-inline-hint"><Video size={14} /> YouTube previews need a video. You can still save this as a private draft.</div>}
            {validation.length > 0 && <div className="composer-errors" role="alert">{validation.map((error) => <p key={error}><AlertCircle size={14} /> {error}</p>)}</div>}
          </section>

          <section className="panel composer-panel media-picker-panel"><header className="composer-panel-header"><div><span className="screen-eyebrow">MEDIA · PRIVATE CLOUD STORAGE</span><h3>Add images or video</h3><p>Images up to 10 MB; MP4/WebM video up to 50 MB. New files upload through the RovaSocial API.</p></div><label className="button button-secondary button-small file-picker-button"><Plus size={14} /> Add files<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" multiple onChange={addFiles} /></label></header>
            {mediaError && <div className="composer-errors" role="alert"><p><AlertCircle size={14} /> {mediaError}</p></div>}
            {mediaLoadError && <div className="composer-inline-hint"><AlertCircle size={14} /> {mediaLoadError}</div>}
            {missingMediaIds.length > 0 && <div className="composer-errors" role="alert"><p><AlertCircle size={14} /> {missingMediaIds.length} attached item{missingMediaIds.length === 1 ? '' : 's'} could not be found. Remove the missing reference before saving.</p><button type="button" className="remove-missing-media" onClick={() => setMediaIds((current) => current.filter((id) => !missingMediaIds.includes(id)))}>Remove missing references</button></div>}
            <div className="media-picker-grid">{availableMedia.map((asset) => { const selected = mediaIds.includes(asset.id); return <button type="button" key={asset.id} className={`media-picker-item${selected ? ' media-picker-selected' : ''}`} aria-pressed={selected} onClick={() => toggleMedia(asset.id)}><span className="media-picker-thumb">{asset.type === 'Video' && asset.source === 'cloud' ? <video src={asset.previewUrl} muted preload="metadata" /> : <img src={asset.image} alt="" />}{asset.type === 'Video' && <span className="media-picker-kind"><Video size={11} /></span>}{selected && <span className="media-picker-check"><Check size={13} /></span>}</span><span className="media-picker-title">{asset.title}</span><small>{asset.source === 'cloud' ? `Cloudinary · ${formatFileSize(asset.size)}` : 'Reference demo asset'}</small></button>; })}</div>
          </section>
          <section className="panel composer-panel"><header className="composer-panel-header"><div><span className="screen-eyebrow">IN-APP SCHEDULING</span><h3>Schedule in this workspace</h3><p>Choose a future date and time. This saves a plan to your account and does not publish it.</p></div></header><div className="schedule-fields"><label> Date in {SCHEDULE_TIMEZONE}<input type="date" value={scheduleDate} onChange={(event) => { setScheduleDate(event.target.value); setValidation([]); }} /></label><label>Time in {SCHEDULE_TIMEZONE} (IST)<input type="time" value={scheduleTime} onChange={(event) => { setScheduleTime(event.target.value); setValidation([]); }} /></label></div>{draft?.status === 'scheduled' && <p className="schedule-existing">Currently scheduled for {formatSchedule(draft.scheduledAtUtc)}. It remains an in-app plan even after that time passes.</p>}</section>
          <div className="composer-actions"><button className="button button-secondary" type="button" onClick={() => navigate('/content')}>Cancel</button><button className="button button-secondary" type="button" onClick={() => handleSave(false)} disabled={isSaving}>{isSaving ? 'Saving…' : 'Save draft'}</button><button className="button button-primary" type="button" onClick={() => handleSave(true)} disabled={isSaving}>{isSaving ? 'Saving…' : draft?.status === 'scheduled' ? 'Reschedule' : 'Schedule'}</button></div>
          <div className="publish-unavailable"><span><Send size={14} /> Publish now</span><small>Unavailable · no official platform connection is configured</small></div>
        </div>

        <aside className="composer-preview-column"><section className="panel composer-preview-panel"><header className="panel-header"><div><h3>Preview</h3><p>Example layout · not a live platform preview</p></div><DemoBadge subtle /></header><div className="post-preview"><div className="post-preview-header"><div className="preview-avatar">RW</div><div><strong>RovaWare Technologies</strong><span>Post preview</span></div></div>{text.trim() ? <p className="post-preview-copy">{text}</p> : <p className="post-preview-placeholder">Your post text will appear here…</p>}{selectedMedia.map((asset) => <div className="post-preview-media" key={asset.id}>{asset.type === 'Video' && asset.source === 'cloud' ? <video src={asset.previewUrl} controls preload="metadata" /> : <img src={asset.image} alt={asset.title} />}</div>)}{selectedMedia.length === 0 && <div className="post-preview-empty"><ImageIcon size={18} /><span>Add an image or video to preview it here</span></div>}<div className="post-preview-targets"><span>Destinations</span>{platformIds.length ? platformIds.map((id) => <PlatformBadge id={id} compact key={id} />) : <small>No platforms selected</small>}</div><div className="post-preview-not-connected"><AlertCircle size={13} /> No account connection · preview only</div></div></section><section className="preview-note"><span>i</span><p>Preview text and media only. Saving creates a private in-app post, not a published social post.</p></section></aside>
      </div>
    </div>
  );
}

export default function PostComposerPage({ draftId }) {
  const { user, loading: authLoading } = useAuth();
  const { items: posts, loading, error } = useServerData('posts');
  if (authLoading || (user && loading)) return <div className="screen-page panel">Loading your posts…</div>;
  if (!user) return <div className="screen-page panel composer-missing"><h2>Sign in to create posts</h2><p>Your drafts, schedules, and new media are saved to your private account.</p><Link className="button button-primary" to="/auth">Sign in or create account</Link></div>;
  if (error) return <div className="screen-page panel composer-missing"><h2>Posts unavailable</h2><p>{error}</p></div>;
  const draft = draftId ? posts.find((post) => post.id === draftId) : null;
  if (draftId && !draft) return <div className="screen-page panel composer-missing"><h2>Post not found</h2><p>This post may have been deleted or may belong to another account.</p><Link className="button button-secondary" to="/content"><ArrowLeft size={15} /> Back to Content</Link></div>;
  return <ComposerForm key={draftId || 'new'} draftId={draftId} draft={draft} />;
}
