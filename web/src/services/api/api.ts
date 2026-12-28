import { createApi } from '@reduxjs/toolkit/query/react';
import type { AppConfig, BookingRequest, BoutiqueCard, BoutiqueDetail, ReviewSummary, ReviewView, RewardsView, CheckoutResult, CheckoutView, DressOrderBody, DressOrderView, DressView, NotificationView, OrderView, PaymentPart } from '../../contract';
import { apiBaseQuery } from './baseQuery';

export type AddressLabel = 'Home' | 'Work' | 'Other';

/** The signed-in customer (GET /me/profile). `phone` is 10 digits; `name` is empty until she adds it. */
export type ApiProfile = {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  area: string | null;
  city: string | null;
  referralCode: string | null;
  /** Won rewards not used yet; they come off her next booking by themselves. */
  rewardsBalance?: number;
  /** Her Notifications switch (order updates on her phone); the in-app list fills either way. */
  pushOn?: boolean;
  joinedOn: string;
};

/** Reviews a page on a boutique (project rule: 15); the summary (stars) comes with every page. */
export const REVIEWS_PAGE = 15;
export type BoutiqueReviewsPage = { items: ReviewView[]; meta: { page: number; limit: number; total: number; totalPages: number; summary: ReviewSummary } };

/** Notifications a page (project rule: 15); later pages are added below the first. */
export const NOTIFICATIONS_PAGE = 15;
export type NotificationsPage = { items: NotificationView[]; meta: { page: number; limit: number; total: number; totalPages: number } };
export type ApiAddress = { id: string; label: AddressLabel; flat: string | null; line1: string; area: string; city: string; pincode: string; isDefault: boolean; latitude?: number | null; longitude?: number | null };
export type AddressBody = { label: AddressLabel; flat?: string | null; line1: string; area: string; city: string; pincode: string; isDefault?: boolean; latitude?: number; longitude?: number };

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type Page<T> = { items: T[]; meta: PageMeta };

/** Boutiques near the customer, as many as the site shows at once (the lists filter them on the page). */
export const BOUTIQUE_CATALOGUE_LIMIT = 100;

export type OtpSent = { phone: string; expiresInSeconds: number; resendInSeconds: number; testOtp?: string };
export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  isNew: boolean;
  account: { id: string; phone: string; name: string | null; profileComplete: boolean };
};

/** Her tailoring orders: all of them at once (newest first), as the account and track pages show them. */
export const MY_ORDERS_LIMIT = 100;
/** Cash for the balance at delivery (online payments go through the checkout). */
export type PayBody = { part: 'balance'; method: 'cash' };
export type UploadResult = { id: string; url: string };

/** The shop's dresses, all at once (the pages filter and sort them). */
export const DRESS_CATALOGUE_LIMIT = 100;
/** Her dress orders: all of them at once (newest first). */
export const MY_DRESS_ORDERS_LIMIT = 100;

/** Puts the dress order the server sent back into her list at once (no second call). */
function keepDressOrder(dispatch: (a: unknown) => unknown, order: DressOrderView): void {
  dispatch(
    api.util.updateQueryData('listMyDressOrders', undefined, list => {
      const i = list.items.findIndex(o => o.id === order.id);
      // A checkout that never went through (sold out while paying) stays off her list.
      const listed = order.status !== 'unpaid' && !(order.status === 'cancelled' && !order.placedAt);
      if (i >= 0) {
        if (listed) list.items[i] = order;
        else list.items.splice(i, 1);
      } else if (listed) {
        list.items.unshift(order);
        list.meta.total += 1;
      }
    }),
  );
}

/** Puts the order the server sent back into her list at once (no second call). */
function keepOrder(dispatch: (a: unknown) => unknown, order: OrderView): void {
  dispatch(
    api.util.updateQueryData('listMyOrders', undefined, list => {
      const i = list.items.findIndex(o => o.id === order.id);
      if (i >= 0) list.items[i] = order;
      else {
        list.items.unshift(order);
        list.meta.total += 1;
      }
    }),
  );
}

