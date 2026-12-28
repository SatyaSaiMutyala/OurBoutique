import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { useOtpLogin } from '../../../features/auth/useOtpLogin';
import type { OtpSent } from '../../../services/api/api';
import { useAuth } from '../../../store';
import { NameStep } from './components/NameStep';
import { OtpStep } from './components/OtpStep';
import { PhoneStep } from './components/PhoneStep';

/** Only same-site paths are allowed as the post-login redirect (same rule as the desktop page). */
const safeNext = (next: string | null) => (next && next.startsWith('/') && !next.startsWith('//') ? next : null);

/**
 * /login?next=… on phones — the app's Login then VerifyOtp screens as two steps of one route.
 * The API sends and checks the code; a new customer then gives her name. Success signs in and
 * replaces the URL with `next` (or home).
 */
export function LoginScreen() {
  const { signedIn } = useAuth();
  const { sendOtp, verify, saveName } = useOtpLogin();
  const { showSuccess } = useSnackbar();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next')) ?? paths.home;
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
  const [sent, setSent] = useState<OtpSent | null>(null);

  // Signing in moves on from here; the name step finishes first for a new customer.
  if (signedIn && step !== 'name') return <Navigate to={next} replace />;

  const done = (message: string) => {
    showSuccess(message);
    navigate(next, { replace: true });
  };

  const onVerify = async (code: string) => {
    const result = await verify(phone, code);
    if (result.status === 'failed') return false;
    if (result.status === 'needsName') setStep('name');
    else done(`Welcome back, ${result.name}!`);
    return true;
  };

  const onName = async (name: string) => {
    const ok = await saveName(name);
    if (ok) done(`Welcome, ${name.split(/\s+/)[0]}!`);
    return ok;
  };

  if (step === 'name') return <NameStep onSubmit={onName} />;
  if (step === 'otp' && sent) {
    return <OtpStep key={phone} phone={phone} sent={sent} onBack={() => setStep('phone')} onVerify={onVerify} onResend={() => sendOtp(phone)} />;
  }
  const leave = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(paths.home, { replace: true });
  };

  return (
    <PhoneStep
      initialPhone={phone}
      onBack={leave}
      onSubmit={async number => {
        const result = await sendOtp(number);
        if (!result) return;
        setPhone(number);
        setSent(result);
        setStep('otp');
      }}
    />
  );
}
