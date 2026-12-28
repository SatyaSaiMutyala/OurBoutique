import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from '../../components/feedback';
import type { PushData } from '../../contract';
import { navigationRef } from '../../navigation/navigationRef';
import { Routes } from '../../navigation/routes';
import { useAccount } from '../../store/AccountProvider';
import { api, useRegisterDeviceMutation } from '../api/api';
import { askPushPermission, listenForPushes, openedFromPush, pushPlatform, pushToken, savedPush, type Push } from './push';

/** A push about an order means that order changed: its data is loaded again. */
function refreshFor(data: PushData | null) {
  if (data?.kind === 'order') return api.util.invalidateTags(['Orders']);
  if (data?.kind === 'dressOrder') return api.util.invalidateTags(['DressOrders']);
  return null;
}

/** The screen a push opens (null: nothing to open, e.g. an offer). */
function openScreen(data: PushData | null) {
  if (!data?.id || !navigationRef.isReady()) return false;
  if (data.kind === 'order') navigationRef.navigate(Routes.TrackOrder, { orderId: data.id });
  else if (data.kind === 'dressOrder') navigationRef.navigate(Routes.ShopOrder, { orderId: data.id });
  else return false;
  return true;
}

/** Opened the app from closed by tapping a push: opened once the screens are ready (App → onReady). */
let pendingOpen: PushData | null = null;
/** The app-opening push is read once per app start (not again at the next login). */
let checkedInitial = false;
export function openPendingPush() {
  if (pendingOpen && openScreen(pendingOpen)) pendingOpen = null;
}

/**
 * Push on her phone (Phase 8). After login it asks permission once and saves this phone's token; a
 * push while the app is open shows in the snackbar (with "View"), tapping one opens its order, and
 * either way that order's data is loaded again. Without Firebase set up it does nothing.
 */
export function PushSync() {
  const { signedIn } = useAccount();
  const dispatch = useDispatch();
  const { showSnackbar } = useSnackbar();
  const [register] = useRegisterDeviceMutation();
  const signedInRef = useRef(signedIn);
  signedInRef.current = signedIn;

  // Save the token after login (and whenever Firebase renews it).
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    const save = (token: string) => {
      if (!signedInRef.current || token === savedPush.token) return;
      register({ token, platform: pushPlatform })
        .unwrap()
        .then(() => {
          if (signedInRef.current) savedPush.token = token;
        })
        .catch(() => undefined);
    };
    (async () => {
      if (!(await askPushPermission()) || !live) return;
      const token = await pushToken();
      if (token && live) save(token);
    })();
    const off = listenForPushes({
      onShow: (p: Push) => {
        const refresh = refreshFor(p.data);
        if (refresh) dispatch(refresh);
        const opens = !!p.data?.id && (p.data.kind === 'order' || p.data.kind === 'dressOrder');
        showSnackbar({
          message: p.body ? `${p.title} · ${p.body}` : p.title,
          type: 'info',
          duration: 6000,
          ...(opens ? { actionLabel: 'View', onAction: () => openScreen(p.data) } : {}),
        });
      },
      onOpen: (p: Push) => {
        const refresh = refreshFor(p.data);
        if (refresh) dispatch(refresh);
        openScreen(p.data);
      },
      onToken: save,
    });
    return () => {
      live = false;
      off();
      // Logged out (logout already sent it) or closed: the next login saves the phone again.
      savedPush.token = null;
    };
  }, [signedIn, register, dispatch, showSnackbar]);

  // Opened from closed by a push: go to it once the screens are ready.
  useEffect(() => {
    if (!signedIn || checkedInitial) return;
    checkedInitial = true;
    openedFromPush().then(p => {
      if (!p) return;
      pendingOpen = p.data;
      openPendingPush();
    });
  }, [signedIn]);

  return null;
}
