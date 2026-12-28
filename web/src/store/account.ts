import type { QueryCacheKey } from '@reduxjs/toolkit/query';
import { useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from '../components/feedback';
import { findBoutique } from '../data/boutiques';
import { currentUser } from '../data/user';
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
} from '../services/api/api';
import { failureMessage } from '../services/api/baseQuery';
import { clearSession, loadSession } from '../services/api/session';
import type { Address, User } from '../types/models';
import { useStore } from './context';

/* ─── Notifications switch (order updates on her phone) ──────── */

/**
 * Her Notifications switch, kept on her account (the phone app reads the same one). Off = no push to
 * her phone; the list on the website and in the app still fills.
 */
export function useNotificationsPref() {
  const { state } = useStore();
  const { showSuccess, showInfo, showError } = useSnackbar();
  const profile = api.endpoints.getProfile.useQueryState(undefined, { skip: !state.signedIn });
  const [update, { isLoading }] = useUpdateProfileMutation();
  const on = profile.data?.pushOn ?? true;
  const setOn = useCallback(
    async (next: boolean) => {
      try {
        await update({ pushOn: next }).unwrap();
        // The same sentences as the server's.
        if (next) showSuccess('Order updates turned on.');
        else showInfo('Order updates turned off · you still see them in the app.');
      } catch (e) {
        showError(failureMessage(e));
      }
    },
    [update, showSuccess, showInfo, showError],
  );
  return { on, setOn, saving: isLoading };
}

/* ─── Signed-in customer ─────────────────────────────────────── */

/** The sample photo and rewards stay with the sample customer (Priya) until uploads and rewards reach the API. */
const sampleFor = (phone: string) => (phone === currentUser.phone ? currentUser : undefined);

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

