import { useState } from 'react';
import { Box } from '@mui/material';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { LoginBrandPanel } from '../../features/auth/components/LoginBrandPanel';
import { NameStep } from '../../features/auth/components/NameStep';
import { OtpStep } from '../../features/auth/components/OtpStep';
import { PhoneStep } from '../../features/auth/components/PhoneStep';
import { useOtpLogin } from '../../features/auth/useOtpLogin';
import type { OtpSent } from '../../services/api/api';
import { useAuth } from '../../store';
import { brand, colors } from '../../theme/tokens';

/** Only same-site paths are allowed as the post-login redirect. */
const safeNext = (next: string | null) => (next && next.startsWith('/') && !next.startsWith('//') ? next : null);

/** /login?next=… — phone → OTP (→ name, first time) → back to where the customer was going. */
export function Login() {
  const { signedIn } = useAuth();
  const { sendOtp, verify, saveName } = useOtpLogin();
  const { showSuccess } = useSnackbar();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next')) ?? paths.account();

  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
  const [sent, setSent] = useState<OtpSent | null>(null);

  // Signing in moves on from here; the name step finishes first for a new customer.
  if (signedIn && step !== 'name') return <Navigate to={next} replace />;

  const send = async (number: string) => {
    const result = await sendOtp(number);
    if (!result) return;
    setPhone(number);
    setSent(result);
    setStep('otp');
  };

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

  return (
    <Box component="section" sx={{ background: colors.page, py: { xs: 3, sm: 5, md: 7 } }}>
      <div className="wrap">
        <Card className="fu" sx={{ overflow: 'hidden', borderRadius: { xs: '22px', md: '28px' }, boxShadow: brand.cardShadow, maxWidth: 1040, mx: 'auto' }}>
          <GridContainer spacing={0}>
            <GridItem size={{ xs: 12, md: 6 }}>
              <LoginBrandPanel />
            </GridItem>
            <GridItem size={{ xs: 12, md: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
              <Box sx={{ width: '100%', maxWidth: 440, mx: 'auto', px: { xs: 2.5, sm: 5, md: 5.5 }, py: { xs: 3.5, sm: 5, md: 7 } }}>
                {step === 'name' ? (
                  <NameStep onSubmit={onName} />
                ) : step === 'otp' && sent ? (
                  <OtpStep key={phone} phone={phone} sent={sent} onChangeNumber={() => setStep('phone')} onVerify={onVerify} onResend={() => sendOtp(phone)} />
                ) : (
                  <PhoneStep key="phone" initialPhone={phone} onSubmit={send} />
                )}
              </Box>
            </GridItem>
          </GridContainer>
        </Card>
      </div>
    </Box>
  );
}
