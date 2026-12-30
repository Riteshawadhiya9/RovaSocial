import { useEffect, useRef, useState } from 'react';
import { listLocalMedia, subscribeToMedia } from './localMediaStore.js';

export function useLocalMedia() {
  const [assets, setAssets] = useState([]);
  const [error, setError] = useState('');
  const urls = useRef([]);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const records = await listLocalMedia();
        if (!active) return;
        urls.current.forEach((url) => URL.revokeObjectURL(url));
        urls.current = records.map((record) => URL.createObjectURL(record.blob));
        setAssets(records.map((record, index) => ({ id: record.id, name: record.name, type: record.type, size: record.size, createdAt: record.createdAt, previewUrl: urls.current[index] })));
        setError('');
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : 'Local media could not be loaded.');
      }
    };
    const unsubscribe = subscribeToMedia(refresh);
    refresh();
    return () => {
      active = false;
      unsubscribe();
      urls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return { assets, error };
}
