import { PermissionsAndroid, Platform } from 'react-native';
import { getApps } from '@react-native-firebase/app';
import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  requestPermission,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';
import { pushDataOf, type PushData } from '../../contract';

/** A push as the app uses it: the text shown and what it is about. */
export type Push = { title: string; body: string; data: PushData | null };
type Remote = Parameters<Parameters<typeof onMessage>[1]>[0];

const toPush = (m: Remote | null | undefined): Push | null =>
  m ? { title: m.notification?.title ?? '', body: m.notification?.body ?? '', data: pushDataOf(m.data) } : null;

/**
 * Firebase messaging, or null when this build has no Firebase set up yet (no google-services.json /
 * GoogleService-Info.plist): then the app simply runs without push.
 */
function messaging() {
  try {
    return getApps().length ? getMessaging() : null;
  } catch {
    return null;
  }
}

/** The token this phone last saved for the account: logout sends it, so the phone stops getting its pushes. */
export const savedPush: { token: string | null } = { token: null };

export const pushPlatform: 'ios' | 'android' = Platform.OS === 'ios' ? 'ios' : 'android';

/** Asks once (iOS, Android 13+); false when the partner says no or push isn't set up. */
export async function askPushPermission(): Promise<boolean> {
  const m = messaging();
  if (!m) return false;
  try {
    if (Platform.OS === 'android') {
      if (Number(Platform.Version) < 33) return true;
      return (await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)) === PermissionsAndroid.RESULTS.GRANTED;
    }
    const status = await requestPermission(m);
    return status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;
  } catch {
    return false;
  }
}

/** This phone's push token (null when it can't have one). */
export async function pushToken(): Promise<string | null> {
  const m = messaging();
  if (!m) return null;
  try {
    return (await getToken(m)) || null;
  } catch {
    return null;
  }
}

/** The notification tapped to open the app from closed, if any. */
export async function openedFromPush(): Promise<Push | null> {
  const m = messaging();
  if (!m) return null;
  try {
    return toPush(await getInitialNotification(m));
  } catch {
    return null;
  }
}

/**
 * Pushes while the app runs: `onShow` for one that arrives while it's open (the phone shows nothing
 * itself), `onOpen` when one is tapped while the app is in the background, `onToken` when Firebase
 * gives the phone a new token. Returns the unsubscribe.
 */
export function listenForPushes(on: { onShow: (p: Push) => void; onOpen: (p: Push) => void; onToken: (token: string) => void }): () => void {
  const m = messaging();
  if (!m) return () => undefined;
  const offs = [
    onMessage(m, msg => {
      const p = toPush(msg);
      if (p) on.onShow(p);
    }),
    onNotificationOpenedApp(m, msg => {
      const p = toPush(msg);
      if (p) on.onOpen(p);
    }),
    onTokenRefresh(m, on.onToken),
  ];
  return () => offs.forEach(off => off());
}

/** index.js: pushes that arrive while the app is closed are shown by the phone; nothing to do here. */
export function handleBackgroundPushes() {
  const m = messaging();
  if (m) setBackgroundMessageHandler(m, async () => undefined);
}
