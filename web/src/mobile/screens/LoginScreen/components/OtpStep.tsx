import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { OTP_LENGTH } from '../../../../data/auth';
import type { OtpSent } from '../../../../services/api/api';
import { formatPhone } from '../../../../utils/format';
import { AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { fieldLabel, linkButton } from './authStyles';
import { AuthLayout } from './AuthLayout';
import { OtpInput } from './OtpInput';

type Props = {
  phone: string;
  /** "← Change number". */
  onBack: () => void;
  /** What the API said when it sent the code (resend wait; the test code on test servers). */
  sent: OtpSent;
  /** Checks the code with the API; false = wrong (the snackbar already says why). */
  onVerify: (code: string) => Promise<boolean>;
  /** Sends a new code; null when it couldn't be sent. */
  onResend: () => Promise<OtpSent | null>;
};

const formatSeconds = (sec: number) => `00:${String(sec).padStart(2, '0')}`;

/** Step 2: "Verify OTP" · 4 OTP boxes, auto-read countdown, Resend, demo hint, Verify. */
export function OtpStep({ phone, sent, onBack, onVerify, onResend }: Props) {
  const { showError, showSuccess } = useSnackbar();
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(sent.resendInSeconds);
  const [testOtp, setTestOtp] = useState(sent.testOtp);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft(v => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [secondsLeft]);

  const resend = async () => {
    const again = await onResend();
    if (!again) return;
    setSecondsLeft(again.resendInSeconds);
    setTestOtp(again.testOtp);
    setOtp('');
    showSuccess(`OTP resent to ${formatPhone(phone)}`);
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (verifying) return;
    if (otp.length < OTP_LENGTH) {
      showError(`Enter the ${OTP_LENGTH}-digit OTP`);
      return;
    }
    setVerifying(true);
    if (await onVerify(otp)) return;
    setVerifying(false);
    setOtp('');
  };

  return (
    <AuthLayout title="Verify OTP" subtitle={`Code sent to ${formatPhone(phone)}`} back={{ label: 'Change number', onClick: onBack }}>
      <form onSubmit={e => void verify(e)} noValidate style={{ marginTop: 22 }}>
        <div className="fu d1">
          <span aria-hidden style={fieldLabel}>{`Enter ${OTP_LENGTH}-digit OTP`}</span>
          <OtpInput value={otp} onChange={setOtp} length={OTP_LENGTH} />
        </div>
        <div className="fu d2" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 14 }}>
          <div aria-live="polite" style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            {secondsLeft > 0 ? (
              <>
                <Icon name="loader" size={14} color={app.brand.plum} strokeWidth={3} className="spin" />
                <AppText size={13.5} color={app.brand.textMuted}>
                  {`Auto-reading SMS… ${formatSeconds(secondsLeft)}`}
                </AppText>
              </>
            ) : (
              <AppText size={13.5} color={app.brand.textMuted}>
                Didn’t get the code?
              </AppText>
            )}
          </div>
          <button type="button" onClick={() => void resend()} aria-label="Resend OTP" style={{ ...linkButton, fontSize: 13.5, padding: 8, margin: -8 }}>
            Resend
          </button>
        </div>
        {testOtp && (
          <div
            className="fu d3"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 16,
              padding: '10px 12px',
              borderRadius: 12,
              background: app.brand.lavenderCard,
              border: `1px solid ${app.brand.cardBorder}`,
            }}
          >
            <Icon name="info" size={15} color={app.brand.plum} />
            <AppText size={12.5} color={app.brand.textMuted}>
              Demo OTP: <b style={{ color: app.brand.plum }}>{testOtp}</b>
            </AppText>
          </div>
        )}
        <div className="fu d4" style={{ marginTop: 24 }}>
          <PillButton type="submit" size="lg" icon="check" fullWidth disabled={verifying}>
            Verify
          </PillButton>
        </div>
      </form>
    </AuthLayout>
  );
}
