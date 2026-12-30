import { useMemo, useState } from 'react';
import { Image as ImageIcon, MoreHorizontal, Play, Search, Trash2, Video } from 'lucide-react';
import { mediaItems } from '../data/demoData.js';
import { DemoBadge, DemoNotice, PageIntro } from '../components/ui/ScreenPrimitives.jsx';
import { useLocalMedia } from '../features/media/useLocalMedia.js';
import { deleteLocalMedia, formatFileSize } from '../features/media/localMediaStore.js';
import { useServerData } from '../features/api/useServerData.js';
import { useAuth } from '../app/useAuth.js';
import { apiRequest } from '../features/api/client.js';

export default function MediaPage() {
  const [filter, setFilter] = useState('All media');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const { token, user } = useAuth();
  const { assets: localAssets, error: mediaError } = useLocalMedia();
  const { items: cloudAssets, error: cloudError, loading, refresh } = useServerData('media');
  const allItems = useMemo(() => [...mediaItems.map((item) => ({ ...item, source: 'reference' })), ...cloudAssets.map((asset) => ({ id: asset.id, title: asset.name, image: asset.previewUrl, type: asset.type.startsWith('video/') ? 'Video' : 'Image', date: new Date(asset.createdAt).toLocaleDateString(), size: asset.size, source: 'cloud', localPreview: asset.previewUrl })), ...localAssets.map((asset) => ({ id: asset.id, title: asset.name, image: asset.previewUrl, type: asset.type.startsWith('video/') ? 'Video' : 'Image', date: new Date(asset.createdAt).toLocaleDateString(), size: asset.size, source: 'local', localPreview: asset.previewUrl }))], [cloudAssets, localAssets]);
  const items = useMemo(() => allItems.filter((item) => (filter === 'All media' || item.type === filter) && item.title.toLowerCase().includes(query.toLowerCase())), [allItems, filter, query]);
  const clearLocalMedia = async (item) => {
    if (!window.confirm(`Remove “${item.title}” from ${item.source === 'cloud' ? 'Cloudinary' : 'local browser storage'}?`)) return;
    try {
      if (item.source === 'cloud') { await apiRequest(`/media/${item.id}`, { token, method: 'DELETE' }); await refresh(); }
      else await deleteLocalMedia(item.id);
      setNotice('Unused media was removed.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'This file could not be removed.');
    }
  };
  return (
    <div className="screen-page">
      <PageIntro eyebrow="ASSET WORKSPACE" title="Media Library" description="Demo references, private Cloudinary uploads, and legacy browser files are labeled separately." action={<button className="button button-secondary" type="button" onClick={() => setNotice(user ? 'Add new files from Create Post. Use Settings to import older browser files.' : 'Sign in to upload new files. Existing browser files remain available for import.')}><ImageIcon size={16} /> Add media</button>} />
      <DemoNotice message={notice} onDismiss={() => setNotice('')} />
      {loading && <p>Loading cloud media…</p>}{cloudError && <div className="composer-errors" role="alert"><p>{cloudError}</p></div>}
      {mediaError && <div className="composer-inline-hint"><span>Local media could not be read: {mediaError}</span></div>}
      <div className="media-toolbar"><div className="media-filters">{['All media', 'Image', 'Video'].map((item) => <button type="button" className={`filter-tab${filter === item ? ' filter-tab-active' : ''}`} key={item} onClick={() => setFilter(item)}>{item}<span>{item === 'All media' ? allItems.length : allItems.filter((asset) => asset.type === item).length}</span></button>)}</div><label className="content-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search media" aria-label="Search media" /></label></div>
      <div className="media-grid">{items.map((item) => <article className="media-card panel" key={item.id}><div className="media-image-wrap">{item.localPreview && item.type === 'Video' ? <video src={item.localPreview} controls preload="metadata" aria-label={item.title} /> : <img src={item.image} alt={item.title} loading="lazy" />}{item.type === 'Video' && !item.localPreview && <span className="media-play"><Play size={18} fill="currentColor" /></span>}<span className={`media-kind${item.source !== 'reference' ? ' media-kind-local' : ''}`}>{item.type === 'Video' ? <Video size={12} /> : <ImageIcon size={12} />}{item.type} · {item.source === 'cloud' ? 'Cloudinary' : item.source === 'local' ? 'browser local' : 'demo'}</span>{item.source !== 'reference' && <button className="media-remove" type="button" aria-label={`Remove ${item.source} media ${item.title}`} onClick={() => clearLocalMedia(item)}><Trash2 size={15} /></button>}{item.source === 'reference' && <span className="media-remove media-reference-icon"><MoreHorizontal size={16} /></span>}</div><div className="media-card-info"><div><h3>{item.title}</h3><p>{item.source !== 'reference' ? `${formatFileSize(item.size)} · ${item.source === 'cloud' ? 'Cloudinary backed' : 'stored in this browser'}` : `${item.dimensions} · ${item.date}`}</p></div>{item.source !== 'reference' ? <span className="local-storage-tag">{item.source === 'cloud' ? 'Cloudinary' : 'Local'}</span> : <span className="demo-mini"><DemoBadge subtle /></span>}</div></article>)}</div>
      {items.length === 0 && <div className="empty-state panel"><ImageIcon size={20} /><h3>No media found</h3><p>Try a different search or media type.</p></div>}
    </div>
  );
}
