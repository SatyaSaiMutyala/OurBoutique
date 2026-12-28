import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useDispatch } from 'react-redux';
import type { QueryCacheKey } from '@reduxjs/toolkit/query';
import { useSnackbar } from '../components/feedback';
import type { BankAccount, BoutiqueStatus } from '../contract';
import {
  designCharges as currentDesignCharges,
  rateCardFrom,
  servicePrices as currentServicePrices,
  withSavedCharges,
  withSavedPrices,
  type DesignCharge,
  type ServicePrice,
} from '../data/onboarding';
import { applyMyBoutique, partner, SAMPLE_BANK } from '../data/partner';
import { photoSource } from '../data/photos';
import { galleryPhotos, type GalleryPhoto } from '../data/store';
import { navigationRef } from '../navigation/navigationRef';
import { Routes } from '../navigation/routes';
import {
  api,
  useAddPhotoMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useLogoutMutation,
  useSaveBankMutation,
  useSavePricesMutation,
  useStartDepositCheckoutMutation,
  useUpdateBoutiqueMutation,
  useVerifyDepositMutation,
  type LoginResult,
  type MyAccount,
} from '../services/api/api';
import { failureMessage, setSessionEndHandler } from '../services/api/baseQuery';
import { clearSession, loadSession, saveSession } from '../services/api/session';
import { savedPush } from '../services/push/push';
import { CheckoutFailed, openCheckout } from '../services/payments/checkout';
import { refreshLiveScreens, useConfigVersion } from '../services/config/liveConfig';

/** What a save answers: ok, or the sentence for the snackbar. */
export type SaveResult = { ok: true } | { ok: false; message: string };
/** One photo picked on the phone. */
export type PickedPhoto = { uri: string; type?: string; fileName?: string };

type PartnerContextValue = {
  /** Logged in (the login is kept in secure storage). */
  signedIn: boolean;
  /** Keeps the login and loads the account's boutique; resolves with it (null when it couldn't load). */
  signIn: (login: LoginResult) => Promise<MyAccount | null>;
  /** Ends the session on the server and here. */
  signOut: () => Promise<void>;
  /** pending → waiting for the admin; approved → live. Null before login. */
  status: BoutiqueStatus | null;
  /** The sign-up form has been sent. */
  hasBoutique: boolean;
  /** The boutique is still loading after login. */
  loading: boolean;
  /** Stitching services & prices customers see (edited on "Services & prices"). */
  services: ServicePrice[];
  /** Extra charge per service and design level (Medium, Heavy…). */
  designCharges: DesignCharge[];
  saveServices: (services: ServicePrice[], designCharges: DesignCharge[]) => Promise<SaveResult>;
  /** "9 items · 10 design charges" for the Store menu. */
  servicesSummary: string;
  /** Shop photos customers see. */
  gallery: GalleryPhoto[];
  /** Uploads the photos one by one; says how many made it. */
  addGalleryPhotos: (photos: PickedPhoto[]) => Promise<{ added: number; error?: string }>;
  /** Online = accepting new orders (Home switch). */
  online: boolean;
  setOnline: (online: boolean) => Promise<SaveResult>;
  /** The security deposit still to pay (₹), or null — while it's due, new orders can't be accepted. */
  depositDue: number | null;
  /** Pays the deposit through Razorpay; the snackbar says how it went. True once it's paid. */
  payDeposit: () => Promise<boolean>;
  /** Where withdrawals go (null until added). */
  bank: BankAccount | null;
  /** Saves the bank account; answers the sentence for the snackbar. */
  saveBank: (bank: BankAccount) => Promise<SaveResult & { message: string }>;
};

const PartnerContext = createContext<PartnerContextValue | null>(null);

/**
 * The partner's boutique: loaded once after login (GET /partner/boutique) and changed only by the
 * partner's own saves, which answer with the new values. Before login (and in the UI-only tests)
 * the sample profile shows and edits stay on the phone.
 */
