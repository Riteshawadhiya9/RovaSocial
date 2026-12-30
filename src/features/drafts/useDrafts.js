import { useEffect, useState } from 'react';
import { getDrafts, subscribeToDrafts } from './draftStore.js';

export function useDrafts() {
  const [drafts, setDrafts] = useState(() => getDrafts());
  useEffect(() => {
    let active = true;
    const refresh = () => {
      Promise.resolve().then(() => {
        if (active) setDrafts(getDrafts());
      });
    };
    const unsubscribe = subscribeToDrafts(refresh);
    refresh();
    return () => { active = false; unsubscribe(); };
  }, []);
  return drafts;
}
