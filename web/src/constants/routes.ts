/** Route patterns (for <Route path>) … */
export const ROUTES = {
  HOME: '/',
  BOUTIQUES: '/boutiques',
  BOUTIQUE: '/boutiques/:boutiqueId',
  FESTIVE: '/festive',
  BOOK: '/book',
  BOOK_REVIEW: '/book/review',
  ORDER_CONFIRMED: '/orders/:orderId/confirmed',
  TRACK: '/orders/:orderId',
  PAY: '/orders/:orderId/pay',
  DELIVERED: '/orders/:orderId/delivered',
  TRACK_LATEST: '/track',
  ACCOUNT: '/account',
  ACCOUNT_SECTION: '/account/:section',
  LOGIN: '/login',
  LOGOUT: '/logout',
  /* Phone-width redesign (web/design/mobile-v2): tailoring hub + Shop Now. */
  TAILORING: '/tailoring',
  SHOP: '/shop',
  SHOP_CATEGORY: '/shop/category/:categoryId',
  PRODUCT: '/shop/product/:productId',
  CART: '/cart',
  CHECKOUT: '/checkout',
  SHOP_ORDER: '/shop/orders/:orderId',
  SEARCH: '/search',
  /** Saved (wishlisted) dresses. */
  SAVED: '/saved',
  /** Her notifications (signed in). */
  NOTIFICATIONS: '/notifications',
  NOT_FOUND: '*',
} as const;

export type AccountSection = 'orders' | 'measurements' | 'addresses' | 'rewards' | 'payments' | 'help';

/** … and builders for links. */
export const paths = {
  home: '/',
  boutiques: '/boutiques',
  boutiquesFor: (style: string) => `/boutiques?style=${encodeURIComponent(style)}`,
  boutique: (id: string) => `/boutiques/${id}`,
  /** Boutique page on the Services tab; `style` (picked on Book Tailor) is preselected there. */
  boutiqueServices: (id: string, style?: string | null) =>
    `/boutiques/${id}?tab=services${style ? `&style=${encodeURIComponent(style)}` : ''}`,
  /** Boutique page on the Photos tab (design gallery). */
  boutiquePhotos: (id: string) => `/boutiques/${id}?tab=photos`,
  festive: '/festive',
  book: '/book',
  bookReview: '/book/review',
  orderConfirmed: (id: string) => `/orders/${id}/confirmed`,
  track: (id: string) => `/orders/${id}`,
  pay: (id: string) => `/orders/${id}/pay`,
  delivered: (id: string) => `/orders/${id}/delivered`,
  /** Redirects to the most relevant active order. */
  trackLatest: '/track',
  account: (section?: AccountSection) => (section ? `/account/${section}` : '/account'),
  logout: '/logout',
  /** Book Tailor — step 1 "Select Tailor" (optional `?style=`). */
  tailoring: '/tailoring',
  tailoringFor: (style: string) => `/tailoring?style=${encodeURIComponent(style)}`,
  shop: '/shop',
  /** `all` = every product ("View All"). */
  shopCategory: (categoryId: string) => `/shop/category/${categoryId}`,
  product: (productId: string) => `/shop/product/${productId}`,
  cart: '/cart',
  checkout: '/checkout',
  shopOrder: (orderId: string) => `/shop/orders/${orderId}`,
  saved: '/saved',
  notifications: '/notifications',
  search: (q?: string) => (q ? `/search?q=${encodeURIComponent(q)}` : '/search'),
  login: (redirectTo?: string) => (redirectTo ? `/login?next=${encodeURIComponent(redirectTo)}` : '/login'),
} as const;
