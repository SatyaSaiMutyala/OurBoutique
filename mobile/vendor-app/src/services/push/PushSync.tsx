import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from '../../components/feedback';
import type { PushData } from '../../contract';
import { navigationRef } from '../../navigation/navigationRef';
import { Routes } from '../../navigation/routes';
import { usePartner } from '../../store/PartnerProvider';
import { api, useRegisterDeviceMutation } from '../api/api';
import { askPushPermission, listenForPushes, openedFromPush, pushPlatform, pushToken, savedPush, type Push } from './push';

type Tag = 'Me' | 'Orders' | 'Wallet' | 'Dresses' | 'DressOrders';

/** What a push changed, loaded again (only the screens showing it call). */
const TAGS: Record<PushData['kind'], Tag[]> = {
  order: ['Orders', 'Wallet', 'Me'],
  dressOrder: ['DressOrders', 'Wallet'],
  dress: ['Dresses'],
  wallet: ['Wallet'],
  boutique: ['Me'],
  broadcast: [],
};
const refreshFor = (data: PushData | null) => (data && TAGS[data.kind].length ? api.util.invalidateTags(TAGS[data.kind]) : null);

/** Opens the screen a push is about; false when there's nothing to open (yet). */
function openScreen(data: PushData | null, live: boolean) {
  if (!data || !navigationRef.isReady()) return false;
  // Orders, dresses and the wallet are only there once the boutique is live.
  if (!live) return data.kind === 'broadcast' || data.kind === 'boutique';
  switch (data.kind) {
    case 'order':
      if (!data.id) return false;
      navigationRef.navigate(Routes.OrderDetails, { orderId: data.id });
      return true;
    case 'dressOrder':
      if (!data.id) return false;
      navigationRef.navigate(Routes.ProductOrder, { orderId: data.id });
      return true;
    case 'dress':
      navigationRef.navigate(Routes.MyProducts, { tab: 'products' });
      return true;
    case 'wallet':
      navigationRef.navigate(Routes.MainTabs, { screen: 'Money' });
      return true;
    case 'boutique':
      navigationRef.navigate(Routes.MainTabs, { screen: 'Home' });
      return true;
    default:
      return true;
  }
}

/** Opened the app from closed by tapping a push: opened once the screens are ready (App → onReady). */
let pendingOpen: PushData | null = null;
let pendingLive = false;
/** The app-opening push is read once per app start (not again at the next login). */
let checkedInitial = false;
export function openPendingPush() {
  if (pendingOpen && openScreen(pendingOpen, pendingLive)) pendingOpen = null;
}

/**
 * Push on the partner's phone (Phase 8). After login it asks permission once and saves this phone's
 * token; a push while the app is open shows in the snackbar (with "View"), tapping one opens it (new
 * booking → the order, dress order → packing, withdrawal → Money…), and either way that data is
 * loaded again. Without Firebase set up it does nothing.
 */
export function PushSync() {
  const { signedIn, status } = usePartner();
  const live = status === 'approved';
  const dispatch = useDispatch();
  const { showSnackbar } = useSnackbar();
  const [register] = useRegisterDeviceMutation();
  const signedInRef = useRef(signedIn);
  signedInRef.current = signedIn;
  const liveRef = useRef(live);
  liveRef.current = live;

  useEffect(() => {
    if (!signedIn) return;
    let on = true;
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
      if (!(await askPushPermission()) || !on) return;
      const token = await pushToken();
      if (token && on) save(token);
    })();
    const off = listenForPushes({
      onShow: (p: Push) => {
        const refresh = refreshFor(p.data);
        if (refresh) dispatch(refresh);
        const opens = !!p.data && p.data.kind !== 'broadcast' && liveRef.current;
        showSnackbar({
          message: p.body ? `${p.title} · ${p.body}` : p.title,
          type: 'info',
          duration: 6000,
          ...(opens ? { actionLabel: 'View', onAction: () => openScreen(p.data, liveRef.current) } : {}),
        });
      },
      onOpen: (p: Push) => {
        const refresh = refreshFor(p.data);
        if (refresh) dispatch(refresh);
        openScreen(p.data, liveRef.current);
      },
      onToken: save,
    });
    return () => {
      on = false;
      off();
      // Logged out (logout already sent it) or closed: the next login saves the phone again.
      savedPush.token = null;
    };
  }, [signedIn, register, dispatch, showSnackbar]);

  // Opened from closed by a push: go there once the screens are ready and the boutique has loaded.
  useEffect(() => {
    if (!signedIn || status === null || checkedInitial) return;
    checkedInitial = true;
    openedFromPush().then(p => {
      if (!p) return;
      pendingOpen = p.data;
      pendingLive = status === 'approved';
      openPendingPush();
    });
  }, [signedIn, status]);

  return null;
}
