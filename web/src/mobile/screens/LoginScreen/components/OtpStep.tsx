import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { DEMO_OTP, LOGIN_COPY, OTP_LENGTH, OTP_RESEND_SECONDS } from '../../../../data/auth';
import { formatPhone } from '../../../../utils/format';
import { AppButton, AppHeader, AppScreen, AppText } from '../../../components';
import { app } from '../../../theme';
import { actionCard, column, formCard, linkButton } from './authStyles';
import { OtpInput } from './OtpInput';

type Props = {
  phone: string;
  /** Header back → change the number. */
  onBack: () => void;
  onVerified: () => void;
};

const formatSeconds = (sec: number) => `00:${String(sec).padStart(2, '0')}`;

/** Step 2 — RN screens/VerifyOtp: 4 OTP boxes, auto-read countdown, Resend, Verify. */
export function OtpStep({ phone, onBack, onVerified }: Props) {
  const { showError, showSuccess } = useSnackbar();
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(OTP_RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft(v => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [secondsLeft]);

  const resend = () => {
    setSecondsLeft(OTP_RESEND_SECONDS);
    setOtp('');
    showSuccess(`OTP resent to ${formatPhone(phone)}`);
  };

  const verify = (e: FormEvent) => {
    e.preventDefault();
    if (otp.length < OTP_LENGTH) {
      showError(`Enter the ${OTP_LENGTH}-digit OTP`);
      return;
    }
    if (otp !== DEMO_OTP) {
      showError(LOGIN_COPY.otpError);
      setOtp('');
      return;
    }
    onVerified();
  };

  return (
    <AppScreen
      header={<AppHeader title="Verify number" subtitle={`Code sent to ${formatPhone(phone)}`} onBack={onBack} />}
      padding={0}
      constrain={false}
    >
      <form onSubmit={verify} noValidate>
        <div style={formCard(22)}>
          <div style={column}>
            <AppText as="h2" size={22} weight="bold" className="fu">
              {`Enter ${OTP_LENGTH}-digit OTP`}
            </AppText>
            <div className="fu d1" style={{ marginTop: 20 }}>
              <OtpInput value={otp} onChange={setOtp} length={OTP_LENGTH} />
            </div>
            <div
              className="fu d2"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 16 }}
            >
              <div aria-live="polite" style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                {secondsLeft > 0 ? (
                  <>
                    <Icon name="loader" size={14} color={app.colors.primary} strokeWidth={3} className="spin" />
                    <AppText size={13.5} color="textMuted">
                      {`Auto-reading SMS… ${formatSeconds(secondsLeft)}`}
                    </AppText>
                  </>
                ) : (
                  <AppText size={13.5} color="textMuted">
                    Didn’t get the code?
                  </AppText>
                )}
              </div>
              <button type="button" onClick={resend} aria-label="Resend OTP" style={{ ...linkButton, fontSize: 13.5, padding: 8, margin: -8 }}>
                Resend
              </button>
            </div>
            <div className="fu d3" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14 }}>
              <Icon name="info" size={14} color={app.colors.textSubtle} />
              <AppText size={12.5} color="textSubtle">
                Demo OTP: {DEMO_OTP}
              </AppText>
            </div>
          </div>
        </div>
        <div style={actionCard(false)}>
          <div style={column}>
            <AppButton type="submit">Verify</AppButton>
          </div>
        </div>
      </form>
    </AppScreen>
  );
}
