import { Linking } from 'react-native';
import { PARTNER_SUPPORT_PHONE } from '../data/store';

type Notify = (options: { message: string; type: 'error' }) => void;

/** Opens the dialer on the partner-support helpline (iOS & Android); snackbar if it can't. */
export function callPartnerSupport(showSnackbar: Notify) {
  Linking.openURL(`tel:${PARTNER_SUPPORT_PHONE}`).catch(() =>
    showSnackbar({ message: `Couldn't open the dialer · call ${PARTNER_SUPPORT_PHONE}`, type: 'error' }),
  );
}
