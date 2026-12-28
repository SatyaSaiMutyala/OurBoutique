import { createApi } from '@reduxjs/toolkit/query/react';
import type { AdminAccess, SeoConfig, SeoPageKey, SeoPageMeta, SeoRedirect, SeoSettings, AppContent, ContentSection, CouponBody, CouponView, ReviewView, AppSettings, BroadcastAudience, BroadcastView, NotificationView, DressBody, DressOrderView, PartnerDressView, BalanceMethod, BankAccount, BoutiqueStatus, WalletEntryView, WalletSummary, WithdrawalView, DeliveryAgentView, OrderView, PaymentView, WorkStatus, BoutiqueTimings, DeliveryDays, DepositMethod, DepositStatus, DesignKind, GalleryPhoto, RateCard, ServiceDef } from '../contract';
import type { AdminRole, AdminUser } from '../types/models';
import { apiBaseQuery } from './baseQuery';

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type Page<T> = { items: T[]; meta: PageMeta };

/** A service as the API sends it: image is empty until the admin uploads one. */
export type ApiService = ServiceDef & { image: string | null };

export type AdminAccount = { type: 'admin'; id: string; name: string; email: string; role: AdminRole; active: boolean; access: AdminAccess };
export type LoginResult = { accessToken: string; refreshToken: string; expiresIn: number; account: AdminAccount };

export type ActivityRow = { id: string; actorName: string; action: string; summary: string; entityType: string | null; entityId: string | null; createdAt: string };

/** A boutique or dress in admin → SEO: its own Google text (empty = built from its details) and what Google shows. */
export type SeoItem = {
  id: string;
  name: string;
  subtitle: string;
  path: string;
  /** Customers can see it now (an approved boutique / a dress in the shop). */
  visible: boolean;
  hasPhoto: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  noindex: boolean;
  google: { title: string; description: string; indexed: boolean };
  auto: { title: string; description: string; indexed: boolean };
};
export type SeoItemPatch = { id: string; seoTitle?: string | null; seoDescription?: string | null; noindex?: boolean };
export type SeoIssue = { level: 'error' | 'warning' | 'ok'; area: 'general' | 'pages' | 'boutiques' | 'dresses' | 'redirects'; text: string };
export type SeoCheck = { issues: SeoIssue[]; errors: number; warnings: number; sitemapUrl: string | null; robotsUrl: string | null };
export type SeoPatch = { settings?: Partial<SeoSettings>; pages?: Partial<Record<SeoPageKey, SeoPageMeta>> };
export type RedirectBody = { from: string; to: string; permanent: boolean };

export type ListArgs = { search?: string; page?: number; limit?: number; [filter: string]: string | number | undefined };

/** A customer as the API sends it (phone = 10 digits; name is empty until she adds it). */
export type ApiCustomer = {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  area: string | null;
  city: string | null;
  referralCode: string | null;
  /** Won rewards not used yet (rupees); they come off her next booking. */
  rewardsBalance?: number;
  joinedOn: string;
  status: 'active' | 'blocked';
  lastLoginAt: string | null;
  /** List only: tailoring orders (not cancelled) and rupees paid online. */
  tailoringOrders?: number;
  dressOrders?: number;
  paidOnline?: number;
};
export type ApiAddress = { id: string; label: 'Home' | 'Work' | 'Other'; flat: string | null; line1: string; area: string; city: string; pincode: string; isDefault: boolean };
export type ApiCustomerDetail = ApiCustomer & { addresses: ApiAddress[] };
export type CustomerBody = { name: string; phone: string; email: string; area: string; city: string };

