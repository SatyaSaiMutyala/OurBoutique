import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Scroll to top on route change; for `#hash` links scroll to that element instead — waiting a moment
 * for lazily loaded pages (e.g. footer "FAQs" → `/#faq` from another page).
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0 });
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let timer: number | undefined;
    const jump = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else if (tries++ < 40) timer = window.setTimeout(jump, 50);
    };
    jump();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}
