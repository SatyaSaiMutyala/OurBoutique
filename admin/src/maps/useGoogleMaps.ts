import { useEffect, useState } from 'react';
import { useGetSettingsQuery } from '../api';
import { loadGoogleMaps, type Maps } from './googleMaps';

/** Google's map library once loaded with the key set in Settings; null without a key, while loading, or if it fails. */
export function useGoogleMaps(): Maps | null {
  // The panel loads Settings once (AdminLayout); this reads the same answer.
  const key = useGetSettingsQuery().data?.mapsKey ?? '';
  const [loaded, setLoaded] = useState<{ key: string; maps: Maps | null } | null>(null);
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    void loadGoogleMaps(key).then(maps => {
      if (live) setLoaded({ key, maps });
    });
    return () => {
      live = false;
    };
  }, [key]);
  return key && loaded?.key === key ? loaded.maps : null;
}
