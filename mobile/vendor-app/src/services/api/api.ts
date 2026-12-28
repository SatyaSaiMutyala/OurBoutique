import { createApi } from '@reduxjs/toolkit/query/react';
import type { AppConfig, BankAccount, ReviewSummary, ReviewView, BoutiqueCard, CheckoutResult, CheckoutView, DressBody, DressOrderView, PartnerDressView, WalletEntryView, WalletSummary, WithdrawalView, BoutiqueStatus, BoutiqueTimings, DeliveryAgentView, DepositStatus, GalleryPhoto, OrderView, RateCard, WorkStatus } from '../../contract';
import { apiBaseQuery } from './baseQuery';

export type OtpSent = { phone: string; expiresInSeconds: number; resendInSeconds: number; testOtp?: string };
export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  isNew: boolean;
  account: { id: string; phone: string; name: string | null; status?: string };
};

/** The partner's own boutique (GET /partner/boutique): what the admin sees too. */
export type MyBoutique = Omit<BoutiqueCard, 'distanceKm'> & {
  code: string;
  status: BoutiqueStatus;
  phone: string;
  email: string | null;
  about: string | null;
  pincode: string | null;
  timings: BoutiqueTimings;
  rejectReason: string | null;
  gallery: GalleryPhoto[];
  bookingsDone: number;
  freeBookingsLeft: number;
  deposit: { amount: number; status: DepositStatus; paidOn: string | null; method: string | null; note: string | null };
  /** What we owe the boutique now (Phase 6). */
  walletBalance: number;
  /** Where withdrawals go; null until added. */
  bank: BankAccount | null;
  /** % the admin adds to this boutique's dress prices; null = the platform default (Phase 7). */
  dressCommissionPct?: number | null;
};
/** The account's status, and its boutique once the sign-up form is sent. */
export type MyAccount = { status: BoutiqueStatus; boutique: MyBoutique | null };

export type SignupBody = { name: string; ownerName: string; address: string; area: string; pincode?: string | null };
export type ProfilePatch = Partial<SignupBody & { tagline: string | null; about: string | null; online: boolean }>;

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type Page<T> = { items: T[]; meta: PageMeta };

/** Wallet history rows a page (project rule: 15). */
export const WALLET_PAGE = 15;

/** Reviews a page (project rule: 15), with the star summary in meta. */
export const REVIEWS_PAGE = 15;
export type ReviewsPage = { items: ReviewView[]; meta: PageMeta & { summary: ReviewSummary } };

/** The boutique's tailoring orders: all of them at once (newest first) for the board, lists and Home. */
export const PARTNER_ORDERS_LIMIT = 100;

/** What the tailor sends from the visit: the code, every person's measurements, the fabric and custom-design prices. */
export type MeasurementsBody = {
  code: string;
  people: Array<{ person: string; values: Array<number | null> }>;
  fabricNote?: string | null;
  /** Order item id → the tailor's price for a custom design. */
  quotes?: Record<string, number>;
};
export type PartnerOrderAction =
  | { id: string; action: 'accept' }
  | { id: string; action: 'reject'; reason: string }
  | ({ id: string; action: 'measurements' } & MeasurementsBody)
  | { id: string; action: 'stage'; status: WorkStatus }
  | { id: string; action: 'handover'; by: 'self' }
  | { id: string; action: 'handover'; by: 'agent'; agentId: string };

/** The boutique's dresses and their orders: all of them at once (newest first) for My products (API max). */
export const MY_DRESSES_LIMIT = 100;
export const MY_DRESS_ORDERS_LIMIT = 100;

/** A changed dress: only what changed (`live` alone shows or hides it). */
export type DressPatch = Partial<DressBody>;

/** An answer with the server's sentence for the snackbar. */
type WithMessage<T> = T & { message?: string };
const withMessage = <T,>(data: T, meta: { message?: string } | undefined): WithMessage<T> => ({ ...data, message: meta?.message });
const withoutMessage = <T,>(data: WithMessage<T>): T => {
  const copy = { ...data };
  delete copy.message;
  return copy;
};

/** Puts the dress the server sent back into the list at once (no second call). */
function keepDress(dispatch: (a: unknown) => unknown, dress: PartnerDressView): void {
  dispatch(
    api.util.updateQueryData('listMyDresses', undefined, list => {
      const i = list.items.findIndex(d => d.id === dress.id);
      if (i >= 0) list.items[i] = dress;
      else list.items.unshift(dress);
    }),
  );
}

