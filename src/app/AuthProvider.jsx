import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext.js';
import { apiRequest } from '../features/api/client.js';

const KEY = 'rovasocial-session-v1';
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  useEffect(() => {
    let active = true;
    if (!token) return undefined;
    apiRequest('/auth/me', { token }).then(({ user: current }) => { if (active) setUser(current); }).catch(() => { if (active) { localStorage.removeItem(KEY); setToken(''); setUser(null); } }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);
  const acceptSession = useCallback((result) => {
    localStorage.setItem(KEY, result.token);
    setUser(result.user);
    setToken(result.token);
    setLoading(false);
  }, []);
  const signIn = useCallback(async (mode, email, password, name) => {
    const result = await apiRequest(`/auth/${mode}`, { method: 'POST', body: { email, password, ...(mode === 'signup' ? { name } : {}) } });
    acceptSession(result);
  }, [acceptSession]);
  const completeGoogle = useCallback(async (ticket) => {
    const result = await apiRequest('/auth/google/exchange', { method: 'POST', body: { ticket } });
    acceptSession(result);
    return result.next;
  }, [acceptSession]);
  const signOut = useCallback(() => { localStorage.removeItem(KEY); setToken(''); setUser(null); setLoading(false); }, []);
  const updateProfile = useCallback((profile) => setUser((current) => current ? { ...current, ...profile } : current), []);
  const value = useMemo(() => ({ token, user, loading, signIn, completeGoogle, signOut, updateProfile }), [token, user, loading, signIn, completeGoogle, signOut, updateProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
