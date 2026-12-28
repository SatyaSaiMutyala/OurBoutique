/**
 * Google Analytics 4, only when the admin set an ID (admin → SEO → Google tools). One page view each
 * time she opens a page; nothing else is sent and nothing runs on a timer.
 */
type Gtag = (...args: unknown[]) => void;
type GaWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

let loadedId = '';

export function trackPageView(id: string, path: string, title: string) {
  if (!id) return;
  const w = window as GaWindow;
  if (loadedId !== id) {
    loadedId = id;
    w.dataLayer = w.dataLayer ?? [];
    // gtag's own loader: it reads the arguments object pushed here.
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
    // Page views are sent below, one per page (a single-page site doesn't reload).
    w.gtag('config', id, { send_page_view: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  }
  w.gtag?.('event', 'page_view', { page_path: path, page_title: title, page_location: window.location.href });
}
