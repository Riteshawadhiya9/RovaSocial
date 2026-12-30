import { useMemo, useState } from 'react';
import { CalendarClock, FileText, MoreHorizontal, Pencil, Search, Trash2 } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { demoPosts, mediaItems } from '../data/demoData.js';
import { formatSchedule } from '../features/scheduling/scheduleTime.js';
import { useAuth } from '../app/useAuth.js';
import { apiRequest } from '../features/api/client.js';
import { useServerData } from '../features/api/useServerData.js';
import { DemoBadge, DemoNotice, PageIntro, PlatformBadge, StatusBadge } from '../components/ui/ScreenPrimitives.jsx';

const filters = ['All', 'Drafts', 'Scheduled', 'Published', 'Failed'];
const filterStatus = { Scheduled: 'scheduled', Published: 'published', Failed: 'failed' };

function formatUpdatedAt(value) {
  try {
    return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return 'Recently';
  }
}

export default function ContentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const requestedFilter = filters.find((filter) => filter.toLowerCase() === (searchParams.get('filter') ?? '').toLowerCase());
  const [filter, setFilter] = useState(requestedFilter ?? 'All');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState(location.state?.notice ?? '');
  const { user, token, loading: authLoading } = useAuth();
  const { items: drafts, loading, error, refresh } = useServerData('posts');
  const { items: localAssets } = useServerData('media');
  const savedPosts = useMemo(() => drafts.map((draft) => {
    const localMedia = localAssets.find((asset) => draft.mediaIds.includes(asset.id));
    const referenceMedia = mediaItems.find((asset) => draft.mediaIds.includes(asset.id));
    const media = localMedia ?? referenceMedia;
    const title = draft.text.split(/\r?\n/)[0].trim() || 'Untitled draft';
    return {
      id: `saved-${draft.id}`,
      draftId: draft.id,
      title: title.length > 76 ? `${title.slice(0, 73)}…` : title,
      body: draft.text,
      status: draft.status,
      platformIds: draft.platformIds,
      image: localMedia?.previewUrl ?? media?.image ?? '',
      mediaType: localMedia?.type.startsWith('video/') || media?.type === 'Video' ? 'Video' : 'Image',
      updatedAt: draft.updatedAt,
      scheduledAtUtc: draft.scheduledAtUtc,
      date: draft.status === 'scheduled' ? formatSchedule(draft.scheduledAtUtc) : formatUpdatedAt(draft.updatedAt),
    };
  }), [drafts, localAssets]);
  const allPosts = useMemo(() => [...savedPosts, ...demoPosts.map((post) => ({ ...post, platformIds: post.platforms, demo: true }))], [savedPosts]);
  const posts = useMemo(() => allPosts.filter((post) => (filter === 'Drafts' ? post.draftId && post.status === 'draft' : (!filterStatus[filter] || post.status === filterStatus[filter])) && `${post.title} ${post.body}`.toLowerCase().includes(query.toLowerCase())), [allPosts, filter, query]);

  const chooseFilter = (next) => {
    setFilter(next);
    setSearchParams(next === 'All' ? {} : { filter: next }, { replace: true });
  };

  const confirmDelete = async (post) => {
    const accepted = window.confirm(`Delete this ${post.status === 'scheduled' ? 'scheduled post' : 'draft'} from your account? Its media files will remain in the Media Library.`);
    if (!accepted) return;
    try {
      await apiRequest(`/posts/${post.draftId}`, { token, method: 'DELETE' });
      await refresh();
      setNotice('Post deleted from your account. Media was kept.');
    } catch (cause) {
      setNotice(cause.message);
    }
  };

  const confirmCancelSchedule = async (post) => {
    if (!window.confirm('Cancel this in-app schedule? The post will remain as an editable draft with its media.')) return;
    try {
      await apiRequest(`/posts/${post.draftId}/cancel`, { token, method: 'POST' });
      await refresh();
      setNotice('Schedule canceled. The post is now a draft; no platform was contacted.');
    } catch (cause) {
      setNotice(cause.message);
    }
  };

  return (
    <div className="screen-page">
      <PageIntro eyebrow="PUBLISHING WORKSPACE" title="Content" description="Review your private drafts and schedules alongside clearly labeled demo records." action={<Link className="button button-primary" to="/content/new"><FileText size={15} /> Create post</Link>} />
      <DemoNotice message={notice} onDismiss={() => setNotice('')} />
      {!user && !authLoading && <div className="content-storage-note"><span>Sign in to view your saved posts and import existing browser drafts.</span><Link className="text-link" to="/auth">Sign in</Link></div>}
      {user && <div className="content-storage-note"><span><FileText size={14} /> Your private posts</span><small>Past scheduled times remain in-app; no platform publishing occurs.</small></div>}
      {(loading || authLoading) && <p>Loading your posts…</p>}{error && <div className="composer-errors" role="alert"><p>{error}</p></div>}
      <div className="content-toolbar"><div className="content-filters" role="tablist" aria-label="Filter content">{filters.map((item) => <button type="button" key={item} role="tab" aria-selected={filter === item} className={`filter-tab${filter === item ? ' filter-tab-active' : ''}`} onClick={() => chooseFilter(item)}>{item}<span>{item === 'All' ? allPosts.length : item === 'Drafts' ? drafts.filter((draft) => draft.status === 'draft').length : allPosts.filter((post) => post.status === filterStatus[item]).length}</span></button>)}</div><label className="content-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a post or draft" aria-label="Find a post or draft" /></label></div>
      <div className="content-post-list">{posts.map((post) => <article className="content-post-card panel" key={post.id}>
        {post.image ? <div className="content-card-thumb-wrap"><img className={`content-post-image${post.draftId ? ' content-post-image-full' : ''}`} src={post.image} alt="" />{post.mediaType === 'Video' && <span className="content-video-badge">Video</span>}</div> : <div className="content-post-placeholder"><FileText size={20} /><span>Text draft</span></div>}
        <div className="content-post-main"><div className="content-post-meta"><StatusBadge status={post.status} label={post.draftId ? post.status === 'scheduled' ? 'Scheduled in-app' : 'Draft · private workspace' : undefined} /><span className="post-demo-label">{post.draftId ? 'Saved to your account' : 'Demo content'}</span></div><h3>{post.title}</h3><p>{post.body}</p><div className="content-post-platforms">{post.platformIds.map((id) => <PlatformBadge key={id} id={id} />)}{post.draftId && <span className="content-no-account">No account connected</span>}</div></div>
        <div className="content-post-date"><CalendarClock size={15} /><span>{post.draftId ? post.status === 'scheduled' ? 'Scheduled · IST' : 'Updated' : post.date}</span><small>{post.draftId ? post.status === 'scheduled' ? formatSchedule(post.scheduledAtUtc) : formatUpdatedAt(post.updatedAt) : post.time}</small></div>
        {post.draftId ? <div className="content-draft-actions"><Link className="icon-button" to={`/content/${post.draftId}/edit`} aria-label={`${post.status === 'scheduled' ? 'Edit or reschedule' : 'Edit draft'} ${post.title}`}><Pencil size={16} /></Link>{post.status === 'scheduled' && <button className="button button-secondary button-small" type="button" onClick={() => confirmCancelSchedule(post)}>Cancel schedule</button>}<button className="icon-button" aria-label={`Delete ${post.title}`} type="button" onClick={() => confirmDelete(post)}><Trash2 size={16} /></button></div> : <button className="icon-button content-more" aria-label={`More demo actions for ${post.title}`} type="button" onClick={() => setNotice('Sample post actions are presentational and are not saved.')}><MoreHorizontal size={19} /></button>}
      </article>)}{posts.length === 0 && <div className="empty-state panel"><span className="empty-state-icon"><Search size={19} /></span><h3>{filter === 'Drafts' && drafts.length === 0 ? 'No saved drafts yet' : 'No matching content'}</h3><p>{filter === 'Drafts' && drafts.length === 0 ? 'Create a post draft to see it here. Drafts are saved to your account.' : 'Try a different search or choose another status filter.'}</p>{filter === 'Drafts' && drafts.length === 0 && <Link className="button button-primary" to="/content/new"><FileText size={15} /> Create your first draft</Link>}</div>}</div>
      <div className="content-demo-foot"><DemoBadge subtle /><span>Sample scheduled, published, and failed items are illustrative demo records.</span></div>
    </div>
  );
}
