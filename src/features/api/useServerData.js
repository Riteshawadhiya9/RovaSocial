import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../app/useAuth.js';
import { apiRequest } from './client.js';

export function useServerData(kind) {
  const { token, user } = useAuth();
  const [items, setItems] = useState([]);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    if (!user || !token) { setItems([]); setOwner(null); setLoading(false); return; }
    setLoading(true);
    try { const data = await apiRequest(`/${kind}`, { token }); setItems(data[kind] || []); setOwner(user.id); setError(''); }
    catch (cause) { setItems([]); setOwner(user.id); setError(cause.message); }
    finally { setLoading(false); }
  }, [kind, token, user]);
  useEffect(() => { Promise.resolve().then(refresh); }, [refresh]);
  return { items: user && owner === user.id ? items : [], loading: Boolean(user && (owner !== user.id || loading)), error: user && owner === user.id ? error : '', refresh };
}
