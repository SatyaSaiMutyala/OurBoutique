import { useCallback } from 'react';
import { useSnackbar } from '../../components/feedback';
import { useRequestOtpMutation, useUpdateProfileMutation, useVerifyOtpMutation, type OtpSent } from '../../services/api/api';
import { failureMessage } from '../../services/api/baseQuery';
import { saveSession } from '../../services/api/session';
import { useAuth } from '../../store';

export type Verified = { status: 'signedIn'; name: string } | { status: 'needsName' } | { status: 'failed' };

/**
 * Phone → OTP → (first time) name, for the desktop page and the phone screens. Every failure shows the
 * server's message in the snackbar ("That code isn’t right. 2 tries left.") and resolves to null / failed.
 */
export function useOtpLogin() {
  const { signIn } = useAuth();
  const { showError } = useSnackbar();
  const [request, requesting] = useRequestOtpMutation();
  const [check, checking] = useVerifyOtpMutation();
  const [saveProfile, savingName] = useUpdateProfileMutation();

  /** Sends the code; null when it couldn't be sent. */
  const sendOtp = useCallback(
    async (phone: string): Promise<OtpSent | null> => {
      try {
        return await request({ phone }).unwrap();
      } catch (e) {
        showError(failureMessage(e));
        return null;
      }
    },
    [request, showError],
  );

  /** Checks the code. A returning customer is signed in at once; a new one is asked her name first. */
  const verify = useCallback(
    async (phone: string, code: string): Promise<Verified> => {
      try {
        const result = await check({ phone, code }).unwrap();
        saveSession({ accessToken: result.accessToken, refreshToken: result.refreshToken });
        if (!result.account.name) return { status: 'needsName' };
        signIn();
        return { status: 'signedIn', name: result.account.name.split(/\s+/)[0] ?? '' };
      } catch (e) {
        showError(failureMessage(e));
        return { status: 'failed' };
      }
    },
    [check, showError, signIn],
  );

  /** Saves a new customer's name, then signs her in. */
  const saveName = useCallback(
    async (name: string): Promise<boolean> => {
      try {
        await saveProfile({ name }).unwrap();
        signIn();
        return true;
      } catch (e) {
        showError(failureMessage(e));
        return false;
      }
    },
    [saveProfile, showError, signIn],
  );

  return { sendOtp, verify, saveName, sending: requesting.isLoading, verifying: checking.isLoading, savingName: savingName.isLoading };
}
