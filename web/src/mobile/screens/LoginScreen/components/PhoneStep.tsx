import { useState, type FormEvent } from 'react';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { LOGIN_COPY, OTP_LENGTH, PHONE_PATTERN } from '../../../../data/auth';
import { AppButton, AppHeader, AppScreen, AppText } from '../../../components';
import { app } from '../../../theme';
import { actionCard, column, formCard, linkButton } from './authStyles';
import { PhoneNumberField } from './PhoneNumberField';

type Props = { initialPhone: string; onSubmit: (phone: string) => void };

/** Step 1 — RN screens/Login: "Enter your mobile number" → Continue. */
export function PhoneStep({ initialPhone, onSubmit }: Props) {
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

  const showPolicy = (name: string) => showInfo(`${name} will open here`);

  return (
    <AppScreen header={<AppHeader title="Login or sign up" subtitle={`We’ll send a ${OTP_LENGTH}-digit OTP`} />} padding={0} constrain={false}>
      <form onSubmit={submit} noValidate>
        <div style={formCard(20)}>
          <div style={column}>
            <AppText as="h2" size={22} weight="bold" className="fu">
              Enter your mobile number
            </AppText>
            <div className="fu d1" style={{ marginTop: 18 }}>
              <PhoneNumberField value={phone} onChange={setPhone} />
            </div>
            <div className="fu d2" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
              <Icon name="lock" size={15} color={app.colors.textMuted} strokeWidth={2} />
              <AppText size={13} color="textMuted">
                Your number stays private until you book
              </AppText>
            </div>
          </div>
        </div>
        <div style={actionCard(true)}>
          <div style={column}>
            <AppButton type="submit">Continue</AppButton>
            <AppText size={12} color="textMuted" align="center" style={{ marginTop: 10 }}>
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
        </div>
      </form>
    </AppScreen>
  );
}
