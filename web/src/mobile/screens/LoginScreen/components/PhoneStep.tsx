import { ADVANCE_PCT } from '../../../../contract';
import { useState, type FormEvent } from 'react';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { LOGIN_COPY, OTP_LENGTH, PHONE_PATTERN } from '../../../../data/auth';
import { AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { linkButton } from './authStyles';
import { AuthLayout } from './AuthLayout';
import { PhoneNumberField } from './PhoneNumberField';

type Props = { initialPhone: string; onSubmit: (phone: string) => void; onBack?: () => void };

/** Step 1: "Welcome back" · mobile number → Continue. */
export function PhoneStep({ initialPhone, onSubmit, onBack }: Props) {
  const { showError, showInfo } = useSnackbar();
  const [phone, setPhone] = useState(initialPhone);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!PHONE_PATTERN.test(phone)) {
      showError(LOGIN_COPY.phoneError);
      return;
    }
    onSubmit(phone);
  };

  const POLICY: Record<string, string> = {
    Terms: `Terms: booking is free — you pay ${ADVANCE_PCT}% after the tailor measures you and the rest at delivery, and can cancel any time before the visit.`,
    'Privacy Policy': 'Privacy: your number is never shared — tailors only see your visit code and address.',
  };
  const showPolicy = (name: string) => showInfo(POLICY[name] ?? name);

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={`Login or sign up with your mobile number. We’ll send a ${OTP_LENGTH}-digit OTP.`}
      back={onBack ? { label: 'Back', onClick: onBack } : undefined}
    >
      <form onSubmit={submit} noValidate style={{ marginTop: 22 }}>
        <div className="fu d1">
          <PhoneNumberField value={phone} onChange={setPhone} />
        </div>
        <div className="fu d2" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <Icon name="lock" size={15} color={app.brand.textMuted} strokeWidth={2} />
          <AppText size={13} color={app.brand.textMuted}>
            Your number stays private until you book
          </AppText>
        </div>
        <div className="fu d3" style={{ marginTop: 24 }}>
          <PillButton type="submit" size="lg" fullWidth>
            Continue
          </PillButton>
          <AppText size={12} color={app.brand.textMuted} align="center" style={{ marginTop: 14 }}>
            By continuing you agree to our{' '}
            <button type="button" style={linkButton} onClick={() => showPolicy('Terms')}>
              Terms
            </button>
            {' & '}
            <button type="button" style={linkButton} onClick={() => showPolicy('Privacy Policy')}>
              Privacy Policy
            </button>
          </AppText>
        </div>
      </form>
    </AuthLayout>
  );
}