/** Puts the order the server sent back into the list at once (no second call). */
function keepOrder(dispatch: (a: unknown) => unknown, order: OrderView): void {
  dispatch(
    api.util.updateQueryData('listOrders', undefined, list => {
      const i = list.items.findIndex(o => o.id === order.id);
      if (i >= 0) list.items[i] = order;
    }),
  );
}

/**
 * Every call the partner app makes. Settings and services load when the app opens, when it returns
 * to the foreground and on pull-to-refresh (no login); the partner's boutique loads once after login
 * and changes only when they change it (tags). Orders load after login (approved boutiques) and again on
 * foreground, pull-to-refresh or opening another screen when 30 s old. Nothing runs on a timer.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: apiBaseQuery,
  tagTypes: ['Config', 'Me', 'Orders', 'Wallet', 'Dresses', 'DressOrders'],
  endpoints: b => ({
    /* Settings + services */
    getConfig: b.query<AppConfig, void>({ query: () => '/config', providesTags: ['Config'] }),

    /* Login */
    requestOtp: b.mutation<OtpSent, { phone: string }>({ query: ({ phone }) => ({ url: '/auth/otp/request', method: 'POST', body: { phone, app: 'partner' } }) }),
    verifyOtp: b.mutation<LoginResult, { phone: string; code: string }>({
      query: ({ phone, code }) => ({ url: '/auth/otp/verify', method: 'POST', body: { phone, code, app: 'partner' } }),
    }),
    logout: b.mutation<null, { refreshToken: string; deviceToken?: string }>({ query: body => ({ url: '/auth/logout', method: 'POST', body }) }),

    /* Push (Phase 8): this phone's token, saved after login (logout sends it so it's removed) */
    registerDevice: b.mutation<null, { token: string; platform: 'ios' | 'android' }>({ query: body => ({ url: '/devices', method: 'POST', body }) }),

    /* The boutique */
    getMe: b.query<MyAccount, void>({ query: () => '/partner/boutique', providesTags: ['Me'] }),
    signUp: b.mutation<MyBoutique, SignupBody>({ query: body => ({ url: '/partner/boutique', method: 'POST', body }), invalidatesTags: ['Me'] }),
    updateBoutique: b.mutation<MyBoutique, ProfilePatch>({
      query: body => ({ url: '/partner/boutique', method: 'PATCH', body }),
      // The answer is the whole boutique: no need to load it again.
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.updateQueryData('getMe', undefined, me => ({ ...me, boutique: data })));
      },
    }),

    /* Pricing details: the whole rate card (anything left out is no longer offered) */
    savePrices: b.mutation<RateCard, RateCard>({
      query: body => ({ url: '/partner/prices', method: 'PUT', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.updateQueryData('getMe', undefined, me => (me.boutique ? { ...me, boutique: { ...me.boutique, rateCard: data } } : me)));
      },
    }),

    /* Tailoring orders (Phase 4) */
    listOrders: b.query<Page<OrderView>, void>({ query: () => ({ url: '/partner/orders', params: { limit: PARTNER_ORDERS_LIMIT } }), providesTags: ['Orders'] }),
    /** Checks the code the customer shows at the door (nothing changes yet). */
    checkVisitCode: b.mutation<{ matched: true }, { id: string; code: string }>({
      query: ({ id, code }) => ({ url: `/partner/orders/${encodeURIComponent(id)}/visit-code`, method: 'POST', body: { code } }),
    }),
    orderAction: b.mutation<OrderView, PartnerOrderAction>({
      query: ({ id, action, ...body }) => ({ url: `/partner/orders/${encodeURIComponent(id)}/${action}`, method: 'POST', body }),
      async onQueryStarted({ action }, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepOrder(dispatch, data);
        // Accepting uses a free booking (or starts the deposit): the boutique's counts change.
        if (data && action === 'accept') dispatch(api.util.invalidateTags(['Me']));
      },
    }),
    /* Live trips (contract/trips.ts): "Start trip" → the phone shares its location → "Reached" */
    /** Starts the visit or delivery trip (again: the same open trip and a fresh token, no new push). */
    startTrip: b.mutation<WithMessage<{ order: OrderView; tripToken: string }>, { id: string }>({
      query: ({ id }) => ({ url: `/partner/orders/${encodeURIComponent(id)}/trip`, method: 'POST', body: {} }),
      transformResponse: withMessage<{ order: OrderView; tripToken: string }>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepOrder(dispatch, data.order);
      },
    }),
    /** Within 200 m of her pin; the server checks the same distance. */
    reachTrip: b.mutation<WithMessage<OrderView>, { id: string; lat?: number; lng?: number; accuracy?: number | null }>({
      query: ({ id, ...here }) => ({ url: `/partner/orders/${encodeURIComponent(id)}/trip/reached`, method: 'POST', body: here }),
      transformResponse: withMessage<OrderView>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepOrder(dispatch, withoutMessage(data));
      },
    }),
    stopTrip: b.mutation<WithMessage<OrderView>, { id: string }>({
      query: ({ id }) => ({ url: `/partner/orders/${encodeURIComponent(id)}/trip/stop`, method: 'POST', body: {} }),
      transformResponse: withMessage<OrderView>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepOrder(dispatch, withoutMessage(data));
      },
    }),
    /* Security deposit (Razorpay), once the free bookings are used up */
    startDepositCheckout: b.mutation<CheckoutView, void>({ query: () => ({ url: '/partner/deposit/checkout', method: 'POST', body: {} }) }),
    /** The server checks the payment and answers with the boutique (deposit paid) and a sentence for the snackbar. */
    verifyDeposit: b.mutation<MyAccount & { message?: string }, CheckoutResult>({
      query: body => ({ url: '/partner/deposit/checkout/verify', method: 'POST', body }),
      transformResponse: (data: MyAccount, meta: { message?: string } | undefined) => ({ ...data, message: meta?.message }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.updateQueryData('getMe', undefined, () => ({ status: data.status, boutique: data.boutique })));
      },
    }),
    /* Wallet (Phase 6): loaded when Home or Money shows, on foreground and pull-to-refresh, and after a delivery */
    getWallet: b.query<WalletSummary, void>({ query: () => '/partner/wallet', providesTags: ['Wallet'] }),
    /** The history, 15 a page: later pages are added below the first (page 1 starts again). */
    walletEntries: b.query<Page<WalletEntryView>, { page: number }>({
      query: ({ page }) => ({ url: '/partner/wallet/entries', params: { page, limit: WALLET_PAGE } }),
      providesTags: ['Wallet'],
      serializeQueryArgs: () => 'walletEntries',
      merge: (cache, next, { arg }) => {
        if (arg.page === 1) return next;
        const seen = new Set(cache.items.map(e => e.id));
        return { items: [...cache.items, ...next.items.filter(e => !seen.has(e.id))], meta: next.meta };
      },
      forceRefetch: ({ currentArg, previousArg }) => currentArg?.page !== previousArg?.page,
    }),
    /** Reviews (Phase 9): the ones customers see, 15 a page; later pages are added below the first. */
    partnerReviews: b.query<ReviewsPage, { page: number }>({
      query: ({ page }) => ({ url: '/partner/reviews', params: { page, limit: REVIEWS_PAGE } }),
      serializeQueryArgs: () => 'partnerReviews',
      merge: (cache, next, { arg }) => {
        if (arg.page === 1) return next;
        const seen = new Set(cache.items.map(r => r.orderId));
        return { items: [...cache.items, ...next.items.filter(r => !seen.has(r.orderId))], meta: next.meta };
      },
      forceRefetch: ({ currentArg, previousArg }) => currentArg?.page !== previousArg?.page,
    }),
    /** No amount: the whole wallet. Answers the withdrawal, the new wallet and the snackbar sentence. */
    withdraw: b.mutation<{ withdrawal: WithdrawalView; wallet: WalletSummary; message?: string }, { amount?: number }>({
      query: body => ({ url: '/partner/wallet/withdraw', method: 'POST', body }),
      transformResponse: (data: { withdrawal: WithdrawalView; wallet: WalletSummary }, meta: { message?: string } | undefined) => ({ ...data, message: meta?.message }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.updateQueryData('getWallet', undefined, () => data.wallet));
      },
    }),
    saveBank: b.mutation<BankAccount & { message?: string }, BankAccount>({
      query: body => ({ url: '/partner/bank', method: 'PUT', body }),
      transformResponse: (data: BankAccount, meta: { message?: string } | undefined) => ({ ...data, message: meta?.message }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (!data) return;
        const bank = { holder: data.holder, name: data.name, account: data.account, ifsc: data.ifsc };
        dispatch(api.util.updateQueryData('getMe', undefined, me => (me.boutique ? { ...me, boutique: { ...me.boutique, bank } } : me)));
        dispatch(api.util.updateQueryData('getWallet', undefined, w => ({ ...w, bank })));
      },
    }),

    /** Our delivery partners on duty, for the handover. */
    listAgents: b.query<DeliveryAgentView[], void>({ query: () => '/partner/delivery-agents' }),

    /* Ready-made dresses (Phase 7): loaded with the orders, on the same triggers */
    listMyDresses: b.query<Page<PartnerDressView>, void>({ query: () => ({ url: '/partner/dresses', params: { limit: MY_DRESSES_LIMIT } }), providesTags: ['Dresses'] }),
    /** A dress photo is uploaded first (multipart "file" + purpose dress-photo); the dress then lists its id. */
    uploadDressPhoto: b.mutation<{ id: string; url: string }, { uri: string; type?: string; fileName?: string }>({
      query: ({ uri, type, fileName }) => {
        const form = new FormData();
        form.append('file', { uri, type: type ?? 'image/jpeg', name: fileName ?? 'dress.jpg' } as unknown as Blob);
        form.append('purpose', 'dress-photo');
        return { url: '/uploads', method: 'POST', body: form };
      },
    }),
    addDress: b.mutation<WithMessage<PartnerDressView>, DressBody>({
      query: body => ({ url: '/partner/dresses', method: 'POST', body }),
      transformResponse: withMessage<PartnerDressView>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepDress(dispatch, data);
      },
    }),
    updateDress: b.mutation<WithMessage<PartnerDressView>, { id: string } & DressPatch>({
      query: ({ id, ...body }) => ({ url: `/partner/dresses/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      transformResponse: withMessage<PartnerDressView>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) keepDress(dispatch, data);
      },
    }),
    removeDress: b.mutation<{ message?: string }, { id: string }>({
      query: ({ id }) => ({ url: `/partner/dresses/${encodeURIComponent(id)}`, method: 'DELETE' }),
      transformResponse: (_data: unknown, meta: { message?: string } | undefined) => ({ message: meta?.message }),
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        const ok = await queryFulfilled.then(() => true).catch(() => false);
        if (ok) dispatch(api.util.updateQueryData('listMyDresses', undefined, list => ({ ...list, items: list.items.filter(d => d.id !== id) })));
      },
    }),
    listDressOrders: b.query<Page<DressOrderView>, void>({ query: () => ({ url: '/partner/dress-orders', params: { limit: MY_DRESS_ORDERS_LIMIT } }), providesTags: ['DressOrders'] }),
    /** This boutique's pieces are packed: our delivery partner picks the order up once every boutique has. */
    packDressOrder: b.mutation<WithMessage<DressOrderView>, { id: string }>({
      query: ({ id }) => ({ url: `/partner/dress-orders/${encodeURIComponent(id)}/pack`, method: 'POST', body: {} }),
      transformResponse: withMessage<DressOrderView>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (!data) return;
        const order: WithMessage<DressOrderView> = { ...data };
        delete order.message;
        dispatch(
          api.util.updateQueryData('listDressOrders', undefined, list => {
            const i = list.items.findIndex(o => o.id === order.id);
            if (i >= 0) list.items[i] = order;
          }),
        );
      },
    }),

    /* Gallery: one photo per call (multipart "file" + "caption") */
    addPhoto: b.mutation<GalleryPhoto, { uri: string; caption?: string; type?: string; fileName?: string }>({
      query: ({ uri, caption, type, fileName }) => {
        const form = new FormData();
        // React Native reads the file from its uri.
        form.append('file', { uri, type: type ?? 'image/jpeg', name: fileName ?? 'photo.jpg' } as unknown as Blob);
        if (caption) form.append('caption', caption);
        return { url: '/partner/photos', method: 'POST', body: form };
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: undefined }));
        if (data) dispatch(api.util.updateQueryData('getMe', undefined, me => (me.boutique ? { ...me, boutique: { ...me.boutique, gallery: [...me.boutique.gallery, data] } } : me)));
      },
    }),
  }),
});

export const {
  useGetConfigQuery,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useLogoutMutation,
  useRegisterDeviceMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useSignUpMutation,
  useUpdateBoutiqueMutation,
  useSavePricesMutation,
  useAddPhotoMutation,
  useListOrdersQuery,
  useCheckVisitCodeMutation,
  useOrderActionMutation,
  useStartTripMutation,
  useReachTripMutation,
  useStopTripMutation,
  useListAgentsQuery,
  useStartDepositCheckoutMutation,
  useVerifyDepositMutation,
  useGetWalletQuery,
  useWalletEntriesQuery,
  useWithdrawMutation,
  useSaveBankMutation,
  useUploadDressPhotoMutation,
  useAddDressMutation,
  useUpdateDressMutation,
  useRemoveDressMutation,
  usePackDressOrderMutation,
  usePartnerReviewsQuery,
} = api;
