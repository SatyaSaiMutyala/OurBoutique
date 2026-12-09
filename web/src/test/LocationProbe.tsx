import { useLocation } from 'react-router-dom';

/** Exposes the current URL as data-location for assertions. */
export function LocationProbe() {
  const { pathname, search, hash } = useLocation();
  return <span hidden data-testid="location" data-location={pathname + search + hash} />;
}
