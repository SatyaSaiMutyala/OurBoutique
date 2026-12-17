import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { useAuth } from '../../../store';
import { OtpStep } from './components/OtpStep';
import { PhoneStep } from './components/PhoneStep';

/** Only same-site paths are allowed as the post-login redirect (same rule as the desktop page). */
const safeNext = (next: string | null) => (next && next.startsWith('/') && !next.startsWith('//') ? next : null);

/**
 * /login?next=… on phones — the app's Login then VerifyOtp screens as two steps of one route.
 * Demo OTP 1234 (web auth rules); success signs in and replaces the URL with `next` (or home).
 */
export function LoginScreen() {
  const { signedIn, signIn, user } = useAuth();
  const { showSuccess } = useSnackbar();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next')) ?? paths.home;
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');

  if (signedIn) return <Navigate to={next} replace />;

  const verified = () => {
    signIn();
    showSuccess(`Welcome back, ${user.name}!`);
    navigate(next, { replace: true });
  };

  if (step === 'otp') return <OtpStep key={phone} phone={phone} onBack={() => setStep('phone')} onVerified={verified} />;
  const leave = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(paths.home, { replace: true });
  };

  return (
    <PhoneStep
      initialPhone={phone}
      onBack={leave}
      onSubmit={number => {
        setPhone(number);
        setStep('otp');
      }}
    />
  );
}