/** A boutique as the admin API sends it (phone = 10 digits; photos are URLs or "asset:<key>"). */
export type ApiBoutique = {
  id: string;
  code: string;
  name: string;
  tagline: string | null;
  ownerName: string;
  ownerAvatar: string | null;
  phone: string;
  email: string | null;
  address: string;
  area: string;
  city: string;
  pincode: string | null;
  since: number | null;
  about: string | null;
  tags: string[];
  styles: string[];
  status: BoutiqueStatus;
  rejectReason: string | null;
  online: boolean;
  rating: number;
  reviewsCount: number;
  ordersDone: number;
  onTimePct: number | null;
  priceFrom: number | null;
  sameDayVisit: boolean;
  fastrack: boolean;
  offer: string | null;
  deliveryDays: DeliveryDays;
  timings: BoutiqueTimings;
  image: string | null;
  /** Empty: the platform's default dress commission. */
  dressCommissionPct: number | null;
  rateCard: RateCard;
  gallery: GalleryPhoto[];
  bookingsDone: number;
  freeBookingsLeft: number;
  deposit: { amount: number; status: DepositStatus; paidOn: string | null; method: DepositMethod | null; note: string | null };
  /** What we owe the boutique now (below 0: it owes us). */
  walletBalance: number;
  /** Where its withdrawals go; null until added. */
  bank: BankAccount | null;
  joinedOn: string;
  approvedAt: string | null;
  lastLoginAt: string | null;
};
export type BoutiqueBody = {
  phone: string;
  name: string;
  ownerName: string;
  email: string;
  area: string;
  address: string;
  since: number | null;
  dressCommissionPct: number | null;
  online: boolean;
  freeBookingsLeft: number;
  bank: BankAccount | null;
};
export type DepositBody = { action: 'paid'; method: DepositMethod; note?: string } | { action: 'waived'; note?: string } | { action: 'refunded'; method?: DepositMethod; note?: string };
export type PricesPatch = { prices?: Record<string, number | null>; designCharges?: Record<string, Record<string, number>> };

type LevelBody = { name: string; description: string; kind: DesignKind };

/** The admin steps in on a tailoring order (the server applies the same rules as the apps). */
export type OrderAction =
  | { action: 'accept' }
  | { action: 'reject'; reason: string }
  | { action: 'cancel'; reason: string; refund?: number }
  | { action: 'reschedule'; date: string; time: string }
  | { action: 'stage'; status: WorkStatus }
  | { action: 'handover'; agentId: string | null }
  | { action: 'assignAgent'; agentId: string }
  | { action: 'advancePaid'; via?: string }
  | { action: 'balancePaid'; method: BalanceMethod }
  | { action: 'delivered' };
export type AgentBody = { name: string; phone: string; area: string; vehicle: string; active?: boolean };

/** Money → overview cards (GET /admin/payments/summary). `gateway` "test" = local test payments, no money moves. */
export type PaymentSummary = {
  gateway: 'razorpay' | 'test';
  online: number;
  onlineCount: number;
  cash: number;
  cashCount: number;
  refunded: number;
  refundsPending: number;
  refundsPendingCount: number;
  refundsFailed: number;
  checkoutsOpen: number;
};

/** Money → overview cards and the menu badge (GET /admin/money/summary). */
export type MoneySummary = {
  commission: number;
  deliveredOrders: number;
  partnerEarnings: number;
  freeBookingOrders: number;
  /** Owed to boutiques now */
  wallets: number;
  /** Cash boutiques kept beyond their earning (wallets below 0) */
  owedByBoutiques: number;
  withdrawalsToPay: number;
  withdrawalsToPayCount: number;
  paidOut: number;
  paidOutCount: number;
  /** Ready-made dresses (delivered orders) */
  dressCommission: number;
  dressOrders: number;
  dressSales: number;
  dressEarnings: number;
};
/** The menu badges for dresses (GET /admin/dresses/counts). */
export type DressCounts = { pending: number; toPack: number; toPickUp: number };
/** The admin steps in on a dress order (our delivery partner reports the pickup and the delivery). */
export type DressOrderAction = { action: 'assignAgent'; agentId: string } | { action: 'packed' } | { action: 'pickedUp' } | { action: 'delivered' } | { action: 'cancel'; reason: string; refund?: number };
/** Money → Boutique wallets (GET /admin/wallets). */
export type WalletRow = { boutique: { id: string; name: string; ownerName: string; area: string }; balance: number; withdrawalsThisWeek: number; processing: number; bank: BankAccount | null };
/** Money → Commission: a delivered order and what we kept (GET /admin/money/commission). */
export type CommissionRow = {
  orderId: string;
  deliveredAt: string | null;
  boutique: { id: string; name: string };
  customer: { id: string; name: string };
  bookingNo: number | null;
  freeBooking: boolean;
  orderValue: number;
  commissionPct: number;
  commission: number;
  partnerEarning: number;
  balanceMethod: BalanceMethod | null;
  walletCredit: number;
};

