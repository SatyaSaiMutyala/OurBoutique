import * as Keychain from 'react-native-keychain';

/**
 * The customer's login tokens, kept in the phone's secure storage (iOS Keychain / Android Keystore),
 * so she stays logged in after closing the app. Only on this phone: not in backups, not readable
 * while the phone is locked before the first unlock.
 *
 * A copy is kept in memory so every API call can read it at once; `restoreSession` fills it when
 * the app starts. The access token lasts 15 minutes; the refresh token renews (and rotates) it for
 * up to 30 days of use — each new pair is saved here again.
 */
export type Session = { accessToken: string; refreshToken: string };

const SERVICE = 'msb-customer-session';
const OPTIONS = { service: SERVICE, accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

let current: Session | null = null;

export const loadSession = (): Session | null => current;

/** Reads the saved login when the app starts. A missing or unreadable entry = logged out. */
export async function restoreSession(): Promise<Session | null> {
  try {
    const saved = await Keychain.getGenericPassword({ service: SERVICE });
    if (saved) {
      const s = JSON.parse(saved.password) as Partial<Session>;
      if (s.accessToken && s.refreshToken) current = { accessToken: s.accessToken, refreshToken: s.refreshToken };
    }
  } catch {
    // Unreadable (e.g. restored onto a new phone): she logs in again.
    current = null;
  }
  return current;
}

export function saveSession(s: Session) {
  current = { accessToken: s.accessToken, refreshToken: s.refreshToken };
  // Never blocks the app; if the phone can't store it she just logs in again next launch.
  Keychain.setGenericPassword('session', JSON.stringify(current), OPTIONS).catch(() => undefined);
}

export function clearSession() {
  current = null;
  Keychain.resetGenericPassword({ service: SERVICE }).catch(() => undefined);
}