/** Until she uploads a photo: her initials on the brand pink, as an image every avatar spot can show. */
export function initialsAvatar(name: string): string {
  const letters =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(w => w[0]?.toUpperCase() ?? '')
      .join('') || '?';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#FCD9EA"/><text x="40" y="40" dy=".35em" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="700" fill="#6E0A5E">${letters.replace(/[<>&]/g, '')}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** The profile from the API in the shape the pages use. */
export function toUser(profile: ApiProfile | undefined, addresses: Address[]): User {
  if (!profile) return { id: '', name: '', fullName: '', phone: '', area: '', city: '', avatar: initialsAvatar(''), referralCode: '', rewardsBalance: 0 };
  const sample = sampleFor(profile.phone);
  const home = addresses.find(a => a.isDefault) ?? addresses[0];
  const fullName = profile.name ?? '';
  return {
    id: profile.id,
    name: firstName(fullName),
    fullName,
    phone: profile.phone,
    area: profile.area ?? home?.area ?? '',
    city: profile.city ?? home?.city ?? '',
    avatar: sample?.avatar ?? initialsAvatar(fullName),
    referralCode: profile.referralCode ?? '',
    rewardsBalance: profile.rewardsBalance ?? 0,
  };
}

/** API address → the website's Address ("Flat 302" and the street are one line here). */
export const toAddress = (a: ApiAddress): Address => ({
  id: a.id,
  label: a.label,
  line1: [a.flat, a.line1].filter(Boolean).join(', '),
  area: a.area,
  city: a.city,
  pincode: a.pincode,
  isDefault: a.isDefault,
  latitude: a.latitude ?? null,
  longitude: a.longitude ?? null,
});

/** Cached data of the customer who was signed in, removed at logout so the next login starts clean. */
const ACCOUNT_QUERIES = ['getProfile', 'getAddresses', 'getSavedBoutiques', 'listMyDressOrders'] as const;
export const forgetAccountData = () => [
  ...ACCOUNT_QUERIES.map(endpointName => api.internalActions.removeQueryResult({ queryCacheKey: `${endpointName}(undefined)` as QueryCacheKey })),
  // Her notifications (the list is kept under one key for all its pages).
  api.internalActions.removeQueryResult({ queryCacheKey: 'unreadNotifications(undefined)' as QueryCacheKey }),
  api.internalActions.removeQueryResult({ queryCacheKey: 'listNotifications' as QueryCacheKey }),
];

export function useAuth() {
  const { state, dispatch } = useStore();
  const apiDispatch = useDispatch();
  const signedIn = state.signedIn;
  // Read from the cache only: AccountSync is the one place that loads it (no extra calls per page).
  const profile = api.endpoints.getProfile.useQueryState(undefined, { skip: !signedIn });
  const addresses = useAccountAddresses(signedIn);
  const [logout] = useLogoutMutation();
  const [saveProfile, saving] = useUpdateProfileMutation();
  const user = useMemo(() => toUser(signedIn ? profile.data : undefined, addresses), [signedIn, profile.data, addresses]);

  return {
    signedIn,
    user,
    /** The customer still has to tell us her name (first login). */
    needsName: signedIn && !!profile.data && !profile.data.name,
    /** After the OTP is verified (and the tokens are kept: useOtpLogin). */
    signIn: useCallback(() => dispatch({ type: 'signIn' }), [dispatch]),
    signOut: useCallback(() => {
      const session = loadSession();
      // Ends the session on the server too; the browser forgets it either way.
      if (session) void logout({ refreshToken: session.refreshToken });
      clearSession();
      dispatch({ type: 'signOut' });
      forgetAccountData().forEach(a => apiDispatch(a));
    }, [apiDispatch, dispatch, logout]),
    saveProfile,
    savingProfile: saving.isLoading,
  };
}

/* ─── Addresses ──────────────────────────────────────────────── */

const NO_ADDRESSES: Address[] = [];

function useAccountAddresses(signedIn: boolean) {
  const { data } = api.endpoints.getAddresses.useQueryState(undefined, { skip: !signedIn });
  return useMemo(() => (signedIn && data ? data.map(toAddress) : NO_ADDRESSES), [signedIn, data]);
}

/** The address as the API takes it. */
const addressBody = (a: Address) => ({
  label: a.label,
  flat: null,
  line1: a.line1.trim(),
  area: a.area.trim(),
  city: a.city.trim(),
  pincode: a.pincode.trim(),
  // The pin goes with it only when placed (both or neither): left out, the saved pin stays.
  ...(a.latitude != null && a.longitude != null ? { latitude: a.latitude, longitude: a.longitude } : {}),
});

/**
 * Saved addresses — shared by My Account → Addresses, checkout and the visit step. Each change is
 * saved to the account; when it can't be, the reason shows in the snackbar and the call returns null/false.
 */
export function useAddresses() {
  const { state } = useStore();
  const addresses = useAccountAddresses(state.signedIn);
  const { showError } = useSnackbar();
  const [add, adding] = useAddAddressMutation();
  const [update, updating] = useUpdateAddressMutation();
  const [remove, removing] = useRemoveAddressMutation();

  /** Adds (isNew) or updates an address; resolves to the saved one. */
  const save = useCallback(
    async (a: Address, isNew: boolean): Promise<Address | null> => {
      try {
        const saved = isNew ? await add(addressBody(a)).unwrap() : await update({ id: a.id, ...addressBody(a) }).unwrap();
        return toAddress(saved);
      } catch (e) {
        showError(failureMessage(e));
        return null;
      }
    },
    [add, update, showError],
  );

  const setDefault = useCallback(
    async (id: string) => {
      try {
        await update({ id, isDefault: true }).unwrap();
        return true;
      } catch (e) {
        showError(failureMessage(e));
        return false;
      }
    },
    [update, showError],
  );

  const removeAddress = useCallback(
    async (id: string) => {
      try {
        await remove({ id }).unwrap();
        return true;
      } catch (e) {
        showError(failureMessage(e));
        return false;
      }
    },
    [remove, showError],
  );

  return { addresses, save, setDefault, remove: removeAddress, busy: adding.isLoading || updating.isLoading || removing.isLoading };
}

/* ─── Saved boutiques ────────────────────────────────────────── */

const NO_IDS: string[] = [];

/** Saved boutiques (heart on the boutique page, "Saved boutiques" on /saved). */
export function useSavedBoutiques() {
  const { state } = useStore();
  const signedIn = state.signedIn;
  const { data } = api.endpoints.getSavedBoutiques.useQueryState(undefined, { skip: !signedIn });
  const [setSaved] = useSetBoutiqueSavedMutation();
  const { showError } = useSnackbar();
  const ids = signedIn && data ? data : NO_IDS;
  const boutiques = useMemo(() => ids.flatMap(id => findBoutique(id) ?? []), [ids]);
  const has = useCallback((boutiqueId: string) => ids.includes(boutiqueId), [ids]);

  /** Turns the heart at once and saves it; false (nothing changed) when she isn't logged in. */
  const toggle = useCallback(
    (boutiqueId: string) => {
      if (!signedIn) {
        showError('Log in to save boutiques');
        return false;
      }
      setSaved({ boutiqueId, saved: !ids.includes(boutiqueId) })
        .unwrap()
        .catch((e: unknown) => showError(failureMessage(e)));
      return true;
    },
    [ids, setSaved, showError, signedIn],
  );

  return { ids, boutiques, has, toggle };
}
