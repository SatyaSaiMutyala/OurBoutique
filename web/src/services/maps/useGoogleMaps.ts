import { useEffect, useState } from 'react';
import { PLATFORM_SETTINGS } from '../../contract';
import { useConfigVersion } from '../config/liveConfig';
import { loadGoogleMaps, type Maps } from './googleMaps';

/** Google's map library once loaded with the admin's key; null without a key, while loading, or if it fails. */
export function useGoogleMaps(): Maps | null {
  useConfigVersion();
  const key = PLATFORM_SETTINGS.mapsKey;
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
