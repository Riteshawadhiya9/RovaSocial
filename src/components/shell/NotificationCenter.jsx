import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../../app/useAuth.js';
import { apiRequest } from '../../features/api/client.js';

const when = (value) => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

export default function NotificationCenter() {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const root = useRef(null);
  const reduceMotion = useReducedMotion();
  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try { const data = await apiRequest('/notifications', { token }); setItems(data.notifications || []); setUnread(data.unreadCount || 0); setError(''); }
    catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => {
    const handleChange = () => { void refresh(); };
    Promise.resolve().then(refresh);
    window.addEventListener('rovasocial:workspace-changed', handleChange);
    return () => window.removeEventListener('rovasocial:workspace-changed', handleChange);
  }, [refresh]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (event.key === 'Escape' || (event.type === 'pointerdown' && !root.current?.contains(event.target))) setOpen(false); };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close); };
  }, [open]);
  const act = async (path, method) => {
    try { await apiRequest(path, { token, method }); await refresh(); }
    catch (cause) { setError(cause.message); }
  };
  return <div className="notification-root" ref={root}><motion.button className="icon-button notification-button" type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open} aria-controls="notification-panel" onClick={() => { setOpen((value) => !value); void refresh(); }} whileTap={{ scale: reduceMotion ? 1 : .96 }}><Bell size={19} />{unread > 0 && <span className="notification-count">{unread > 99 ? '99+' : unread}</span>}</motion.button>{open && <section className="notification-panel" id="notification-panel" aria-label="Notifications"><header><div><strong>Notifications</strong><span>{unread ? `${unread} unread` : 'All caught up'}</span></div><button type="button" className="icon-button" onClick={() => setOpen(false)} aria-label="Close notifications"><X size={17} /></button></header><div className="notification-toolbar"><button type="button" disabled={!unread} onClick={() => act('/notifications/read-all', 'POST')}><CheckCheck size={15} /> Mark all read</button><button type="button" onClick={refresh}>Refresh</button></div>{loading && <p className="notification-state" role="status">Loading notifications…</p>}{error && <p className="notification-state notification-error" role="alert">{error}</p>}{!loading && !error && items.length === 0 && <p className="notification-state">No notifications yet. Saved workspace actions will appear here.</p>}<div className="notification-list">{items.map((item) => <article key={item.id} className={`notification-item${item.readAt ? '' : ' notification-unread'}`}><div><Link to={item.href} onClick={() => { if (!item.readAt) void act(`/notifications/${item.id}/read`, 'PATCH'); setOpen(false); }}>{item.title}</Link><p>{item.detail}</p><time dateTime={item.createdAt}>{when(item.createdAt)}</time></div><div className="notification-item-actions">{!item.readAt && <button type="button" onClick={() => act(`/notifications/${item.id}/read`, 'PATCH')} aria-label={`Mark ${item.title} as read`} title="Mark read"><Check size={15} /></button>}<button type="button" onClick={() => act(`/notifications/${item.id}`, 'DELETE')} aria-label={`Dismiss ${item.title}`} title="Dismiss"><X size={15} /></button></div></article>)}</div></section>}</div>;
}
