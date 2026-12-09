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
  NOT_FOUND: '*',
} as const;

export type AccountSection = 'orders' | 'measurements' | 'addresses' | 'rewards' | 'payments' | 'help';

/** … and builders for links. */
export const paths = {
  home: '/',
  boutiques: '/boutiques',
  boutiquesFor: (style: string) => `/boutiques?style=${encodeURIComponent(style)}`,
  boutique: (id: string) => `/boutiques/${id}`,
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
  login: (redirectTo?: string) => (redirectTo ? `/login?next=${encodeURIComponent(redirectTo)}` : '/login'),
} as const;
