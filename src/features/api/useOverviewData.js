import { useEffect, useState } from 'react';
import { useAuth } from '../../app/useAuth.js';
import { apiRequest } from './client.js';

export function useOverviewData() {
  const { token, user } = useAuth();
  const [state, setState] = useState({ owner: null, data: null, error: '' });
  useEffect(() => {
    if (!token || !user) return undefined;
    let active = true;
    apiRequest('/overview', { token }).then(({ overview }) => {
      if (active) setState({ owner: user.id, data: overview, error: '' });
    }).catch((error) => {
      if (active) setState({ owner: user.id, data: null, error: error.message });
    });
    return () => { active = false; };
  }, [token, user]);
  return state.owner === user?.id ? { data: state.data, error: state.error, loading: false } : { data: null, error: '', loading: true };
}
