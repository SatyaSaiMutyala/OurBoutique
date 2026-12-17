import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { navigation } from './goTo';

/** Exposes the current URL as data-location for assertions (and lets tests navigate in-app via `goTo`). */
export function LocationProbe() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    navigation.navigate = navigate;
    return () => {
      if (navigation.navigate === navigate) navigation.navigate = null;
    };
  }, [navigate]);
  return <span hidden data-testid="location" data-location={pathname + search + hash} />;
}
