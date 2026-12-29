import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { useDispatch } from 'react-redux';
import type { QueryCacheKey } from '@reduxjs/toolkit/query';
import { useSnackbar } from '../components/feedback';
import { currentUser, homeAddress, visitAddressOf } from '../data/user';
import { paymentMethods, upiMethod, type PaymentMethod } from '../data/payments';
import { navigationRef } from '../navigation/navigationRef';
import { Routes } from '../navigation/routes';
import {
  api,
  useAddAddressMutation,
  useLogoutMutation,
  useRemoveAddressMutation,
  useSetBoutiqueSavedMutation,
  useUpdateAddressMutation,
  useUpdateProfileMutation,
  type ApiAddress,
  type ApiProfile,
  type LoginResult,
} from '../services/api/api';
import { failureMessage, setSessionEndHandler } from '../services/api/baseQuery';
import { clearSession, loadSession, saveSession } from '../services/api/session';
import { savedPush } from '../services/push/push';
import { formatPhone } from '../utils/format';
import type { Address } from '../types/models';

export type Profile = {
  name: string;
  /** "+91 98765 43210" */
  phone: string;
  email: string;
  /** "PRIYA100": friends join with it. */
  referralCode: string;
  /** Her photo (the sample customer's for now); empty = the pink circle. */
  avatar?: ImageSourcePropType;
  /** Won rewards not used yet (rupees); they come off her next booking by themselves. */
  rewardsBalance: number;
};


type AccountContextValue = {
  /** Logged in (the login is kept while the app is open). */
  signedIn: boolean;
  /** Her profile and addresses are loading for the first time after login (screens show shimmer). */
  accountLoading: boolean;
  /** Her saved boutiques are loading for the first time after login. */
  savedLoading: boolean;
  /** After the OTP is verified: keeps the tokens and loads her profile, addresses and saved boutiques. */
  signIn: (result: LoginResult) => Promise<void>;
  profile: Profile;
  /** Saves name / email to the account; false when it couldn't (the snackbar says why). */
  updateProfile: (patch: Partial<Pick<Profile, 'name' | 'email'>>) => Promise<boolean>;
  addresses: Address[];
  /** Address the tailor visits for new bookings (her default address). */
  selectedAddress: Address;
  /** "Flat 402, Pearl Plaza, Road No. 36, Jubilee Hills" for the selected address. */
  visitAddress: string;
  /** Makes it the default (visit) address. */
  selectAddress: (id: string) => void;
  /**
   * Adds (no id) or updates an address; resolves to its id, or null when it couldn't be saved.
   * `select` makes it the visit address (default true).
   */
  saveAddress: (address: Omit<Address, 'id'> & { id?: string }, select?: boolean) => Promise<string | null>;
  /** The selected address cannot be deleted. */
  deleteAddress: (id: string) => Promise<boolean>;
  savedBoutiqueIds: string[];
  isSaved: (boutiqueId: string) => boolean;
  /** Toggles the heart (saved to the account); returns true when the boutique is now saved. */
  toggleSavedBoutique: (boutiqueId: string) => boolean;
  /** Account → Payment methods. */
  savedMethods: PaymentMethod[];
  addUpi: (upiId: string) => void;
  removeMethod: (id: string) => void;
  /** Order updates on her phone (saved on her account; the server stops pushing when off). */
  notificationsOn: boolean;
  /** Turns them on/off on the server; the snackbar says which (or why it couldn't). */
  toggleNotifications: () => Promise<void>;
  /** Logout: ends the session on the server and forgets the account here. */
  resetAccount: () => void;
};

/** Net banking needs nothing saved. */
const SEED_METHODS = paymentMethods.filter(m => m.id !== 'netbanking');

const AccountContext = createContext<AccountContextValue | null>(null);

/** The pinned map spot a new address starts from (until the map search is live). */
const NEW_ADDRESS: Address = { ...homeAddress, id: '', flat: '' };

const NO_ADDRESSES: Address[] = [];
const NO_IDS: string[] = [];

const toAddress = (a: ApiAddress): Address => ({ id: a.id, label: a.label, area: a.area, line1: a.line1, city: a.city, pincode: a.pincode, flat: a.flat ?? '', latitude: a.latitude ?? null, longitude: a.longitude ?? null });

