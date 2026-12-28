import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { LOGIN_COPY, OTP_LENGTH } from '../../../data/auth';
import type { OtpSent } from '../../../services/api/api';
import { brand, colors, fonts } from '../../../theme/tokens';
import { formatPhone } from '../../../utils/format';
import { OtpInputs } from './OtpInputs';

type Props = {
  phone: string;
  /** What the API said when it sent the code (resend wait; the test code on test servers). */
  sent: OtpSent;
  onChangeNumber: () => void;
  /** Checks the code with the API; false = wrong (the snackbar already says why). */
  onVerify: (code: string) => Promise<boolean>;
  /** Sends a new code; null when it couldn't be sent. */
  onResend: () => Promise<OtpSent | null>;
};

/** Covers the wiggle part (0–50%) of the 2.2s `shake` keyframes. */
const SHAKE_MS = 1100;
const empty = () => Array.from({ length: OTP_LENGTH }, () => '');

/** Step 2: 4-digit OTP with resend countdown; wrong code → the server's message in the snackbar + shake. */
export function OtpStep({ phone, sent, onChangeNumber, onVerify, onResend }: Props) {
  const { showError, showSuccess } = useSnackbar();
  const [digits, setDigits] = useState<string[]>(empty);
  const [seconds, setSeconds] = useState(sent.resendInSeconds);
  const [testOtp, setTestOtp] = useState(sent.testOtp);
  const [shaking, setShaking] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(t => window.clearTimeout(t));
  }, []);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const verify = async (code: string) => {
    if (verifying) return;
    if (code.length < OTP_LENGTH) {
      showError(`Enter the ${OTP_LENGTH}-digit OTP`);
      return;
    }
    setVerifying(true);
    const ok = await onVerify(code);
    if (ok) return;
    setVerifying(false);
    setDigits(empty());
    setShaking(true);
    later(() => setShaking(false), SHAKE_MS);
  };

  const change = (next: string[]) => {
    setDigits(next);
    if (next.every(Boolean)) void verify(next.join(''));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void verify(digits.join(''));
  };

  const resend = async () => {
    const again = await onResend();
    if (!again) return;
    setSeconds(again.resendInSeconds);
    setTestOtp(again.testOtp);
    setDigits(empty());
    showSuccess(`OTP sent again to ${formatPhone(phone)}`);
  };

  const linkButton = {
    border: 'none',
    background: 'transparent',
    padding: 0,
    color: colors.primary,
    fontWeight: 700,
    fontSize: 'inherit',
    cursor: 'pointer',
  } as const;

  return (
    <Box component="form" onSubmit={submit} noValidate className="fade" sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <div>
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: colors.accent }}>VERIFY</span>
        <h2 style={{ margin: '6px 0 0', fontFamily: fonts.heading, fontSize: 30, fontWeight: 700, color: brand.heading, lineHeight: 1.2 }}>
          {LOGIN_COPY.otpTitle}
        </h2>
        <p style={{ margin: '8px 0 0', fontSize: 15, color: colors.textMuted }}>
          Sent to <b style={{ color: colors.text }}>{formatPhone(phone)}</b> ·{' '}
          <button type="button" onClick={onChangeNumber} style={linkButton}>
            Change
          </button>
        </p>
      </div>
      <OtpInputs value={digits} onChange={change} shaking={shaking} disabled={verifying} />
      <div aria-live="polite" style={{ fontSize: 14, color: colors.textMuted }}>
        {seconds > 0 ? (
          <>
            Resend OTP in <b style={{ color: colors.text }}>0:{String(seconds).padStart(2, '0')}</b>
          </>
        ) : (
          <>
            Didn’t get it?{' '}
            <button type="button" onClick={() => void resend()} style={linkButton}>
              Resend OTP
            </button>
          </>
        )}
      </div>
      {testOtp && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            p: '10px 14px',
            borderRadius: '12px',
            background: colors.amberTint,
            color: colors.amberText,
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          <Icon name="info" size={17} color={colors.amberText} />
          Demo OTP: {testOtp}
        </Box>
      )}
      <Button type="submit" size="xl" fullWidth shine disabled={verifying}>
        {verifying ? (
          <>
            <Icon name="loader" size={20} color={colors.white} className="spin" />
            Verifying…
          </>
        ) : (
          'Verify & continue'
        )}
      </Button>
    </Box>
  );
}