/**
 * Every call the admin panel makes to the API. Data is fetched when a page opens and kept in the
 * store; a change refreshes only what it touched (tags). No polling.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: apiBaseQuery,
  tagTypes: ['Me', 'Settings', 'Services', 'Admins', 'Activity', 'Customers', 'Boutiques', 'Orders', 'Agents', 'Payments', 'Withdrawals', 'Wallets', 'Money', 'Dresses', 'DressOrders', 'Notifications', 'Broadcasts', 'Coupons', 'Content', 'Reviews', 'Seo', 'SeoRedirects', 'SeoItems'],
  endpoints: b => ({
    /* Login */
    login: b.mutation<LoginResult, { email: string; password: string }>({ query: body => ({ url: '/auth/admin/login', method: 'POST', body }) }),
    logout: b.mutation<null, { refreshToken: string }>({ query: body => ({ url: '/auth/logout', method: 'POST', body }) }),
    me: b.query<AdminAccount, void>({ query: () => '/auth/me', providesTags: ['Me'] }),

    /* Settings */
    getSettings: b.query<AppSettings, void>({ query: () => '/admin/settings', providesTags: ['Settings'] }),
    saveSettings: b.mutation<AppSettings, Partial<AppSettings>>({
      query: body => ({ url: '/admin/settings', method: 'PATCH', body }),
      invalidatesTags: ['Activity'],
    }),

    /* Services & designs */
    getServices: b.query<ApiService[], void>({ query: () => '/admin/services', providesTags: ['Services'] }),
    addService: b.mutation<ApiService, { name: string; image?: string | null }>({ query: body => ({ url: '/admin/services', method: 'POST', body }), invalidatesTags: ['Activity'] }),
    updateService: b.mutation<ApiService, { id: string; name?: string; active?: boolean; image?: string | null }>({
      query: ({ id, ...body }) => ({ url: `/admin/services/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['Activity'],
    }),
    deleteService: b.mutation<{ id: string }, { id: string; name: string }>({
      query: ({ id }) => ({ url: `/admin/services/${encodeURIComponent(id)}`, method: 'DELETE' }),
      invalidatesTags: ['Activity'],
    }),
    reorderServices: b.mutation<ApiService[], { ids: string[] }>({ query: body => ({ url: '/admin/services/order', method: 'PUT', body }), invalidatesTags: ['Activity'] }),
    addType: b.mutation<ApiService, { serviceId: string; name: string; image?: string | null }>({
      query: ({ serviceId, ...body }) => ({ url: `/admin/services/${encodeURIComponent(serviceId)}/types`, method: 'POST', body }),
      invalidatesTags: ['Activity'],
    }),
    renameType: b.mutation<ApiService, { serviceId: string; typeId: string; name?: string; image?: string | null }>({
      query: ({ serviceId, typeId, ...body }) => ({ url: `/admin/services/${encodeURIComponent(serviceId)}/types/${encodeURIComponent(typeId)}`, method: 'PATCH', body }),
      invalidatesTags: ['Activity'],
    }),
    removeType: b.mutation<ApiService, { serviceId: string; typeId: string }>({
      query: ({ serviceId, typeId }) => ({ url: `/admin/services/${encodeURIComponent(serviceId)}/types/${encodeURIComponent(typeId)}`, method: 'DELETE' }),
      invalidatesTags: ['Activity'],
    }),
    addLevel: b.mutation<ApiService, { serviceId: string } & LevelBody>({
      query: ({ serviceId, ...body }) => ({ url: `/admin/services/${encodeURIComponent(serviceId)}/design-levels`, method: 'POST', body }),
      invalidatesTags: ['Activity'],
    }),
    updateLevel: b.mutation<ApiService, { serviceId: string; levelId: string } & LevelBody>({
      query: ({ serviceId, levelId, ...body }) => ({ url: `/admin/services/${encodeURIComponent(serviceId)}/design-levels/${encodeURIComponent(levelId)}`, method: 'PATCH', body }),
      invalidatesTags: ['Activity'],
    }),
    removeLevel: b.mutation<ApiService, { serviceId: string; levelId: string }>({
      query: ({ serviceId, levelId }) => ({ url: `/admin/services/${encodeURIComponent(serviceId)}/design-levels/${encodeURIComponent(levelId)}`, method: 'DELETE' }),
      invalidatesTags: ['Activity'],
    }),

    /* Admin users */
    listAdmins: b.query<Page<AdminUser>, ListArgs>({ query: params => ({ url: '/admin/admins', params }), providesTags: ['Admins'] }),
    addAdmin: b.mutation<AdminUser, { name: string; email: string; role: AdminRole; password: string; access?: Partial<AdminAccess> }>({
      query: body => ({ url: '/admin/admins', method: 'POST', body }),
      invalidatesTags: ['Admins', 'Activity'],
    }),
    updateAdmin: b.mutation<AdminUser, { id: string; name?: string; email?: string; role?: AdminRole; active?: boolean; password?: string; access?: Partial<AdminAccess> }>({
      query: ({ id, ...body }) => ({ url: `/admin/admins/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['Admins', 'Activity', 'Me'],
    }),
    /* Customers */
    listCustomers: b.query<Page<ApiCustomer>, ListArgs>({ query: params => ({ url: '/admin/customers', params }), providesTags: ['Customers'] }),
    getCustomer: b.query<ApiCustomerDetail, string>({ query: id => `/admin/customers/${encodeURIComponent(id)}`, providesTags: (_r, _e, id) => [{ type: 'Customers', id }] }),
    addCustomer: b.mutation<ApiCustomerDetail, CustomerBody>({
      query: body => ({ url: '/admin/customers', method: 'POST', body }),
      invalidatesTags: ['Customers', 'Activity'],
    }),
    updateCustomer: b.mutation<ApiCustomerDetail, { id: string } & Partial<CustomerBody & { status: 'active' | 'blocked' }>>({
      query: ({ id, ...body }) => ({ url: `/admin/customers/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['Customers', 'Activity'],
    }),

    /* Boutiques */
    listBoutiques: b.query<Page<ApiBoutique>, ListArgs>({ query: params => ({ url: '/admin/boutiques', params }), providesTags: ['Boutiques'] }),
    pendingBoutiques: b.query<{ pending: number }, void>({ query: () => '/admin/boutiques/pending-count', providesTags: ['Boutiques'] }),
    getBoutique: b.query<ApiBoutique, string>({ query: id => `/admin/boutiques/${encodeURIComponent(id)}`, providesTags: (_r, _e, id) => [{ type: 'Boutiques', id }] }),
    addBoutique: b.mutation<ApiBoutique, Partial<BoutiqueBody>>({
      query: body => ({ url: '/admin/boutiques', method: 'POST', body }),
      invalidatesTags: ['Boutiques', 'Activity'],
    }),
    updateBoutique: b.mutation<ApiBoutique, { id: string } & Partial<BoutiqueBody>>({
      query: ({ id, ...body }) => ({ url: `/admin/boutiques/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['Boutiques', 'Activity'],
    }),
    setBoutiqueStatus: b.mutation<ApiBoutique, { id: string; action: 'approve' | 'reject' | 'block' | 'unblock'; reason?: string }>({
      query: ({ id, action, reason }) => ({ url: `/admin/boutiques/${encodeURIComponent(id)}/${action}`, method: 'POST', body: action === 'reject' ? { reason } : {} }),
      invalidatesTags: ['Boutiques', 'Activity'],
    }),
    saveBoutiquePrices: b.mutation<ApiBoutique, { id: string } & PricesPatch>({
      query: ({ id, ...body }) => ({ url: `/admin/boutiques/${encodeURIComponent(id)}/prices`, method: 'PATCH', body }),
      invalidatesTags: ['Boutiques', 'Activity'],
    }),
    setBoutiqueDeposit: b.mutation<ApiBoutique, { id: string } & DepositBody>({
      query: ({ id, ...body }) => ({ url: `/admin/boutiques/${encodeURIComponent(id)}/deposit`, method: 'POST', body }),
      // "From wallet" moves the boutique's wallet too.
      invalidatesTags: ['Boutiques', 'Activity', 'Wallets', 'Money'],
    }),
    removeBoutiquePhoto: b.mutation<null, { id: string; photoId: string }>({
      query: ({ id, photoId }) => ({ url: `/admin/boutiques/${encodeURIComponent(id)}/photos/${encodeURIComponent(photoId)}`, method: 'DELETE' }),
      invalidatesTags: ['Boutiques', 'Activity'],
    }),

    /* Tailoring orders */
    listOrders: b.query<Page<OrderView>, ListArgs>({ query: params => ({ url: '/admin/orders', params }), providesTags: ['Orders'] }),
    openOrders: b.query<{ requests: number }, void>({ query: () => '/admin/orders/open-count', providesTags: ['Orders'] }),
    getOrder: b.query<OrderView, string>({ query: id => `/admin/orders/${encodeURIComponent(id)}`, providesTags: (_r, _e, id) => [{ type: 'Orders', id }] }),
    orderAction: b.mutation<OrderView, { id: string } & OrderAction>({
      query: ({ id, ...body }) => ({ url: `/admin/orders/${encodeURIComponent(id)}/actions`, method: 'POST', body }),
      // An accepted order changes the boutique's free bookings / deposit too; payments and refunds may change.
      invalidatesTags: ['Orders', 'Boutiques', 'Activity', 'Payments', 'Wallets', 'Money'],
    }),

    /* Payments and refunds (Money → Payments, order page) */
    listPayments: b.query<Page<PaymentView>, ListArgs>({ query: params => ({ url: '/admin/payments', params }), providesTags: ['Payments'] }),
    paymentSummary: b.query<PaymentSummary, { from?: string; to?: string } | void>({ query: params => ({ url: '/admin/payments/summary', params: params ?? undefined }), providesTags: ['Payments'] }),
    refundPayment: b.mutation<PaymentView, { id: string; amount: number; reason: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/payments/${encodeURIComponent(id)}/refund`, method: 'POST', body }),
      invalidatesTags: ['Payments', 'Orders', 'Activity'],
    }),
    retryRefund: b.mutation<PaymentView, { id: string }>({
      query: ({ id }) => ({ url: `/admin/refunds/${encodeURIComponent(id)}/retry`, method: 'POST' }),
      invalidatesTags: ['Payments', 'Orders', 'Activity'],
    }),

    /* Wallets, withdrawals and commission (Money) */
    moneySummary: b.query<MoneySummary, { from?: string; to?: string } | void>({ query: params => ({ url: '/admin/money/summary', params: params ?? undefined }), providesTags: ['Money'] }),
    commissionReport: b.query<Page<CommissionRow>, ListArgs>({ query: params => ({ url: '/admin/money/commission', params }), providesTags: ['Money'] }),
    listWithdrawals: b.query<Page<WithdrawalView>, ListArgs>({ query: params => ({ url: '/admin/withdrawals', params }), providesTags: ['Withdrawals'] }),
    payWithdrawal: b.mutation<WithdrawalView, { id: string; reference: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/withdrawals/${encodeURIComponent(id)}/pay`, method: 'POST', body }),
      invalidatesTags: ['Withdrawals', 'Wallets', 'Money', 'Activity'],
    }),
    rejectWithdrawal: b.mutation<WithdrawalView, { id: string; reason: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/withdrawals/${encodeURIComponent(id)}/reject`, method: 'POST', body }),
      invalidatesTags: ['Withdrawals', 'Wallets', 'Money', 'Boutiques', 'Activity'],
    }),
    listWallets: b.query<Page<WalletRow>, ListArgs>({ query: params => ({ url: '/admin/wallets', params }), providesTags: ['Wallets'] }),
    boutiqueWallet: b.query<WalletSummary, string>({ query: id => `/admin/wallets/${encodeURIComponent(id)}`, providesTags: ['Wallets'] }),
    walletEntries: b.query<Page<WalletEntryView>, { boutiqueId: string } & ListArgs>({
      query: ({ boutiqueId, ...params }) => ({ url: `/admin/wallets/${encodeURIComponent(boutiqueId)}/entries`, params }),
      providesTags: ['Wallets'],
    }),
    adjustWallet: b.mutation<WalletSummary, { boutiqueId: string; amount: number; note: string }>({
      query: ({ boutiqueId, ...body }) => ({ url: `/admin/wallets/${encodeURIComponent(boutiqueId)}/adjust`, method: 'POST', body }),
      invalidatesTags: ['Wallets', 'Money', 'Boutiques', 'Activity'],
    }),

    /* Notifications (Phase 8): the admin's own bell, and Send notification */
    listNotifications: b.query<Page<NotificationView>, ListArgs>({ query: params => ({ url: '/notifications', params }), providesTags: ['Notifications'] }),
    unreadNotifications: b.query<{ unread: number }, void>({ query: () => '/notifications/unread-count', providesTags: ['Notifications'] }),
    readNotification: b.mutation<null, { id: string }>({ query: ({ id }) => ({ url: `/notifications/${encodeURIComponent(id)}/read`, method: 'POST' }), invalidatesTags: ['Notifications'] }),
    readAllNotifications: b.mutation<null, void>({ query: () => ({ url: '/notifications/read-all', method: 'POST' }), invalidatesTags: ['Notifications'] }),
    listBroadcasts: b.query<Page<BroadcastView>, ListArgs>({ query: params => ({ url: '/admin/broadcasts', params }), providesTags: ['Broadcasts'] }),
    broadcastReach: b.query<Record<BroadcastAudience, number>, void>({ query: () => '/admin/broadcasts/reach', providesTags: ['Broadcasts'] }),
    sendBroadcast: b.mutation<BroadcastView, { audience: BroadcastAudience; title: string; body: string }>({
      query: body => ({ url: '/admin/broadcasts', method: 'POST', body }),
      invalidatesTags: ['Broadcasts', 'Activity'],
    }),

    /* Ready-made dresses (Phase 7) */
    listDresses: b.query<Page<PartnerDressView>, ListArgs>({ query: params => ({ url: '/admin/dresses', params }), providesTags: ['Dresses'] }),
    dressCounts: b.query<DressCounts, void>({ query: () => '/admin/dresses/counts', providesTags: ['Dresses', 'DressOrders'] }),
    updateDress: b.mutation<PartnerDressView, { id: string } & Partial<DressBody>>({
      query: ({ id, ...body }) => ({ url: `/admin/dresses/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['Dresses', 'Activity'],
    }),
    setDressApproval: b.mutation<PartnerDressView, { id: string; action: 'approve' } | { id: string; action: 'reject'; reason: string }>({
      query: ({ id, action, ...body }) => ({ url: `/admin/dresses/${encodeURIComponent(id)}/${action}`, method: 'POST', body }),
      invalidatesTags: ['Dresses', 'Activity'],
    }),
    removeDress: b.mutation<null, { id: string }>({ query: ({ id }) => ({ url: `/admin/dresses/${encodeURIComponent(id)}`, method: 'DELETE' }), invalidatesTags: ['Dresses', 'Activity'] }),
    listDressOrders: b.query<Page<DressOrderView>, ListArgs>({ query: params => ({ url: '/admin/dress-orders', params }), providesTags: ['DressOrders'] }),
    getDressOrder: b.query<DressOrderView, string>({ query: id => `/admin/dress-orders/${encodeURIComponent(id)}`, providesTags: ['DressOrders'] }),
    dressOrderAction: b.mutation<DressOrderView, { id: string } & DressOrderAction>({
      query: ({ id, ...body }) => ({ url: `/admin/dress-orders/${encodeURIComponent(id)}/actions`, method: 'POST', body }),
      invalidatesTags: ['DressOrders', 'Dresses', 'Payments', 'Wallets', 'Money', 'Activity'],
    }),

    /* Delivery partners */
    listAgents: b.query<Page<DeliveryAgentView>, ListArgs>({ query: params => ({ url: '/admin/delivery-agents', params }), providesTags: ['Agents'] }),
    addAgent: b.mutation<DeliveryAgentView, AgentBody>({ query: body => ({ url: '/admin/delivery-agents', method: 'POST', body }), invalidatesTags: ['Agents', 'Activity'] }),
    updateAgent: b.mutation<DeliveryAgentView, { id: string } & Partial<AgentBody>>({
      query: ({ id, ...body }) => ({ url: `/admin/delivery-agents/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['Agents', 'Orders', 'Activity'],
    }),

    /* Photos (banners, shop categories, looks): multipart file + purpose → { id, url } */
    uploadPhoto: b.mutation<{ id: string; url: string }, FormData>({ query: body => ({ url: '/uploads', method: 'POST', body }) }),

    /* Offers, app content and reviews (Phase 9) */
    listCoupons: b.query<Page<CouponView>, ListArgs>({ query: params => ({ url: '/admin/coupons', params }), providesTags: ['Coupons'] }),
    addCoupon: b.mutation<CouponView, CouponBody>({ query: body => ({ url: '/admin/coupons', method: 'POST', body }), invalidatesTags: ['Coupons', 'Activity'] }),
    updateCoupon: b.mutation<CouponView, { code: string } & Partial<Omit<CouponBody, 'code'>>>({
      query: ({ code, ...body }) => ({ url: `/admin/coupons/${encodeURIComponent(code)}`, method: 'PATCH', body }),
      invalidatesTags: ['Coupons', 'Activity'],
    }),
    deleteCoupon: b.mutation<null, { code: string }>({ query: ({ code }) => ({ url: `/admin/coupons/${encodeURIComponent(code)}`, method: 'DELETE' }), invalidatesTags: ['Coupons', 'Activity'] }),
    getContent: b.query<AppContent, void>({ query: () => '/admin/content', providesTags: ['Content'] }),
    saveContent: b.mutation<AppContent, { section: ContentSection; value: AppContent[ContentSection] }>({
      query: ({ section, value }) => ({ url: `/admin/content/${section}`, method: 'PUT', body: value }),
      // The server sends the whole content back: show it without loading it again.
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.upsertQueryData('getContent', undefined, data));
      },
      invalidatesTags: ['Activity'],
    }),
    /* SEO (website: Google, shared links) */
    getSeo: b.query<SeoConfig, void>({ query: () => '/admin/seo', providesTags: ['Seo'] }),
    saveSeo: b.mutation<SeoConfig, SeoPatch>({
      query: body => ({ url: '/admin/seo', method: 'PATCH', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.upsertQueryData('getSeo', undefined, data));
      },
      invalidatesTags: ['SeoItems', 'Activity'],
    }),
    seoCheck: b.query<SeoCheck, void>({ query: () => '/admin/seo/check', providesTags: ['Seo', 'SeoItems', 'SeoRedirects'] }),
    listRedirects: b.query<Page<SeoRedirect>, ListArgs>({ query: params => ({ url: '/admin/seo/redirects', params }), providesTags: ['SeoRedirects'] }),
    addRedirect: b.mutation<SeoRedirect, RedirectBody>({ query: body => ({ url: '/admin/seo/redirects', method: 'POST', body }), invalidatesTags: ['SeoRedirects', 'Activity'] }),
    updateRedirect: b.mutation<SeoRedirect, { id: string } & Partial<RedirectBody>>({
      query: ({ id, ...body }) => ({ url: `/admin/seo/redirects/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['SeoRedirects', 'Activity'],
    }),
    deleteRedirect: b.mutation<null, { id: string }>({ query: ({ id }) => ({ url: `/admin/seo/redirects/${encodeURIComponent(id)}`, method: 'DELETE' }), invalidatesTags: ['SeoRedirects', 'Activity'] }),
    listSeoItems: b.query<Page<SeoItem>, ListArgs & { kind: 'boutiques' | 'dresses' }>({ query: ({ kind, ...params }) => ({ url: `/admin/seo/${kind}`, params }), providesTags: ['SeoItems'] }),
    saveSeoItem: b.mutation<null, SeoItemPatch & { kind: 'boutiques' | 'dresses' }>({
      query: ({ kind, id, ...body }) => ({ url: `/admin/seo/${kind}/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['SeoItems', 'Activity'],
    }),
    listReviews: b.query<Page<ReviewView>, ListArgs>({ query: params => ({ url: '/admin/reviews', params }), providesTags: ['Reviews'] }),
    setReviewHidden: b.mutation<ReviewView, { orderId: string; hidden: boolean }>({
      query: ({ orderId, hidden }) => ({ url: `/admin/reviews/${encodeURIComponent(orderId)}`, method: 'PATCH', body: { hidden } }),
      // The boutique's rating moves with it.
      invalidatesTags: ['Reviews', 'Boutiques', 'Activity'],
    }),
    removeReview: b.mutation<null, { orderId: string }>({
      query: ({ orderId }) => ({ url: `/admin/reviews/${encodeURIComponent(orderId)}`, method: 'DELETE' }),
      invalidatesTags: ['Reviews', 'Boutiques', 'Orders', 'Activity'],
    }),
    adjustRewards: b.mutation<ApiCustomerDetail, { customerId: string; amount: number; note: string }>({
      query: ({ customerId, ...body }) => ({ url: `/admin/customers/${encodeURIComponent(customerId)}/rewards`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => [{ type: 'Customers', id: a.customerId }, 'Customers', 'Activity'],
    }),

    listActivity: b.query<Page<ActivityRow>, ListArgs>({ query: params => ({ url: '/admin/activity', params }), providesTags: ['Activity'] }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
  useGetSettingsQuery,
  useSaveSettingsMutation,
  useGetServicesQuery,
  useAddServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  useReorderServicesMutation,
  useAddTypeMutation,
  useRenameTypeMutation,
  useRemoveTypeMutation,
  useAddLevelMutation,
  useUpdateLevelMutation,
  useRemoveLevelMutation,
  useListAdminsQuery,
  useAddAdminMutation,
  useUpdateAdminMutation,
  useListActivityQuery,
  useListCustomersQuery,
  useGetCustomerQuery,
  useAddCustomerMutation,
  useUpdateCustomerMutation,
  useListBoutiquesQuery,
  usePendingBoutiquesQuery,
  useGetBoutiqueQuery,
  useAddBoutiqueMutation,
  useUpdateBoutiqueMutation,
  useSetBoutiqueStatusMutation,
  useSaveBoutiquePricesMutation,
  useSetBoutiqueDepositMutation,
  useRemoveBoutiquePhotoMutation,
  useListOrdersQuery,
  useOpenOrdersQuery,
  useGetOrderQuery,
  useOrderActionMutation,
  useListPaymentsQuery,
  usePaymentSummaryQuery,
  useRefundPaymentMutation,
  useRetryRefundMutation,
  useMoneySummaryQuery,
  useCommissionReportQuery,
  useListWithdrawalsQuery,
  usePayWithdrawalMutation,
  useRejectWithdrawalMutation,
  useListWalletsQuery,
  useBoutiqueWalletQuery,
  useWalletEntriesQuery,
  useAdjustWalletMutation,
  useListDressesQuery,
  useDressCountsQuery,
  useUpdateDressMutation,
  useSetDressApprovalMutation,
  useRemoveDressMutation,
  useListDressOrdersQuery,
  useGetDressOrderQuery,
  useDressOrderActionMutation,
  useListAgentsQuery,
  useListNotificationsQuery,
  useUnreadNotificationsQuery,
  useReadNotificationMutation,
  useReadAllNotificationsMutation,
  useListBroadcastsQuery,
  useBroadcastReachQuery,
  useSendBroadcastMutation,
  useAddAgentMutation,
  useUpdateAgentMutation,
  useUploadPhotoMutation,
  useListCouponsQuery,
  useAddCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
  useGetContentQuery,
  useSaveContentMutation,
  useListReviewsQuery,
  useGetSeoQuery,
  useSaveSeoMutation,
  useSeoCheckQuery,
  useListRedirectsQuery,
  useAddRedirectMutation,
  useUpdateRedirectMutation,
  useDeleteRedirectMutation,
  useListSeoItemsQuery,
  useSaveSeoItemMutation,
  useSetReviewHiddenMutation,
  useRemoveReviewMutation,
  useAdjustRewardsMutation,
} = api;