const toProfile = (p: ApiProfile | undefined): Profile => ({
  name: p?.name ?? '',
  phone: p ? `+91 ${formatPhone(p.phone)}` : '',
  email: p?.email ?? '',
  referralCode: p?.referralCode ?? '',
  rewardsBalance: p?.rewardsBalance ?? 0,
  // The sample customer keeps her photo until photo upload reaches the account.
  avatar: p && `+91 ${formatPhone(p.phone)}` === currentUser.phone ? currentUser.avatar : undefined,
});

/** Cached account data, removed at logout so the next login starts clean. */
const forgetAccountData = () =>
  (['getProfile', 'getAddresses', 'getSavedBoutiques', 'listMyOrders', 'listMyDressOrders', 'getRewards'] as const).map(endpointName =>
    api.internalActions.removeQueryResult({ queryCacheKey: `${endpointName}(undefined)` as QueryCacheKey }),
  );

/**
 * The customer's account. Profile, addresses and saved boutiques come from the API (loaded once at
 * login; each change is saved there), and so is the order-updates switch (rewards: the Rewards screen
 * loads them when opened). Payment methods stay on the phone until their phase. This provider is the only subscriber, so screens never call again.
 */
export function AccountProvider({ children }: { children: ReactNode }) {
  const dispatch = useDispatch();
  const { showSnackbar } = useSnackbar();
  const [signedIn, setSignedIn] = useState(() => loadSession() !== null);
  const skip = !signedIn;
  const profileQuery = api.endpoints.getProfile.useQuery(undefined, { skip });
  const addressesQuery = api.endpoints.getAddresses.useQuery(undefined, { skip });
  const savedQuery = api.endpoints.getSavedBoutiques.useQuery(undefined, { skip });
  const [saveProfile] = useUpdateProfileMutation();
  const [addAddress] = useAddAddressMutation();
  const [patchAddress] = useUpdateAddressMutation();
  const [removeAddress] = useRemoveAddressMutation();
  const [setSaved] = useSetBoutiqueSavedMutation();
  const [logout] = useLogoutMutation();

  const [savedMethods, setSavedMethods] = useState<PaymentMethod[]>(SEED_METHODS);

  const fail = useCallback((e: unknown) => showSnackbar({ message: failureMessage(e), type: 'error' }), [showSnackbar]);

  const profile = useMemo(() => toProfile(signedIn ? profileQuery.data : undefined), [signedIn, profileQuery.data]);
  const addresses = useMemo(() => (signedIn && addressesQuery.data ? addressesQuery.data.map(toAddress) : NO_ADDRESSES), [signedIn, addressesQuery.data]);
  const defaultId = signedIn ? addressesQuery.data?.find(a => a.isDefault)?.id : undefined;
  const savedBoutiqueIds = signedIn && savedQuery.data ? savedQuery.data : NO_IDS;

  // One snackbar when the account can't be loaded (an ended login is handled below).
  const loadError = [profileQuery.error, addressesQuery.error, savedQuery.error].find(e => e && !['session_expired', 'account_blocked'].includes((e as { code?: string }).code ?? ''));
  const loadFailed = !!loadError;
  useEffect(() => {
    if (loadFailed) fail(loadError);
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadFailed]);

  const forget = useCallback(() => {
    clearSession();
    setSignedIn(false);
    forgetAccountData().forEach(a => dispatch(a));
    setSavedMethods(SEED_METHODS);
  }, [dispatch]);

  // Blocked by the team or logged out everywhere: back to Login with the reason.
  useEffect(() => {
    setSessionEndHandler(message => {
      forget();
      showSnackbar({ message, type: 'error' });
      if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: Routes.Login }] });
    });
    return () => setSessionEndHandler(() => undefined);
  }, [forget, showSnackbar]);

  const signIn = useCallback(
    async (result: LoginResult) => {
      saveSession({ accessToken: result.accessToken, refreshToken: result.refreshToken });
      // Load before the next screen shows (it starts from her name and address).
      const loads = [api.endpoints.getProfile, api.endpoints.getAddresses, api.endpoints.getSavedBoutiques].map(e => dispatch(e.initiate(undefined, { forceRefetch: true }) as never) as { unsubscribe: () => void; unwrap: () => Promise<unknown> });
      await Promise.allSettled(loads.map(l => l.unwrap()));
      setSignedIn(true);
      loads.forEach(l => l.unsubscribe());
    },
    [dispatch],
  );

  const updateProfile = useCallback(
    async (patch: Partial<Pick<Profile, 'name' | 'email'>>) => {
      try {
        await saveProfile(patch).unwrap();
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [saveProfile, fail],
  );

  const saveAddress = useCallback(
    async (address: Omit<Address, 'id'> & { id?: string }, select = true) => {
      // The map pin goes with the address (both or neither, as the API checks).
      const pinned = typeof address.latitude === 'number' && typeof address.longitude === 'number';
      const pin = pinned ? { latitude: address.latitude, longitude: address.longitude } : address.id ? {} : { latitude: null, longitude: null };
      const body = { label: address.label, flat: address.flat.trim() || null, line1: address.line1.trim(), area: address.area.trim(), city: address.city.trim(), pincode: address.pincode.trim(), ...pin };
      try {
        const saved = address.id
          ? await patchAddress({ id: address.id, ...body, ...(select ? { isDefault: true } : {}) }).unwrap()
          : await addAddress({ ...body, ...(select ? { isDefault: true } : {}) }).unwrap();
        return saved.id;
      } catch (e) {
        fail(e);
        return null;
      }
    },
    [addAddress, patchAddress, fail],
  );

  const selectAddress = useCallback(
    (id: string) => {
      if (id === defaultId) return;
      patchAddress({ id, isDefault: true }).unwrap().catch(fail);
    },
    [defaultId, patchAddress, fail],
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      if (id === defaultId) return false;
      try {
        await removeAddress({ id }).unwrap();
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [defaultId, removeAddress, fail],
  );

  const addUpi = useCallback((upiId: string) => setSavedMethods(prev => [...prev, upiMethod(upiId)]), []);
  const removeMethod = useCallback((id: string) => setSavedMethods(prev => prev.filter(m => m.id !== id)), []);

  const isSaved = useCallback((boutiqueId: string) => savedBoutiqueIds.includes(boutiqueId), [savedBoutiqueIds]);

  const toggleSavedBoutique = useCallback(
    (boutiqueId: string) => {
      const nowSaved = !savedBoutiqueIds.includes(boutiqueId);
      // The heart turns at once; if the call fails it turns back and the snackbar says why.
      setSaved({ boutiqueId, saved: nowSaved }).unwrap().catch(fail);
      return nowSaved;
    },
    [savedBoutiqueIds, setSaved, fail],
  );

  const notificationsOn = signedIn ? (profileQuery.data?.pushOn ?? true) : true;
  const toggleNotifications = useCallback(async () => {
    const next = !notificationsOn;
    try {
      await saveProfile({ pushOn: next }).unwrap();
      showSnackbar({ message: next ? 'Order updates turned on.' : 'Order updates turned off · you still see them in the app.', type: next ? 'success' : 'info' });
    } catch (e) {
      fail(e);
    }
  }, [notificationsOn, saveProfile, showSnackbar, fail]);

  const resetAccount = useCallback(() => {
    const session = loadSession();
    // Ends the session on the server too; the app forgets it either way.
    // …and this phone stops getting her pushes.
    if (session) logout({ refreshToken: session.refreshToken, ...(savedPush.token ? { deviceToken: savedPush.token } : {}) }).catch(() => undefined);
    savedPush.token = null;
    forget();
  }, [logout, forget]);

  const selectedAddress = addresses.find(a => a.id === defaultId) ?? addresses[0] ?? NEW_ADDRESS;
  const accountLoading = signedIn && (profileQuery.isLoading || addressesQuery.isLoading);
  const savedLoading = signedIn && savedQuery.isLoading;

  const value = useMemo(
    () => ({
      signedIn,
      accountLoading,
      savedLoading,
      signIn,
      profile,
      updateProfile,
      addresses,
      selectedAddress,
      visitAddress: visitAddressOf(selectedAddress),
      selectAddress,
      saveAddress,
      deleteAddress,
      savedBoutiqueIds,
      isSaved,
      toggleSavedBoutique,
      savedMethods,
      addUpi,
      removeMethod,
      notificationsOn,
      toggleNotifications,
      resetAccount,
    }),
    [
      signedIn,
      accountLoading,
      savedLoading,
      signIn,
      profile,
      updateProfile,
      addresses,
      selectedAddress,
      selectAddress,
      saveAddress,
      deleteAddress,
      savedBoutiqueIds,
      isSaved,
      toggleSavedBoutique,
      savedMethods,
      addUpi,
      removeMethod,
      notificationsOn,
      toggleNotifications,
      resetAccount,
    ],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>');
  return ctx;
}
