/** Which loading placeholder a page gets — one per page layout, shared by the website and the phone UI. */
export type SkeletonKind =
  | 'home'
  | 'shop'
  | 'festive'
  | 'boutiques'
  | 'tailoring'
  | 'boutique'
  | 'category'
  | 'product'
  | 'search'
  | 'saved'
  | 'account'
  | 'notifications'
  | 'order'
  | 'twoColumn'
  | 'login'
  | 'page';

/** The placeholder for a path (same patterns as routes/AppRoutes). */
export function skeletonKind(pathname: string): SkeletonKind {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  if (p === '/shop') return 'shop';
  if (p === '/festive') return 'festive';
  if (p === '/boutiques') return 'boutiques';
  if (p.startsWith('/boutiques/')) return 'boutique';
  if (p === '/tailoring') return 'tailoring';
  if (p.startsWith('/shop/category/')) return 'category';
  if (p.startsWith('/shop/product/')) return 'product';
  if (p.startsWith('/shop/orders/') || p.startsWith('/orders/') || p === '/track') return 'order';
  if (p === '/search') return 'search';
  if (p === '/saved') return 'saved';
  if (p === '/notifications') return 'notifications';
  if (p === '/account' || p.startsWith('/account/')) return 'account';
  if (p === '/cart' || p === '/checkout' || p === '/book' || p.startsWith('/book/')) return 'twoColumn';
  if (p === '/login') return 'login';
  return 'page';
}