/**
 * Every call the website makes. Settings and services load when the site opens (no login); the
 * customer's profile, addresses and saved boutiques load once after login and change only when
 * she changes them (tags). Nothing runs on a timer.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: apiBaseQuery,
  tagTypes: ['Config', 'Profile', 'Addresses', 'Saved', 'Orders', 'DressOrders', 'Notifications', 'Rewards'],
  endpoints: b => ({
    /* Settings + services */
    getConfig: b.query<AppConfig, void>({ query: () => '/config', providesTags: ['Config'] }),

    /* Boutiques (no login needed) */
    listBoutiques: b.query<Page<BoutiqueCard>, { limit?: number; page?: number; search?: string; sort?: string } | void>({
      query: params => ({ url: '/boutiques', params: params ?? undefined }),
    }),
    getBoutique: b.query<BoutiqueDetail, string>({ query: id => `/boutiques/${encodeURIComponent(id)}` }),

    /* Login */
    requestOtp: b.mutation<OtpSent, { phone: string }>({ query: ({ phone }) => ({ url: '/auth/otp/request', method: 'POST', body: { phone, app: 'customer' } }) }),
    verifyOtp: b.mutation<LoginResult, { phone: string; code: string }>({
      query: ({ phone, code }) => ({ url: '/auth/otp/verify', method: 'POST', body: { phone, code, app: 'customer' } }),
    }),
    logout: b.mutation<null, { refreshToken: string }>({ query: body => ({ url: '/auth/logout', method: 'POST', body }) }),

    /* Profile */
    getProfile: b.query<ApiProfile, void>({ query: () => '/me/profile', providesTags: ['Profile'] }),
    updateProfile: b.mutation<ApiProfile, Partial<Pick<ApiProfile, 'name' | 'email' | 'area' | 'city' | 'pushOn'>>>({
      query: body => ({ url: '/me/profile', method: 'PATCH', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.upsertQueryData('getProfile', undefined, data));
      },
    }),

    /* Notifications (Phase 8): the count loads with her account; the list when she opens it */
    unreadNotifications: b.query<{ unread: number }, void>({ query: () => '/notifications/unread-count', providesTags: ['Notifications'] }),
    listNotifications: b.query<NotificationsPage, { page: number }>({
      query: ({ page }) => ({ url: '/notifications', params: { page, limit: NOTIFICATIONS_PAGE } }),
      providesTags: ['Notifications'],
      serializeQueryArgs: () => 'listNotifications',
      merge: (cache, next, { arg }) => {
        if (arg.page === 1) return next;
        const seen = new Set(cache.items.map(n => n.id));
        return { items: [...cache.items, ...next.items.filter(n => !seen.has(n.id))], meta: next.meta };
      },
      forceRefetch: ({ currentArg, previousArg }) => currentArg?.page !== previousArg?.page,
    }),
    // Marked read in the cache straight away (no reload of the list or the count); put back if it fails.
    readNotification: b.mutation<null, { id: string }>({
      query: ({ id }) => ({ url: `/notifications/${encodeURIComponent(id)}/read`, method: 'POST' }),
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        const at = new Date().toISOString();
        let was = false;
        const list = dispatch(
          api.util.updateQueryData('listNotifications', { page: 1 }, d => {
            const n = d.items.find(x => x.id === id);
            if (n && !n.readAt) {
              was = true;
              n.readAt = at;
            }
          }),
        );
        const count = dispatch(api.util.updateQueryData('unreadNotifications', undefined, d => void (was && (d.unread = Math.max(0, d.unread - 1)))));
        await queryFulfilled.catch(() => {
          list.undo();
          count.undo();
        });
      },
    }),
    readAllNotifications: b.mutation<null, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const at = new Date().toISOString();
        const list = dispatch(api.util.updateQueryData('listNotifications', { page: 1 }, d => void d.items.forEach(n => (n.readAt ??= at))));
        const count = dispatch(api.util.updateQueryData('unreadNotifications', undefined, d => void (d.unread = 0)));
        await queryFulfilled.catch(() => {
          list.undo();
          count.undo();
        });
      },
    }),

    /* Addresses (the API keeps exactly one default) */
    getAddresses: b.query<ApiAddress[], void>({ query: () => '/me/addresses', providesTags: ['Addresses'] }),
    addAddress: b.mutation<ApiAddress, AddressBody>({ query: body => ({ url: '/me/addresses', method: 'POST', body }), invalidatesTags: ['Addresses'] }),
    updateAddress: b.mutation<ApiAddress, { id: string } & Partial<AddressBody>>({
      query: ({ id, ...body }) => ({ url: `/me/addresses/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      invalidatesTags: ['Addresses'],
      // A new default shows at once (and goes back if the call fails).
      async onQueryStarted({ id, isDefault }, { dispatch, queryFulfilled }) {
        if (isDefault !== true) return;
        const patch = dispatch(api.util.updateQueryData('getAddresses', undefined, list => list.forEach(a => (a.isDefault = a.id === id))));
        await queryFulfilled.catch(() => patch.undo());
      },
    }),
    removeAddress: b.mutation<null, { id: string }>({ query: ({ id }) => ({ url: `/me/addresses/${encodeURIComponent(id)}`, method: 'DELETE' }), invalidatesTags: ['Addresses'] }),

    /* Tailoring orders (Phase 4): loaded after login, refreshed when she comes back to the tab or opens an order page. */
    listMyOrders: b.query<Page<OrderView>, void>({ query: () => ({ url: '/me/orders', params: { limit: MY_ORDERS_LIMIT } }), providesTags: ['Orders'] }),
    checkCoupon: b.mutation<{ code: string; amount: number }, { code: string; stitching: number }>({ query: body => ({ url: '/me/orders/coupon', method: 'POST', body }) }),
    uploadReference: b.mutation<UploadResult, FormData>({ query: body => ({ url: '/uploads', method: 'POST', body }) }),
    bookOrder: b.mutation<OrderView, BookingRequest>({
      query: body => ({ url: '/me/orders', method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepOrder(dispatch, data);
      },
      // Her rewards came off this booking: the balance on Account goes down.
      invalidatesTags: r => (r?.bill.rewards ? ['Profile', 'Rewards'] : []),
    }),
    /** Makes (or reopens) the Razorpay order for the advance or the balance. */
    startCheckout: b.mutation<CheckoutView, { id: string; part: PaymentPart }>({
      query: ({ id, part }) => ({ url: `/me/orders/${encodeURIComponent(id)}/checkout`, method: 'POST', body: { part } }),
    }),
    orderAction: b.mutation<
      OrderView,
      | { id: string; action: 'cancel'; reason?: string }
      | { id: string; action: 'reschedule'; date: string; time: string }
      | ({ id: string; action: 'pay' } & PayBody)
      | ({ id: string; action: 'checkout/verify' } & CheckoutResult)
      | { id: string; action: 'confirm-delivery'; rating?: number; review?: string }
      | { id: string; action: 'rate'; rating: number; review?: string }
    >({
      query: ({ id, action, ...body }) => ({ url: `/me/orders/${encodeURIComponent(id)}/${action}`, method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepOrder(dispatch, data);
      },
      // Rating gives a scratch card; cancelling gives back the rewards the booking used.
      invalidatesTags: (r, _e, a) =>
        !r ? [] : a.action === 'rate' || (a.action === 'confirm-delivery' && a.rating) ? ['Rewards'] : a.action === 'cancel' && r.bill.rewards ? ['Profile', 'Rewards'] : [],
    }),

    /* Rewards (Phase 9): her balance, scratch cards and history; reviews on a boutique's page. */
    getRewards: b.query<RewardsView, void>({ query: () => '/me/rewards', providesTags: ['Rewards'] }),
    scratchCard: b.mutation<RewardsView, { id: string }>({
      query: ({ id }) => ({ url: `/me/rewards/cards/${encodeURIComponent(id)}/scratch`, method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (!data) return;
        dispatch(api.util.upsertQueryData('getRewards', undefined, data));
        dispatch(api.util.updateQueryData('getProfile', undefined, p => ({ ...p, rewardsBalance: data.balance })));
      },
    }),
    boutiqueReviews: b.query<BoutiqueReviewsPage, { id: string; page: number }>({
      query: ({ id, page }) => ({ url: `/boutiques/${encodeURIComponent(id)}/reviews`, params: { page, limit: REVIEWS_PAGE } }),
      // Later pages are added below the first (Show more).
      serializeQueryArgs: ({ queryArgs }) => queryArgs.id,
      merge: (current, next, { arg }) => (arg.page === 1 ? next : { items: [...current.items, ...next.items.filter(n => !current.items.some(c => c.orderId === n.orderId))], meta: next.meta }),
      forceRefetch: ({ currentArg, previousArg }) => currentArg?.page !== previousArg?.page,
    }),

    /* Ready-made dresses (Phase 7): the shop loads with the boutiques; her orders after login. */
    listDresses: b.query<Page<DressView>, { limit?: number } | void>({ query: params => ({ url: '/dresses', params: params ?? undefined }) }),
    listMyDressOrders: b.query<Page<DressOrderView>, void>({ query: () => ({ url: '/me/dress-orders', params: { limit: MY_DRESS_ORDERS_LIMIT } }), providesTags: ['DressOrders'] }),
    /** The bag (or one dress, Buy Now) is priced by the server, which also opens the checkout. */
    createDressOrder: b.mutation<{ order: DressOrderView; checkout: CheckoutView }, DressOrderBody>({ query: body => ({ url: '/me/dress-orders', method: 'POST', body }) }),
    dressCheckout: b.mutation<CheckoutView, { id: string }>({ query: ({ id }) => ({ url: `/me/dress-orders/${encodeURIComponent(id)}/checkout`, method: 'POST' }) }),
    dressOrderAction: b.mutation<DressOrderView, ({ id: string; action: 'checkout/verify' } & CheckoutResult) | { id: string; action: 'cancel'; reason?: string }>({
      query: ({ id, action, ...body }) => ({ url: `/me/dress-orders/${encodeURIComponent(id)}/${action}`, method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepDressOrder(dispatch, data);
      },
    }),

    /* Saved boutiques: the heart turns at once; if the call fails it turns back. */
    getSavedBoutiques: b.query<string[], void>({ query: () => '/me/saved-boutiques', providesTags: ['Saved'] }),
    setBoutiqueSaved: b.mutation<string[], { boutiqueId: string; saved: boolean }>({
      query: ({ boutiqueId, saved }) => ({ url: `/me/saved-boutiques/${encodeURIComponent(boutiqueId)}`, method: saved ? 'PUT' : 'DELETE' }),
      async onQueryStarted({ boutiqueId, saved }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          api.util.updateQueryData('getSavedBoutiques', undefined, ids => (saved ? [boutiqueId, ...ids.filter(id => id !== boutiqueId)] : ids.filter(id => id !== boutiqueId))),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData('getSavedBoutiques', undefined, data));
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const {
  useGetConfigQuery,
  useListBoutiquesQuery,
  useGetBoutiqueQuery,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useLogoutMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUnreadNotificationsQuery,
  useListNotificationsQuery,
  useGetRewardsQuery,
  useScratchCardMutation,
  useBoutiqueReviewsQuery,
  useReadNotificationMutation,
  useReadAllNotificationsMutation,
  useGetAddressesQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useRemoveAddressMutation,
  useGetSavedBoutiquesQuery,
  useSetBoutiqueSavedMutation,
  useListMyOrdersQuery,
  useCheckCouponMutation,
  useUploadReferenceMutation,
  useBookOrderMutation,
  useOrderActionMutation,
  useStartCheckoutMutation,
  useListDressesQuery,
  useListMyDressOrdersQuery,
  useCreateDressOrderMutation,
  useDressCheckoutMutation,
  useDressOrderActionMutation,
} = api;