export function PartnerProvider({ children }: { children: ReactNode }) {
  const { showSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const [signedIn, setSignedIn] = useState(() => !!loadSession());
  const me = useGetMeQuery(undefined, { skip: !signedIn });
  const [savePrices] = useSavePricesMutation();
  const [updateBoutique] = useUpdateBoutiqueMutation();
  const [addPhoto] = useAddPhotoMutation();
  const [logout] = useLogoutMutation();
  const [loadMe] = useLazyGetMeQuery();
  const [startDepositCheckout] = useStartDepositCheckoutMutation();
  const [verifyDeposit] = useVerifyDepositMutation();
  const [putBank] = useSaveBankMutation();
  const [sampleBank, setSampleBank] = useState<BankAccount | null>(SAMPLE_BANK);
  const boutique = signedIn ? (me.data?.boutique ?? null) : null;

  // Every screen shows the boutique's own name, owner, area… once it has loaded.
  useEffect(() => {
    if (!boutique) return;
    applyMyBoutique(boutique);
    refreshLiveScreens();
  }, [boutique]);

  /* Before login: the sample values, kept on the phone. */
  const [savedServices, setServices] = useState<ServicePrice[]>(currentServicePrices);
  const [savedCharges, setDesignCharges] = useState<DesignCharge[]>(currentDesignCharges);
  const [sampleGallery, setSampleGallery] = useState<GalleryPhoto[]>(galleryPhotos);
  const [sampleOnline, setSampleOnline] = useState(true);

  const configVersion = useConfigVersion();
  const rateCard = boutique?.rateCard;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- recomputed when the admin's services change
  const services = useMemo(() => (rateCard ? currentServicePrices(rateCard) : withSavedPrices(savedServices)), [rateCard, savedServices, configVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- recomputed when the admin's services change
  const designCharges = useMemo(() => (rateCard ? currentDesignCharges(rateCard) : withSavedCharges(savedCharges)), [rateCard, savedCharges, configVersion]);
  const photos = boutique?.gallery;
  const gallery = useMemo<GalleryPhoto[]>(
    () => (photos ? photos.flatMap(p => (photoSource(p.url) ? [{ id: p.id, source: photoSource(p.url)!, caption: p.caption || 'Shop photo' }] : [])) : sampleGallery),
    [photos, sampleGallery],
  );
  const online = boutique ? boutique.online : sampleOnline;

  const signOutHere = useCallback(() => {
    clearSession();
    setSignedIn(false);
    // The next login (maybe another boutique) starts without these orders.
    dispatch(api.internalActions.removeQueryResult({ queryCacheKey: 'listOrders(undefined)' as QueryCacheKey }));
  }, [dispatch]);

  // Logged out elsewhere, blocked or rejected by the team: back to the start with the reason.
  useEffect(() => {
    setSessionEndHandler(message => {
      signOutHere();
      showSnackbar({ message, type: 'error' });
      if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: Routes.Splash }] });
    });
  }, [showSnackbar, signOutHere]);

  const signIn = useCallback(
    async (login: LoginResult) => {
      saveSession(login);
      setSignedIn(true);
      const result = await loadMe(undefined, false);
      if (result.error) showSnackbar({ message: failureMessage(result.error), type: 'error' });
      return result.data ?? null;
    },
    [loadMe, showSnackbar],
  );

  const deposit = boutique?.deposit;
  const depositDue = deposit && deposit.status === 'due' && deposit.amount > 0 ? deposit.amount : null;

  const payingRef = useRef(false);
  const payDeposit = useCallback(async () => {
    if (payingRef.current) return false;
    payingRef.current = true;
    try {
      const checkout = await startDepositCheckout().unwrap();
      const result = await openCheckout(checkout);
      if (!result) {
        showSnackbar({ message: 'Payment cancelled · nothing was charged.', type: 'info' });
        return false;
      }
      const done = await verifyDeposit(result).unwrap();
      const paid = done.boutique?.deposit.status === 'paid';
      showSnackbar({ message: done.message ?? 'Security deposit paid · you can take new orders again.', type: paid ? 'success' : 'info' });
      return paid;
    } catch (e) {
      showSnackbar({ message: e instanceof CheckoutFailed ? e.message : failureMessage(e), type: 'error' });
      return false;
    } finally {
      payingRef.current = false;
    }
  }, [startDepositCheckout, verifyDeposit, showSnackbar]);

  const signOut = useCallback(async () => {
    const session = loadSession();
    // The phone forgets the login even if the server can't be reached.
    // …and this phone stops getting the boutique's pushes.
    const deviceToken = savedPush.token;
    savedPush.token = null;
    if (session) await logout({ refreshToken: session.refreshToken, ...(deviceToken ? { deviceToken } : {}) }).catch(() => undefined);
    signOutHere();
  }, [logout, signOutHere]);

  const value = useMemo<PartnerContextValue>(() => {
    const enabled = services.filter(s => s.enabled).length;
    const charged = designCharges.filter(d => d.kind === 'extra').length;
    const live = !!boutique;
    return {
      signedIn,
      signIn,
      signOut,
      status: signedIn ? (me.data?.status ?? null) : null,
      hasBoutique: live,
      loading: signedIn && me.isLoading,
      services,
      designCharges,
      saveServices: async (nextServices, nextCharges) => {
        if (!live) {
          setServices(nextServices);
          setDesignCharges(nextCharges);
          return { ok: true };
        }
        const res = await savePrices(rateCardFrom(nextServices, nextCharges));
        return res.error ? { ok: false, message: failureMessage(res.error) } : { ok: true };
      },
      servicesSummary: `${enabled} ${enabled === 1 ? 'item' : 'items'} · ${charged} design charges`,
      gallery,
      addGalleryPhotos: async picked => {
        if (!live) {
          setSampleGallery(prev => [...picked.map((p, i) => ({ id: `new-${prev.length + i}`, source: { uri: p.uri }, caption: 'New photo' })), ...prev]);
          return { added: picked.length };
        }
        let added = 0;
        for (const p of picked) {
          const res = await addPhoto(p);
          if (res.error) return { added, error: failureMessage(res.error) };
          added += 1;
        }
        return { added };
      },
      online,
      setOnline: async next => {
        if (!live) {
          setSampleOnline(next);
          return { ok: true };
        }
        const res = await updateBoutique({ online: next });
        return res.error ? { ok: false, message: failureMessage(res.error) } : { ok: true };
      },
      depositDue,
      payDeposit,
      bank: live ? boutique.bank : sampleBank,
      saveBank: async next => {
        if (!live) {
          setSampleBank(next);
          partner.bank = { name: next.name, last4: next.account.slice(-4) };
          return { ok: true, message: 'Bank account saved · your withdrawals go here.' };
        }
        const res = await putBank(next);
        return res.error ? { ok: false, message: failureMessage(res.error) } : { ok: true, message: res.data.message ?? 'Bank account saved · your withdrawals go here.' };
      },
    };
  }, [services, designCharges, boutique, signedIn, signIn, signOut, me.data?.status, me.isLoading, gallery, online, savePrices, addPhoto, updateBoutique, depositDue, payDeposit, sampleBank, putBank]);

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
}

export function usePartner(): PartnerContextValue {
  const ctx = useContext(PartnerContext);
  if (!ctx) throw new Error('usePartner must be used inside <PartnerProvider>');
  return ctx;
}
