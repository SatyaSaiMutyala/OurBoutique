/**
 * The shape of the loading shimmer: a whole page (dashboard … login), or only the part under a page's
 * header and tabs that are already on screen (formBody: form cards, statsBody: figures + a list).
 */
export type LoaderKind = 'dashboard' | 'list' | 'detail' | 'detailTabs' | 'form' | 'cards' | 'tabs' | 'login' | 'formBody' | 'statsBody';

/** Pick the shimmer shape from the page's path (same paths as app/AppRoutes). */
export function loaderKind(pathname: string): LoaderKind {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/') return 'dashboard';
  if (p === '/login') return 'login';
  if (/^\/boutiques\/[^/]+$/.test(p)) return 'detailTabs';
  if (/^\/(customers|orders|dress-orders)\/[^/]+$/.test(p)) return 'detail';
  if (p === '/settings' || p === '/content' || p === '/notifications') return 'form';
  if (p === '/services') return 'cards';
  if (p === '/money' || p === '/seo' || p === '/admins') return 'tabs';
  return 'list';
}
