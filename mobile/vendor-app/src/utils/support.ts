import { Linking } from 'react-native';
import { partnerSupportDial, partnerSupportPhone } from '../data/store';

type Notify = (options: { message: string; type: 'error' }) => void;

/** Opens the dialer on the partner-support helpline (iOS & Android); snackbar if it can't. */
export function callPartnerSupport(showSnackbar: Notify) {
  Linking.openURL(`tel:${partnerSupportDial()}`).catch(() =>
    showSnackbar({ message: `Couldn't open the dialer · call ${partnerSupportPhone()}`, type: 'error' }),
  );
}
